import { FormEvent, useMemo, useState } from "react";
import { ArrowLeft, Check, Music, Save, Tag } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { convertFileSrc } from "@tauri-apps/api/core";
import { TracksStore } from "../../stores/music";
import { DatabaseService } from "../../services/database";

export default function EditTagView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const tracks = TracksStore((s) => s.musics);
  const updateMusics = TracksStore((s) => s.updateMusics);

  const decodedId = id ? decodeURIComponent(id) : "";
  const track = useMemo(
    () => tracks.find((t) => t.id === decodedId),
    [tracks, decodedId]
  );

  const [title, setTitle] = useState(() => track?.title ?? "");
  const [artist, setArtist] = useState(() => track?.artist ?? "");
  const [album, setAlbum] = useState(() => track?.album ?? "");
  const [albumArtist, setAlbumArtist] = useState(() => track?.album_artist ?? "");
  const [trackNumber, setTrackNumber] = useState(() =>
    track?.track_number != null ? String(track.track_number) : ""
  );
  const [releaseYear, setReleaseYear] = useState(() =>
    track?.release_year != null ? String(track.release_year) : ""
  );
  const [genre, setGenre] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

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

  const extension =
    track.file_path.split(".").pop()?.toUpperCase() ?? "AUDIO";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!track) return;
    setError(null);
    setSaved(false);
    setIsSaving(true);

    try {
      const parsedTrack = trackNumber.trim() ? Number(trackNumber.trim()) : undefined;
      const parsedYear = releaseYear.trim() ? Number(releaseYear.trim()) : undefined;

      const updatedTracks = await DatabaseService.setTags({
        file_path: track.file_path,
        title: title.trim() || undefined,
        artist: artist.trim() || undefined,
        album: album.trim() || undefined,
        album_artist: albumArtist.trim() || undefined,
        track: parsedTrack && Number.isFinite(parsedTrack) ? parsedTrack : undefined,
        year: parsedYear && Number.isFinite(parsedYear) ? parsedYear : undefined,
        genre: genre.trim() || undefined,
      });

      updateMusics(updatedTracks);
      setSaved(true);
    } catch (err) {
      setError(String(err));
    } finally {
      setIsSaving(false);
    }
  }

  const inputClass =
    "w-full px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-bg) border border-(--color-border) text-(length:--text-base) text-(--color-text-primary) focus:outline-none focus:border-(--color-accent) transition-colors";

  return (
    <div className="py-(--space-6) max-w-2xl flex flex-col gap-(--space-6)">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="self-start inline-flex items-center gap-2 px-(--space-3) py-1.5 rounded-(--radius-sm) bg-(--color-surface) border border-(--color-border-subtle) text-(length:--text-xs) text-(--color-text-secondary) hover:text-(--color-text-primary) hover:border-(--color-border) transition-colors cursor-pointer"
      >
        <ArrowLeft size={14} aria-hidden="true" />
        Back
      </button>

      <header className="flex items-center gap-(--space-4) p-(--space-4) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
        <div className="w-16 h-16 rounded-(--radius-artwork) overflow-hidden bg-(--color-surface-elevated) flex items-center justify-center flex-none">
          {track.artwork_path ? (
            <img
              src={convertFileSrc(track.artwork_path)}
              alt={track.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <Music size={24} strokeWidth={1.5} className="text-(--color-text-muted)" aria-hidden="true" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-(--space-2)">
            <Tag size={14} className="text-(--color-accent)" aria-hidden="true" />
            <span className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-accent)">
              Edit Tags · {extension}
            </span>
          </div>
          <h1 className="truncate text-(length:--text-lg) font-semibold text-(--color-text-primary)">
            {track.title}
          </h1>
          <p className="truncate font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted)">
            {track.file_path}
          </p>
        </div>
      </header>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-(--space-4) p-(--space-6) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)"
      >
        <label className="flex flex-col gap-1.5">
          <span className="text-(length:--text-xs) font-medium text-(--color-text-secondary)">
            Title
          </span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-(--space-4)">
          <label className="flex flex-col gap-1.5">
            <span className="text-(length:--text-xs) font-medium text-(--color-text-secondary)">
              Artist
            </span>
            <input
              type="text"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-(length:--text-xs) font-medium text-(--color-text-secondary)">
              Album Artist
            </span>
            <input
              type="text"
              value={albumArtist}
              onChange={(e) => setAlbumArtist(e.target.value)}
              className={inputClass}
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-(length:--text-xs) font-medium text-(--color-text-secondary)">
            Album
          </span>
          <input
            type="text"
            value={album}
            onChange={(e) => setAlbum(e.target.value)}
            className={inputClass}
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-(--space-4)">
          <label className="flex flex-col gap-1.5">
            <span className="text-(length:--text-xs) font-medium text-(--color-text-secondary)">
              Track #
            </span>
            <input
              type="number"
              min={1}
              value={trackNumber}
              onChange={(e) => setTrackNumber(e.target.value)}
              placeholder="e.g. 1"
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-(length:--text-xs) font-medium text-(--color-text-secondary)">
              Release Year
            </span>
            <input
              type="number"
              min={1900}
              max={2100}
              value={releaseYear}
              onChange={(e) => setReleaseYear(e.target.value)}
              placeholder="e.g. 2024"
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-(length:--text-xs) font-medium text-(--color-text-secondary)">
              Genre (optional)
            </span>
            <input
              type="text"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              placeholder="e.g. Hip-Hop"
              className={inputClass}
            />
          </label>
        </div>

        {error && (
          <p className="text-(length:--text-xs) text-(--color-danger)">{error}</p>
        )}

        {saved && (
          <p className="inline-flex items-center gap-1.5 text-(length:--text-xs) text-(--color-success)">
            <Check size={14} aria-hidden="true" />
            Tags saved to file and library updated.
          </p>
        )}

        <div className="flex items-center justify-end gap-(--space-3) pt-(--space-2)">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) hover:border-(--color-accent) cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-(--space-4) py-(--space-2) rounded-(--radius-sm) bg-(--color-accent) text-(--color-accent-contrast) text-(length:--text-xs) font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            <Save size={14} aria-hidden="true" />
            {isSaving ? "Saving..." : "Save tags"}
          </button>
        </div>
      </form>
    </div>
  );
}
