import { MicVocal, RotateCcw } from "lucide-react";
import { LyricsSize, useSettingsStore } from "../../../stores/settingsStore";
import { ColorPicker } from "./ColorPicker";

export function LyricsSettingsView() {
  const autoScroll = useSettingsStore((s) => s.lyricsAutoScroll);
  const toggleAutoScroll = useSettingsStore((s) => s.toggleLyricsAutoScroll);
  const focusBlur = useSettingsStore((s) => s.lyricsFocusBlur);
  const toggleFocusBlur = useSettingsStore((s) => s.toggleLyricsFocusBlur);
  const lyricsSize = useSettingsStore((s) => s.lyricsSize);
  const updateSize = useSettingsStore((s) => s.setLyricsSize);
  const customColorsEnabled = useSettingsStore((s) => s.lyricsCustomColorsEnabled);
  const toggleCustomColors = useSettingsStore((s) => s.toggleLyricsCustomColors);
  const lyricsColors = useSettingsStore((s) => s.lyricsColors);
  const setLyricsColor = useSettingsStore((s) => s.setLyricsColor);
  const resetLyricsColors = useSettingsStore((s) => s.resetLyricsColors);

  return (
    <section aria-labelledby="lyrics-section-title" className="flex flex-col gap-(--space-4)">
      <div className="flex items-center gap-(--space-2)">
        <MicVocal size={16} strokeWidth={1.6} className="text-(--color-accent)" aria-hidden="true" />
        <h2
          id="lyrics-section-title"
          className="text-(length:--text-md) font-medium text-(--color-text-primary)"
        >
          Synced Lyrics
        </h2>
      </div>

      <div className="flex flex-col divide-y divide-(--color-border-subtle) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
        {/* Auto-scroll toggle */}
        <div className="flex items-center justify-between gap-(--space-4) p-(--space-4)">
          <div>
            <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">
              Auto-scroll active line
            </div>
            <div className="text-(length:--text-xs) text-(--color-text-muted)">
              Smoothly center the current line as playback advances.
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={autoScroll}
            onClick={toggleAutoScroll}
            className={`relative w-10 h-5.5 rounded-full transition-colors cursor-pointer ${
              autoScroll ? "bg-(--color-accent)" : "bg-(--color-surface-elevated) border border-(--color-border)"
            }`}
          >
            <span
              className={`block w-4 h-4 rounded-full bg-(--color-text-primary) transition-transform ${
                autoScroll ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>

        {/* Focus blur toggle */}
        <div className="flex items-center justify-between gap-(--space-4) p-(--space-4)">
          <div>
            <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">
              Focus fade &amp; blur
            </div>
            <div className="text-(length:--text-xs) text-(--color-text-muted)">
              Softly dim and blur lines further away from the active lyric.
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={focusBlur}
            onClick={toggleFocusBlur}
            className={`relative w-10 h-5.5 rounded-full transition-colors cursor-pointer ${
              focusBlur ? "bg-(--color-accent)" : "bg-(--color-surface-elevated) border border-(--color-border)"
            }`}
          >
            <span
              className={`block w-4 h-4 rounded-full bg-(--color-text-primary) transition-transform ${
                focusBlur ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>

        {/* Lyrics text size */}
        <div className="flex items-center justify-between gap-(--space-4) p-(--space-4)">
          <div>
            <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">
              Text scale
            </div>
            <div className="text-(length:--text-xs) text-(--color-text-muted)">
              Choose how large lyrics appear in karaoke mode.
            </div>
          </div>
          <div className="inline-flex p-0.5 rounded-(--radius-sm) bg-(--color-bg) border border-(--color-border-subtle)">
            {(["compact", "normal", "large"] as LyricsSize[]).map((size) => {
              const active = lyricsSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => updateSize(size)}
                  aria-pressed={active}
                  className={`px-(--space-3) py-1 rounded-(--radius-sm) text-(length:--text-xs) capitalize transition-colors cursor-pointer ${
                    active
                      ? "bg-(--color-surface-elevated) text-(--color-accent) font-medium"
                      : "text-(--color-text-muted) hover:text-(--color-text-primary)"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom lyric colors toggle */}
        <div className="flex items-center justify-between gap-(--space-4) p-(--space-4)">
          <div>
            <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">
              Custom lyric colors
            </div>
            <div className="text-(length:--text-xs) text-(--color-text-muted)">
              {customColorsEnabled
                ? "Using your custom colors for active, nearby, and distant lines."
                : "Using the current theme's default text colors."}
            </div>
          </div>
          <div className="flex items-center gap-(--space-3)">
            {customColorsEnabled && (
              <button
                type="button"
                onClick={resetLyricsColors}
                className="inline-flex items-center gap-1.5 px-(--space-2) py-1 rounded-(--radius-sm) text-(length:--text-xs) text-(--color-text-muted) hover:text-(--color-text-primary) hover:bg-(--color-surface-hover) transition-colors cursor-pointer"
              >
                <RotateCcw size={12} aria-hidden="true" />
                Reset
              </button>
            )}
            <button
              type="button"
              role="switch"
              aria-checked={customColorsEnabled}
              onClick={toggleCustomColors}
              className={`relative w-10 h-5.5 rounded-full transition-colors cursor-pointer ${
                customColorsEnabled
                  ? "bg-(--color-accent)"
                  : "bg-(--color-surface-elevated) border border-(--color-border)"
              }`}
            >
              <span
                className={`block w-4 h-4 rounded-full bg-(--color-text-primary) transition-transform ${
                  customColorsEnabled ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
        </div>

        {customColorsEnabled && (
          <>
            <ColorPicker
              label="Active line"
              description="Color of the lyric currently being sung."
              value={lyricsColors.active}
              onChange={(color) => setLyricsColor("active", color)}
            />
            <ColorPicker
              label="Nearby lines"
              description="Color of lines within 2 steps of the active lyric."
              value={lyricsColors.near}
              onChange={(color) => setLyricsColor("near", color)}
            />
            <ColorPicker
              label="Distant lines"
              description="Color of lines further away from the active lyric."
              value={lyricsColors.far}
              onChange={(color) => setLyricsColor("far", color)}
            />
          </>
        )}
      </div>
    </section>
  );
}
