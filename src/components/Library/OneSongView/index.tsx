import { useMemo } from "react";
import { ArrowLeft, Disc3, Mic2, MicVocal, Music, Play, Tag } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { convertFileSrc } from "@tauri-apps/api/core";
import { TracksStore } from "../../../stores/music";
import { usePlayerStore } from "../../../stores/playerStore";
import { NavigationPath } from "../../../stores/core";
import AudioPlayer from "../../../services/AudioPlayer";
import { formatDuration } from "../../../utils/format";
import { getAlbumKey, getAlbumRoute, getArtistRoute, getEditTagRoute, getSongRoute } from "../../../utils/routes";

export default function OneSongView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const tracks = TracksStore((s) => s.musics);
  const currentTrack = usePlayerStore((s) => s.current_track);

  const decodedId = id ? decodeURIComponent(id) : "";
  const track = useMemo(
    () => tracks.find((t) => t.id === decodedId),
    [tracks, decodedId]
  );

  const albumTracks = useMemo(() => {
    if (!track) return [];
    const key = getAlbumKey(track);
    return tracks.filter((t) => getAlbumKey(t) === key);
  }, [tracks, track]);

  if (!track) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-(--space-3) text-center">
        <Music size={36} strokeWidth={1.4} className="text-(--color-text-muted)" aria-hidden="true" />
        <p className="text-(length:--text-base) font-medium text-(--color-text-primary)">
          Track not found
        </p>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-surface) border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) hover:border-(--color-accent) cursor-pointer"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Go back
        </button>
      </div>
    );
  }

  const albumKey = getAlbumKey(track);
  const isPlayingThis = currentTrack?.id === track.id;

  return (
    <div className="py-(--space-6) max-w-(--layout-content-max-width) flex flex-col gap-(--space-6)">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="self-start inline-flex items-center gap-2 px-(--space-3) py-1.5 rounded-(--radius-sm) bg-(--color-surface) border border-(--color-border-subtle) text-(length:--text-xs) text-(--color-text-secondary) hover:text-(--color-text-primary) hover:border-(--color-border) transition-colors cursor-pointer"
      >
        <ArrowLeft size={14} aria-hidden="true" />
        Back
      </button>

      <header className="flex flex-col sm:flex-row items-start sm:items-end gap-(--space-6) p-(--space-6) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
        <div className="w-40 h-40 rounded-(--radius-artwork) overflow-hidden bg-(--color-surface-elevated) border border-(--color-border-subtle) flex items-center justify-center flex-none">
          {track.artwork_path ? (
            <img
              src={convertFileSrc(track.artwork_path)}
              alt={track.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <Music size={48} strokeWidth={1.3} className="text-(--color-text-muted)" aria-hidden="true" />
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-(--space-2)">
          <span className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-accent)">
            Song
          </span>
          <h1 className="text-(length:--text-2xl) font-semibold text-(--color-text-primary) truncate">
            {track.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-(--space-4) gap-y-(--space-1) text-(length:--text-sm) text-(--color-text-secondary)">
            <Link
              to={getArtistRoute(track.artist)}
              className="inline-flex items-center gap-1.5 hover:text-(--color-accent) hover:underline transition-colors"
            >
              <Mic2 size={14} aria-hidden="true" />
              {track.artist}
            </Link>
            <Link
              to={getAlbumRoute(albumKey)}
              className="inline-flex items-center gap-1.5 hover:text-(--color-accent) hover:underline transition-colors"
            >
              <Disc3 size={14} aria-hidden="true" />
              {track.album}
            </Link>
            <span className="font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
              {track.release_year ? `${track.release_year} · ` : ""}
              {formatDuration(track.duration_secs)}
            </span>
          </div>

          <div className="mt-(--space-3) flex flex-wrap items-center gap-(--space-3)">
            <button
              type="button"
              onClick={() => AudioPlayer.handleTrackClick(track, albumTracks)}
              className="inline-flex items-center gap-2 px-(--space-4) py-(--space-2) rounded-(--radius-sm) bg-(--color-accent) text-(--color-accent-contrast) text-(length:--text-xs) font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Play size={14} fill="currentColor" aria-hidden="true" />
              {isPlayingThis ? "Restart track" : "Play track"}
            </button>

            <button
              type="button"
              onClick={async () => {
                if (!isPlayingThis) {
                  await AudioPlayer.handleTrackClick(track, albumTracks);
                }
                navigate(NavigationPath.Lyrics);
              }}
              className="inline-flex items-center gap-2 px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) hover:border-(--color-accent) transition-colors cursor-pointer"
            >
              <MicVocal size={14} aria-hidden="true" />
              View lyrics
            </button>

            <Link
              to={getEditTagRoute(track.id)}
              className="inline-flex items-center gap-2 px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) hover:border-(--color-accent) transition-colors"
            >
              <Tag size={14} aria-hidden="true" />
              Edit tags
            </Link>
          </div>
        </div>
      </header>

      <section className="flex flex-col gap-(--space-3)">
        <div className="flex items-center justify-between">
          <h2 className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-text-muted)">
            More from {track.album}
          </h2>
          <Link
            to={getAlbumRoute(albumKey)}
            className="text-(length:--text-xs) text-(--color-accent) hover:underline"
          >
            Open album
          </Link>
        </div>

        <div className="divide-y divide-(--color-border-subtle) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
          {albumTracks.map((item, idx) => {
            const active = currentTrack?.id === item.id;
            return (
              <div
                key={item.id}
                onClick={() => AudioPlayer.handleTrackClick(item, albumTracks)}
                className={`flex items-center gap-(--space-3) px-(--space-4) py-(--space-3) hover:bg-(--color-surface-hover) transition-colors cursor-pointer ${
                  active ? "bg-(--color-accent-soft)" : ""
                }`}
              >
                <span className="w-6 font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <Link
                    to={getSongRoute(item.id)}
                    onClick={(e) => e.stopPropagation()}
                    className={`truncate block text-(length:--text-base) font-medium hover:underline ${
                      active ? "text-(--color-accent)" : "text-(--color-text-primary)"
                    }`}
                  >
                    {item.title}
                  </Link>
                  <Link
                    to={getArtistRoute(item.artist)}
                    onClick={(e) => e.stopPropagation()}
                    className="truncate block text-(length:--text-xs) text-(--color-text-secondary) hover:text-(--color-accent) hover:underline"
                  >
                    {item.artist}
                  </Link>
                </div>
                <span className="font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
                  {formatDuration(item.duration_secs)}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
