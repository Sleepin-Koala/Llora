import { Disc3 } from "lucide-react";
import { Link } from "react-router";
import { getAlbumRoute } from "../../../utils/routes";
import { Artwork } from "../../widgets/Artwork";
import { TopAlbumStat } from "../types";

export function TopAlbumsCard({ albums }: { albums: TopAlbumStat[] }) {
  return (
    <section className="flex flex-col gap-(--space-4) p-(--space-4) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Disc3 size={15} className="text-(--color-accent)" aria-hidden="true" />
          <h2 className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-text-muted)">
            Heavy Rotation · Albums
          </h2>
        </div>
        <span className="font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted)">
          {albums.length}
        </span>
      </div>

      {albums.length === 0 ? (
        <p className="py-(--space-6) text-center text-(length:--text-sm) text-(--color-text-muted)">
          No album plays recorded yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-(--space-3)">
          {albums.map((album) => (
            <Link
              key={album.key}
              to={getAlbumRoute(album.key)}
              className="group flex flex-col gap-1.5 p-(--space-2) rounded-(--radius-sm) hover:bg-(--color-surface-hover) transition-colors"
            >
              <div className="relative">
                <Artwork path={album.artwork_path} alt={album.title} kind="album" sizeClass="w-full aspect-square" iconSize={24} />
                <span className="absolute right-1.5 bottom-1.5 px-1.5 py-0.5 rounded-(--radius-full) bg-(--color-bg)/85 font-(family-name:--font-mono) text-(length:--text-2xs) tabular-nums text-(--color-accent) border border-(--color-border-subtle)">
                  {album.play_count}×
                </span>
              </div>
              <span className="truncate text-(length:--text-xs) font-medium text-(--color-text-primary) group-hover:text-(--color-accent)">
                {album.title}
              </span>
              <span className="truncate text-(length:--text-2xs) text-(--color-text-muted)">
                {album.artist}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
