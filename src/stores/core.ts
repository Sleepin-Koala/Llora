import { create } from "zustand";
import { TrackItem } from "../types/Track";
import { THEME_KEY } from "./const";

export enum NavigationPath {
  Search = "/search",
  Library = "/library",
  Albums = "/albums",
  Artists = "/artists",
  Song = "/song/:id",
  Album = "/album/:key",
  Artist = "/artist/:name",
  EditTag = "/edit-tag/:id",
  playsists = "/playlists",
  analytics = "/analytics",
  Lyrics = "/lyrics",
  settings = "/settings",
}

// Add new theme IDs to this union as you create them
export type ThemeId =
  | "midnight"
  | "brutalist"
  | "retro"
  | "glassmorphism"
  | "neumorphism"
  | "flat"
  | "cyberpunk"
  | "liquid-glass"
  | "y2k"
  | "anti-design"
  | "sketch"
  | "terminal"
  | "vaporwave"
  | "frutiger-aero"
  | "pixel-retro"
  | "glitch"
  | "maximalism"
  | "material"
  | "claymorphism"
  | "minimalist";

const VALID_THEMES: ThemeId[] = [
  "midnight",
  "brutalist",
  "retro",
  "glassmorphism",
  "neumorphism",
  "flat",
  "cyberpunk",
  "liquid-glass",
  "y2k",
  "anti-design",
  "sketch",
  "terminal",
  "vaporwave",
  "frutiger-aero",
  "pixel-retro",
  "glitch",
  "maximalism",
  "material",
  "claymorphism",
  "minimalist",
];
const rawSavedTheme = localStorage.getItem(THEME_KEY) as ThemeId | null;
const savedTheme: ThemeId =
  rawSavedTheme && VALID_THEMES.includes(rawSavedTheme) ? rawSavedTheme : "midnight";

interface CoreStoreProps {
  first_launch: boolean;
  current_track: TrackItem | null;
  set_current_track: (track: TrackItem) => void;
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
}

export const getCoreStore = create<CoreStoreProps>((set) => ({
  first_launch: true,
  current_track: null,
  set_current_track: (current_track) => set({ current_track }),
  theme: savedTheme,
  setTheme: (theme) => {
    localStorage.setItem(THEME_KEY, theme);
    set({ theme });
  },
}));
