import { useMemo } from "react";
import { Mic2, Play, Shuffle } from "lucide-react";
import { Link, useParams } from "react-router";
import { TracksStore } from "../../../stores/music";
import { usePlayerStore } from "../../../stores/playerStore";
import AudioPlayer from "../../../services/AudioPlayer";
import { loadAlbums } from "../../../utils/loadAlbum";
import { getAlbumKey, getAlbumRoute } from "../../../utils/routes";
import { Artwork } from "../../widgets/Artwork";
import { BackButton } from "../../widgets/BackButton";
import { EmptyState } from "../../widgets/EmptyState";
import { TrackListRow } from "../../widgets/TrackListRow";

export default function OneArtistView() {
  const { name } = useParams();
  const tracks = TracksStore((s) => s.musics);
  const currentTrack = usePlayerStore((s) => s.current_track);
  const setQueue = usePlayerStore((s) => s.set_queue);
  const toggleShuffle = usePlayerStore((s) => s.toggle_shuffle);

  const artistName = name ? decodeURIComponent(name) : "";
  const artistTracks = useMemo(
    () => tracks.filter((t) => (t.artists?.length ? t.artists : [t.artist]).includes(artistName) || t.album_artist === artistName),
    [tracks, artistName]
  );
  const artistAlbums = useMemo(() => loadAlbums(artistTracks), [artistTracks]);
  const artwork = artistTracks.find((t) => t.artwork_path)?.artwork_path ?? null;

  if (artistTracks.length === 0) {
    return <EmptyState icon={Mic2} title="Artist not found" action={<BackButton label="Go back" />} />;
  }

  function handlePlayAll() {
    setQueue(artistTracks, 0);
    AudioPlayer.HandlePlay(artistTracks[0]);
  }

  function handleShuffleAll() {
    const firstIdx = Math.floor(Math.random() * artistTracks.length);
    setQueue(artistTracks, firstIdx);
    AudioPlayer.HandlePlay(artistTracks[firstIdx]).then(() => {
      if (!usePlayerStore.getState().is_shuffled) toggleShuffle();
    });
  }

  return (
    <div className="py-(--space-6) max-w-(--layout-content-max-width) flex flex-col gap-(--space-6)">
      <BackButton />
      <header className="flex flex-col sm:flex-row items-start sm:items-end gap-(--space-6) p-(--space-6) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
        <Artwork path={artwork} alt={artistName} kind="artist" sizeClass="w-36 h-36" iconSize={44} roundedClass="rounded-full" lazy={false} className="border border-(--color-border-subtle)" />
        <div className="flex-1 min-w-0 flex flex-col gap-(--space-2)">
          <span className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-accent)">Artist</span>
          <h1 className="text-(length:--text-2xl) font-semibold text-(--color-text-primary) truncate">{artistName}</h1>
          <span className="font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
            {artistAlbums.length} {artistAlbums.length === 1 ? "album" : "albums"} · {artistTracks.length} {artistTracks.length === 1 ? "track" : "tracks"}
          </span>
          <div className="mt-(--space-3) flex items-center gap-(--space-3)">
            <button type="button" onClick={handlePlayAll} className="inline-flex items-center gap-2 px-(--space-4) py-(--space-2) rounded-(--radius-sm) bg-(--color-accent) text-(--color-accent-contrast) text-(length:--text-xs) font-semibold hover:opacity-90 cursor-pointer">
              <Play size={14} fill="currentColor" aria-hidden="true" />
              Play all
            </button>
            <button type="button" onClick={handleShuffleAll} disabled={artistTracks.length <= 1} className="inline-flex items-center gap-2 px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) hover:border-(--color-accent) disabled:opacity-45 cursor-pointer">
              <Shuffle size={14} aria-hidden="true" />
              Shuffle
            </button>
          </div>
        </div>
      </header>

      <section className="flex flex-col gap-(--space-3)">
        <h2 className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-text-muted)">Albums</h2>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-(--space-4)">
          {artistAlbums.map((album) => (
            <Link key={album.key} to={getAlbumRoute(album.key)} className="group flex flex-col p-(--space-3) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle) hover:bg-(--color-surface-hover) hover:border-(--color-border)">
              <Artwork path={album.artwork_path} alt={album.title} kind="album" sizeClass="w-full aspect-square" iconSize={28} className="mb-(--space-2)" />
              <span className="truncate text-(length:--text-sm) font-medium text-(--color-text-primary) group-hover:text-(--color-accent)">{album.title}</span>
              <span className="font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted)">{album.tracks.length} {album.tracks.length === 1 ? "track" : "tracks"}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-(--space-3)">
        <h2 className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-text-muted)">Tracks</h2>
        <div className="divide-y divide-(--color-border-subtle) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
          {artistTracks.map((track, idx) => (
            <TrackListRow
              key={track.id}
              track={track}
              indexLabel={idx + 1}
              isActive={currentTrack?.id === track.id}
              subtitle={track.album}
              subtitleTo={getAlbumRoute(getAlbumKey(track))}
              onPlay={() => AudioPlayer.handleTrackClick(track, artistTracks)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
