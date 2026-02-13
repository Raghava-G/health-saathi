export type Language = "en" | "hi" | "te";
export type Level = "1" | "2" | "3";

export interface HealthTopic {
  id: string;
  label: string;
  labelHi: string;
  labelTe: string;
  icon: string;
}

export const HEALTH_TOPICS: HealthTopic[] = [
  { id: "diabetes", label: "Diabetes", labelHi: "मधुमेह", labelTe: "మధుమేహం", icon: "🩸" },
  { id: "blood-pressure", label: "Blood Pressure", labelHi: "रक्तचाप", labelTe: "రక్తపోటు", icon: "❤️" },
  { id: "heart-health", label: "Heart Health", labelHi: "हृदय स्वास्थ्य", labelTe: "గుండె ఆరోగ్యం", icon: "💓" },
  { id: "eye-care", label: "Eye Care", labelHi: "आँखों की देखभाल", labelTe: "కంటి సంరక్షణ", icon: "👁️" },
  { id: "nutrition", label: "Nutrition", labelHi: "पोषण", labelTe: "పోషణ", icon: "🥗" },
  { id: "hydration", label: "Hydration", labelHi: "जलयोजन", labelTe: "నీటి తీసుకోవడం", icon: "💧" },
  { id: "sleep", label: "Sleep", labelHi: "नींद", labelTe: "నిద్ర", icon: "😴" },
  { id: "mental-health", label: "Mental Health", labelHi: "मानसिक स्वास्थ्य", labelTe: "మానసిక ఆరోగ్యం", icon: "🧠" },
];

export const LANGUAGE_OPTIONS = [
  { value: "en" as Language, label: "English", native: "English" },
  { value: "hi" as Language, label: "Hindi", native: "हिन्दी" },
  { value: "te" as Language, label: "Telugu", native: "తెలుగు" },
];

export const LEVEL_OPTIONS = [
  { value: "1" as Level, label: "Simple", description: "Very easy to understand" },
  { value: "2" as Level, label: "Normal", description: "Clear explanation" },
  { value: "3" as Level, label: "Detailed", description: "More information" },
];

export function getTopicLabel(topic: HealthTopic, language: Language): string {
  switch (language) {
    case "hi": return topic.labelHi;
    case "te": return topic.labelTe;
    default: return topic.label;
  }
}
