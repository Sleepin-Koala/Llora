import { useState } from "react";
import { save } from "@tauri-apps/plugin-dialog";
import { usePlayerStore } from "../../../../stores/playerStore";
import { ShareLyricsViewProps } from "../../types";
import { exportCanvasToPng } from "../../../../utils/exportCanvasToPng";
import { CARD_THEMES, CardThemePreset } from "./cardThemes";
import { exportCardToCanvas } from "./exportCardToCanvas";
import { ShareLyricsCard } from "./shareLyricsCard";
import { ShareControlsPanel } from "./ShareControlsPanel";

export function ShareLyricsWiew({ lyricsSelected }: ShareLyricsViewProps) {
  const currentTrack = usePlayerStore((s) => s.current_track);

  const [quote, setQuote] = useState(lyricsSelected);
  const [selectedTheme, setSelectedTheme] = useState<CardThemePreset>(CARD_THEMES[0]);
  const [showCover, setShowCover] = useState(true);
  const [showBrand, setShowBrand] = useState(true);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exported, setExported] = useState(false);

  async function handleCopyText() {
    const caption = currentTrack
      ? `"${quote}"\n— ${currentTrack.title} · ${currentTrack.artist}`
      : quote;
    await navigator.clipboard.writeText(caption);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  async function handleExportPng() {
    setExporting(true);
    try {
      const canvas = await exportCardToCanvas({
        track: currentTrack,
        lyrics: quote,
        theme: selectedTheme,
        showCover,
        showBrand,
      });

      const safeName = (currentTrack?.title ?? "lyrics")
        .toLowerCase()
        .replace(/[^a-z0-9]+/gi, "-");

      const filePath = await save({
        defaultPath: `${safeName}.png`,
        filters: [{ name: "PNG Image", extensions: ["png"] }],
      });

      if (!filePath) return;

      exportCanvasToPng(canvas, filePath);
      setExported(true);
      setTimeout(() => setExported(false), 2000);
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-(--space-6) py-(--space-4)">
      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-(--space-8) items-center">
        <div className="flex flex-col items-center justify-center p-(--space-6) rounded-(--radius-lg) bg-(--color-surface) border border-(--color-border-subtle)">
          <ShareLyricsCard
            track={currentTrack}
            lyrics={quote}
            theme={selectedTheme}
            showCover={showCover}
            showBrand={showBrand}
          />
        </div>

        <ShareControlsPanel
          selectedTheme={selectedTheme}
          onSelectTheme={setSelectedTheme}
          quote={quote}
          onQuoteChange={setQuote}
          showCover={showCover}
          onToggleCover={() => setShowCover((v) => !v)}
          showBrand={showBrand}
          onToggleBrand={() => setShowBrand((v) => !v)}
          exporting={exporting}
          exported={exported}
          copied={copied}
          onExportPng={handleExportPng}
          onCopyText={handleCopyText}
        />
      </div>
    </div>
  );
}
