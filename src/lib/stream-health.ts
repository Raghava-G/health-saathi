import { Language, Level } from "./health-data";

export interface StreamHealthOptions {
  topic: string;
  language: Language;
  level: Level;
  onDelta: (text: string) => void;
  onDone: () => void;
  onError: (error: string) => void;
  onMetadata?: (meta: { cached: boolean }) => void;
  signal?: AbortSignal;
}

export async function streamHealthContent({
  topic,
  language,
  level,
  onDelta,
  onDone,
  onError,
  onMetadata,
  signal,
}: StreamHealthOptions) {
  const url = "http://localhost:3000/health-content";

  try {
    const resp = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ topic, language, level }),
      signal,
    });

    if (!resp.ok) {
      const data = await resp.json().catch(() => ({}));
      onError(data.error || "Failed to generate content.");
      return;
    }

    const data = await resp.json();

    if (onMetadata) {
      onMetadata({ cached: Boolean(data.cached) });
    }

    if (data.content) {
      onDelta(data.content);
    }

    onDone();
  } catch (e: any) {
    if (e.name === "AbortError") return;
    onError(e.message || "Something went wrong.");
  }
}
