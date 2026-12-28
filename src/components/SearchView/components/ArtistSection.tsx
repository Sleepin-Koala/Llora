import { Link } from "react-router";
import AudioPlayer from "../../../services/AudioPlayer";
import { ArtistMatch } from "../../../utils/loadArtist";
import { getArtistRoute } from "../../../utils/routes";
import { Artwork } from "../../widgets/Artwork";
import { SearchSectionCard } from "./SearchSectionCard";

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