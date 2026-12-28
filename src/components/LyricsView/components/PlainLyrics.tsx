import { LyricsSize, useSettingsStore } from "../../../stores/settingsStore";
import { PlainLyricsProps } from "../types";

const SIZE_CLASSES: Record<LyricsSize, string> = {
  compact: "text-(length:--text-base)",
  normal: "text-(length:--text-lg)",
  large: "text-2xl",
};

function looksLikeTtml(raw: string): boolean {
  const lower = raw.toLowerCase();
  return (
    (lower.includes("<tt") || lower.includes("http://www.w3.org/ns/ttml")) &&
    (lower.includes("</p>") || lower.includes("</tt:p>"))
  );
}

function parsePlainLyricsLines(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  if (looksLikeTtml(trimmed)) {
    const doc = new DOMParser().parseFromString(trimmed, "text/xml");
    const hasError = doc.getElementsByTagName("parsererror").length > 0;
    if (!hasError) {
      const paragraphs = Array.from(doc.getElementsByTagName("*")).filter(
        (el) => el.localName.toLowerCase() === "p"
      );
      if (paragraphs.length > 0) {
        return paragraphs
          .map((p) => (p.textContent ?? "").replace(/\s+/g, " ").trim())
          .filter(Boolean);
      }
    }
  }

  return trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => !/^\[(?:ti|ar|al|by|offset|length|re|ve):.*\]$/i.test(line))
    .map((line) => line.replace(/^\[\d{1,2}:\d{2}(?:\.\d{1,3})?\]\s*/g, ""));
}

export function PlainLyrics({ text }: PlainLyricsProps) {
  const lyricsSize = useSettingsStore((s) => s.lyricsSize);
  const lines = parsePlainLyricsLines(text);

  if (lines.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-(length:--text-sm) text-(--color-text-muted)">
        Lyrics not found
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-y-auto px-(--space-6) py-(--space-8)">
      <div
        className={`mx-auto max-w-2xl flex flex-col items-center text-center font-medium leading-relaxed text-(--color-text-primary) ${SIZE_CLASSES[lyricsSize]}`}
      >
        {lines.map((line, index) =>
          line === "" ? (
            <div key={`gap-${index}`} className="h-5" aria-hidden="true" />
          ) : (
            <p key={`line-${index}`} className="py-1">
              {line}
            </p>
          )
        )}
      </div>
    </div>
  );
}
