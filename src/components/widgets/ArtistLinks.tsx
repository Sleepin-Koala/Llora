import { Link } from "react-router";
import { getArtistRoute } from "../../utils/routes";

export interface ArtistLinksProps {
  artists: string[];
  className?: string;
  linkClassName?: string;
}

export function ArtistLinks({
  artists,
  className = "flex flex-wrap gap-1 min-w-0",
  linkClassName = "block truncate text-(length:--text-xs) text-(--color-text-secondary) hover:text-(--color-accent) hover:underline",
}: ArtistLinksProps) {
  return (
    <div className={className}>
      {artists.map((artist, index) => {
        const comma = index !== artists.length - 1;
        return (
          <Link
            key={`${artist}-${index}`}
            to={getArtistRoute(artist)}
            onClick={(e) => e.stopPropagation()}
            className={linkClassName}
          >
            {artist}
            {comma ? "," : ""}
          </Link>
        );
      })}
    </div>
  );
}
