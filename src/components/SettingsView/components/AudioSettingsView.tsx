import { Gauge, Sliders } from "lucide-react";
import { useSettingsStore } from "../../../stores/settingsStore";
import { usePlayerStore } from "../../../stores/playerStore";
import AudioPlayer from "../../../services/AudioPlayer";
import { AjustingType } from "../../../utils/ajustSound";
import { SettingSection } from "../../widgets/SettingSection";
import { SegmentedControl } from "../../widgets/SegmentedControl";

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5].map((id) => ({ id, label: `${id}x` }));

const VOLUME_CURVES: { id: AjustingType; label: string; desc: string }[] = [
  { id: "squared", label: "Squared", desc: "Smoother human-ear scaling at lower volumes." },
  { id: "linear", label: "Linear", desc: "Direct 1:1 raw slider-to-output percentage." },
];

export function AudioSettingsView() {
  const volumeCurve = useSettingsStore((s) => s.volumeCurve);
  const setVolumeCurve = useSettingsStore((s) => s.setVolumeCurve);
  const playbackSpeed = useSettingsStore((s) => s.playbackSpeed);
  const setPlaybackSpeed = useSettingsStore((s) => s.setPlaybackSpeed);

  return (
    <SettingSection id="audio-section-title" title="Audio Engine" icon={Sliders}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-(--space-4) p-(--space-4)">
        <div>
          <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">Volume curve</div>
          <div className="text-(length:--text-xs) text-(--color-text-muted)">
            {VOLUME_CURVES.find((c) => c.id === volumeCurve)?.desc}
          </div>
        </div>
        <SegmentedControl
          options={VOLUME_CURVES}
          value={volumeCurve}
          onChange={(curve) => {
            setVolumeCurve(curve);
            AudioPlayer.changeVolumeTo(usePlayerStore.getState().volume);
          }}
          className="self-start sm:self-auto"
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-(--space-4) p-(--space-4)">
        <div className="flex items-start gap-(--space-2)">
          <Gauge size={15} strokeWidth={1.6} className="text-(--color-text-muted) mt-0.5 flex-none" aria-hidden="true" />
          <div>
            <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">Playback speed</div>
            <div className="text-(length:--text-xs) text-(--color-text-muted)">Adjust how fast audio plays across all tracks.</div>
          </div>
        </div>
        <SegmentedControl
          options={SPEED_OPTIONS}
          value={playbackSpeed}
          mono
          onChange={(speed) => {
            setPlaybackSpeed(speed);
            AudioPlayer.changeSpeed(speed);
          }}
          className="self-start sm:self-auto"
        />
      </div>
    </SettingSection>
  );
}
