import { useState } from "react";
import { Share2, Copy, Check, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/sonner";

interface ShareButtonProps {
  topic: string;
  language: string;
}

const ShareButton = ({ topic, language }: ShareButtonProps) => {
  const [copied, setCopied] = useState(false);

  const shareUrl = window.location.href;
  const shareText =
    language === "hi"
      ? `${topic} के बारे में स्वास्थ्य जागरूकता पढ़ें`
      : language === "te"
        ? `${topic} గురించి ఆరోగ్య అవగాహన చదవండి`
        : `Read health awareness about ${topic}`;

  const handleWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(shareText + "\n" + shareUrl)}`;
    window.open(url, "_blank");
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success(
        language === "hi" ? "लिंक कॉपी हो गया!" : language === "te" ? "లింక్ కాపీ అయింది!" : "Link copied to clipboard!"
      );
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link");
    }
  };

  const shareLabel =
    language === "hi" ? "साझा करें" : language === "te" ? "షేర్ చేయండి" : "Share";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 h-9 px-3.5 rounded-full border-border/80 bg-background/80 hover:bg-accent/50 shadow-sm transition-all hover:scale-105 active:scale-95"
        >
          <Share2 className="h-4 w-4 text-primary" />
          <span className="font-medium text-xs sm:text-sm">{shareLabel}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 p-1.5 rounded-xl shadow-lg border-border/80 glass-panel">
        <DropdownMenuItem
          onClick={handleWhatsApp}
          className="gap-2.5 px-3 py-2 text-sm rounded-lg cursor-pointer hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium"
        >
          <MessageSquare className="h-4 w-4 text-emerald-500" />
          <span>WhatsApp</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={handleCopyLink}
          className="gap-2.5 px-3 py-2 text-sm rounded-lg cursor-pointer hover:bg-primary/10 hover:text-primary font-medium"
        >
          {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4 text-muted-foreground" />}
          <span>{language === "hi" ? "लिंक कॉपी करें" : language === "te" ? "లింక్ కాపీ చేయండి" : "Copy Link"}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ShareButton;
