import { FormEvent, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { TracksStore } from "../../stores/music";
import { usePlayerStore } from "../../stores/playerStore";
import { loadAlbums } from "../../utils/loadAlbum";
import { ArtistMatch, loadArtist } from "../../utils/loadArtist";
import { EmptyState } from "../widgets/EmptyState";
import { AlbumsSection } from "./components/AlbumSection";
import { ArtistSection } from "./components/ArtistSection";
import { SongSection } from "./components/SongSection";

export default function SearchView() {
  const tracks = TracksStore((p) => p.musics);
  const currentTrackId = usePlayerStore((p) => p.current_track?.id);
  const [inputText, setInputText] = useState("");

  const query = inputText.trim().toLowerCase();

  const matchingSongs = useMemo(() => {
    if (!query) return [];
    return tracks.filter(
      (t) =>
        t.title.toLowerCase().includes(query) ||
        t.artist.toLowerCase().includes(query) ||
        t.album.toLowerCase().includes(query)
    );
  }, [tracks, query]);

  const matchingAlbums = useMemo(() => {
    if (!query) return [];
    return loadAlbums(tracks).filter(
      (a) =>
        a.title.toLowerCase().includes(query) ||
        a.artist.toLowerCase().includes(query)
    );
  }, [tracks, query]);

  const matchingArtists = useMemo<ArtistMatch[]>(() => {
    if (!query) return [];
    return loadArtist(tracks).filter((a) =>
      a.name.toLowerCase().includes(query)
    );
  }, [tracks, query]);

  function onFormSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
  }

  return (
    <div className="py-(--space-6) flex flex-col gap-(--space-6) w-full">
      <form
        onSubmit={onFormSubmit}
        className="flex items-center gap-(--space-2) w-full max-w-lg h-10 px-(--space-3) border border-solid border-(--color-border-subtle) rounded-(--radius-md) bg-(--color-surface) transition-colors duration-200 focus-within:border-(--color-accent)"
        role="search"
      >
        <Search
          className="flex-none text-(--color-text-muted)"
          size={16}
          strokeWidth={1.7}
          aria-hidden="true"
        />
        <input
          className="w-full min-w-0 border-none bg-transparent outline-none text-(length:--text-base) text-(--color-text-primary) placeholder:text-(--color-text-muted) [&::-webkit-search-cancel-button]:appearance-none"
          type="search"
          placeholder="Search tracks, albums, artists..."
          aria-label="Search the library"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
        />
        {inputText && (
          <button
            type="button"
            onClick={() => setInputText("")}
            aria-label="Clear search"
            className="flex-none p-1 rounded-(--radius-sm) text-(--color-text-muted) hover:text-(--color-text-primary) hover:bg-(--color-surface-hover) transition-colors"
          >
            <X size={14} strokeWidth={1.8} aria-hidden="true" />
          </button>
        )}
      </form>

      {!query ? (
        <EmptyState
          icon={Search}
          title="Search your library"
          description={`Find songs, albums, and artists across ${tracks.length} tracks.`}
          className="py-(--space-12)"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-(--space-6) items-start w-full">
          <SongSection matchingSongs={matchingSongs} currentSongId={currentTrackId} />
          <AlbumsSection matchingAlbums={matchingAlbums} />
          <ArtistSection matchingArtists={matchingArtists} />
        </div>
      )}
    </div>
  );
}
