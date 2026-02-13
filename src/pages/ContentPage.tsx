import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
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
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const abortRef = useRef<AbortController | null>(null);

  const contentKey = `${level}-${language}`;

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

  const backText = language === "hi" ? "वापस" : language === "te" ? "వెనుకకు" : "Back";

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card px-4 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Button variant="ghost" size="lg" onClick={() => navigate("/")} className="gap-2 text-accessible-sm">
            <ArrowLeft className="h-5 w-5" />
            {backText}
          </Button>
          <div className="flex items-center gap-2">
            <DarkModeToggle />
            <Select value={language} onValueChange={(v) => setLanguage(v as Language)}>
              <SelectTrigger className="w-[140px] text-accessible-sm font-medium">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGE_OPTIONS.map((l) => (
                  <SelectItem key={l.value} value={l.value} className="text-accessible-sm">
                    {l.native}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-accessible-2xl font-bold text-primary">{topic}</h1>
          <ShareButton topic={topic} language={language} />
        </div>

        <Tabs value={level} onValueChange={(v) => setLevel(v as Level)}>
          <TabsList className="mb-6 grid w-full grid-cols-3 h-auto">
            {LEVEL_OPTIONS.map((opt) => (
              <TabsTrigger key={opt.value} value={opt.value} className="flex flex-col gap-0.5 py-3 text-accessible-sm">
                <span className="font-semibold">{opt.label}</span>
                <span className="text-xs text-muted-foreground hidden sm:inline">{opt.description}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {LEVEL_OPTIONS.map((opt) => {
            const key = `${opt.value}-${language}`;
            return (
              <TabsContent key={opt.value} value={opt.value}>
                {loading[key] && !content[key] ? (
                  <div className="flex items-center justify-center py-20">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <span className="ml-3 text-accessible-base text-muted-foreground">
                      {language === "hi" ? "सामग्री तैयार हो रही है..." : language === "te" ? "కంటెంట్ తయారవుతోంది..." : "Generating content..."}
                    </span>
                  </div>
                ) : content[key] ? (
                  <article className="prose prose-lg max-w-none text-foreground prose-headings:text-primary prose-strong:text-foreground">
                    <ReactMarkdown
                      components={{
                        p: ({ children }) => {
                          const text = typeof children === "string" ? children : 
                            Array.isArray(children) ? children.map(c => typeof c === "string" ? c : "").join("") : "";
                          if (text.includes("⚠️") || text.includes("disclaimer") || text.includes("professional medical advice") || text.includes("चिकित्सा") || text.includes("వైద్య")) {
                            return (
                              <div className="my-6 rounded-lg border-2 border-destructive/40 bg-destructive/10 p-4 flex items-start gap-3">
                                <span className="text-2xl mt-0.5">⚠️</span>
                                <p className="text-accessible-base font-semibold text-destructive m-0">{children}</p>
                              </div>
                            );
                          }
                          return <p>{children}</p>;
                        },
                      }}
                    >
                      {content[key]}
                    </ReactMarkdown>
                    {loading[key] && (
                      <span className="inline-block h-4 w-1 animate-pulse bg-primary ml-1" />
                    )}
                  </article>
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
