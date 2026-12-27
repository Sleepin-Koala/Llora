import { create } from "zustand";
import { persist } from "zustand/middleware";

export type LyricsSize = "compact" | "normal" | "large";

export interface LyricsColors {
  active: string;
  near: string;
  far: string;
}

export const DEFAULT_LYRICS_COLORS: LyricsColors = {
  active: "#eae8e1",
  near: "#9a9890",
  far: "#6e6c65",
};

interface SettingsState {
  musicFolder: string | null;
  setMusicFolder: (path: string | null) => void;
  lyricsAutoScroll: boolean;
  toggleLyricsAutoScroll: () => void;
  lyricsFocusBlur: boolean;
  toggleLyricsFocusBlur: () => void;
  lyricsSize: LyricsSize;
  setLyricsSize: (size: LyricsSize) => void;
  lyricsCustomColorsEnabled: boolean;
  toggleLyricsCustomColors: () => void;
  lyricsColors: LyricsColors;
  setLyricsColor: (role: keyof LyricsColors, color: string) => void;
  resetLyricsColors: () => void;
  playerBarBlur: boolean;
  togglePlayerBarBlur: () => void;
  queueListOnClick: boolean;
  toggleQueueListOnClick: () => void;
  allowProgressSeek: boolean;
  toggleAllowProgressSeek: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      musicFolder: localStorage.getItem("path"),
      setMusicFolder: (musicFolder) => set({ musicFolder }),
      lyricsAutoScroll: true,
      toggleLyricsAutoScroll: () =>
        set((state) => ({ lyricsAutoScroll: !state.lyricsAutoScroll })),
      lyricsFocusBlur: true,
      toggleLyricsFocusBlur: () =>
        set((state) => ({ lyricsFocusBlur: !state.lyricsFocusBlur })),
      lyricsSize: "normal",
      setLyricsSize: (lyricsSize) => set({ lyricsSize }),
      lyricsCustomColorsEnabled: false,
      toggleLyricsCustomColors: () =>
        set((state) => ({
          lyricsCustomColorsEnabled: !state.lyricsCustomColorsEnabled,
        })),
      lyricsColors: DEFAULT_LYRICS_COLORS,
      setLyricsColor: (role, color) =>
        set((state) => ({
          lyricsColors: { ...state.lyricsColors, [role]: color },
        })),
      resetLyricsColors: () => set({ lyricsColors: DEFAULT_LYRICS_COLORS }),
      playerBarBlur: true,
      togglePlayerBarBlur: () =>
        set((state) => ({ playerBarBlur: !state.playerBarBlur })),
      queueListOnClick: true,
      toggleQueueListOnClick: () =>
        set((state) => ({ queueListOnClick: !state.queueListOnClick })),
      allowProgressSeek: true,
      toggleAllowProgressSeek: () =>
        set((state) => ({ allowProgressSeek: !state.allowProgressSeek })),
    }),
    {
      name: "llora-settings",
    }
  )
);
