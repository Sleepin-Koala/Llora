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
}

export function ArtistCard({ artist, onOpenArtist }: ArtistCardProps) {
  return (
    <div
      onClick={() => onOpenArtist(artist.name)}
      className="group relative flex flex-col items-center text-center p-(--space-3) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle) transition-colors duration-200 hover:bg-(--color-surface-hover) hover:border-(--color-border) cursor-pointer"
    >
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
