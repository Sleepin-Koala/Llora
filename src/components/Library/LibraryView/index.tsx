import { TracksStore } from '../../../stores/music';
import { usePlayerStore } from '../../../stores/playerStore';
import { useSettingsStore } from '../../../stores/settingsStore';
import { TrackRow } from './components/TrackRow';
import { TrackTableProps } from './types/types';
import { Loader2, FolderOpen, ArrowUp, ArrowDown, ArrowUpDown, Music } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router';
import { convertFileSrc, } from '@tauri-apps/api/core';
import { open } from "@tauri-apps/plugin-dialog";
import AudioPlayer from '../../../services/AudioPlayer';
import { DatabaseService } from '../../../services/database';
import { formatDuration, formatTotalDuration } from '../../../utils/format';
import { groupByLetter } from '../../../utils/groupByLetter';
import { getArtistRoute, getSongRoute } from '../../../utils/routes';
import { TrackItem } from '../../../types/Track';
import { getContextMenuCoords, TrackContextMenu } from '../../TrackContextMenu';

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
  const currentTrack = usePlayerStore((p) => p.current_track);
  const groupLetters = useSettingsStore((s) => s.groupByLetter);
  const toggleGroupByLetter = useSettingsStore((s) => s.toggleGroupByLetter);
  const [gridMenu, setGridMenu] = useState<{
    track: TrackItem;
    position: { x: number; y: number };
    list: TrackItem[];
  } | null>(null);

  const stats = useMemo(() => {
    let totalDuration = 0;
    const albums = new Set<string>();
    const artists = new Set<string>();
    for (const t of tracks) {
      totalDuration += t.duration_secs;
      albums.add(t.album_id ?? t.album);
      const names = t.artists && t.artists.length > 0 ? t.artists : [t.artist];
      for (const n of names) artists.add(n);
    }
    return {
      totalDuration,
      albumCount: albums.size,
      artistCount: artists.size,
    };
  }, [tracks]);

  const letterGroups = useMemo(
    () => (groupLetters ? groupByLetter(tracks, (t) => t.title) : []),
    [tracks, groupLetters]
  );


  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);


  const scanPath = async (folderPath: string) => {
    setError(null);
    setIsLoading(true);
    try {
      const listTracks = await DatabaseService.scanFolder(folderPath);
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
  return (
    <div className="py-(--space-6) flex flex-col gap-(--space-4) h-full min-h-0">
      <header className="flex flex-wrap items-center justify-between gap-(--space-4) pb-(--space-3) border-b border-(--color-border-subtle) flex-none">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-(length:--text-xl) font-medium text-(--color-text-primary)">
            Library
          </h1>
          <p className="font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
            {tracks.length} {tracks.length === 1 ? "song" : "songs"} ·{" "}
            {formatTotalDuration(stats.totalDuration)} · {stats.albumCount}{" "}
            {stats.albumCount === 1 ? "album" : "albums"} · {stats.artistCount}{" "}
            {stats.artistCount === 1 ? "artist" : "artists"}
          </p>
        </div>

        <button
          type="button"
          onClick={toggleGroupByLetter}
          aria-pressed={groupLetters}
          className={`px-(--space-3) py-1.5 rounded-(--radius-sm) border font-(family-name:--font-mono) text-(length:--text-xs) transition-colors cursor-pointer ${
            groupLetters
              ? "bg-(--color-accent-soft) border-(--color-accent) text-(--color-accent)"
              : "bg-(--color-surface) border-(--color-border-subtle) text-(--color-text-secondary) hover:text-(--color-text-primary)"
          }`}
        >
          A–Z
        </button>
      </header>

      {groupLetters ? (
        <div className="flex-1 overflow-y-auto flex flex-col gap-(--space-6) pr-1">
          {letterGroups.map((group) => (
            <section key={group.letter} className="flex flex-col gap-(--space-3)">
              <div className="flex items-center gap-(--space-2)">
                <span className="font-(family-name:--font-mono) text-(length:--text-sm) font-semibold text-(--color-accent)">
                  {group.letter}
                </span>
                <span className="font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted)">
                  ({group.items.length})
                </span>
              </div>

              <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-(--space-3)">
                {group.items.map((track) => {
                  const active = currentTrack?.id === track.id;
                  return (
                    <div
                      key={track.id}
                      onClick={() => AudioPlayer.handleTrackClick(track, group.items)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setGridMenu({
                          track,
                          position: getContextMenuCoords(e.clientX, e.clientY),
                          list: group.items,
                        });
                      }}
                      className={`group flex items-center gap-(--space-3) p-(--space-2) rounded-(--radius-md) border transition-colors cursor-pointer ${
                        active
                          ? "bg-(--color-accent-soft) border-(--color-accent)"
                          : "bg-(--color-surface) border-(--color-border-subtle) hover:bg-(--color-surface-hover) hover:border-(--color-border)"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-(--radius-artwork) overflow-hidden bg-(--color-surface-elevated) flex items-center justify-center flex-none">
                        {track.artwork_path ? (
                          <img
                            src={convertFileSrc(track.artwork_path)}
                            alt={track.title}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Music size={15} strokeWidth={1.6} className="text-(--color-text-muted)" aria-hidden="true" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={getSongRoute(track.id)}
                          onClick={(e) => e.stopPropagation()}
                          className={`block truncate text-(length:--text-sm) font-medium hover:underline ${
                            active ? "text-(--color-accent)" : "text-(--color-text-primary)"
                          }`}
                        >
                          {track.title}
                        </Link>
                        <Link
                          to={getArtistRoute(track.artist)}
                          onClick={(e) => e.stopPropagation()}
                          className="block truncate text-(length:--text-xs) text-(--color-text-secondary) hover:text-(--color-accent) hover:underline"
                        >
                          {track.artist}
                        </Link>
                      </div>
                      <span className="font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted) flex-none">
                        {formatDuration(track.duration_secs)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <TrackTable tracks={tracks} onPlay={AudioPlayer.HandlePlay} />
      )}

      {gridMenu && (
        <TrackContextMenu
          track={gridMenu.track}
          position={gridMenu.position}
          onClose={() => setGridMenu(null)}
          onPlay={(t) => AudioPlayer.handleTrackClick(t, gridMenu.list)}
        />
      )}
    </div>
  );
}
