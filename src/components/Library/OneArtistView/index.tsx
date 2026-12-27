import { useMemo, useState } from "react";
import { ArrowLeft, Disc3, Mic2, Play, Shuffle, Split } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { convertFileSrc } from "@tauri-apps/api/core";
import { TracksStore } from "../../../stores/music";
import { usePlayerStore } from "../../../stores/playerStore";
import AudioPlayer from "../../../services/AudioPlayer";
import { loadAlbums } from "../../../utils/loadAlbum";
import { formatDuration } from "../../../utils/format";
import { getAlbumKey, getAlbumRoute, getSongRoute } from "../../../utils/routes";
import { DatabaseService } from "../../../services/database";
import { NavigationPath } from "../../../stores/core";

export default function OneArtistView() {
  const { name } = useParams();
  const navigate = useNavigate();
  const tracks = TracksStore((s) => s.musics);
  const currentTrack = usePlayerStore((s) => s.current_track);
  const setQueue = usePlayerStore((s) => s.set_queue);
  const toggleShuffle = usePlayerStore((s) => s.toggle_shuffle);
  const updateMusics = TracksStore((s) => s.updateMusics);
  const [isSplitting, setIsSplitting] = useState(false);



    async function handleConfirmSplit() {
      setIsSplitting(true);
      try {
        const updated = await DatabaseService.splitArtist(artistName);
        updateMusics(updated);
      } catch (e) {
        console.error("Failed to split artist:", e);
      } finally {
        setIsSplitting(false);
      }
    }

    function onSliping(){
      handleConfirmSplit()
      navigate(NavigationPath.Artists)
    }

  const artistName = name ? decodeURIComponent(name) : "";
  const artistTracks = useMemo(
    () =>
      tracks.filter((t) => {
        const list = t.artists && t.artists.length > 0 ? t.artists : [t.artist];
        return list.includes(artistName) || t.album_artist === artistName;
      }),
    [tracks, artistName]
  );

  const artistAlbums = useMemo(
    () => loadAlbums(artistTracks),
    [artistTracks]
  );



  const artwork = artistTracks.find((t) => t.artwork_path)?.artwork_path ?? null;

  if (artistTracks.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-(--space-3) text-center">
        <Mic2 size={36} strokeWidth={1.4} className="text-(--color-text-muted)" aria-hidden="true" />
        <p className="text-(length:--text-base) font-medium text-(--color-text-primary)">
          Artist not found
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

  const hasComma = artistName.includes(",");

  function handlePlayAll() {
    setQueue(artistTracks, 0);
    AudioPlayer.HandlePlay(artistTracks[0]);
  }

  function handleShuffleAll() {
    const firstIdx = Math.floor(Math.random() * artistTracks.length);
    const chosen = artistTracks[firstIdx];
    setQueue(artistTracks, firstIdx);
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
        <div className="w-36 h-36 rounded-full overflow-hidden bg-(--color-surface-elevated) border border-(--color-border-subtle) flex items-center justify-center flex-none">
          {artwork ? (
            <img
              src={convertFileSrc(artwork)}
              alt={artistName}
              className="w-full h-full object-cover"
            />
          ) : (
            <Mic2 size={44} strokeWidth={1.3} className="text-(--color-text-muted)" aria-hidden="true" />
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-(--space-2)">
          <span className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-accent)">
            Artist
          </span>
          <h1 className="text-(length:--text-2xl) font-semibold text-(--color-text-primary) truncate">
            {artistName}
          </h1>
          <span className="font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
            {artistAlbums.length} {artistAlbums.length === 1 ? "album" : "albums"} ·{" "}
            {artistTracks.length} {artistTracks.length === 1 ? "track" : "tracks"}
          </span>

          <div className="mt-(--space-3) flex items-center gap-(--space-3)">
            <button
              type="button"
              onClick={handlePlayAll}
              className="inline-flex items-center gap-2 px-(--space-4) py-(--space-2) rounded-(--radius-sm) bg-(--color-accent) text-(--color-accent-contrast) text-(length:--text-xs) font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Play size={14} fill="currentColor" aria-hidden="true" />
              Play all
            </button>

            <button
              type="button"
              onClick={handleShuffleAll}
              disabled={artistTracks.length <= 1}
              className="inline-flex items-center gap-2 px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) hover:border-(--color-accent) disabled:opacity-45 transition-colors cursor-pointer"
            >
              <Shuffle size={14} aria-hidden="true" />
              Shuffle
            </button>
          </div>
        </div>
      </header>

      {hasComma && 
      <section className="flex flex-col sm:flex-row items-start sm:items-end gap-(--space-6) p-(--space-6) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
          <p className="text-(length:--text-xl)  font-semibold text-(--color-text-primary) truncate">
             THIS ARTIST NAME CONTAIN A COMMA , DO YOU WANT TO SPLIT ? 
          </p>

          <div className="mt-(--space-3) flex items-center gap-(--space-3)">
            <button
                  type="button"
                  title="Split combined artist"
                  aria-label={`Split ${artistName}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSliping();
                  }}
                  className=" inline-flex items-center rounded-sm px-(--space-3) py-(--space-2) bg-surface-elevated border border-(--color-border) text-(length:--text-2xs) text-(--color-accent) hover:border-(--color-accent) transition-colors cursor-pointer z-10"
                >
                  <Split size={14} aria-hidden="true" />
                  Split
                </button>

            <button
              type="button"
              onClick={handleShuffleAll}
              disabled={artistTracks.length <= 1}
              className="inline-flex items-center gap-2 px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-danger border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) hover:border-(--color-accent) disabled:opacity-45 transition-colors cursor-pointer"
            >
              NO
            </button>


          </div>
      </section>

}



      <section className="flex flex-col gap-(--space-3)">
        <h2 className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-text-muted)">
          Albums
        </h2>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-(--space-4)">
          {artistAlbums.map((album) => (
            <Link
              key={album.key}
              to={getAlbumRoute(album.key)}
              className="group flex flex-col p-(--space-3) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle) hover:bg-(--color-surface-hover) hover:border-(--color-border) transition-colors"
            >
              <div className="w-full aspect-square rounded-(--radius-artwork) overflow-hidden bg-(--color-surface-elevated) mb-(--space-2) flex items-center justify-center">
                {album.artwork_path ? (
                  <img
                    src={convertFileSrc(album.artwork_path)}
                    alt={album.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Disc3 size={28} strokeWidth={1.4} className="text-(--color-text-muted)" aria-hidden="true" />
                )}
              </div>
              <span className="truncate text-(length:--text-sm) font-medium text-(--color-text-primary) group-hover:text-(--color-accent)">
                {album.title}
              </span>
              <span className="font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted)">
                {album.tracks.length} {album.tracks.length === 1 ? "track" : "tracks"}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-(--space-3)">
        <h2 className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-text-muted)">
          Tracks
        </h2>
        <div className="divide-y divide-(--color-border-subtle) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
          {artistTracks.map((track, idx) => {
            const active = currentTrack?.id === track.id;
            return (
              <div
                key={track.id}
                onClick={() => AudioPlayer.handleTrackClick(track, artistTracks)}
                className={`flex items-center gap-(--space-3) px-(--space-4) py-(--space-3) hover:bg-(--color-surface-hover) transition-colors cursor-pointer ${
                  active ? "bg-(--color-accent-soft)" : ""
                }`}
              >
                <span className="w-6 font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
                  {idx + 1}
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
                    to={getAlbumRoute(getAlbumKey(track))}
                    onClick={(e) => e.stopPropagation()}
                    className="truncate block text-(length:--text-xs) text-(--color-text-muted) hover:text-(--color-accent) hover:underline"
                  >
                    {track.album}
                  </Link>
                </div>
                <span className="font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
                  {formatDuration(track.duration_secs)}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
