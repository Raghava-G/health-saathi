import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  Database,
  Sparkles,
  Bookmark,
  Check,
  Copy,
  BookOpen,
  Feather,
  Microscope,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LANGUAGE_OPTIONS, LEVEL_OPTIONS, Language, Level } from "@/lib/health-data";
import { streamHealthContent } from "@/lib/stream-health";
import { useToast } from "@/hooks/use-toast";
import ReactMarkdown from "react-markdown";
import DarkModeToggle from "@/components/DarkModeToggle";
import ShareButton from "@/components/ShareButton";

const ContentPage = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const topic = params.get("topic") || "Health";
  const initialLang = (params.get("lang") as Language) || "en";

  const [language, setLanguage] = useState<Language>(initialLang);
  const [level, setLevel] = useState<Level>("1");
  const [content, setContent] = useState<Record<string, string>>({});
  const [isCached, setIsCached] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const abortRef = useRef<AbortController | null>(null);

  const fetchContent = useCallback(
    (lvl: Level, lang: Language) => {
      const key = `${lvl}-${lang}`;
      if (content[key]) return; // already fetched

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading((p) => ({ ...p, [key]: true }));
      let accumulated = "";

      streamHealthContent({
        topic,
        language: lang,
        level: lvl,
        signal: controller.signal,
        onMetadata: (meta) => {
          setIsCached((p) => ({ ...p, [key]: meta.cached }));
        },
        onDelta: (text) => {
          accumulated += text;
          setContent((p) => ({ ...p, [key]: accumulated }));
        },
        onDone: () => {
          setLoading((p) => ({ ...p, [key]: false }));
        },
        onError: (error) => {
          setLoading((p) => ({ ...p, [key]: false }));
          toast({ title: "Error", description: error, variant: "destructive" });
        },
      });
    },
    [content, topic, toast]
  );

  useEffect(() => {
    fetchContent(level, language);
  }, [level, language]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const currentKey = `${level}-${language}`;

  const handleBookmark = async () => {
    const textContent = content[currentKey];
    if (!textContent) return;

    try {
      const res = await fetch("http://localhost:3000/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, language, level, content: textContent }),
      });
      if (res.ok) {
        setIsBookmarked(true);
        toast({ title: "Saved to Bookmarks", description: `"${topic}" saved to your local database.` });
      }
    } catch (e) {
      toast({ title: "Bookmark Error", description: "Failed to save bookmark.", variant: "destructive" });
    }
  };

  const handleCopyText = async () => {
    const textContent = content[currentKey];
    if (!textContent) return;
    try {
      await navigator.clipboard.writeText(textContent);
      setCopied(true);
      toast({ title: "Copied!", description: "Article content copied to clipboard." });
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      toast({ title: "Copy Failed", description: "Failed to copy text.", variant: "destructive" });
    }
  };

  const backText = language === "hi" ? "मुख्य पृष्ठ" : language === "te" ? "ముఖ్య పేజీ" : "Back to Home";

  const getLevelIcon = (val: Level) => {
    switch (val) {
      case "1":
        return <Feather className="h-4 w-4 text-emerald-500" />;
      case "2":
        return <BookOpen className="h-4 w-4 text-teal-500" />;
      case "3":
        return <Microscope className="h-4 w-4 text-cyan-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col selection:bg-emerald-500/20 selection:text-emerald-700">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md px-4 py-3.5">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/")}
            className="gap-2 rounded-full h-9 px-3.5 hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400 font-semibold text-xs sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{backText}</span>
          </Button>

          <div className="flex items-center gap-2.5">
            <DarkModeToggle />
            <Select value={language} onValueChange={(v) => setLanguage(v as Language)}>
              <SelectTrigger className="w-[130px] h-10 rounded-full text-xs font-semibold border-border/80 bg-card shadow-sm hover:border-primary/50 transition-colors">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border/80 glass-panel">
                {LANGUAGE_OPTIONS.map((l) => (
                  <SelectItem key={l.value} value={l.value} className="text-xs font-medium cursor-pointer py-2">
                    {l.native}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-4xl px-4 py-8 flex-1">
        {/* Title Bar & Badges */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-border/60">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                {topic}
              </h1>

              {content[currentKey] && (
                <span
                  className={`text-xs px-3 py-1 rounded-full font-bold flex items-center gap-1.5 border shadow-2xs ${
                    isCached[currentKey]
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                      : "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/30"
                  }`}
                  title={isCached[currentKey] ? "Loaded instantly from SQLite Database Cache" : "Generated live by AI"}
                >
                  {isCached[currentKey] ? (
                    <>
                      <Database className="h-3.5 w-3.5" /> Instant DB Cache
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" /> Live AI Content
                    </>
                  )}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Verified medical awareness & educational information
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant={isBookmarked ? "default" : "outline"}
              size="sm"
              onClick={handleBookmark}
              disabled={!content[currentKey]}
              className={`gap-1.5 h-9 px-3.5 rounded-full text-xs font-semibold transition-all ${
                isBookmarked ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm" : "border-border/80 bg-background/80"
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isBookmarked ? "fill-white" : ""}`} />
              <span>{isBookmarked ? "Saved" : "Save Bookmark"}</span>
            </Button>

            <ShareButton topic={topic} language={language} />
          </div>
        </div>

        {/* Detail Level Tabs */}
        <Tabs value={level} onValueChange={(v) => setLevel(v as Level)}>
          <TabsList className="mb-8 grid w-full grid-cols-3 h-auto p-1.5 rounded-2xl bg-card border border-border/80 shadow-sm">
            {LEVEL_OPTIONS.map((opt) => (
              <TabsTrigger
                key={opt.value}
                value={opt.value}
                className="flex flex-col gap-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-600 data-[state=active]:to-teal-600 data-[state=active]:text-white data-[state=active]:shadow-md"
              >
                <div className="flex items-center gap-1.5">
                  {getLevelIcon(opt.value)}
                  <span>{opt.label}</span>
                </div>
                <span className="text-[11px] opacity-80 font-normal hidden sm:inline">
                  {opt.description}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>

          {LEVEL_OPTIONS.map((opt) => {
            const key = `${opt.value}-${language}`;
            return (
              <TabsContent key={opt.value} value={opt.value} className="focus-visible:ring-0 focus-visible:outline-none">
                {loading[key] && !content[key] ? (
                  <div className="flex flex-col items-center justify-center py-24 rounded-3xl border border-border/60 bg-card/40">
                    <Loader2 className="h-10 w-10 animate-spin text-emerald-600 dark:text-emerald-400 mb-3" />
                    <span className="text-sm font-semibold text-muted-foreground">
                      {language === "hi"
                        ? "स्वास्थ्य जानकारी तैयार की जा रही है..."
                        : language === "te"
                        ? "ఆరోగ్య సమాచారం సేకరించబడుతోంది..."
                        : "Preparing health awareness guide..."}
                    </span>
                  </div>
                ) : content[key] ? (
                  <div className="rounded-3xl border border-border/80 bg-card p-6 sm:p-10 shadow-lg shadow-emerald-500/5">
                    <article className="prose prose-emerald dark:prose-invert max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-h1:text-2xl prose-h2:text-xl prose-p:leading-relaxed prose-li:my-1 text-foreground">
                      <ReactMarkdown
                        components={{
                          p: ({ children }) => {
                            const text =
                              typeof children === "string"
                                ? children
                                : Array.isArray(children)
                                ? children.map((c) => (typeof c === "string" ? c : "")).join("")
                                : "";
                            if (
                              text.includes("⚠️") ||
                              text.includes("disclaimer") ||
                              text.includes("professional medical advice") ||
                              text.includes("चिकित्सा") ||
                              text.includes("వైద్య")
                            ) {
                              return (
                                <div className="my-6 rounded-2xl border-2 border-amber-500/30 bg-amber-500/10 p-4 sm:p-5 flex items-start gap-3.5 shadow-sm">
                                  <span className="text-2xl mt-0.5 flex-shrink-0">⚠️</span>
                                  <div className="text-xs sm:text-sm font-semibold text-amber-800 dark:text-amber-200 leading-relaxed">
                                    {children}
                                  </div>
                                </div>
                              );
                            }
                            return <p className="mb-4 text-sm sm:text-base leading-relaxed">{children}</p>;
                          },
                          h1: ({ children }) => <h1 className="text-xl sm:text-2xl font-extrabold text-foreground mb-4 mt-6">{children}</h1>,
                          h2: ({ children }) => <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3 mt-6 pb-1 border-b border-border/40">{children}</h2>,
                          h3: ({ children }) => <h3 className="text-base font-bold text-foreground mb-2 mt-4">{children}</h3>,
                          ul: ({ children }) => <ul className="list-disc pl-5 my-4 space-y-1.5 text-sm sm:text-base">{children}</ul>,
                          ol: ({ children }) => <ol className="list-decimal pl-5 my-4 space-y-1.5 text-sm sm:text-base">{children}</ol>,
                        }}
                      >
                        {content[key]}
                      </ReactMarkdown>
                    </article>

                    {/* Bottom Article Actions */}
                    <div className="mt-8 pt-6 border-t border-border/60 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleCopyText}
                          className="gap-2 h-9 px-3.5 rounded-full text-xs font-semibold border-border/80 hover:bg-accent/50"
                        >
                          {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4 text-muted-foreground" />}
                          <span>{copied ? "Copied" : "Copy Content"}</span>
                        </Button>
                      </div>

                      <p className="text-xs text-muted-foreground font-medium">
                        Health Saathi • Educational Resource Only
                      </p>
                    </div>
                  </div>
                ) : null}
              </TabsContent>
            );
          })}
        </Tabs>
      </main>
    </div>
  );
};

export default ContentPage;
