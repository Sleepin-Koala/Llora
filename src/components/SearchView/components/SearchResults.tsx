import { Link } from "react-router";
import { TrackItem } from "../../../types/Track";
import { formatDuration } from "../../../utils/format";
import { AlbumSummary } from "../../Library/LibraryView/types/album";
import { ArtistMatch } from "../../../utils/loadArtist";
import AudioPlayer from "../../../services/AudioPlayer";
import { getAlbumRoute, getArtistRoute, getSongRoute } from "../../../utils/routes";
import { Artwork } from "../../widgets/Artwork";
import { SearchSectionCard } from "./SearchSectionCard";

export function SongSection({
  matchingSongs,
  currentSongId,
}: {
  matchingSongs: TrackItem[];
  currentSongId: string | undefined;
}) {
  return (
    <SearchSectionCard title="Songs" count={matchingSongs.length} emptyText="No matching songs">
      {matchingSongs.slice(0, 12).map((track) => {
        const isActive = track.id === currentSongId;
        return (
          <li key={track.id}>
            <div
              onClick={() => AudioPlayer.handleTrackClick(track, matchingSongs)}
              className={`w-full flex items-center gap-(--space-3) p-(--space-2) rounded-(--radius-sm) text-left transition-colors cursor-pointer ${
                isActive ? "bg-(--color-accent-soft)" : "hover:bg-(--color-surface-hover)"
              }`}
            >
              <Artwork path={track.artwork_path} alt={track.title} kind="track" sizeClass="w-9 h-9" iconSize={15} />
              <div className="flex-1 min-w-0">
                <Link
                  to={getSongRoute(track.id)}
                  onClick={(e) => e.stopPropagation()}
                  className={`block truncate text-(length:--text-base) font-medium hover:underline ${
                    isActive ? "text-(--color-accent)" : "text-(--color-text-primary)"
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
              <span className="font-(family-name:--font-mono) text-(length:--text-2xs) tabular-nums text-(--color-text-muted) flex-none">
                {formatDuration(track.duration_secs)}
              </span>
            </div>
          </li>
        );
      })}
    </SearchSectionCard>
  );
}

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

export function ArtistSection({ matchingArtists }: { matchingArtists: ArtistMatch[] }) {
  return (
    <SearchSectionCard title="Artists" count={matchingArtists.length} emptyText="No matching artists">
      {matchingArtists.slice(0, 12).map((artist) => (
        <li key={artist.name}>
          <div
            onClick={() => AudioPlayer.handleGroupTrack(artist.tracks)}
            className="w-full flex items-center gap-(--space-3) p-(--space-2) rounded-(--radius-sm) text-left hover:bg-(--color-surface-hover) transition-colors cursor-pointer"
          >
            <Artwork path={artist.artwork_path} alt={artist.name} kind="artist" sizeClass="w-10 h-10" iconSize={16} roundedClass="rounded-full" />
            <div className="flex-1 min-w-0">
              <Link
                to={getArtistRoute(artist.name)}
                onClick={(e) => e.stopPropagation()}
                className="block truncate text-(length:--text-base) font-medium text-(--color-text-primary) hover:text-(--color-accent) hover:underline"
              >
                {artist.name}
              </Link>
              <div className="font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted)">
                {artist.tracks.length} {artist.tracks.length === 1 ? "track" : "tracks"}
              </div>
            </div>
          </div>
        </li>
      ))}
    </SearchSectionCard>
  );
}
