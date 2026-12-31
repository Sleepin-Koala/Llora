import { Mic2 } from "lucide-react";
import { Link } from "react-router";
import { getArtistRoute } from "../../../utils/routes";
import { TopArtistStat } from "../types";

export function TopArtistsCard({ artists }: { artists: TopArtistStat[] }) {
  const maxPlays = Math.max(1, ...artists.map((a) => a.play_count));

  return (
    <section className="flex flex-col gap-(--space-4) p-(--space-4) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Mic2 size={15} className="text-(--color-accent)" aria-hidden="true" />
          <h2 className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-text-muted)">
            Top Artists
          </h2>
        </div>
        <span className="font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted)">
          {artists.length}
        </span>
      </div>

      {artists.length === 0 ? (
        <p className="py-(--space-6) text-center text-(length:--text-sm) text-(--color-text-muted)">
          Your favorite artists will appear here once you start spinning tracks.
        </p>
      ) : (
        <ul className="flex flex-col gap-(--space-3)">
          {artists.map((artist, idx) => {
            const pct = Math.round((artist.play_count / maxPlays) * 100);
            return (
              <li key={artist.id} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-(--space-3)">
                  <div className="flex items-center gap-(--space-2) min-w-0">
                    <span className="w-5 font-(family-name:--font-mono) text-(length:--text-xs) tabular-nums text-(--color-text-muted)">
                      {idx + 1}
                    </span>
                    <Link
                      to={getArtistRoute(artist.name)}
                      className="truncate text-(length:--text-sm) font-medium text-(--color-text-primary) hover:text-(--color-accent) hover:underline"
                    >
                      {artist.name}
                    </Link>
                  </div>
                  <span className="flex-none font-(family-name:--font-mono) text-(length:--text-2xs) tabular-nums text-(--color-text-secondary)">
                    {artist.play_count} · {artist.track_count} {artist.track_count === 1 ? "trk" : "trks"}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-(--color-surface-elevated) overflow-hidden">
                  <div
                    className="h-full rounded-full bg-(--color-accent)/80 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
