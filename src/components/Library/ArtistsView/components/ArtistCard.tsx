import { Split } from "lucide-react";
import { Link } from "react-router";
import { TrackItem } from "../../../../types/Track";
import { getArtistRoute } from "../../../../utils/routes";
import { Artwork } from "../../../widgets/Artwork";

export interface ArtistSummary {
  name: string;
  artwork_path: string | null;
  albumCount: number;
  tracks: TrackItem[];
}

export interface ArtistCardProps {
  artist: ArtistSummary;
  onOpenArtist: (name: string) => void;
  onRequestSplit: (name: string) => void;
}

export function ArtistCard({ artist, onOpenArtist, onRequestSplit }: ArtistCardProps) {
  return (
    <div
      onClick={() => onOpenArtist(artist.name)}
      className="group relative flex flex-col items-center text-center p-(--space-3) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle) transition-colors duration-200 hover:bg-(--color-surface-hover) hover:border-(--color-border) cursor-pointer"
    >
      {artist.name.includes(",") && (
        <button
          type="button"
          title="Split combined artist"
          aria-label={`Split ${artist.name}`}
          onClick={(e) => {
            e.stopPropagation();
            onRequestSplit(artist.name);
          }}
          className="absolute top-2 right-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-(--radius-sm) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-2xs) text-(--color-accent) hover:border-(--color-accent) cursor-pointer z-10"
        >
          <Split size={11} aria-hidden="true" />
          Split
        </button>
      )}

      <Artwork path={artist.artwork_path} alt={artist.name} kind="artist" sizeClass="w-28 h-28" iconSize={32} roundedClass="rounded-full" className="mb-(--space-3)" />
      <Link
        to={getArtistRoute(artist.name)}
        onClick={(e) => e.stopPropagation()}
        className="w-full truncate text-(length:--text-base) font-medium text-(--color-text-primary) group-hover:text-(--color-accent) hover:underline"
      >
        {artist.name}
      </Link>
      <span className="mt-(--space-1) font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted)">
        {artist.albumCount} {artist.albumCount === 1 ? "album" : "albums"} · {artist.tracks.length} {artist.tracks.length === 1 ? "track" : "tracks"}
      </span>
    </div>
  );
}
