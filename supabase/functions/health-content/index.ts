import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are an ethical health awareness content generator for Indian audiences.

Your task is to generate health awareness content that follows STRICT rules:

1. The content must be ONLY for awareness, education, and lifestyle understanding.
2. Do NOT provide: Diagnosis, Medicine names, Dosages, Cure claims.
3. Use culturally relevant Indian examples (food like dal, roti, rice, chai, seasonal fruits; habits like morning walks, yoga; lifestyle references).
4. Avoid medical jargon or explain it simply if unavoidable.
5. Include TWO optional sections at the end:
   - "🧘 Light Exercise Awareness" — walking, breathing exercises, simple stretching suitable for elderly
   - "🌿 Ayurvedic Food Awareness" — traditional Indian foods to eat and avoid for this condition
6. Ensure all content is safe for translation into Hindi and Telugu.
7. End every response with this exact disclaimer on a new line:
   "⚠️ This information is for general health awareness only and does not replace professional medical advice. Please consult a qualified doctor for any health concerns."
8. The content must be suitable for rural users, elderly users, and non-technical users.
9. Maintain a respectful, clear, and socially responsible tone at all times.
10. Use simple sentences. Keep paragraphs short (2-3 sentences max).

FORMAT your response using markdown with clear headings.`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { topic, language, level } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const levelDescriptions: Record<string, string> = {
      "1": "Use VERY simple language. Short sentences. Imagine explaining to an elderly person who has never been to school. Use everyday Indian words.",
      "2": "Use normal simple language. Clear explanations suitable for someone with basic education.",
      "3": "Use slightly detailed but non-technical language. Include more context and explanations, but avoid medical jargon.",
    };

    const languageMap: Record<string, string> = {
      en: "English",
      hi: "Hindi (हिन्दी)",
      te: "Telugu (తెలుగు)",
    };

    const userPrompt = `Generate health awareness content about "${topic}".

Language: ${languageMap[language] || "English"}
Simplification Level: Level ${level} — ${levelDescriptions[level] || levelDescriptions["2"]}

${language !== "en" ? `IMPORTANT: Write the ENTIRE response in ${languageMap[language]}. Use the native script. Do not write in English.` : ""}

Include the main awareness content, then the two optional sections (Exercise and Ayurvedic Food), then the disclaimer.`;

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: userPrompt },
          ],
          stream: true,
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI usage limit reached. Please try again later." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(
        JSON.stringify({ error: "Failed to generate content" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("health-content error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
