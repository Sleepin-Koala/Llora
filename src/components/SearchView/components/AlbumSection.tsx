import { Link } from "react-router";
import AudioPlayer from "../../../services/AudioPlayer";
import { getAlbumRoute, getArtistRoute } from "../../../utils/routes";
import { AlbumSummary } from "../../Library/AllSongsView/types/album";
import { Artwork } from "../../widgets/Artwork";
import { SearchSectionCard } from "./SearchSectionCard";

export function AlbumsSection({ matchingAlbums }: { matchingAlbums: AlbumSummary[] }) {
  return (
    <SearchSectionCard title="Albums" count={matchingAlbums.length} emptyText="No matching albums">
      {matchingAlbums.slice(0, 12).map((album) => (
        <li key={album.key}>
          <div
            onClick={() => AudioPlayer.handleGroupTrack(album.tracks)}
            className="w-full flex items-center gap-(--space-3) p-(--space-2) rounded-(--radius-sm) text-left hover:bg-(--color-surface-hover) transition-colors cursor-pointer"
          >
            <Artwork path={album.artwork_path} alt={album.title} kind="album" sizeClass="w-10 h-10" iconSize={16} />
            <div className="flex-1 min-w-0">
              <Link
                to={getAlbumRoute(album.key)}
                onClick={(e) => e.stopPropagation()}
                className="block truncate text-(length:--text-base) font-medium text-(--color-text-primary) hover:text-(--color-accent) hover:underline"
              >
                {album.title}
              </Link>
              <Link
                to={getArtistRoute(album.artist)}
                onClick={(e) => e.stopPropagation()}
                className="block truncate text-(length:--text-xs) text-(--color-text-secondary) hover:text-(--color-accent) hover:underline"
              >
                {album.artist}
              </Link>
            </div>
            <span className="font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted) flex-none">
              {album.tracks.length}
            </span>
          </div>
        </li>
      ))}
    </SearchSectionCard>
  );
}