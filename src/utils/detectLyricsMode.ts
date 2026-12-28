import { LyricsEditorMode } from "../services/database";

export function detectLyricsMode(raw: string): LyricsEditorMode {
  if (raw.includes("<tt") && raw.includes("<p")) return "ttml";
  if (/^\[\d{1,2}:\d{2}/m.test(raw)) return "synced";
  return "unsynced";
}