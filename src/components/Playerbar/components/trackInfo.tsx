import { Link } from "react-router";
import { TrackItem } from "../../../types/Track";
import { getArtistRoute, getSongRoute } from "../../../utils/routes";
import { Artwork } from "../../widgets/Artwork";

export interface TrackInfoProps {
  currentTrack: TrackItem | null;
}

export function TrackInfo({ currentTrack }: TrackInfoProps) {
  const artists = currentTrack ? currentTrack.artists ? currentTrack.artists : [currentTrack.artist] : []
  return (
    <div className="flex items-center gap-(--space-3) min-w-0">
      <Artwork
        path={currentTrack?.artwork_path}
        alt={currentTrack?.title ?? "Track"}
        kind="track"
        sizeClass="w-12 h-12"
        iconSize={18}
        lazy={false}
        className="border border-(--color-border-subtle) shadow-sm"
      />
      <div className="flex flex-col gap-0.5 min-w-0">
        {currentTrack ? (
          <Link
            to={getSongRoute(currentTrack.id)}
            className="truncate text-(length:--text-base) font-medium text-(--color-text-primary) hover:text-(--color-accent) hover:underline transition-colors"
          >
            {currentTrack.title}
          </Link>
        ) : (
          <div className="truncate text-(length:--text-base) font-medium text-(--color-text-primary)">
            Nothing playing
          </div>
        )}
        {currentTrack ? (
          <div className="flex gap-1">
            {artists.map((artist, index) => {
              const comma = index != artists.length - 1;
              return (
                <Link
                  to={getArtistRoute(artist)}
                  onClick={(e) => e.stopPropagation()}
                  className="block truncate text-(length:--text-xs) text-(--color-text-secondary) hover:text-(--color-accent) hover:underline"
                >
                  {artist}{comma ? "," : ""}
                </Link>)
            })}
          </div>
        ) : (
          <div className="truncate text-(length:--text-xs) text-(--color-text-muted)">
            Choose a track to begin listening
          </div>
        )}
      </div>
    </div>
  );
}
