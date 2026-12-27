import { useMemo } from "react";
import { Mic2, Play } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { convertFileSrc } from "@tauri-apps/api/core";
import { TracksStore } from "../../../stores/music";
import { TrackItem } from "../../../types/Track";
import AudioPlayer from "../../../services/AudioPlayer";
import { getArtistRoute } from "../../../utils/routes";

interface ArtistSummary {
  name: string;
  artwork_path: string | null;
  albumCount: number;
  tracks: TrackItem[];
}

export default function ArtistsView() {
  const navigate = useNavigate();
  const tracks = TracksStore((p) => p.musics);


  
  const artists = useMemo<ArtistSummary[]>(() => {
    const map = new Map<
      string,
      { name: string; artwork_path: string | null; albums: Set<string>; tracks: TrackItem[] }
    >();

    for (const track of tracks) {
      const name = track.artist;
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

    return Array.from(map.values())
      .map((entry) => ({
        name: entry.name,
        artwork_path: entry.artwork_path,
        albumCount: entry.albums.size,
        tracks: entry.tracks,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [tracks]);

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

  return (
    <div className="py-(--space-6)">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-(--space-4)">
        {artists.map((artist) => (
          <div
            key={artist.name}
            onClick={() => navigate(getArtistRoute(artist.name))}
            className="group relative flex flex-col items-center text-center p-(--space-3) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle) transition-colors duration-200 hover:bg-(--color-surface-hover) hover:border-(--color-border) cursor-pointer"
          >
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
              <button
                type="button"
                aria-label={`Play ${artist.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  AudioPlayer.handleGroupTrack(artist.tracks);
                }}
                className="absolute right-1 bottom-1 w-8 h-8 rounded-full bg-(--color-accent) text-(--color-accent-contrast) flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md cursor-pointer"
              >
                <Play size={14} fill="currentColor" aria-hidden="true" />
              </button>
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
        ))}
      </div>
    </div>
  );
}
