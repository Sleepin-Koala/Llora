import { Play } from "lucide-react";
import { Link } from "react-router";
import { TrackItem } from "../../../../types/Track";
import { AlbumSummary } from "../../AllSongsView/types/album";
import { getAlbumRoute, getArtistRoute } from "../../../../utils/routes";
import { Artwork } from "../../../widgets/Artwork";

export interface AlbumCardProps {
  album: AlbumSummary;
  onPlayAlbum: (tracks: TrackItem[]) => void;
  onOpenAlbum: (key: string) => void;
}

export function AlbumCard({ album, onPlayAlbum, onOpenAlbum }: AlbumCardProps) {
  return (
    <div
      onClick={() => onOpenAlbum(album.key)}
      className="group relative flex flex-col text-left p-(--space-3) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle) transition-colors duration-200 hover:bg-(--color-surface-hover) hover:border-(--color-border) cursor-pointer"
    >
      <div className="relative mb-(--space-3)">
        <Artwork path={album.artwork_path} alt={album.title} kind="album" sizeClass="w-full aspect-square" iconSize={32} />
        <button
          type="button"
          aria-label={`Play ${album.title}`}
          onClick={(e) => {
            e.stopPropagation();
            onPlayAlbum(album.tracks);
          }}
          className="absolute right-2 bottom-2 w-8 h-8 rounded-full bg-(--color-accent) text-(--color-accent-contrast) flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md cursor-pointer"
        >
          <Play size={14} fill="currentColor" aria-hidden="true" />
        </button>
      </div>
      <Link
        to={getAlbumRoute(album.key)}
        onClick={(e) => e.stopPropagation()}
        className="w-full truncate text-(length:--text-base) font-medium text-(--color-text-primary) group-hover:text-(--color-accent) hover:underline transition-colors"
      >
        {album.title}
      </Link>
      <Link
        to={getArtistRoute(album.artist)}
        onClick={(e) => e.stopPropagation()}
        className="w-full truncate text-(length:--text-sm) text-(--color-text-secondary) hover:text-(--color-accent) hover:underline transition-colors"
      >
        {album.artist}
      </Link>
      <span className="mt-(--space-1) font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted)">
        {album.tracks.length} {album.tracks.length === 1 ? "track" : "tracks"}
      </span>
    </div>
  );
}
