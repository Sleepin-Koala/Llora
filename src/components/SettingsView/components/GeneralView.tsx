import { useState } from "react";
import { FolderOpen, ListMusic, RefreshCw } from "lucide-react";
import { open } from "@tauri-apps/plugin-dialog";
import { TracksStore } from "../../../stores/music";
import { useSettingsStore } from "../../../stores/settingsStore";
import { DatabaseService } from "../../../services/database";
import { SettingSection } from "../../widgets/SettingSection";
import { ToggleRow } from "../../widgets/ToggleSwitch";
import { SegmentedControl } from "../../widgets/SegmentedControl";

type ThresholdOption = 50 | 70 | 90 | "custom";

const THRESHOLD_OPTIONS: { id: ThresholdOption; label: string }[] = [
  { id: 50, label: "50%" },
  { id: 70, label: "70%" },
  { id: 90, label: "90%" },
  { id: "custom", label: "Custom" },
];

export function GeneralView() {
  const updateMusics = TracksStore((s) => s.updateMusics);
  const trackCount = TracksStore((s) => s.musics.length);
  const s = useSettingsStore();
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runScan(targetPath: string) {
    setError(null);
    setIsScanning(true);
    try {
      updateMusics(await DatabaseService.scanFolder(targetPath));
    } catch (e) {
      setError(String(e));
    } finally {
      setIsScanning(false);
    }
  }

  async function handleChangeFolder() {
    const picked = await open({ directory: true, multiple: false });
    if (!picked) return;
    s.setMusicFolder(picked);
    await runScan(picked);
  }

  const thresholdValue: ThresholdOption = s.playCountThresholdCustom
    ? "custom"
    : ([50, 70, 90].includes(s.playCountThreshold) ? s.playCountThreshold : "custom") as ThresholdOption;

  return (
    <div className="flex flex-col gap-(--space-8)">
      <SettingSection id="library-folder-title" title="Music Library" icon={FolderOpen} divided={false}>
        <div className="p-(--space-4) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle) flex flex-col sm:flex-row sm:items-center justify-between gap-(--space-4)">
          <div className="min-w-0">
            <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">
              {s.musicFolder ?? "No folder selected"}
            </div>
            <div className="mt-(--space-1) font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
              {trackCount} {trackCount === 1 ? "track" : "tracks"} indexed
            </div>
            {error && <p className="mt-(--space-1) text-(length:--text-xs) text-(--color-danger)">{error}</p>}
          </div>
          <div className="flex items-center gap-(--space-2) flex-none">
            {s.musicFolder && (
              <button type="button" disabled={isScanning} onClick={() => runScan(s.musicFolder!)} className="inline-flex items-center gap-2 px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) hover:border-(--color-accent) disabled:opacity-50 cursor-pointer">
                <RefreshCw size={13} className={isScanning ? "animate-spin" : ""} aria-hidden="true" />
                {isScanning ? "Scanning..." : "Rescan"}
              </button>
            )}
            <button type="button" disabled={isScanning} onClick={handleChangeFolder} className="inline-flex items-center gap-2 px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-accent) text-(--color-accent-contrast) text-(length:--text-xs) font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer">
              <FolderOpen size={13} aria-hidden="true" />
              Change folder
            </button>
          </div>
        </div>
      </SettingSection>

      <SettingSection id="playback-behavior-title" title="Playback" icon={ListMusic}>
        <ToggleRow
          title="Queue full list on track click"
          description={s.queueListOnClick ? "Clicking a track queues the whole list starting from that track." : "Clicking a track plays only that single track."}
          checked={s.queueListOnClick}
          onToggle={s.toggleQueueListOnClick}
        />
        <ToggleRow
          title="Allow seeking on progress bar"
          description={s.allowProgressSeek ? "Drag or click the progress bar to jump to any timestamp." : "Progress bar is read-only; seeking is disabled."}
          checked={s.allowProgressSeek}
          onToggle={s.toggleAllowProgressSeek}
        />
        <ToggleRow
          title="Remember last track on launch"
          description="Restore the last played song in the player bar when opening Llora."
          checked={s.rememberLastTrack}
          onToggle={s.toggleRememberLastTrack}
        />
        <div className="flex flex-col gap-(--space-3) p-(--space-4)">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-(--space-3)">
            <div>
              <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">Play count threshold</div>
              <div className="text-(length:--text-xs) text-(--color-text-muted)">Minimum percentage listened before counting ({s.playCountThreshold}%).</div>
            </div>
            <SegmentedControl
              options={THRESHOLD_OPTIONS}
              value={thresholdValue}
              mono
              onChange={(val) => {
                if (val === "custom") {
                  s.setPlayCountThresholdCustom(true);
                } else {
                  s.setPlayCountThresholdCustom(false);
                  s.setPlayCountThreshold(val);
                }
              }}
            />
          </div>
          {s.playCountThresholdCustom && (
            <div className="flex items-center gap-(--space-3) pt-(--space-1)">
              <input type="range" min={10} max={95} step={5} value={s.playCountThreshold} onChange={(e) => s.setPlayCountThreshold(Number(e.target.value))} aria-label="Custom play count threshold percentage" className="flex-1 accent-(--color-accent) cursor-pointer" />
              <span className="w-11 text-right font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-accent)">{s.playCountThreshold}%</span>
            </div>
          )}
        </div>
      </SettingSection>
    </div>
  );
}
