import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { fileURLToPath } from "url";
import {
  initDb,
  getCachedArticle,
  saveCachedArticle,
  recordSearchHistory,
  getAllTopics,
  getSearchHistory,
  getBookmarks,
  addBookmark,
  removeBookmark,
} from "./db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });
dotenv.config();

const app = express();

// ─── Security Middleware ───────────────────────────────────────────────────────

// Helmet: sets security headers (X-Content-Type-Options, X-Frame-Options, etc.)
app.use(helmet());

// CORS: restrict to allowed frontend origins only
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "http://localhost:8080,http://localhost:5173").split(",");
app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps or curl in dev)
      if (!origin || ALLOWED_ORIGINS.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "DELETE"],
    allowedHeaders: ["Content-Type"],
  })
);

// JSON body parser with size limit (prevent large payload attacks)
app.use(express.json({ limit: "100kb" }));

// Global rate limiter: 100 requests per minute per IP
const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again later." },
});
app.use(globalLimiter);

// Strict rate limiter for AI content generation: 10 requests per minute per IP
const contentLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Content generation rate limit exceeded. Please wait and try again." },
});

// ─── Database Initialization ───────────────────────────────────────────────────

initDb().catch((err) => {
  console.error("Failed to initialize database:", err);
});

// ─── Input Validation Helpers ──────────────────────────────────────────────────

const VALID_LANGUAGES = ["en", "hi", "te"];
const VALID_LEVELS = ["1", "2", "3"];
const MAX_TOPIC_LENGTH = 200;
const MAX_CONTENT_LENGTH = 50000; // 50KB max for bookmark content
const MAX_HISTORY_LIMIT = 50;

function sanitizeTopic(topic) {
  if (!topic || typeof topic !== "string") return null;
  const trimmed = topic.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_TOPIC_LENGTH) return null;
  return trimmed;
}

function validateLanguage(lang) {
  return VALID_LANGUAGES.includes(lang) ? lang : "en";
}

function validateLevel(level) {
  return VALID_LEVELS.includes(level) ? level : "1";
}

// ─── Prompt Builder ────────────────────────────────────────────────────────────

function buildPrompt(topic, language, level) {
  const languageNames = {
    en: "English",
    hi: "Hindi (हिन्दी)",
    te: "Telugu (తెలుగు)",
  };

  const levelDescriptions = {
    "1": "Simple and easy to understand for beginners, using basic bullet points, simple vocabulary, and short paragraphs.",
    "2": "Clear, balanced, and informative with standard health guidelines and key preventive measures.",
    "3": "Detailed and comprehensive, including causes, symptoms, lifestyle recommendations, diet tips, and medical overview.",
  };

  const targetLang = languageNames[language] || "English";
  const targetLevel = levelDescriptions[level] || levelDescriptions["1"];

  return `Generate health awareness content about "${topic}".
Language requirement: Write the entire response in ${targetLang}.
Detail level requirement: ${targetLevel}.

Format rules:
1. Use clear Markdown headings and structured bullet points.
2. Include a prominent medical disclaimer section at the beginning or end starting with "⚠️ Disclaimer: ...".
3. Do not include meta-chitchat like "Sure, here is your content". Start directly with the health guide.`;
}

// ─── Routes ────────────────────────────────────────────────────────────────────

// POST /health-content — Generate or serve cached health content
app.post("/health-content", contentLimiter, async (req, res) => {
  try {
    const topic = sanitizeTopic(req.body.topic);
    if (!topic) {
      return res.status(400).json({ error: "Valid topic is required (1-200 characters)." });
    }

    const language = validateLanguage(req.body.language);
    const level = validateLevel(req.body.level);

    console.log(`[Request] Topic: "${topic}", Language: "${language}", Level: "${level}"`);

    // Record query history (fire-and-forget)
    recordSearchHistory(topic, language, level).catch((e) =>
      console.error("Failed to log history:", e)
    );

    // 1. Check SQLite Article Cache
    const cachedRow = await getCachedArticle(topic, language, level);
    if (cachedRow && cachedRow.content) {
      console.log(`[Cache Hit] Serving "${topic}" (${language}-${level}) from database.`);
      return res.json({
        content: cachedRow.content,
        cached: true,
        created_at: cachedRow.created_at,
      });
    }

    // 2. Cache Miss: Fetch from Gemini API
    console.log(`[Cache Miss] Querying Gemini API for "${topic}" (${language}-${level})...`);
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

    if (!GEMINI_API_KEY) {
      return res.status(500).json({ error: "Server configuration error." });
    }

    const promptText = buildPrompt(topic, language, level);
    const modelName = process.env.GEMINI_MODEL || "gemini-3.6-flash";

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: promptText,
                },
              ],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      const errJson = await response.json().catch(() => ({}));
      console.error("Gemini API error:", response.status, errJson);
      // Don't leak upstream API error details to the client
      if (response.status === 429) {
        return res.status(429).json({ error: "AI service is temporarily busy. Please try again in a moment." });
      }
      return res.status(502).json({ error: "Failed to generate content. Please try again." });
    }

    const data = await response.json();

    let output = "";
    if (data.candidates && data.candidates.length > 0) {
      const parts = data.candidates[0].content.parts;
      output = parts.map((p) => p.text).join("");
    }

    if (!output) {
      output = "No content generated. Please try again.";
    } else {
      // 3. Save generated response to SQLite Cache
      await saveCachedArticle(topic, language, level, output).catch((e) =>
        console.error("Failed to cache article:", e)
      );
      console.log(`[Cache Saved] Saved "${topic}" (${language}-${level}) to database.`);
    }

    res.json({ content: output, cached: false });
  } catch (error) {
    console.error("Server error:", error);
    res.status(500).json({ error: "An unexpected error occurred." });
  }
});

// GET /api/topics — List all stored health topics
app.get("/api/topics", async (req, res) => {
  try {
    const topics = await getAllTopics();
    res.json({ topics });
  } catch (error) {
    console.error("Topics fetch error:", error);
    res.status(500).json({ error: "Failed to fetch topics." });
  }
});

// GET /api/history — Search query history
app.get("/api/history", async (req, res) => {
  try {
    const rawLimit = parseInt(req.query.limit);
    const limit = Number.isNaN(rawLimit) ? 10 : Math.min(Math.max(rawLimit, 1), MAX_HISTORY_LIMIT);
    const history = await getSearchHistory(limit);
    res.json({ history });
  } catch (error) {
    console.error("History fetch error:", error);
    res.status(500).json({ error: "Failed to fetch search history." });
  }
});

// GET /api/bookmarks — List bookmarks
app.get("/api/bookmarks", async (req, res) => {
  try {
    const bookmarks = await getBookmarks();
    res.json({ bookmarks });
  } catch (error) {
    console.error("Bookmarks fetch error:", error);
    res.status(500).json({ error: "Failed to fetch bookmarks." });
  }
});

// POST /api/bookmarks — Add bookmark
app.post("/api/bookmarks", async (req, res) => {
  try {
    const topic = sanitizeTopic(req.body.topic);
    if (!topic) {
      return res.status(400).json({ error: "Valid topic is required." });
    }

    const language = validateLanguage(req.body.language);
    const level = validateLevel(req.body.level);

    const content = req.body.content;
    if (!content || typeof content !== "string" || content.length > MAX_CONTENT_LENGTH) {
      return res.status(400).json({ error: "Valid content is required (max 50KB)." });
    }

    const result = await addBookmark(topic, language, level, content);
    res.json({ success: true, id: result.id });
  } catch (error) {
    console.error("Bookmark add error:", error);
    res.status(500).json({ error: "Failed to add bookmark." });
  }
});

// DELETE /api/bookmarks/:id — Delete bookmark
app.delete("/api/bookmarks/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (Number.isNaN(id) || id < 1) {
      return res.status(400).json({ error: "Invalid bookmark ID." });
    }
    await removeBookmark(id);
    res.json({ success: true });
  } catch (error) {
    console.error("Bookmark delete error:", error);
    res.status(500).json({ error: "Failed to remove bookmark." });
  }
});

// ─── 404 Handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: "Route not found." });
});

// ─── Global Error Handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "An unexpected error occurred." });
});

// ─── Server Start ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Backend server running at http://localhost:${PORT}`);
});