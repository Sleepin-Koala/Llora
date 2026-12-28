import { FileUp, Pencil } from "lucide-react";
import { open } from "@tauri-apps/plugin-dialog";
import { DatabaseService, LyricsEditorMode } from "../../../../services/database";
import { SegmentedControl } from "../../../widgets/SegmentedControl";

const LYRICS_MODES: {
  id: LyricsEditorMode;
  label: string;
  filterName: string;
  extensions: string[];
  placeholder: string;
}[] = [
  { id: "unsynced", label: "Unsynced", filterName: "Plain Lyrics", extensions: ["txt"], placeholder: "Paste plain lyrics line by line..." },
  { id: "synced", label: "Synced (.lrc)", filterName: "Synced LRC", extensions: ["lrc", "txt"], placeholder: "[00:12.34] First line\n[00:16.80] Second line" },
  { id: "ttml", label: "TTML", filterName: "TTML Lyrics", extensions: ["ttml", "xml"], placeholder: '<tt xmlns="http://www.w3.org/ns/ttml">\n  <body><div><p begin="00:12.340">First line</p></div></body>\n</tt>' },
];

export interface LyricsEditorSectionProps {
  lyricsMode: LyricsEditorMode;
  lyricsText: string;
  isEditing: boolean;
  onModeChange: (mode: LyricsEditorMode) => void;
  onTextChange: (text: string) => void;
  onToggleEdit: () => void;
  onError: (msg: string) => void;
}

export function LyricsEditorSection({
  lyricsMode,
  lyricsText,
  isEditing,
  onModeChange,
  onTextChange,
  onToggleEdit,
  onError,
}: LyricsEditorSectionProps) {
  const activeMeta = LYRICS_MODES.find((m) => m.id === lyricsMode) ?? LYRICS_MODES[0];

  async function handleUpload() {
    try {
      const picked = await open({ multiple: false, filters: [{ name: activeMeta.filterName, extensions: activeMeta.extensions }] });
      if (!picked) return;
      onTextChange(await DatabaseService.readLyricsFile(picked));
      if (!isEditing) onToggleEdit();
    } catch (err) {
      onError(String(err));
    }
  }

  return (
    <div className="pt-(--space-4) mt-(--space-2) border-t border-(--color-border-subtle) flex flex-col gap-(--space-3)">
      <div className="flex flex-wrap items-center justify-between gap-(--space-3)">
        <span className="text-(length:--text-xs) font-medium text-(--color-text-secondary)">Lyrics</span>
        <SegmentedControl options={LYRICS_MODES} value={lyricsMode} onChange={onModeChange} />
      </div>

      <div className="flex flex-wrap items-center gap-(--space-2)">
        <button type="button" onClick={handleUpload} className="inline-flex items-center gap-2 px-(--space-3) py-1.5 rounded-(--radius-sm) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) hover:border-(--color-accent) cursor-pointer">
          <FileUp size={13} aria-hidden="true" />
          Upload {activeMeta.label} file
        </button>
        <button
          type="button"
          onClick={onToggleEdit}
          aria-pressed={isEditing}
          className={`inline-flex items-center gap-2 px-(--space-3) py-1.5 rounded-(--radius-sm) border text-(length:--text-xs) cursor-pointer ${
            isEditing
              ? "bg-(--color-accent-soft) border-(--color-accent) text-(--color-accent)"
              : "bg-(--color-surface-elevated) border-(--color-border) text-(--color-text-primary) hover:border-(--color-accent)"
          }`}
        >
          <Pencil size={13} aria-hidden="true" />
          {isEditing ? "Finish editing" : "Edit / paste text"}
        </button>
      </div>

      {isEditing ? (
        <textarea
          rows={8}
          value={lyricsText}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder={activeMeta.placeholder}
          className="w-full px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-bg) border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) font-(family-name:--font-mono) leading-relaxed resize-y focus:outline-none focus:border-(--color-accent)"
        />
      ) : (
        <div className="p-(--space-3) rounded-(--radius-sm) bg-(--color-bg) border border-(--color-border-subtle) text-(length:--text-xs) text-(--color-text-muted) font-(family-name:--font-mono) max-h-36 overflow-y-auto whitespace-pre-wrap">
          {lyricsText.trim() ? lyricsText : `No ${activeMeta.label.toLowerCase()} lyrics loaded yet. Upload a file or click "Edit / paste text".`}
        </div>
      )}
    </div>
  );
}
