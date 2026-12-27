import { useMemo } from "react";
import { Disc3, Play } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { convertFileSrc } from "@tauri-apps/api/core";
import { TracksStore } from "../../../stores/music";
import { TrackItem } from "../../../types/Track";
import { loadAlbums } from "../../../utils/loadAlbum";
import { AlbumSummary } from "../LibraryView/types/album";
import { usePlayerStore } from "../../../stores/playerStore";
import { useSettingsStore } from "../../../stores/settingsStore";
import AudioPlayer from "../../../services/AudioPlayer";
import { getAlbumRoute, getArtistRoute } from "../../../utils/routes";
import { formatTotalDuration } from "../../../utils/format";
import { groupByLetter } from "../../../utils/groupByLetter";

function AlbumCard({
  album,
  onPlayAlbum,
  onOpenAlbum,
}: {
  album: AlbumSummary;
  onPlayAlbum: (tracks: TrackItem[]) => void;
  onOpenAlbum: (key: string) => void;
}) {
  return (
    <div
      onClick={() => onOpenAlbum(album.key)}
      className="group relative flex flex-col text-left p-(--space-3) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle) transition-colors duration-200 hover:bg-(--color-surface-hover) hover:border-(--color-border) cursor-pointer"
    >
      <div className="relative w-full aspect-square rounded-(--radius-artwork) overflow-hidden bg-(--color-surface-elevated) mb-(--space-3) flex items-center justify-center">
        {album.artwork_path ? (
          <img
            src={convertFileSrc(album.artwork_path)}
            alt={album.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        ) : (
          <Disc3 size={32} strokeWidth={1.4} className="text-(--color-text-muted)" aria-hidden="true" />
        )}
        <button
          type="button"
          aria-label={`Play ${album.title}`}
          onClick={(e) => {
            e.stopPropagation();
            onPlayAlbum(album.tracks);
          }}
          className="absolute right-2 bottom-2 w-8 h-8 rounded-full bg-(--color-accent) text-(--color-accent-contrast) flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md cursor-pointer"
        >
          <Play size={14} fill="currentColor" aria-hidden="true" />
        </button>
      </div>
      <Link
        to={getAlbumRoute(album.key)}
        onClick={(e) => e.stopPropagation()}
        className="w-full truncate text-(length:--text-base) font-medium text-(--color-text-primary) group-hover:text-(--color-accent) hover:underline transition-colors"
      >
        {album.title}
      </Link>
      <Link
        to={getArtistRoute(album.artist)}
        onClick={(e) => e.stopPropagation()}
        className="w-full truncate text-(length:--text-sm) text-(--color-text-secondary) hover:text-(--color-accent) hover:underline transition-colors"
      >
        {album.artist}
      </Link>
      <span className="mt-(--space-1) font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted)">
        {album.tracks.length} {album.tracks.length === 1 ? "track" : "tracks"}
      </span>
    </div>
  );
}

export default function AlbumsView() {
  const navigate = useNavigate();
  const tracks = TracksStore((p) => p.musics);
  const updateQueue = usePlayerStore((p) => p.set_queue);
  const groupLetters = useSettingsStore((s) => s.groupByLetter);
  const toggleGroupByLetter = useSettingsStore((s) => s.toggleGroupByLetter);

  const albums = useMemo<AlbumSummary[]>(() => loadAlbums(tracks), [tracks]);
  const totalDuration = useMemo(
    () => tracks.reduce((sum, t) => sum + t.duration_secs, 0),
    [tracks]
  );
  const letterGroups = useMemo(
    () => (groupLetters ? groupByLetter(albums, (a) => a.title) : []),
    [albums, groupLetters]
  );

  if (albums.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-(--space-2) text-center">
        <Disc3 size={36} strokeWidth={1.4} className="text-(--color-text-muted)" aria-hidden="true" />
        <p className="text-(length:--text-sm) font-medium text-(--color-text-primary)">
          No albums yet
        </p>
        <p className="text-(length:--text-xs) text-(--color-text-muted)">
          Load a music folder in Library to see your albums here.
        </p>
      </div>
    );
  }

  function onAlbumClick(albumTracks: TrackItem[]) {
    updateQueue(albumTracks);
    AudioPlayer.HandlePlay(albumTracks[0]);
  }

  return (
    <div className="py-(--space-6) flex flex-col gap-(--space-6)">
      <header className="flex flex-wrap items-center justify-between gap-(--space-4) pb-(--space-3) border-b border-(--color-border-subtle)">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-(length:--text-xl) font-medium text-(--color-text-primary)">
            Albums
          </h1>
          <p className="font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
            {albums.length} {albums.length === 1 ? "album" : "albums"} · {tracks.length}{" "}
            {tracks.length === 1 ? "track" : "tracks"} · {formatTotalDuration(totalDuration)}
          </p>
        </div>

        <button
          type="button"
          onClick={toggleGroupByLetter}
          aria-pressed={groupLetters}
          className={`px-(--space-3) py-1.5 rounded-(--radius-sm) border font-(family-name:--font-mono) text-(length:--text-xs) transition-colors cursor-pointer ${
            groupLetters
              ? "bg-(--color-accent-soft) border-(--color-accent) text-(--color-accent)"
              : "bg-(--color-surface) border-(--color-border-subtle) text-(--color-text-secondary) hover:text-(--color-text-primary)"
          }`}
        >
          A–Z
        </button>
      </header>

      {groupLetters ? (
        <div className="flex flex-col gap-(--space-6)">
          {letterGroups.map((group) => (
            <section key={group.letter} className="flex flex-col gap-(--space-3)">
              <div className="flex items-center gap-(--space-2)">
                <span className="font-(family-name:--font-mono) text-(length:--text-sm) font-semibold text-(--color-accent)">
                  {group.letter}
                </span>
                <span className="font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted)">
                  ({group.items.length})
                </span>
              </div>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-(--space-4)">
                {group.items.map((album) => (
                  <AlbumCard
                    key={album.key}
                    album={album}
                    onPlayAlbum={onAlbumClick}
                    onOpenAlbum={(key) => navigate(getAlbumRoute(key))}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-(--space-4)">
          {albums.map((album) => (
            <AlbumCard
              key={album.key}
              album={album}
              onPlayAlbum={onAlbumClick}
              onOpenAlbum={(key) => navigate(getAlbumRoute(key))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
