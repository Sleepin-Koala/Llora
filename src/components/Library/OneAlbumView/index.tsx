import { useMemo } from "react";
import { Disc3, Mic2, Play, Shuffle } from "lucide-react";
import { Link, useParams } from "react-router";
import { TracksStore } from "../../../stores/music";
import { usePlayerStore } from "../../../stores/playerStore";
import { NavigationPath } from "../../../stores/core";
import AudioPlayer from "../../../services/AudioPlayer";
import { loadAlbums } from "../../../utils/loadAlbum";
import { formatDuration } from "../../../utils/format";
import { getArtistRoute } from "../../../utils/routes";
import { Artwork } from "../../widgets/Artwork";
import { BackButton } from "../../widgets/BackButton";
import { EmptyState } from "../../widgets/EmptyState";
import { TrackListRow } from "../../widgets/TrackListRow";

export default function OneAlbumView() {
  const { key } = useParams();
  const tracks = TracksStore((s) => s.musics);
  const currentTrack = usePlayerStore((s) => s.current_track);
  const setQueue = usePlayerStore((s) => s.set_queue);
  const toggleShuffle = usePlayerStore((s) => s.toggle_shuffle);

  const decodedKey = key ? decodeURIComponent(key) : "";
  const album = useMemo(() => {
    const albums = loadAlbums(tracks);
    return albums.find((a) => a.key === decodedKey) ?? albums.find((a) => a.title === decodedKey);
  }, [tracks, decodedKey]);

  if (!album) {
    return <EmptyState icon={Disc3} title="Album not found" action={<BackButton label="Go back" fallbackTo={NavigationPath.Albums} />} />;
  }

  const totalDuration = album.tracks.reduce((sum, t) => sum + t.duration_secs, 0);
  const releaseYear = album.tracks.find((t) => t.release_year)?.release_year ?? null;

  function handlePlayAlbum() {
    if (!album?.tracks.length) return;
    setQueue(album.tracks, 0);
    AudioPlayer.HandlePlay(album.tracks[0]);
  }

  function handleShuffleAlbum() {
    if (!album?.tracks.length) return;
    const firstIdx = Math.floor(Math.random() * album.tracks.length);
    setQueue(album.tracks, firstIdx);
    AudioPlayer.HandlePlay(album.tracks[firstIdx]).then(() => {
      if (!usePlayerStore.getState().is_shuffled) toggleShuffle();
    });
  }

  return (
    <div className="py-(--space-6) max-w-(--layout-content-max-width) flex flex-col gap-(--space-6)">
      <BackButton />
      <header className="flex flex-col sm:flex-row items-start sm:items-end gap-(--space-6) p-(--space-6) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
        <Artwork path={album.artwork_path} alt={album.title} kind="album" sizeClass="w-40 h-40" iconSize={48} lazy={false} className="border border-(--color-border-subtle)" />
        <div className="flex-1 min-w-0 flex flex-col gap-(--space-2)">
          <span className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-accent)">Album</span>
          <h1 className="text-(length:--text-2xl) font-semibold text-(--color-text-primary) truncate">{album.title}</h1>
          <div className="flex flex-wrap items-center gap-x-(--space-4) gap-y-(--space-1) text-(length:--text-sm) text-(--color-text-secondary)">
            <Link to={getArtistRoute(album.artist)} className="inline-flex items-center gap-1.5 hover:text-(--color-accent) hover:underline">
              <Mic2 size={14} aria-hidden="true" />
              {album.artist}
            </Link>
            <span className="font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
              {releaseYear ? `${releaseYear} · ` : ""}
              {album.tracks.length} {album.tracks.length === 1 ? "track" : "tracks"} · {formatDuration(totalDuration)}
            </span>
          </div>
          <div className="mt-(--space-3) flex items-center gap-(--space-3)">
            <button type="button" onClick={handlePlayAlbum} className="inline-flex items-center gap-2 px-(--space-4) py-(--space-2) rounded-(--radius-sm) bg-(--color-accent) text-(--color-accent-contrast) text-(length:--text-xs) font-semibold hover:opacity-90 cursor-pointer">
              <Play size={14} fill="currentColor" aria-hidden="true" />
              Play album
            </button>
            <button type="button" onClick={handleShuffleAlbum} disabled={album.tracks.length <= 1} className="inline-flex items-center gap-2 px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) hover:border-(--color-accent) disabled:opacity-45 cursor-pointer">
              <Shuffle size={14} aria-hidden="true" />
              Shuffle
            </button>
          </div>
        </div>
      </header>

      <section className="divide-y divide-(--color-border-subtle) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
        {album.tracks.map((track, idx) => (
          <TrackListRow
            key={track.id}
            track={track}
            indexLabel={track.track_number ?? idx + 1}
            isActive={currentTrack?.id === track.id}
            artists={track.artists?.length ? track.artists : [track.artist]}
            onPlay={() => AudioPlayer.handleTrackClick(track, album.tracks)}
          />
        ))}
      </section>
    </div>
  );
}
