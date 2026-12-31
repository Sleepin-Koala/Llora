import { ArrowDown, ArrowUp, RotateCcw } from "lucide-react";
import {
  DEFAULT_LYRICS_PRIORITY,
  useSettingsStore,
} from "../../../stores/settingsStore";
import { LyricsSource } from "../../../types/type";

const SOURCE_META: Record<LyricsSource, { label: string; hint: string }> = {
  ttml: { label: "TTML", hint: "Rich XML timed lyrics" },
  sylt: { label: "SYLT", hint: "Embedded MP3 binary sync" },
  uslt: { label: "USLT", hint: "LRC or plain embedded text" },
};

export function LyricsPriorityRow() {
  const priority = useSettingsStore((s) => s.lyricsPriority ?? DEFAULT_LYRICS_PRIORITY);
  const setPriority = useSettingsStore((s) => s.setLyricsPriority);

  const isDefault = priority.every((src, i) => src === DEFAULT_LYRICS_PRIORITY[i]);

  function move(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= priority.length) return;
    const next = [...priority];
    [next[index], next[target]] = [next[target], next[index]];
    setPriority(next);
  }

  return (
    <div className="flex flex-col gap-(--space-3) p-(--space-4)">
      <div className="flex items-start justify-between gap-(--space-4)">
        <div>
          <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">
            Lyrics source priority
          </div>
          <div className="text-(length:--text-xs) text-(--color-text-muted)">
            Preferred order when a song contains multiple lyric formats.
          </div>
        </div>
        {!isDefault && (
          <button
            type="button"
            onClick={() => setPriority([...DEFAULT_LYRICS_PRIORITY])}
            className="inline-flex items-center gap-1.5 px-(--space-2) py-1 rounded-(--radius-sm) text-(length:--text-xs) text-(--color-text-muted) hover:text-(--color-text-primary) hover:bg-(--color-surface-hover) cursor-pointer"
          >
            <RotateCcw size={12} aria-hidden="true" />
            Reset
          </button>
        )}
      </div>

      <ol className="flex flex-col gap-(--space-2)">
        {priority.map((source, index) => {
          const meta = SOURCE_META[source];
          return (
            <li
              key={source}
              className="flex items-center justify-between gap-(--space-3) px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-bg) border border-(--color-border-subtle)"
            >
              <div className="flex items-center gap-(--space-3) min-w-0">
                <span className="font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-accent) w-4">
                  {index + 1}.
                </span>
                <span className="font-(family-name:--font-mono) text-(length:--text-xs) font-semibold text-(--color-text-primary)">
                  {meta.label}
                </span>
                <span className="truncate text-(length:--text-xs) text-(--color-text-muted)">
                  {meta.hint}
                </span>
              </div>
              <div className="flex items-center gap-1 flex-none">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  aria-label={`Move ${meta.label} up`}
                  className="p-1 rounded-(--radius-sm) text-(--color-text-muted) hover:text-(--color-text-primary) hover:bg-(--color-surface-hover) disabled:opacity-30 disabled:cursor-default cursor-pointer"
                >
                  <ArrowUp size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === priority.length - 1}
                  aria-label={`Move ${meta.label} down`}
                  className="p-1 rounded-(--radius-sm) text-(--color-text-muted) hover:text-(--color-text-primary) hover:bg-(--color-surface-hover) disabled:opacity-30 disabled:cursor-default cursor-pointer"
                >
                  <ArrowDown size={14} aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
