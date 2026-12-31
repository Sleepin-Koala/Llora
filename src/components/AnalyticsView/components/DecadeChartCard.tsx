import { CalendarClock } from "lucide-react";
import { DecadeStat } from "../types";

export function DecadeChartCard({ decades }: { decades: DecadeStat[] }) {
  const maxTracks = Math.max(1, ...decades.map((d) => d.track_count));

  return (
    <section className="flex flex-col gap-(--space-4) p-(--space-4) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarClock size={15} className="text-(--color-accent)" aria-hidden="true" />
          <h2 className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-text-muted)">
            Sound By Decade
          </h2>
        </div>
        <span className="font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted)">
          tracks / plays
        </span>
      </div>

      {decades.length === 0 ? (
        <p className="py-(--space-6) text-center text-(length:--text-sm) text-(--color-text-muted)">
          Scan a music folder to map your library across decades.
        </p>
      ) : (
        <div className="flex items-end gap-(--space-3) h-40 pt-(--space-4)">
          {decades.map((decade) => {
            const heightPct = Math.max(10, Math.round((decade.track_count / maxTracks) * 100));
            return (
              <div key={decade.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end min-w-0">
                <span className="font-(family-name:--font-mono) text-(length:--text-2xs) tabular-nums text-(--color-text-muted)">
                  {decade.track_count}
                </span>
                <div
                  title={`${decade.label}: ${decade.track_count} tracks · ${decade.play_count} plays`}
                  style={{ height: `${heightPct}%` }}
                  className="w-full max-w-12 rounded-t-(--radius-sm) bg-(--color-accent)/80 hover:bg-(--color-accent) transition-all duration-300"
                />
                <span className="truncate font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-secondary)">
                  {decade.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
