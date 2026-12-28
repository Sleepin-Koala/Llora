import { Link } from "react-router";
import { TrackItem } from "../../../types/Track";
import { getArtistRoute, getSongRoute } from "../../../utils/routes";
import { Artwork } from "../../widgets/Artwork";

export interface TrackInfoProps {
  currentTrack: TrackItem | null;
}

export function TrackInfo({ currentTrack }: TrackInfoProps) {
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
          <Link
            to={getArtistRoute(currentTrack.artist)}
            className="truncate text-(length:--text-xs) text-(--color-text-muted) hover:text-(--color-accent) hover:underline transition-colors"
          >
            {currentTrack.artist}
          </Link>
        ) : (
          <div className="truncate text-(length:--text-xs) text-(--color-text-muted)">
            Choose a track to begin listening
          </div>
        )}
      </div>
    </div>
  );
}
