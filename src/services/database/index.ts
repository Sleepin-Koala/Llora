import { invoke } from "@tauri-apps/api/core";
import { TrackItem } from "../../types/Track";
import { AnalyticsSummary } from "../../components/AnalyticsView/types";

export type LyricsEditorMode = "unsynced" | "synced" | "ttml";

export interface SetTagsPayload {
  file_path: string;
  title?: string;
  artist?: string;
  album?: string;
  album_artist?: string;
  year?: number;
  genre?: string;
  track?: number;
  lyrics?: string;
  lyrics_mode?: LyricsEditorMode;
}

export const DatabaseService = {
  async scanFolder(path: string): Promise<TrackItem[]> {
    return await invoke<TrackItem[]>("scan_folder", { path });
  },

  async incrementPlayCount(trackId: string): Promise<void> {
    await invoke<void>("increment_play_count", { trackId });
  },

  async splitArtist(artistName: string , separator: string): Promise<TrackItem[]> {
    return await invoke<TrackItem[]>("split_artist", { artistName , separator});
  },

  async setTags(payload: SetTagsPayload): Promise<TrackItem[]> {
    return await invoke<TrackItem[]>("set_tags", { payload });
  },

  async getRawLyrics(musicPath: string): Promise<string | null> {
    return await invoke<string | null>("get_raw_lyrics", { musicPath });
  },

  async readLyricsFile(path: string): Promise<string> {
    return await invoke<string>("read_lyrics_file", { path });
  },

  async getAnalytics(): Promise<AnalyticsSummary> {
    return await invoke<AnalyticsSummary>("get_analytics");
  },
};
