import { useMemo } from "react";
import { Disc3, Mic2, MicVocal, Music, Play, Tag } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { TracksStore } from "../../../stores/music";
import { usePlayerStore } from "../../../stores/playerStore";
import { NavigationPath } from "../../../stores/core";
import AudioPlayer from "../../../services/AudioPlayer";
import { formatDuration } from "../../../utils/format";
import { getAlbumKey, getAlbumRoute, getEditTagRoute } from "../../../utils/routes";
import { ArtistLinks } from "../../widgets/ArtistLinks";
import { Artwork } from "../../widgets/Artwork";
import { BackButton } from "../../widgets/BackButton";
import { EmptyState } from "../../widgets/EmptyState";
import { TrackListRow } from "../../widgets/TrackListRow";

export default function OneSongView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const tracks = TracksStore((s) => s.musics);
  const currentTrack = usePlayerStore((s) => s.current_track);

  const decodedId = id ? decodeURIComponent(id) : "";
  const track = useMemo(() => tracks.find((t) => t.id === decodedId), [tracks, decodedId]);
  const albumTracks = useMemo(() => {
    if (!track) return [];
    const key = getAlbumKey(track);
    return tracks.filter((t) => getAlbumKey(t) === key);
  }, [tracks, track]);

  if (!track) {
    return <EmptyState icon={Music} title="Track not found" action={<BackButton label="Go back" fallbackTo={NavigationPath.Library} />} />;
  }

  const albumKey = getAlbumKey(track);
  const isPlayingThis = currentTrack?.id === track.id;
  const trackArtists = track.artists?.length ? track.artists : [track.artist];

  return (
    <div className="py-(--space-6) max-w-(--layout-content-max-width) flex flex-col gap-(--space-6)">
      <BackButton />
      <header className="flex flex-col sm:flex-row items-start sm:items-end gap-(--space-6) p-(--space-6) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
        <Artwork path={track.artwork_path} alt={track.title} kind="track" sizeClass="w-40 h-40" iconSize={48} lazy={false} className="border border-(--color-border-subtle)" />
        <div className="flex-1 min-w-0 flex flex-col gap-(--space-2)">
          <span className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-accent)">Song</span>
          <h1 className="text-(length:--text-2xl) font-semibold text-(--color-text-primary) truncate">{track.title}</h1>
          <div className="flex flex-wrap items-center gap-x-(--space-4) gap-y-(--space-1) text-(length:--text-sm) text-(--color-text-secondary)">
            <div className="inline-flex items-center gap-1.5 min-w-0">
              <Mic2 size={14} aria-hidden="true" className="flex-none" />
              <ArtistLinks
                artists={trackArtists}
                linkClassName="hover:text-(--color-accent) hover:underline"
              />
            </div>
            <Link to={getAlbumRoute(albumKey)} className="inline-flex items-center gap-1.5 hover:text-(--color-accent) hover:underline">
              <Disc3 size={14} aria-hidden="true" />
              {track.album}
            </Link>
            <span className="font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
              {track.release_year ? `${track.release_year} · ` : ""}
              {formatDuration(track.duration_secs)}
            </span>
          </div>
          <div className="mt-(--space-3) flex flex-wrap items-center gap-(--space-3)">
            <button type="button" onClick={() => AudioPlayer.handleTrackClick(track, albumTracks)} className="inline-flex items-center gap-2 px-(--space-4) py-(--space-2) rounded-(--radius-sm) bg-(--color-accent) text-(--color-accent-contrast) text-(length:--text-xs) font-semibold hover:opacity-90 cursor-pointer">
              <Play size={14} fill="currentColor" aria-hidden="true" />
              {isPlayingThis ? "Restart track" : "Play track"}
            </button>
            <button
              type="button"
              onClick={async () => {
                if (!isPlayingThis) await AudioPlayer.handleTrackClick(track, albumTracks);
                navigate(NavigationPath.Lyrics);
              }}
              className="inline-flex items-center gap-2 px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) hover:border-(--color-accent) cursor-pointer"
            >
              <MicVocal size={14} aria-hidden="true" />
              View lyrics
            </button>
            <Link to={getEditTagRoute(track.id)} className="inline-flex items-center gap-2 px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) hover:border-(--color-accent)">
              <Tag size={14} aria-hidden="true" />
              Edit tags
            </Link>
          </div>
        </div>
      </header>

      <section className="flex flex-col gap-(--space-3)">
        <div className="flex items-center justify-between">
          <h2 className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-text-muted)">More from {track.album}</h2>
          <Link to={getAlbumRoute(albumKey)} className="text-(length:--text-xs) text-(--color-accent) hover:underline">Open album</Link>
        </div>
        <div className="divide-y divide-(--color-border-subtle) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
          {albumTracks.map((item, idx) => (
            <TrackListRow
              key={item.id}
              track={item}
              indexLabel={item.track_number ?? idx + 1}
              isActive={currentTrack?.id === item.id}
              artists={item.artists?.length ? item.artists : [item.artist]}
              onPlay={() => AudioPlayer.handleTrackClick(item, albumTracks)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
