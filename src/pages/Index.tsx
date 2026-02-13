import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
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
    <div className="min-h-screen bg-background">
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

      <main className="mx-auto max-w-3xl px-4 py-8">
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
    </div>
  );
};

export default Index;
