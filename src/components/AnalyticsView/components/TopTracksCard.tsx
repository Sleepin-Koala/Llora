import { Flame } from "lucide-react";
import { Link } from "react-router";
import { getSongRoute } from "../../../utils/routes";
import { Artwork } from "../../widgets/Artwork";
import { TopTrackStat } from "../types";

export function TopTracksCard({ tracks }: { tracks: TopTrackStat[] }) {
  const maxPlays = Math.max(1, ...tracks.map((t) => t.play_count));

  return (
    <section className="flex flex-col gap-(--space-4) p-(--space-4) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Flame size={15} className="text-(--color-accent)" aria-hidden="true" />
          <h2 className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-text-muted)">
            On Repeat · Top Tracks
          </h2>
        </div>
        <span className="font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted)">
          {tracks.length}
        </span>
      </div>

      {tracks.length === 0 ? (
        <p className="py-(--space-6) text-center text-(length:--text-sm) text-(--color-text-muted)">
          Listen to a few tracks past your play threshold to light up this leaderboard.
        </p>
      ) : (
        <ul className="flex flex-col gap-(--space-3)">
          {tracks.map((track, idx) => {
            const pct = Math.round((track.play_count / maxPlays) * 100);
            return (
              <li key={track.id} className="flex flex-col gap-1.5">
                <div className="flex items-center gap-(--space-3)">
                  <span className="w-5 font-(family-name:--font-mono) text-(length:--text-xs) tabular-nums text-(--color-text-muted)">
                    {idx + 1}
                  </span>
                  <Artwork path={track.artwork_path} alt={track.title} kind="track" sizeClass="w-9 h-9" iconSize={14} />
                  <div className="flex-1 min-w-0">
                    <Link
                      to={getSongRoute(track.id)}
                      className="block truncate text-(length:--text-sm) font-medium text-(--color-text-primary) hover:text-(--color-accent) hover:underline"
                    >
                      {track.title}
                    </Link>
                    <p className="truncate text-(length:--text-xs) text-(--color-text-muted)">
                      {track.artist}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-(--radius-full) bg-(--color-accent-soft) font-(family-name:--font-mono) text-(length:--text-2xs) tabular-nums text-(--color-accent)">
                    {track.play_count} {track.play_count === 1 ? "play" : "plays"}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-(--color-surface-elevated) overflow-hidden">
                  <div
                    className="h-full rounded-full bg-(--color-accent) transition-all duration-500"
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
