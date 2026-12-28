import { create } from "zustand";
import { persist } from "zustand/middleware";
import { TrackItem } from "../types/Track";
import { AjustingType } from "../utils/ajustSound";

export type LyricsSize = "compact" | "normal" | "large";
export type LyricsSource = "ttml" | "sylt" | "uslt";

export const DEFAULT_LYRICS_PRIORITY: LyricsSource[] = ["ttml", "sylt", "uslt"];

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
  lyricsPriority: LyricsSource[];
  setLyricsPriority: (order: LyricsSource[]) => void;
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
  rememberLastTrack: boolean;
  toggleRememberLastTrack: () => void;
  lastTrack: TrackItem | null;
  setLastTrack: (track: TrackItem | null) => void;
  volumeCurve: AjustingType;
  setVolumeCurve: (curve: AjustingType) => void;
  playbackSpeed: number;
  setPlaybackSpeed: (speed: number) => void;
  playCountThreshold: number;
  setPlayCountThreshold: (percent: number) => void;
  playCountThresholdCustom: boolean;
  setPlayCountThresholdCustom: (custom: boolean) => void;
  groupByLetter: boolean;
  toggleGroupByLetter: () => void;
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
      lyricsPriority: DEFAULT_LYRICS_PRIORITY,
      setLyricsPriority: (lyricsPriority) => set({ lyricsPriority }),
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
      rememberLastTrack: true,
      toggleRememberLastTrack: () =>
        set((state) => ({ rememberLastTrack: !state.rememberLastTrack })),
      lastTrack: null,
      setLastTrack: (lastTrack) => set({ lastTrack }),
      volumeCurve: "squared",
      setVolumeCurve: (volumeCurve) => set({ volumeCurve }),
      playbackSpeed: 1,
      setPlaybackSpeed: (playbackSpeed) => set({ playbackSpeed }),
      playCountThreshold: 70,
      setPlayCountThreshold: (playCountThreshold) =>
        set({ playCountThreshold: Math.min(100, Math.max(10, playCountThreshold)) }),
      playCountThresholdCustom: false,
      setPlayCountThresholdCustom: (playCountThresholdCustom) =>
        set({ playCountThresholdCustom }),
      groupByLetter: false,
      toggleGroupByLetter: () =>
        set((state) => ({ groupByLetter: !state.groupByLetter })),
    }),
    {
      name: "llora-settings",
    }
  )
);
