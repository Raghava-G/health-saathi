import { useState } from "react";
import { Share2, Copy, Check } from "lucide-react";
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
        language === "hi" ? "लिंक कॉपी हो गया!" : language === "te" ? "లింక్ కాపీ అయింది!" : "Link copied!"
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
        <Button variant="outline" size="lg" className="gap-2 text-accessible-sm">
          <Share2 className="h-5 w-5" />
          {shareLabel}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={handleWhatsApp} className="gap-2 text-accessible-sm cursor-pointer">
          <span className="text-lg">💬</span>
          WhatsApp
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleCopyLink} className="gap-2 text-accessible-sm cursor-pointer">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {language === "hi" ? "लिंक कॉपी करें" : language === "te" ? "లింక్ కాపీ చేయండి" : "Copy Link"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ShareButton;
