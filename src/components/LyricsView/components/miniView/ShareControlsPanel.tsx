import { Check, Copy, Download, Image as ImageIcon, Sparkles } from "lucide-react";
import { CARD_THEMES, CardThemePreset } from "./cardThemes";

export interface ShareControlsPanelProps {
  selectedTheme: CardThemePreset;
  onSelectTheme: (theme: CardThemePreset) => void;
  quote: string;
  onQuoteChange: (value: string) => void;
  showCover: boolean;
  onToggleCover: () => void;
  showBrand: boolean;
  onToggleBrand: () => void;
  exporting: boolean;
  exported: boolean;
  copied: boolean;
  onExportPng: () => void;
  onCopyText: () => void;
}

export function ShareControlsPanel({
  selectedTheme,
  onSelectTheme,
  quote,
  onQuoteChange,
  showCover,
  onToggleCover,
  showBrand,
  onToggleBrand,
  exporting,
  exported,
  copied,
  onExportPng,
  onCopyText,
}: ShareControlsPanelProps) {
  const pillClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 px-(--space-3) py-1.5 rounded-(--radius-full) text-(length:--text-xs) border transition-colors cursor-pointer ${
      active
        ? "bg-(--color-accent-soft) border-(--color-accent) text-(--color-accent)"
        : "bg-(--color-surface) border-(--color-border-subtle) text-(--color-text-secondary)"
    }`;

  return (
    <div className="flex flex-col gap-(--space-6)">
      <div>
        <h1 className="text-(length:--text-lg) font-medium text-(--color-text-primary)">
          Share Lyrics Card
        </h1>
        <p className="mt-(--space-1) text-(length:--text-xs) text-(--color-text-muted)">
          Pick a palette, tweak the quote, and export as an image.
        </p>
      </div>

      <div className="flex flex-col gap-(--space-2)">
        <span className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-text-muted)">
          Card Mood
        </span>
        <div className="flex flex-wrap gap-2">
          {CARD_THEMES.map((preset) => {
            const isSelected = preset.id === selectedTheme.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectTheme(preset)}
                title={preset.name}
                aria-label={preset.name}
                aria-pressed={isSelected}
                className={`w-9 h-9 rounded-full border-2 transition-transform cursor-pointer ${
                  isSelected
                    ? "border-(--color-accent) scale-110"
                    : "border-(--color-border) hover:scale-105"
                }`}
                style={{ background: `linear-gradient(135deg, ${preset.bgFrom}, ${preset.bgTo})` }}
              />
            );
          })}
        </div>
      </div>

      <label className="flex flex-col gap-(--space-2)">
        <span className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-text-muted)">
          Edit Quote
        </span>
        <textarea
          rows={4}
          value={quote}
          onChange={(e) => onQuoteChange(e.target.value)}
          className="w-full p-(--space-3) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle) text-(length:--text-sm) text-(--color-text-primary) outline-none focus:border-(--color-accent) resize-none"
        />
      </label>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onToggleCover} aria-pressed={showCover} className={pillClass(showCover)}>
          <ImageIcon size={13} aria-hidden="true" />
          Album Cover
        </button>
        <button type="button" onClick={onToggleBrand} aria-pressed={showBrand} className={pillClass(showBrand)}>
          <Sparkles size={13} aria-hidden="true" />
          Llora Badge
        </button>
      </div>

      <div className="flex items-center gap-(--space-3) pt-(--space-2)">
        <button
          type="button"
          onClick={onExportPng}
          disabled={exporting || !quote.trim()}
          className="flex-1 inline-flex items-center justify-center gap-2 h-10 px-(--space-4) rounded-(--radius-md) bg-(--color-accent) text-(--color-accent-contrast) text-(length:--text-sm) font-semibold hover:opacity-90 disabled:opacity-40 transition-opacity cursor-pointer"
        >
          {exported ? <Check size={15} /> : <Download size={15} />}
          {exported ? "Saved PNG!" : exporting ? "Rendering..." : "Export PNG"}
        </button>
        <button
          type="button"
          onClick={onCopyText}
          disabled={!quote.trim()}
          className="inline-flex items-center justify-center gap-2 h-10 px-(--space-4) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border) text-(length:--text-sm) text-(--color-text-primary) hover:bg-(--color-surface-hover) disabled:opacity-40 transition-colors cursor-pointer"
        >
          {copied ? <Check size={15} className="text-(--color-accent)" /> : <Copy size={15} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
