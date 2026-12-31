export type LyricsMode = "karaoke" | "share";
export type LyricsTab = "synced" | "uslt";

export interface LyricWord {
  start_ms: number | null;
  end_ms: number | null;
  text: string | null;
}

export interface LyricLine {
  start_ms: number | null;
  end_ms: number | null;
  text: string | null;
  is_background: boolean | null;
  words: LyricWord[] | null;
}

export interface LyricsData {
  plain: string | null;
  synced: LyricLine[] | null;
}

export interface LyricsSelectionData {
  x: number;
  y: number;
  text: string;
}

export interface SyncedLyricsProps {
  data: LyricLine[];
}

export interface PlainLyricsProps {
  text: string;
}

export interface LyricsFrameProps {
  lyricsData: LyricsData | null;
  activeTab: LyricsTab;
}

export interface ShareLyricsViewProps {
  lyricsSelected: string;
}
