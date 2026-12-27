import { TracksStore } from '../../../stores/music';
import { usePlayerStore } from '../../../stores/playerStore';
import { useSettingsStore } from '../../../stores/settingsStore';
import { TrackRow } from './components/TrackRow';
import { TrackTableProps } from './types/types';
import { invoke } from '@tauri-apps/api/core';
import { Loader2, FolderOpen, ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { TrackItem } from '../../../types/Track';
import { open } from "@tauri-apps/plugin-dialog";
import AudioPlayer from '../../../services/AudioPlayer';

type SortKey = "title" | "artist" | "album" | "duration_secs";
type SortDirection = "asc" | "desc";

const SORTABLE_COLUMNS: { key: SortKey; label: string; className?: string; alignRight?: boolean }[] = [
  { key: "title", label: "Title", className: "pl-2" },
  { key: "artist", label: "Artist" },
  { key: "album", label: "Album", className: "hidden md:table-cell" },
  { key: "duration_secs", label: "Duration", className: "text-right pr-4", alignRight: true },
];

function TrackTable({
  tracks,
  onOpenOptions = () => { },
}: TrackTableProps) {

  const currentTrack = usePlayerStore((p) => p.current_track);
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>("asc");

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  const sortedTracks = useMemo(() => {
    if (!sortKey) return tracks;

    const factor = sortDir === "asc" ? 1 : -1;
    return [...tracks].sort((a, b) => {
      if (sortKey === "duration_secs") {
        return (a.duration_secs - b.duration_secs) * factor;
      }
      const valA = (a[sortKey] ?? "").toString();
      const valB = (b[sortKey] ?? "").toString();
      return valA.localeCompare(valB, undefined, { sensitivity: "base" }) * factor;
    });
  }, [tracks, sortKey, sortDir]);

  return (
    <div className="flex-1 overflow-y-auto mt-(--space-2) pr-1 scroll-smooth select-none relative z-10">
      <table className="w-full border-collapse text-left">
        <thead className="sticky top-0 z-20 bg-(--color-bg)/95 backdrop-blur-sm font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted) uppercase tracking-(--tracking-wider)">
          <tr className="h-9 border-b border-(--color-border-subtle)">
            <th className="w-12 font-normal" scope="col"></th>
            {SORTABLE_COLUMNS.map(({ key, label, className = "", alignRight }) => {
              const isActive = sortKey === key;
              return (
                <th
                  key={key}
                  className={`font-normal ${className}`}
                  scope="col"
                  aria-sort={isActive ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                >
                  <button
                    type="button"
                    onClick={() => handleSort(key)}
                    className={`group inline-flex items-center gap-1.5 py-1 transition-colors cursor-pointer ${
                      alignRight ? "flex-row-reverse ml-auto" : ""
                    } ${
                      isActive
                        ? "text-(--color-accent)"
                        : "hover:text-(--color-text-primary)"
                    }`}
                  >
                    <span>{label}</span>
                    {isActive ? (
                      sortDir === "asc" ? (
                        <ArrowUp size={12} aria-hidden="true" />
                      ) : (
                        <ArrowDown size={12} aria-hidden="true" />
                      )
                    ) : (
                      <ArrowUpDown
                        size={12}
                        className="opacity-0 group-hover:opacity-60 transition-opacity"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </th>
              );
            })}
            <th className="w-20 font-normal" scope="col"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-(--color-border-subtle) text-(length:--text-base)">
          {sortedTracks.map((track) => (
            <TrackRow
              key={track.id}
              track={track}
              isActive={currentTrack?.id === track.id}
              onPlay={(clicked) => AudioPlayer.handleTrackClick(clicked, sortedTracks)}
              onOpenOptions={onOpenOptions}
            />
          ))}
        </tbody>
      </table>
    </div>
  );

}



export default function LibraryView() {
  const tracks = TracksStore((p) => p.musics);
  const updateMusics = TracksStore((p) => p.updateMusics);


  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);


  const scanPath = async (folderPath: string) => {
    setError(null);
    setIsLoading(true);
    try {
      const listTracks = await invoke<TrackItem[]>('scan_folder', { path: folderPath });
      updateMusics(listTracks);
    } catch (e) {
      setError(String(e));
    } finally {
      setIsLoading(false);
    }
  };


  const savedPath = useSettingsStore((s) => s.musicFolder);
  const setMusicFolder = useSettingsStore((s) => s.setMusicFolder);

  useEffect(() => {
    if (savedPath && tracks.length === 0) {
      scanPath(savedPath);
    }
  }, []);


  const handlePickFolder = async () => {
    setError(null);
    try {
      const path = await open({ directory: true, multiple: false });
      if (path) {
        setMusicFolder(path);
        await scanPath(path);
      }
    } catch (e) {
      setError(String(e));
    }
  };



  if (isLoading) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-(--space-4)">
        <Loader2
          size={36}
          strokeWidth={1.6}
          className="animate-spin text-(--color-accent)"
          aria-hidden="true"
        />
        <p className="text-sm font-500 text-(--color-text-primary)">
          Scan du dossier musical en cours...
        </p>
      </div>
    );
  }
  if (tracks.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-(--space-6)">
        <button
          type="button"
          onClick={handlePickFolder}
          aria-label="Choisir le dossier de musique"
          className="flex items-center justify-center w-24 h-24 rounded-md text-(--color-text-secondary) bg-(--color-surface) border border-solid border-[var(--color-border-subtle)] transition-colors duration-200 ease-in-out hover:text-[var(--color-accent)] hover:border-[var(--color-accent)]"
        >
          <FolderOpen size={44} strokeWidth={1.4} aria-hidden="true" />
        </button>
        <div className="flex flex-col items-center gap-(--space-1) text-center">
          <p className="text-sm font-500 text-(--color-text-primary)">
            Choisissez votre dossier de musique
          </p>
          <p className="text-xs text-(--color-text-muted)">
            Cliquez sur l'icône pour ouvrir le sélecteur de dossier
          </p>
          {error && (
            <p className="text-xs text-(--color-danger)">{error}</p>
          )}
        </div>
      </div>
    );
  }
  return <TrackTable tracks={tracks} onPlay={AudioPlayer.HandlePlay} />;
}
