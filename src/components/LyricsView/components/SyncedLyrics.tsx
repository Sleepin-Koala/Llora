import { useEffect, useRef } from "react";
import { usePlayerStore } from "../../../stores/playerStore";
import { useSettingsStore } from "../../../stores/settingsStore";
import { SyncedLyricsProps } from "../types";
import { SIZE_CLASSES } from "./PlainLyrics";

const SCROLL_DURATION_MS = 550;

export function SyncedLyrics({ data }: SyncedLyricsProps) {
  const currentPositionMs = usePlayerStore((p) => p.current_time * 1000);
  const customColorsEnabled = useSettingsStore((s) => s.lyricsCustomColorsEnabled);
  const lyricsColors = useSettingsStore((s) => s.lyricsColors);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeLineRef = useRef<HTMLDivElement | null>(null); //// i forgot his purpose , but its for center the others lyris arround it


  const lyricsSize = useSettingsStore((s) => s.lyricsSize);



  let activeIdx = -1;
  for (let i = 0; i < data.length; i++) {
    const start = data[i].start_ms;
    if (start != null && start <= currentPositionMs) activeIdx = i;
  }

  function EasingScrollIntoView() {
    const container = containerRef.current;
    const activeEl = activeLineRef.current;
    if (!container || !activeEl) return;

    const startTop = container.scrollTop;
    const targetTop =
      activeEl.offsetTop - container.clientHeight / 2 + activeEl.clientHeight / 2;
    const distance = targetTop - startTop;
    if (Math.abs(distance) < 1) return;

    const startTime = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const progress = Math.min((now - startTime) / SCROLL_DURATION_MS, 1);
      // Cubic ease-out: glides fast at first, then settles gently in the center

      const eased = 1 - Math.pow(1 - progress, 3);
      container.scrollTop = startTop + distance * eased;

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }

  useEffect(() => {
    return EasingScrollIntoView();
  }, [activeIdx]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-y-auto px-(--space-6)"
    >
      <div className={`flex flex-col items-center gap-4 py-[42vh] ${SIZE_CLASSES[lyricsSize]} text-center font-bold`}>
        {data.map((line, index) => {
          const text = line.text ?? "";
          const isActive = index === activeIdx;
          const isEmptyBreak = text.trim() === "";
          const isBackground = Boolean(line.is_background);
          const distance = activeIdx >= 0 ? Math.abs(index - activeIdx) : index + 1;

          const blurClass = isActive
            ? `opacity-100 scale-105 ${customColorsEnabled ? "" : "text-(--color-text-primary)"}`
            : distance <= 2
              ? `opacity-55 scale-95 ${customColorsEnabled ? "" : "text-(--color-text-muted)"}`
              : `opacity-30 scale-95 blur-[0.6px] ${customColorsEnabled ? "" : "text-(--color-text-muted)"}`;

              
          const customColor = customColorsEnabled
            ? isActive
              ? lyricsColors.active
              : distance <= 2
                ? lyricsColors.near
                : lyricsColors.far
            : undefined;

          return (
            <div
              key={`${line.start_ms ?? "na"}-${index}`}
              ref={isActive ? activeLineRef : null}
              style={customColor ? { color: customColor } : undefined}
              className={`max-w-2xl transition-[transform,color] ease-out origin-center ${
                isBackground ? "text-lg font-medium italic" : ""
              } ${blurClass}`}
            >
              {isEmptyBreak ? (
                <span className="inline-flex items-center gap-2 py-1 text-(--color-accent)/80">
                  ♪♪♪
                </span>
              ) : isActive && line.words?.length ? (
                <span className="inline-flex flex-wrap justify-center gap-x-1.5">
                  {line.words.map((word, wIdx) => {
                    const lit =
                      word.start_ms != null && currentPositionMs >= word.start_ms;
                    return (
                      <span
                        key={`${word.start_ms ?? "w"}-${wIdx}`}
                        className={`transition-opacity duration-150 ${
                          lit ? "opacity-100" : "opacity-45"
                        }`}
                      >
                        {word.text ?? ""}
                      </span>
                    );
                  })}
                </span>
              ) : (
                text
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
