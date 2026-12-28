interface TagInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "number";
  min?: number;
  max?: number;
  placeholder?: string;
}

function TagInput({ label, value, onChange, type = "text", min, max, placeholder }: TagInputProps) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-(length:--text-xs) font-medium text-(--color-text-secondary)">
        {label}
      </span>
      <input
        type={type}
        min={min}
        max={max}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-bg) border border-(--color-border) text-(length:--text-base) text-(--color-text-primary) focus:outline-none focus:border-(--color-accent)"
      />
    </label>
  );
}

export interface TagFieldsProps {
  title: string;
  artist: string;
  album: string;
  albumArtist: string;
  trackNumber: string;
  releaseYear: string;
  genre: string;
  onTitleChange: (v: string) => void;
  onArtistChange: (v: string) => void;
  onAlbumChange: (v: string) => void;
  onAlbumArtistChange: (v: string) => void;
  onTrackNumberChange: (v: string) => void;
  onReleaseYearChange: (v: string) => void;
  onGenreChange: (v: string) => void;
}

export function TagFields(props: TagFieldsProps) {
  return (
    <>
      <TagInput label="Title" value={props.title} onChange={props.onTitleChange} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-(--space-4)">
        <TagInput label="Artist" value={props.artist} onChange={props.onArtistChange} />
        <TagInput label="Album Artist" value={props.albumArtist} onChange={props.onAlbumArtistChange} />
      </div>
      <TagInput label="Album" value={props.album} onChange={props.onAlbumChange} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-(--space-4)">
        <TagInput label="Track #" type="number" min={1} value={props.trackNumber} placeholder="1" onChange={props.onTrackNumberChange} />
        <TagInput label="Release Year" type="number" min={1900} max={2100} value={props.releaseYear} placeholder="2024" onChange={props.onReleaseYearChange} />
        <TagInput label="Genre" value={props.genre} placeholder="Hip-Hop" onChange={props.onGenreChange} />
      </div>
    </>
  );
}
