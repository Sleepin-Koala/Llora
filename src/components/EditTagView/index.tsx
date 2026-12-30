import { FormEvent, useEffect, useMemo, useState } from "react";
import { Check, Music, Save, Tag } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { TracksStore } from "../../stores/music";
import { NavigationPath } from "../../stores/core";
import { DatabaseService, LyricsEditorMode } from "../../services/database";
import { Artwork } from "../widgets/Artwork";
import { BackButton } from "../widgets/BackButton";
import { EmptyState } from "../widgets/EmptyState";
import { LyricsEditorSection } from "./components/LyricsEditorSection";
import { TagFields } from "./components/TagFields";
import { detectLyricsMode } from "../../utils/detectLyricsMode";



export default function EditTagView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const tracks = TracksStore((s) => s.musics);
  const updateMusics = TracksStore((s) => s.updateMusics);

  const track = useMemo(() => tracks.find((t) => t.id === (id ? decodeURIComponent(id) : "")), [tracks, id]);

  const [title, setTitle] = useState(() => track?.title ?? "");
  const [artist, setArtist] = useState(() => track?.artist ?? "");
  const [album, setAlbum] = useState(() => track?.album ?? "");
  const [albumArtist, setAlbumArtist] = useState(() => track?.album_artist ?? "");
  const [trackNumber, setTrackNumber] = useState(() => (track?.track_number != null ? String(track.track_number) : ""));
  const [releaseYear, setReleaseYear] = useState(() => (track?.release_year != null ? String(track.release_year) : ""));
  const [genre, setGenre] = useState("");
  const [lyricsMode, setLyricsMode] = useState<LyricsEditorMode>("unsynced");
  const [lyricsText, setLyricsText] = useState("");
  const [lyricsDirty, setLyricsDirty] = useState(false);
  const [isEditingLyrics, setIsEditingLyrics] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!track) return;


    DatabaseService.getRawLyrics(track.file_path)
      .then((raw) => {
        if (cancelled || !raw) return;
        setLyricsText(raw);
        setLyricsMode(detectLyricsMode(raw));
      })
      .catch(() => {});


    return () => { cancelled = true; };


  }, [track]);

  if (!track) return <EmptyState icon={Music} title="Track not found" action={<BackButton label="Go back" fallbackTo={NavigationPath.Library} />} />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!track) return;
    setError(null);
    setSaved(false);
    setIsSaving(true);
    try {
      const parsedTrack = trackNumber.trim() ? Number(trackNumber.trim()) : undefined;
      const parsedYear = releaseYear.trim() ? Number(releaseYear.trim()) : undefined;

      updateMusics(await DatabaseService.setTags({
        file_path: track.file_path,
        title: title.trim() || undefined,
        artist: artist.trim() || undefined,
        album: album.trim() || undefined,
        album_artist: albumArtist.trim() || undefined,
        track: parsedTrack && Number.isFinite(parsedTrack) ? parsedTrack : undefined,
        year: parsedYear && Number.isFinite(parsedYear) ? parsedYear : undefined,
        genre: genre.trim() || undefined,
        lyrics: lyricsDirty ? lyricsText : undefined,
        lyrics_mode: lyricsDirty ? lyricsMode : undefined,
      }));

      // to resume , whereever i put the text or load a file , he will put that into uslt , and then put into syly if there is 
      setSaved(true);
      setLyricsDirty(false);
      setIsEditingLyrics(false);
    } catch (err) {
      setError(String(err));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="py-(--space-6) max-w-2xl flex flex-col gap-(--space-6)">
      <BackButton />
      <header className="flex items-center gap-(--space-4) p-(--space-4) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
        <Artwork path={track.artwork_path} alt={track.title} kind="track" sizeClass="w-16 h-16" iconSize={24} lazy={false} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-(--space-2) font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-accent)">
            <Tag size={14} aria-hidden="true" />
            Edit Tags · {track.file_path.split(".").pop()?.toUpperCase() ?? "AUDIO"}
          </div>
          <h1 className="truncate text-(length:--text-lg) font-semibold text-(--color-text-primary)">{track.title}</h1>
          <p className="truncate font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted)">{track.file_path}</p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-col gap-(--space-4) p-(--space-6) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
        <TagFields
          title={title} artist={artist} album={album} albumArtist={albumArtist}
          trackNumber={trackNumber} releaseYear={releaseYear} genre={genre}
          onTitleChange={setTitle} onArtistChange={setArtist} onAlbumChange={setAlbum}
          onAlbumArtistChange={setAlbumArtist} onTrackNumberChange={setTrackNumber}
          onReleaseYearChange={setReleaseYear} onGenreChange={setGenre}
        />
        <LyricsEditorSection
          lyricsMode={lyricsMode}
          lyricsText={lyricsText}
          isEditing={isEditingLyrics}
          onModeChange={(m) => { setLyricsMode(m); setLyricsDirty(true); }}
          onTextChange={(t) => { setLyricsText(t); setLyricsDirty(true); }}
          onToggleEdit={() => setIsEditingLyrics((p) => !p)}
          onError={setError}
        />
        {error && <p className="text-(length:--text-xs) text-(--color-danger)">{error}</p>}
        {saved && <p className="inline-flex items-center gap-1.5 text-(length:--text-xs) text-(--color-success)"><Check size={14} aria-hidden="true" />Tags saved and library updated.</p>}
        <div className="flex items-center justify-end gap-(--space-3) pt-(--space-2)">
          <button type="button" onClick={() => navigate(-1)} className="px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) hover:border-(--color-accent) cursor-pointer">Cancel</button>
          <button type="submit" disabled={isSaving} className="inline-flex items-center gap-2 px-(--space-4) py-(--space-2) rounded-(--radius-sm) bg-(--color-accent) text-(--color-accent-contrast) text-(length:--text-xs) font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"><Save size={14} aria-hidden="true" />{isSaving ? "Saving..." : "Save tags"}</button>
        </div>
      </form>
    </div>
  );
}
