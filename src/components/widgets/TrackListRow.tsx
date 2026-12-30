import { Link } from "react-router";
import { TrackItem } from "../../types/Track";
import { formatDuration } from "../../utils/format";
import { getSongRoute } from "../../utils/routes";
import { ArtistLinks } from "./ArtistLinks";

export interface TrackListRowProps {
  track: TrackItem;
  indexLabel: number;
  isActive: boolean;
  subtitle?: string;
  subtitleTo?: string;
  artists?: string[];
  onPlay: () => void;
}

export function TrackListRow({
  track,
  indexLabel,
  isActive,
  subtitle,
  subtitleTo,
  artists,
  onPlay,
}: TrackListRowProps) {
  return (
    <div
      onClick={onPlay}
      className={`flex items-center gap-(--space-3) px-(--space-4) py-(--space-3) hover:bg-(--color-surface-hover) transition-colors cursor-pointer ${
        isActive ? "bg-(--color-accent-soft)" : ""
      }`}
    >
      <span className="w-6 font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
        {indexLabel}
      </span>
      <div className="flex-1 min-w-0">
        <Link
          to={getSongRoute(track.id)}
          onClick={(e) => e.stopPropagation()}
          className={`truncate block text-(length:--text-base) font-medium hover:underline ${
            isActive ? "text-(--color-accent)" : "text-(--color-text-primary)"
          }`}
        >
          {track.title}
        </Link>
        {artists?.length ? (
          <ArtistLinks artists={artists} />
        ) : (
          subtitle &&
          subtitleTo && (
            <Link
              to={subtitleTo}
              onClick={(e) => e.stopPropagation()}
              className="truncate block text-(length:--text-xs) text-(--color-text-secondary) hover:text-(--color-accent) hover:underline"
            >
              {subtitle}
            </Link>
          )
        )}
      </div>
      <span className="font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
        {formatDuration(track.duration_secs)}
      </span>
    </div>
  );
}
