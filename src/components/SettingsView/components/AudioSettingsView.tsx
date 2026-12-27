import { Gauge, Sliders } from "lucide-react";
import { useSettingsStore } from "../../../stores/settingsStore";
import { usePlayerStore } from "../../../stores/playerStore";
import AudioPlayer from "../../../services/AudioPlayer";
import { AjustingType } from "../../../utils/ajustSound";

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5];

const VOLUME_CURVES: { id: AjustingType; label: string; desc: string }[] = [
  {
    id: "squared",
    label: "Squared",
    desc: "Smoother human-ear scaling at lower volumes.",
  },
  {
    id: "linear",
    label: "Linear",
    desc: "Direct 1:1 raw slider-to-output percentage.",
  },
];

export function AudioSettingsView() {
  const volumeCurve = useSettingsStore((s) => s.volumeCurve);
  const setVolumeCurve = useSettingsStore((s) => s.setVolumeCurve);
  const playbackSpeed = useSettingsStore((s) => s.playbackSpeed);
  const setPlaybackSpeed = useSettingsStore((s) => s.setPlaybackSpeed);

  function handleCurveChange(curve: AjustingType) {
    setVolumeCurve(curve);
    AudioPlayer.changeVolumeTo(usePlayerStore.getState().volume);
  }

  function handleSpeedChange(speed: number) {
    setPlaybackSpeed(speed);
    AudioPlayer.changeSpeed(speed);
  }

  return (
    <section aria-labelledby="audio-section-title" className="flex flex-col gap-(--space-4)">
      <div className="flex items-center gap-(--space-2)">
        <Sliders size={16} strokeWidth={1.6} className="text-(--color-accent)" aria-hidden="true" />
        <h2
          id="audio-section-title"
          className="text-(length:--text-md) font-medium text-(--color-text-primary)"
        >
          Audio Engine
        </h2>
      </div>

      <div className="flex flex-col divide-y divide-(--color-border-subtle) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
        {/* Volume curve */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-(--space-4) p-(--space-4)">
          <div>
            <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">
              Volume curve
            </div>
            <div className="text-(length:--text-xs) text-(--color-text-muted)">
              {VOLUME_CURVES.find((c) => c.id === volumeCurve)?.desc}
            </div>
          </div>

          <div className="inline-flex p-0.5 rounded-(--radius-sm) bg-(--color-bg) border border-(--color-border-subtle) self-start sm:self-auto">
            {VOLUME_CURVES.map((curve) => {
              const active = volumeCurve === curve.id;
              return (
                <button
                  key={curve.id}
                  type="button"
                  onClick={() => handleCurveChange(curve.id)}
                  aria-pressed={active}
                  className={`px-(--space-3) py-1 rounded-(--radius-sm) text-(length:--text-xs) transition-colors cursor-pointer ${
                    active
                      ? "bg-(--color-surface-elevated) text-(--color-accent) font-medium"
                      : "text-(--color-text-muted) hover:text-(--color-text-primary)"
                  }`}
                >
                  {curve.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Playback speed */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-(--space-4) p-(--space-4)">
          <div className="flex items-start gap-(--space-2)">
            <Gauge size={15} strokeWidth={1.6} className="text-(--color-text-muted) mt-0.5 flex-none" aria-hidden="true" />
            <div>
              <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">
                Playback speed
              </div>
              <div className="text-(length:--text-xs) text-(--color-text-muted)">
                Adjust how fast audio plays across all tracks.
              </div>
            </div>
          </div>

          <div className="inline-flex p-0.5 rounded-(--radius-sm) bg-(--color-bg) border border-(--color-border-subtle) self-start sm:self-auto">
            {SPEED_OPTIONS.map((speed) => {
              const active = playbackSpeed === speed;
              return (
                <button
                  key={speed}
                  type="button"
                  onClick={() => handleSpeedChange(speed)}
                  aria-pressed={active}
                  className={`px-(--space-3) py-1 rounded-(--radius-sm) font-(family-name:--font-mono) text-(length:--text-xs) transition-colors cursor-pointer ${
                    active
                      ? "bg-(--color-surface-elevated) text-(--color-accent) font-medium"
                      : "text-(--color-text-muted) hover:text-(--color-text-primary)"
                  }`}
                >
                  {speed}x
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
