import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { usePlayerStore } from "../../../../stores/playerStore";
import AudioPlayer from "../../../../services/AudioPlayer";
import { TrackTableProps } from "../types/types";
import { TrackRow } from "./TrackRow";

type SortKey = "title" | "artist" | "album" | "duration_secs";
type SortDirection = "asc" | "desc";

const SORTABLE_COLUMNS: { key: SortKey; label: string; className?: string; alignRight?: boolean }[] = [
  { key: "title", label: "Title", className: "pl-2" },
  { key: "artist", label: "Artist" },
  { key: "album", label: "Album", className: "hidden md:table-cell" },
  { key: "duration_secs", label: "Duration", className: "text-right pr-4", alignRight: true },
];

export function TrackTable({ tracks, onOpenOptions = () => {} }: TrackTableProps) {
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
      if (sortKey === "duration_secs") return (a.duration_secs - b.duration_secs) * factor;
      return String(a[sortKey] ?? "").localeCompare(String(b[sortKey] ?? ""), undefined, { sensitivity: "base" }) * factor;
    });
  }, [tracks, sortKey, sortDir]);

  return (
    <div className="flex-1 overflow-y-auto mt-(--space-2) pr-1 scroll-smooth select-none relative z-10">
      <table className="w-full border-collapse text-left">
        <thead className="sticky top-0 z-20 bg-(--color-bg)/95 backdrop-blur-sm font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted) uppercase tracking-(--tracking-wider)">
          <tr className="h-9 border-b border-(--color-border-subtle)">
            <th className="w-12 font-normal" scope="col" />
            {SORTABLE_COLUMNS.map(({ key, label, className = "", alignRight }) => {
              const isActive = sortKey === key;
              return (
                <th key={key} className={`font-normal ${className}`} scope="col" aria-sort={isActive ? (sortDir === "asc" ? "ascending" : "descending") : "none"}>
                  <button
                    type="button"
                    onClick={() => handleSort(key)}
                    className={`group inline-flex items-center gap-1.5 py-1 transition-colors cursor-pointer ${alignRight ? "flex-row-reverse ml-auto" : ""} ${isActive ? "text-(--color-accent)" : "hover:text-(--color-text-primary)"}`}
                  >
                    <span>{label}</span>
                    {isActive ? (sortDir === "asc" ? <ArrowUp size={12} aria-hidden="true" /> : <ArrowDown size={12} aria-hidden="true" />) : (
                      <ArrowUpDown size={12} className="opacity-0 group-hover:opacity-60 transition-opacity" aria-hidden="true" />
                    )}
                  </button>
                </th>
              );
            })}
            <th className="w-20 font-normal" scope="col" />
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
