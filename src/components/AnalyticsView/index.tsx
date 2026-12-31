import { useEffect, useState } from "react";
import { ChartNoAxesColumn, Clock, Compass, Headphones, Music2, Sparkles } from "lucide-react";
import { DatabaseService } from "../../services/database";
import { EmptyState } from "../widgets/EmptyState";
import { StatCard } from "./components/StatCard";
import { TopTracksCard } from "./components/TopTracksCard";
import { TopArtistsCard } from "./components/TopArtistsCard";
import { TopAlbumsCard } from "./components/TopAlbumsCard";
import { DecadeChartCard } from "./components/DecadeChartCard";
import { AnalyticsSummary } from "./types";

function formatHours(secs: number): string {
  if (secs < 60) return `${secs}s`;
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins}m`;
  const hrs = (secs / 3600).toFixed(1);
  return `${hrs}h`;
}

function getPersona(stats: AnalyticsSummary): { title: string; subtitle: string } {
  if (stats.total_plays === 0) {
    return { title: "Fresh Ears", subtitle: "Hit play on anything to start building your listening story." };
  }
  const coverage = stats.total_tracks > 0 ? stats.played_tracks_count / stats.total_tracks : 0;
  const repeatRatio = stats.played_tracks_count > 0 ? stats.total_plays / stats.played_tracks_count : 0;
  if (repeatRatio >= 3.5) {
    return { title: "Obsessed Looper", subtitle: "When you find a favorite track, you really live inside it." };
  }
  if (coverage >= 0.6) {
    return { title: "Library Explorer", subtitle: "You actually dig deep into your whole collection." };
  }
  const topArtist = stats.top_artists[0];
  if (topArtist && topArtist.play_count >= stats.total_plays * 0.4) {
    return { title: `${topArtist.name} Superfan`, subtitle: `${topArtist.name} dominates your recent rotation.` };
  }
  return { title: "Curated Listener", subtitle: "A balanced mix of trusted favorites and new discoveries." };
}

export default function AnalyticsView() {
  const [stats, setStats] = useState<AnalyticsSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    DatabaseService.getAnalytics()
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch((err) => {
        if (!cancelled) setError(String(err));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return <EmptyState icon={ChartNoAxesColumn} title="Could not load analytics" description={error} />;
  }
  if (!stats) {
    return (
      <div className="flex-1 flex items-center justify-center text-(length:--text-sm) text-(--color-text-muted)">
        Crunching your listening stats...
      </div>
    );
  }

  const coveragePct = stats.total_tracks > 0 ? Math.round((stats.played_tracks_count / stats.total_tracks) * 100) : 0;
  const persona = getPersona(stats);

  return (
    <div className="py-(--space-6) max-w-(--layout-content-max-width) flex flex-col gap-(--space-6)">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-(--space-4) p-(--space-6) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
        <div className="flex flex-col gap-(--space-1)">
          <span className="inline-flex items-center gap-1.5 font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-accent)">
            <Sparkles size={13} aria-hidden="true" />
            Listening Snapshot · {persona.title}
          </span>
          <h1 className="text-(length:--text-2xl) font-semibold text-(--color-text-primary)">
            Your Music Pulse
          </h1>
          <p className="text-(length:--text-sm) text-(--color-text-secondary)">
            {persona.subtitle}
          </p>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-1.5 min-w-[180px]">
          <span className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-text-muted)">
            Library Explored · {coveragePct}%
          </span>
          <div className="w-full h-2 rounded-full bg-(--color-surface-elevated) overflow-hidden">
            <div
              className="h-full rounded-full bg-(--color-accent) transition-all duration-500"
              style={{ width: `${coveragePct}%` }}
            />
          </div>
          <span className="text-(length:--text-2xs) text-(--color-text-muted)">
            {stats.played_tracks_count} of {stats.total_tracks} tracks heard
          </span>
        </div>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-(--space-4)">
        <StatCard icon={Headphones} label="Total Plays" value={stats.total_plays} hint="Counted past your listen threshold" />
        <StatCard icon={Clock} label="Est. Listen Time" value={formatHours(stats.estimated_listen_secs)} hint="Duration × play count" />
        <StatCard icon={Compass} label="Explored" value={`${coveragePct}%`} hint={`${stats.played_tracks_count} unique tracks played`} />
        <StatCard icon={Music2} label="Library" value={stats.total_tracks} hint={`${stats.total_albums} albums · ${stats.total_artists} artists · ${formatHours(stats.total_library_secs)}`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-(--space-6) items-start">
        <TopTracksCard tracks={stats.top_tracks} />
        <TopArtistsCard artists={stats.top_artists} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-(--space-6) items-start">
        <TopAlbumsCard albums={stats.top_albums} />
        <DecadeChartCard decades={stats.decades} />
      </div>
    </div>
  );
}
