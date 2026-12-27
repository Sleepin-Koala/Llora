import { invoke } from "@tauri-apps/api/core";
import { TrackItem } from "../../types/Track";

export const DatabaseService = {
  async scanFolder(path: string): Promise<TrackItem[]> {
    return await invoke<TrackItem[]>("scan_folder", { path });
  },

  async incrementPlayCount(trackId: string): Promise<void> {
    await invoke<void>("increment_play_count", { trackId });
  },

  async splitArtist(artistName: string): Promise<TrackItem[]> {
    return await invoke<TrackItem[]>("split_artist", { artistName });
  },
};
