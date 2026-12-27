import { useMemo, useState } from "react";
import { Mic2, Split } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { convertFileSrc } from "@tauri-apps/api/core";
import { TracksStore } from "../../../stores/music";
import { useSettingsStore } from "../../../stores/settingsStore";
import { TrackItem } from "../../../types/Track";
import { DatabaseService } from "../../../services/database";
import { getArtistRoute } from "../../../utils/routes";
import { groupByLetter } from "../../../utils/groupByLetter";

interface ArtistSummary {
  name: string;
  artwork_path: string | null;
  albumCount: number;
  tracks: TrackItem[];
}

function ArtistCard({
  artist,
  onOpenArtist,
  onRequestSplit,
}: {
  artist: ArtistSummary;
  onOpenArtist: (name: string) => void;
  onRequestSplit: (name: string) => void;
}) {
  const hasComma = artist.name.includes(",");
  return (
    <div
      onClick={() => onOpenArtist(artist.name)}
      className="group relative flex flex-col items-center text-center p-(--space-3) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle) transition-colors duration-200 hover:bg-(--color-surface-hover) hover:border-(--color-border) cursor-pointer"
    >
      {hasComma && (
        <button
          type="button"
          title="Split combined artist"
          aria-label={`Split ${artist.name}`}
          onClick={(e) => {
            e.stopPropagation();
            onRequestSplit(artist.name);
          }}
          className="absolute top-2 right-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-(--radius-sm) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-2xs) text-(--color-accent) hover:border-(--color-accent) transition-colors cursor-pointer z-10"
        >
          <Split size={11} aria-hidden="true" />
          Split
        </button>
      )}

      <div className="relative w-28 h-28 rounded-full overflow-hidden bg-(--color-surface-elevated) mb-(--space-3) flex items-center justify-center">
        {artist.artwork_path ? (
          <img
            src={convertFileSrc(artist.artwork_path)}
            alt={artist.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        ) : (
          <Mic2 size={32} strokeWidth={1.4} className="text-(--color-text-muted)" aria-hidden="true" />
        )}
      </div>
      <Link
        to={getArtistRoute(artist.name)}
        onClick={(e) => e.stopPropagation()}
        className="w-full truncate text-(length:--text-base) font-medium text-(--color-text-primary) group-hover:text-(--color-accent) hover:underline transition-colors"
      >
        {artist.name}
      </Link>
      <span className="mt-(--space-1) font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted)">
        {artist.albumCount} {artist.albumCount === 1 ? "album" : "albums"} ·{" "}
        {artist.tracks.length} {artist.tracks.length === 1 ? "track" : "tracks"}
      </span>
    </div>
  );
}

export default function ArtistsView() {
  const navigate = useNavigate();
  const tracks = TracksStore((p) => p.musics);
  const updateMusics = TracksStore((p) => p.updateMusics);
  const groupLetters = useSettingsStore((s) => s.groupByLetter);
  const toggleGroupByLetter = useSettingsStore((s) => s.toggleGroupByLetter);

  const [pendingSplitArtist, setPendingSplitArtist] = useState<string | null>(null);
  const [isSplitting, setIsSplitting] = useState(false);

  const artists = useMemo<ArtistSummary[]>(() => {
    const map = new Map<
      string,
      { name: string; artwork_path: string | null; albums: Set<string>; tracks: TrackItem[] }
    >();

    for (const track of tracks) {
      const names = track.artists && track.artists.length > 0 ? track.artists : [track.artist];
      for (const name of names) {
        const existing = map.get(name);
        if (existing) {
          existing.tracks.push(track);
          existing.albums.add(track.album_id ?? track.album);
          if (!existing.artwork_path && track.artwork_path) {
            existing.artwork_path = track.artwork_path;
          }
        } else {
          map.set(name, {
            name,
            artwork_path: track.artwork_path,
            albums: new Set([track.album_id ?? track.album]),
            tracks: [track],
          });
        }
      }
    }

    return Array.from(map.values())
      .map((entry) => ({
        name: entry.name,
        artwork_path: entry.artwork_path,
        albumCount: entry.albums.size,
        tracks: entry.tracks,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [tracks]);

  const letterGroups = useMemo(
    () => (groupLetters ? groupByLetter(artists, (a) => a.name) : []),
    [artists, groupLetters]
  );

  async function handleConfirmSplit() {
    if (!pendingSplitArtist) return;
    setIsSplitting(true);
    try {
      const updated = await DatabaseService.splitArtist(pendingSplitArtist);
      updateMusics(updated);
      setPendingSplitArtist(null);
    } catch (e) {
      console.error("Failed to split artist:", e);
    } finally {
      setIsSplitting(false);
    }
  }

  if (artists.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-(--space-2) text-center">
        <Mic2 size={36} strokeWidth={1.4} className="text-(--color-text-muted)" aria-hidden="true" />
        <p className="text-(length:--text-sm) font-medium text-(--color-text-primary)">
          No artists yet
        </p>
        <p className="text-(length:--text-xs) text-(--color-text-muted)">
          Load a music folder in Library to see your artists here.
        </p>
      </div>
    );
  }

  const splitParts = pendingSplitArtist
    ? pendingSplitArtist
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="py-(--space-6) flex flex-col gap-(--space-6)">
      <header className="flex flex-wrap items-center justify-between gap-(--space-4) pb-(--space-3) border-b border-(--color-border-subtle)">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-(length:--text-xl) font-medium text-(--color-text-primary)">
            Artists
          </h1>
          <p className="font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
            {artists.length} {artists.length === 1 ? "artist" : "artists"} · {tracks.length}{" "}
            {tracks.length === 1 ? "track" : "tracks"}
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
        <div className="flex flex-col gap-(--space-6)">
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
              <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-(--space-4)">
                {group.items.map((artist) => (
                  <ArtistCard
                    key={artist.name}
                    artist={artist}
                    onOpenArtist={(name) => navigate(getArtistRoute(name))}
                    onRequestSplit={setPendingSplitArtist}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-(--space-4)">
          {artists.map((artist) => (
            <ArtistCard
              key={artist.name}
              artist={artist}
              onOpenArtist={(name) => navigate(getArtistRoute(name))}
              onRequestSplit={setPendingSplitArtist}
            />
          ))}
        </div>
      )}

      {pendingSplitArtist && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="split-artist-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-(--space-4)"
          onClick={() => !isSplitting && setPendingSplitArtist(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-(--radius-md) bg-(--color-surface) border border-(--color-border) p-(--space-6) shadow-(--shadow-popover) flex flex-col gap-(--space-4)"
          >
            <div className="flex items-center gap-(--space-2)">
              <Split size={18} className="text-(--color-accent)" aria-hidden="true" />
              <h2
                id="split-artist-title"
                className="text-(length:--text-lg) font-medium text-(--color-text-primary)"
              >
                Split combined artist?
              </h2>
            </div>

            <p className="text-(length:--text-sm) text-(--color-text-secondary)">
              Separate <strong className="text-(--color-text-primary)">{pendingSplitArtist}</strong> into{" "}
              <strong className="text-(--color-accent)">{splitParts.join(" & ")}</strong>? All tracks
              and play counts will be preserved and linked to each artist.
            </p>

            <div className="flex items-center justify-end gap-(--space-2)">
              <button
                type="button"
                disabled={isSplitting}
                onClick={() => setPendingSplitArtist(null)}
                className="px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) hover:border-(--color-accent) cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSplitting}
                onClick={handleConfirmSplit}
                className="px-(--space-4) py-(--space-2) rounded-(--radius-sm) bg-(--color-accent) text-(--color-accent-contrast) text-(length:--text-xs) font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {isSplitting ? "Splitting..." : "Yes, split"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
