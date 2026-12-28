import { useMemo } from "react";
import { ArrowLeft, Disc3, Mic2, Play, Shuffle } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { convertFileSrc } from "@tauri-apps/api/core";
import { TracksStore } from "../../../stores/music";
import { usePlayerStore } from "../../../stores/playerStore";
import AudioPlayer from "../../../services/AudioPlayer";
import { loadAlbums } from "../../../utils/loadAlbum";
import { formatDuration } from "../../../utils/format";
import { getArtistRoute, getSongRoute } from "../../../utils/routes";

export default function OneAlbumView() {
  const { key } = useParams();
  const navigate = useNavigate();
  const tracks = TracksStore((s) => s.musics);
  const currentTrack = usePlayerStore((s) => s.current_track);
  const setQueue = usePlayerStore((s) => s.set_queue);
  const toggleShuffle = usePlayerStore((s) => s.toggle_shuffle);

  const decodedKey = key ? decodeURIComponent(key) : "";
  const album = useMemo(() => {
    const albums = loadAlbums(tracks);
    return (
      albums.find((a) => a.key === decodedKey) ??
      albums.find((a) => a.title === decodedKey)
    );
  }, [tracks, decodedKey]);

  if (!album) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-(--space-3) text-center">
        <Disc3 size={36} strokeWidth={1.4} className="text-(--color-text-muted)" aria-hidden="true" />
        <p className="text-(length:--text-base) font-medium text-(--color-text-primary)">
          Album not found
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

  const totalDuration = album.tracks.reduce((sum, t) => sum + t.duration_secs, 0);
  const releaseYear = album.tracks.find((t) => t.release_year)?.release_year ?? null;

  function handlePlayAlbum() {
    if (!album || album.tracks.length === 0) return;
    setQueue(album.tracks, 0);
    AudioPlayer.HandlePlay(album.tracks[0]);
  }

  function handleShuffleAlbum() {
    if (!album || album.tracks.length === 0) return;
    const firstIdx = Math.floor(Math.random() * album.tracks.length);
    const chosen = album.tracks[firstIdx];
    setQueue(album.tracks, firstIdx);
    AudioPlayer.HandlePlay(chosen).then(() => {
      if (!usePlayerStore.getState().is_shuffled) {
        toggleShuffle();
      }
    });
  }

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
          {album.artwork_path ? (
            <img
              src={convertFileSrc(album.artwork_path)}
              alt={album.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <Disc3 size={48} strokeWidth={1.3} className="text-(--color-text-muted)" aria-hidden="true" />
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-(--space-2)">
          <span className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-accent)">
            Album
          </span>
          <h1 className="text-(length:--text-2xl) font-semibold text-(--color-text-primary) truncate">
            {album.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-(--space-4) gap-y-(--space-1) text-(length:--text-sm) text-(--color-text-secondary)">
            <Link
              to={getArtistRoute(album.artist)}
              className="inline-flex items-center gap-1.5 hover:text-(--color-accent) hover:underline transition-colors"
            >
              <Mic2 size={14} aria-hidden="true" />
              {album.artist}
            </Link>
            <span className="font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
              {releaseYear ? `${releaseYear} · ` : ""}
              {album.tracks.length} {album.tracks.length === 1 ? "track" : "tracks"} ·{" "}
              {formatDuration(totalDuration)}
            </span>
          </div>

          <div className="mt-(--space-3) flex items-center gap-(--space-3)">
            <button
              type="button"
              onClick={handlePlayAlbum}
              className="inline-flex items-center gap-2 px-(--space-4) py-(--space-2) rounded-(--radius-sm) bg-(--color-accent) text-(--color-accent-contrast) text-(length:--text-xs) font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Play size={14} fill="currentColor" aria-hidden="true" />
              Play album
            </button>

            <button
              type="button"
              onClick={handleShuffleAlbum}
              disabled={album.tracks.length <= 1}
              className="inline-flex items-center gap-2 px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) hover:border-(--color-accent) disabled:opacity-45 transition-colors cursor-pointer"
            >
              <Shuffle size={14} aria-hidden="true" />
              Shuffle
            </button>
          </div>
        </div>
      </header>

      <section className="divide-y divide-(--color-border-subtle) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
        {album.tracks.map((track, idx) => {
          const active = currentTrack?.id === track.id;
          return (
            <div
              key={track.id}
              onClick={() => AudioPlayer.handleTrackClick(track, album.tracks)}
              className={`flex items-center gap-(--space-3) px-(--space-4) py-(--space-3) hover:bg-(--color-surface-hover) transition-colors cursor-pointer ${
                active ? "bg-(--color-accent-soft)" : ""
              }`}
            >
              <span className="w-6 font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
                {track.track_number ?? idx + 1}
              </span>
              <div className="flex-1 min-w-0">
                <Link
                  to={getSongRoute(track.id)}
                  onClick={(e) => e.stopPropagation()}
                  className={`truncate block text-(length:--text-base) font-medium hover:underline ${
                    active ? "text-(--color-accent)" : "text-(--color-text-primary)"
                  }`}
                >
                  {track.title}
                </Link>
                <Link
                  to={getArtistRoute(track.artist)}
                  onClick={(e) => e.stopPropagation()}
                  className="truncate block text-(length:--text-xs) text-(--color-text-secondary) hover:text-(--color-accent) hover:underline"
                >
                  {track.artist}
                </Link>
              </div>
              <span className="font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
                {formatDuration(track.duration_secs)}
              </span>
            </div>
          );
        })}
      </section>
    </div>
  );
}
