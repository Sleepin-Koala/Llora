import { useState } from "react";
import { FolderOpen, ListMusic, RefreshCw } from "lucide-react";
import { open } from "@tauri-apps/plugin-dialog";
import { invoke } from "@tauri-apps/api/core";
import { TracksStore } from "../../../stores/music";
import { useSettingsStore } from "../../../stores/settingsStore";
import { TrackItem } from "../../../types/Track";

export function GeneralView() {
  const updateMusics = TracksStore((s) => s.updateMusics);
  const trackCount = TracksStore((s) => s.musics.length);
  const folderPath = useSettingsStore((s) => s.musicFolder);
  const setFolderPath = useSettingsStore((s) => s.setMusicFolder);
  const queueListOnClick = useSettingsStore((s) => s.queueListOnClick);
  const toggleQueueListOnClick = useSettingsStore((s) => s.toggleQueueListOnClick);
  const allowProgressSeek = useSettingsStore((s) => s.allowProgressSeek);
  const toggleAllowProgressSeek = useSettingsStore((s) => s.toggleAllowProgressSeek);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runScan(targetPath: string) {
    setError(null);
    setIsScanning(true);
    try {
      const tracks = await invoke<TrackItem[]>("scan_folder", { path: targetPath });
      updateMusics(tracks);
    } catch (e) {
      setError(String(e));
    } finally {
      setIsScanning(false);
    }
  }

  async function handleChangeFolder() {
    const picked = await open({ directory: true, multiple: false });
    if (!picked) return;
    setFolderPath(picked);
    await runScan(picked);
  }

  return (
    <div className="flex flex-col gap-(--space-8)">
      <section aria-labelledby="library-folder-title" className="flex flex-col gap-(--space-4)">
      <div className="flex items-center gap-(--space-2)">
        <FolderOpen size={16} strokeWidth={1.6} className="text-(--color-accent)" aria-hidden="true" />
        <h2
          id="library-folder-title"
          className="text-(length:--text-md) font-medium text-(--color-text-primary)"
        >
          Music Library
        </h2>
      </div>

      <div className="p-(--space-4) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle) flex flex-col sm:flex-row sm:items-center justify-between gap-(--space-4)">
        <div className="min-w-0">
          <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">
            {folderPath ?? "No folder selected"}
          </div>
          <div className="mt-(--space-1) font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
            {trackCount} {trackCount === 1 ? "track" : "tracks"} indexed
          </div>
          {error && (
            <p className="mt-(--space-1) text-(length:--text-xs) text-(--color-danger)">
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center gap-(--space-2) flex-none">
          {folderPath && (
            <button
              type="button"
              disabled={isScanning}
              onClick={() => runScan(folderPath)}
              className="inline-flex items-center gap-2 px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) hover:border-(--color-accent) disabled:opacity-50 transition-colors cursor-pointer"
            >
              <RefreshCw size={13} className={isScanning ? "animate-spin" : ""} aria-hidden="true" />
              {isScanning ? "Scanning..." : "Rescan"}
            </button>
          )}

          <button
            type="button"
            disabled={isScanning}
            onClick={handleChangeFolder}
            className="inline-flex items-center gap-2 px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-accent) text-(--color-accent-contrast) text-(length:--text-xs) font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
          >
            <FolderOpen size={13} aria-hidden="true" />
            Change folder
          </button>
        </div>
      </div>
    </section>

      <section aria-labelledby="playback-behavior-title" className="flex flex-col gap-(--space-4)">
        <div className="flex items-center gap-(--space-2)">
          <ListMusic size={16} strokeWidth={1.6} className="text-(--color-accent)" aria-hidden="true" />
          <h2
            id="playback-behavior-title"
            className="text-(length:--text-md) font-medium text-(--color-text-primary)"
          >
            Playback
          </h2>
        </div>

        <div className="divide-y divide-(--color-border-subtle) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
          <div className="flex items-center justify-between gap-(--space-4) p-(--space-4)">
            <div>
              <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">
                Queue full list on track click
              </div>
              <div className="text-(length:--text-xs) text-(--color-text-muted)">
                {queueListOnClick
                  ? "Clicking a track in your library or playlist queues the whole list starting from that track."
                  : "Clicking a track plays only that single track."}
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={queueListOnClick}
              onClick={toggleQueueListOnClick}
              className={`relative w-10 h-5.5 rounded-full transition-colors cursor-pointer ${
                queueListOnClick
                  ? "bg-(--color-accent)"
                  : "bg-(--color-surface-elevated) border border-(--color-border)"
              }`}
            >
              <span
                className={`block w-4 h-4 rounded-full bg-(--color-text-primary) transition-transform ${
                  queueListOnClick ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-(--space-4) p-(--space-4)">
            <div>
              <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">
                Allow seeking on progress bar
              </div>
              <div className="text-(length:--text-xs) text-(--color-text-muted)">
                {allowProgressSeek
                  ? "Drag or click the progress bar to jump to any timestamp."
                  : "Progress bar is read-only; seeking is disabled."}
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={allowProgressSeek}
              onClick={toggleAllowProgressSeek}
              className={`relative w-10 h-5.5 rounded-full transition-colors cursor-pointer ${
                allowProgressSeek
                  ? "bg-(--color-accent)"
                  : "bg-(--color-surface-elevated) border border-(--color-border)"
              }`}
            >
              <span
                className={`block w-4 h-4 rounded-full bg-(--color-text-primary) transition-transform ${
                  allowProgressSeek ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
