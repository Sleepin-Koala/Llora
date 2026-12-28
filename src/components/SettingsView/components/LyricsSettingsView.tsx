import { MicVocal, RotateCcw } from "lucide-react";
import { LyricsSize, useSettingsStore } from "../../../stores/settingsStore";
import { ColorPicker } from "./ColorPicker";
import { LyricsPriorityRow } from "./LyricsPriorityRow";
import { SettingSection } from "../../widgets/SettingSection";
import { ToggleRow, ToggleSwitch } from "../../widgets/ToggleSwitch";
import { SegmentedControl } from "../../widgets/SegmentedControl";

const SIZE_OPTIONS: { id: LyricsSize; label: string }[] = [
  { id: "compact", label: "Compact" },
  { id: "normal", label: "Normal" },
  { id: "large", label: "Large" },
];

export function LyricsSettingsView() {
  const s = useSettingsStore();

  return (
    <SettingSection id="lyrics-section-title" title="Synced Lyrics" icon={MicVocal}>
      <ToggleRow
        title="Auto-scroll active line"
        description="Smoothly center the current line as playback advances."
        checked={s.lyricsAutoScroll}
        onToggle={s.toggleLyricsAutoScroll}
      />
      <ToggleRow
        title="Focus fade & blur"
        description="Softly dim and blur lines further away from the active lyric."
        checked={s.lyricsFocusBlur}
        onToggle={s.toggleLyricsFocusBlur}
      />

      <div className="flex items-center justify-between gap-(--space-4) p-(--space-4)">
        <div>
          <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">Text scale</div>
          <div className="text-(length:--text-xs) text-(--color-text-muted)">Choose how large lyrics appear in karaoke mode.</div>
        </div>
        <SegmentedControl options={SIZE_OPTIONS} value={s.lyricsSize} onChange={s.setLyricsSize} />
      </div>

      <LyricsPriorityRow />

      <div className="flex items-center justify-between gap-(--space-4) p-(--space-4)">
        <div>
          <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">Custom lyric colors</div>
          <div className="text-(length:--text-xs) text-(--color-text-muted)">
            {s.lyricsCustomColorsEnabled
              ? "Using your custom colors for active, nearby, and distant lines."
              : "Using the current theme's default text colors."}
          </div>
        </div>
        <div className="flex items-center gap-(--space-3)">
          {s.lyricsCustomColorsEnabled && (
            <button
              type="button"
              onClick={s.resetLyricsColors}
              className="inline-flex items-center gap-1.5 px-(--space-2) py-1 rounded-(--radius-sm) text-(length:--text-xs) text-(--color-text-muted) hover:text-(--color-text-primary) hover:bg-(--color-surface-hover) cursor-pointer"
            >
              <RotateCcw size={12} aria-hidden="true" />
              Reset
            </button>
          )}
          <ToggleSwitch checked={s.lyricsCustomColorsEnabled} onChange={s.toggleLyricsCustomColors} ariaLabel="Custom lyric colors" />
        </div>
      </div>

      {s.lyricsCustomColorsEnabled && (
        <>
          <ColorPicker label="Active line" description="Color of the lyric currently being sung." value={s.lyricsColors.active} onChange={(c) => s.setLyricsColor("active", c)} />
          <ColorPicker label="Nearby lines" description="Color of lines within 2 steps of the active lyric." value={s.lyricsColors.near} onChange={(c) => s.setLyricsColor("near", c)} />
          <ColorPicker label="Distant lines" description="Color of lines further away from the active lyric." value={s.lyricsColors.far} onChange={(c) => s.setLyricsColor("far", c)} />
        </>
      )}
    </SettingSection>
  );
}
