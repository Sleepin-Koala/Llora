import { invoke } from "@tauri-apps/api/core";
import { LucideSidebarClose, Share2 } from "lucide-react";
import { MouseEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { usePlayerStore } from "../../stores/playerStore";
import { PlainLyrics } from "./components/PlainLyrics";
import { SyncedLyrics } from "./components/SyncedLyrics";
import { ShareLyricsWiew } from "./components/miniView/ShareLyricsView";
import {
  LyricsData,
  LyricsFrameProps,
  LyricsMode,
  LyricsSelectionData,
  LyricsTab,
} from "./types";

const TABS: { id: LyricsTab; label: string }[] = [
  { id: "synced", label: "Synced" },
  { id: "uslt", label: "USLT" },
];

export default function LyricsView() {
  const navigate = useNavigate();
  const current_track = usePlayerStore((p) => p.current_track);
  const [lyrics, setLyrics] = useState<LyricsData | null>(null);
  const [activeTab, setActiveTab] = useState<LyricsTab>("synced");
  const [currentLyricsMode, setCurrentLyricsMode] = useState<LyricsMode>("karaoke");
  const [lyricsSelectionMenu, setLyricsSelectionMenu] = useState<LyricsSelectionData | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadLyrics() {
      if (!current_track) {
        setLyrics(null);
        return;
      }
      const data = await invoke<LyricsData>("get_lyrics", {
        musicPath: current_track.file_path,
      });
      if (!cancelled) {
        setLyrics(data);
        setActiveTab(data.synced?.length ? "synced" : "uslt");
        setLyricsSelectionMenu(null);
      }
    }
    loadLyrics();
    return () => {
      cancelled = true;
    };
  }, [current_track]);

  const hasSynced = Boolean(lyrics?.synced?.length);
  const hasPlain = Boolean(lyrics?.plain?.trim());

  function handleLyricsSelect(e: MouseEvent<HTMLDivElement>) {
    const text = window.getSelection()?.toString().trim() ?? "";
    if (!text) {
      setLyricsSelectionMenu(null);
      return;
    }
    setLyricsSelectionMenu({ x: e.clientX, y: e.clientY, text });
  }

  return (
    <div className="flex flex-col w-full h-full">
      <div className="flex items-center justify-between p-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-(--radius-sm) bg-(--color-surface) border border-(--color-border-subtle)">
          
          
          {TABS.map((tab) => {
            const disabled = tab.id === "synced" ? !hasSynced : !hasPlain;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                type="button"
                disabled={disabled}
                onClick={() => setActiveTab(tab.id)}
                className={`px-(--space-3) py-1 rounded-(--radius-sm) text-(length:--text-xs) font-medium transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                  isActive
                    ? "bg-(--color-accent) text-(--color-accent-contrast)"
                    : "text-(--color-text-secondary) hover:text-(--color-text-primary)"
                }`}
              >
                {tab.label}
              </button>
            );
          })}


        </div>

        <LucideSidebarClose
          rotate={180}
          className="text-(--color-text-muted) hover:text-(--color-text-primary) cursor-pointer"
          onClick={() =>
            currentLyricsMode === "share"
              ? setCurrentLyricsMode("karaoke")
              : navigate(-1)
          }
        />
      </div>

      {currentLyricsMode === "karaoke" && (
        <div
          className="relative flex-1 flex flex-col items-center min-h-0 overflow-hidden"
          onMouseUp={handleLyricsSelect}
        >
          <LyricsFrame lyricsData={lyrics} activeTab={activeTab} />

          {lyricsSelectionMenu && (
            <button
              type="button"
              style={{ top: lyricsSelectionMenu.y, left: lyricsSelectionMenu.x }}
              onMouseUp={(e) => e.stopPropagation()}
              onClick={() => setCurrentLyricsMode("share")}
              className="fixed z-20 inline-flex items-center gap-(--space-2) px-(--space-3) py-(--space-2) rounded-(--radius-md) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-xs) font-medium text-(--color-text-primary) shadow-(--shadow-popover) hover:border-(--color-accent) hover:text-(--color-accent) transition-colors cursor-pointer"
            >
              <Share2 size={13} strokeWidth={1.8} aria-hidden="true" />
              Share this lyrics
            </button>
          )}
        </div>
      )}

      {currentLyricsMode === "share" && lyricsSelectionMenu && (
        <ShareLyricsWiew lyricsSelected={lyricsSelectionMenu.text} />
      )}
    </div>
  );
}

function LyricsFrame({ lyricsData, activeTab }: LyricsFrameProps) {

  if (!lyricsData || (!lyricsData.synced?.length && !lyricsData.plain?.trim())) {
    return (
      <div className="flex-1 flex items-center justify-center text-(length:--text-sm) text-(--color-text-muted)">
        Lyrics not found
      </div>
    );
  }
  if (activeTab === "synced" && lyricsData.synced?.length) {
    return <SyncedLyrics data={lyricsData.synced} />;
  }
  if (lyricsData.plain?.trim()) {
    return <PlainLyrics text={lyricsData.plain} />;
  }

}
