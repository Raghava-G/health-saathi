import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Linkedin, Mail, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { HEALTH_TOPICS, LANGUAGE_OPTIONS, Language, getTopicLabel } from "@/lib/health-data";
import DarkModeToggle from "@/components/DarkModeToggle";

const Index = () => {
  const [language, setLanguage] = useState<Language>("en");
  const [customTopic, setCustomTopic] = useState("");
  const navigate = useNavigate();

  const handleTopicSelect = (topic: string) => {
    navigate(`/content?topic=${encodeURIComponent(topic)}&lang=${language}`);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customTopic.trim()) {
      handleTopicSelect(customTopic.trim());
    }
  };

  const headingText = language === "hi" ? "स्वास्थ्य जागरूकता" : language === "te" ? "ఆరోగ్య అవగాహన" : "Health Awareness";
  const subtitleText = language === "hi" ? "कोई विषय चुनें या अपना लिखें" : language === "te" ? "ఒక అంశాన్ని ఎంచుకోండి లేదా మీది రాయండి" : "Choose a topic or type your own";
  const searchPlaceholder = language === "hi" ? "स्वास्थ्य विषय लिखें..." : language === "te" ? "ఆరోగ్య అంశం టైప్ చేయండి..." : "Type a health topic...";
  const goText = language === "hi" ? "जाएँ" : language === "te" ? "వెళ్ళు" : "Go";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-card px-4 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <h1 className="text-accessible-xl font-bold text-primary">🏥 {headingText}</h1>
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

      <main className="mx-auto w-full max-w-3xl px-4 py-8 flex-1">
        <p className="mb-6 text-center text-accessible-lg text-muted-foreground">{subtitleText}</p>

        <form onSubmit={handleCustomSubmit} className="mb-8 flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-14 pl-11 text-accessible-base"
            />
          </div>
          <Button type="submit" size="lg" className="h-14 px-8 text-accessible-base" disabled={!customTopic.trim()}>
            {goText}
          </Button>
        </form>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {HEALTH_TOPICS.map((topic) => (
            <Card
              key={topic.id}
              onClick={() => handleTopicSelect(topic.label)}
              className="flex cursor-pointer flex-col items-center gap-3 p-6 text-center transition-all hover:shadow-md hover:ring-2 hover:ring-primary/30 active:scale-[0.97]"
            >
              <span className="text-4xl" role="img" aria-label={topic.label}>
                {topic.icon}
              </span>
              <span className="text-accessible-base font-semibold leading-tight">
                {getTopicLabel(topic, language)}
              </span>
            </Card>
          ))}
        </div>
      </main>

      {/* Creator Footer */}
      <footer className="mt-12 border-t border-border bg-card/50 backdrop-blur-sm">
        <div className="mx-auto max-w-3xl px-4 py-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            {/* Creator Info */}
<div className="flex items-center gap-4">
  {/* Photo Circle */}
  <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 ring-2 ring-primary/30">
    <img 
      src="/raghu.png"  // or import the image
      alt="Gaddam Raghava Hemanth"
      className="h-full w-full object-cover"
    />
  </div>
  
  <div>
    <p className="text-sm font-medium text-muted-foreground">Created by</p>
    <h3 className="text-accessible-base font-bold text-foreground">
      Gaddam Raghava Hemanth
    </h3>
    <p className="text-xs text-muted-foreground">Health Awareness Platform</p>
  </div>
</div>

            {/* Contact Links */}
            <div className="flex items-center gap-3">
              <a
                href="https://www.linkedin.com/in/gaddam-raghava-hemanth-3820862b1/"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2 rounded-full bg-card px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-all hover:bg-primary hover:text-primary-foreground hover:shadow-md"
              >
                <Linkedin className="h-4 w-4" />
                <span className="hidden sm:inline">LinkedIn</span>
              </a>
              
              <a
                href="mailto:gaddamraghava2@gmail.com"
                className="group flex items-center gap-2 rounded-full bg-card px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-all hover:bg-primary hover:text-primary-foreground hover:shadow-md"
              >
                <Mail className="h-4 w-4" />
                <span className="hidden sm:inline">Email</span>
              </a>
            </div>
          </div>
          
          {/* Decorative Line & Copyright */}
          <div className="mt-4 text-center">
            <div className="mx-auto h-px w-24 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
            <p className="mt-3 text-xs text-muted-foreground">
              © {new Date().getFullYear()} Gaddam Raghava Hemanth. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;