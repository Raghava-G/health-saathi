import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Linkedin, Mail, History, Sparkles, HeartPulse, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { HEALTH_TOPICS, LANGUAGE_OPTIONS, Language, getTopicLabel } from "@/lib/health-data";
import DarkModeToggle from "@/components/DarkModeToggle";

const Index = () => {
  const [language, setLanguage] = useState<Language>("en");
  const [customTopic, setCustomTopic] = useState("");
  const [recentHistory, setRecentHistory] = useState<Array<{ topic: string; language: string }>>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://localhost:3000/api/history?limit=5")
      .then((res) => res.json())
      .then((data) => {
        if (data.history) {
          const unique = Array.from(new Set(data.history.map((h: any) => h.topic)))
            .slice(0, 5)
            .map((topic) => ({ topic: topic as string, language }));
          setRecentHistory(unique);
        }
      })
      .catch(() => {});
  }, [language]);

  const handleTopicSelect = (topic: string) => {
    navigate(`/content?topic=${encodeURIComponent(topic)}&lang=${language}`);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customTopic.trim()) {
      handleTopicSelect(customTopic.trim());
    }
  };

  const headingText = language === "hi" ? "स्वास्थ्य साथी" : language === "te" ? "హెల్త్ సాథీ" : "Health Saathi";
  const heroTitleText = language === "hi" ? "स्वास्थ्य जागरूकता एवं शिक्षा" : language === "te" ? "ఆరోగ్య అవగాహన మరియు విద్యా" : "Health Awareness & Education";
  const subtitleText = language === "hi" ? "कोई स्वास्थ्य विषय चुनें या अपना लिखें" : language === "te" ? "ఒక ఆరోగ్య అంశాన్ని ఎంచుకోండి లేదా మీది రాయండి" : "Choose a health topic below or search any health topic";
  const searchPlaceholder = language === "hi" ? "स्वास्थ्य विषय खोजें (जैसे: डेंग्यु, आहार, तनाव)..." : language === "te" ? "ఆరోగ్య అంశాన్ని శోధించండి..." : "Search any health topic (e.g. Dengue, Yoga, Mental Health)...";
  const goText = language === "hi" ? "जाएँ" : language === "te" ? "వెళ్ళు" : "Explore";

  return (
    <div className="min-h-screen bg-background flex flex-col selection:bg-emerald-500/20 selection:text-emerald-700">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md px-4 py-3.5 transition-all">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate("/")}>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-500/20">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-foreground flex items-center gap-1.5">
                {headingText}
              </h1>
              <p className="text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-semibold">
                AI & DB Powered
              </p>
            </div>
          </div>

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
      <main className="mx-auto w-full max-w-4xl px-4 py-10 flex-1">
        {/* Hero Section */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold mb-4 animate-fade-in">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Empowering Communities with Health Knowledge</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-foreground tracking-tight max-w-2xl mx-auto leading-tight">
            {heroTitleText}
          </h2>
          <p className="mt-3.5 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto">
            {subtitleText}
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleCustomSubmit} className="mb-4 max-w-2xl mx-auto">
          <div className="relative flex items-center gap-2 p-1.5 rounded-2xl bg-card border border-border/80 shadow-lg shadow-emerald-500/5 focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10 transition-all duration-300">
            <Search className="ml-3 h-5 w-5 text-muted-foreground flex-shrink-0" />
            <Input
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-12 border-0 bg-transparent text-sm sm:text-base focus-visible:ring-0 focus-visible:ring-offset-0 px-2 placeholder:text-muted-foreground/70"
            />
            <Button
              type="submit"
              size="lg"
              className="h-11 px-6 rounded-xl text-sm font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md shadow-emerald-600/20 transition-all hover:scale-[1.02] active:scale-95 gap-1.5"
              disabled={!customTopic.trim()}
            >
              <span>{goText}</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </form>

        {/* Recent Database Searches Chips */}
        {recentHistory.length > 0 && (
          <div className="mb-10 max-w-2xl mx-auto flex items-center justify-center gap-2 flex-wrap text-xs text-muted-foreground">
            <span className="flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
              <History className="h-3.5 w-3.5" /> Recent queries:
            </span>
            {recentHistory.map((item, idx) => (
              <button
                key={idx}
                onClick={() => handleTopicSelect(item.topic)}
                className="px-3 py-1 rounded-full bg-card border border-border/70 text-foreground/80 hover:bg-emerald-500/10 hover:border-emerald-500/30 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium transition-all shadow-2xs"
              >
                {item.topic}
              </button>
            ))}
          </div>
        )}

        {/* Preset Topics Grid */}
        <div className="mt-8">
          <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-5 text-center sm:text-left">
            Featured Health Topics
          </h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {HEALTH_TOPICS.map((topic) => (
              <Card
                key={topic.id}
                onClick={() => handleTopicSelect(topic.label)}
                className="group relative cursor-pointer overflow-hidden rounded-2xl border border-border/80 bg-card p-5 text-center transition-all duration-300 hover:border-emerald-500/40 hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-1 active:scale-95"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative z-10 flex flex-col items-center gap-3">
                  <span className="text-4xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6" role="img" aria-label={topic.label}>
                    {topic.icon}
                  </span>
                  <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors leading-tight">
                    {getTopicLabel(topic, language)}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </main>

      {/* Creator Footer */}
      <footer className="mt-16 border-t border-border/60 bg-card/60 backdrop-blur-md">
        <div className="mx-auto max-w-4xl px-4 py-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            {/* Creator Info */}
            <div className="flex items-center gap-4">
              <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600/20 via-teal-500/10 to-transparent p-0.5 shadow-md ring-2 ring-emerald-500/20">
                <img 
                  src="/raghu.png"
                  alt="Gaddam Raghava Hemanth"
                  className="h-full w-full object-cover rounded-[14px]"
                />
              </div>
              
              <div>
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  Platform Creator
                </p>
                <h3 className="text-base font-bold text-foreground">
                  Gaddam Raghava Hemanth
                </h3>
                <p className="text-xs text-muted-foreground">Health Awareness & AI Engineering</p>
              </div>
            </div>

            {/* Contact Links */}
            <div className="flex items-center gap-3">
              <a
                href="https://www.linkedin.com/in/gaddam-raghava-hemanth-3820862b1/"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2 rounded-full border border-border/80 bg-background px-4 py-2 text-xs font-semibold text-foreground shadow-sm transition-all hover:bg-emerald-600 hover:text-white hover:border-emerald-600 hover:shadow-md"
              >
                <Linkedin className="h-4 w-4 text-emerald-600 dark:text-emerald-400 group-hover:text-white transition-colors" />
                <span>LinkedIn</span>
              </a>
              
              <a
                href="mailto:gaddamraghava2@gmail.com"
                className="group flex items-center gap-2 rounded-full border border-border/80 bg-background px-4 py-2 text-xs font-semibold text-foreground shadow-sm transition-all hover:bg-emerald-600 hover:text-white hover:border-emerald-600 hover:shadow-md"
              >
                <Mail className="h-4 w-4 text-emerald-600 dark:text-emerald-400 group-hover:text-white transition-colors" />
                <span>Email</span>
              </a>
            </div>
          </div>
          
          {/* Decorative Divider & Copyright */}
          <div className="mt-6 pt-6 border-t border-border/40 text-center">
            <p className="text-xs text-muted-foreground font-medium">
              © {new Date().getFullYear()} Gaddam Raghava Hemanth. All rights reserved. • Health Saathi Database Edition
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;