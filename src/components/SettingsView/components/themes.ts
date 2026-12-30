import { ThemeId } from "../../../stores/core";

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  preview: {
    bg: string;
    surface: string;
    accent: string;
    text: string;
    border?: string;
    hardShadow?: boolean;
    sharp?: boolean;
  };
}

export const THEMES: ThemeOption[] = [
  { id: "midnight", name: "Midnight", description: "Warm obsidian surfaces with amber gold accents.", preview: { bg: "#111110", surface: "#191918", accent: "#d5a66b", text: "#eae8e1" } },
  { id: "brutalist", name: "Neo-Brutalist", description: "Raw newsprint paper, bold black ink borders, and acid highlights.", preview: { bg: "#f6f4ec", surface: "#ffffff", accent: "#ff4800", text: "#111111", border: "#111111", hardShadow: true, sharp: true } },
  { id: "retro", name: "Retro XP", description: "Nostalgic desktop beige, periwinkle panes, and Luna cobalt blue.", preview: { bg: "#ece9d8", surface: "#ffffff", accent: "#245edb", text: "#000000", border: "#7f9db9" } },
  { id: "glassmorphism", name: "Glassmorphism", description: "Frosted translucent layers floating over a deep ambient aurora.", preview: { bg: "#0b1021", surface: "#1e2949", accent: "#38bdf8", text: "#f8fafc", border: "rgba(255, 255, 255, 0.28)" } },
  { id: "neumorphism", name: "Wood Neumorphism", description: "Sculpted warm oak grain with carved bevels and copper inlay.", preview: { bg: "#c8a882", surface: "#cca981", accent: "#9e471a", text: "#2d1e12", border: "#8c6b48" } },
  { id: "flat", name: "Flat Design", description: "Pure 2D geometry, crisp solid colors, and zero shadows.", preview: { bg: "#ffffff", surface: "#f1f5f9", accent: "#2563eb", text: "#0f172a", border: "#cbd5e1" } },
  { id: "cyberpunk", name: "Cyberpunk HUD", description: "Deep void grid, neon cyan frames, and hot magenta telemetry.", preview: { bg: "#070712", surface: "#0d1024", accent: "#ff007f", text: "#00f0ff", border: "#00f0ff" } },
  { id: "liquid-glass", name: "Liquid Glass", description: "Luminous pastel air, pill curves, and bright specular glass rims.", preview: { bg: "#eaf1f8", surface: "#ffffff", accent: "#007aff", text: "#0f172a", border: "#ffffff" } },
  { id: "y2k", name: "Y2K Futurism", description: "Chrome silver, glossy aqua gel pills, and iridescent sky glows.", preview: { bg: "#d6e4fa", surface: "#f4f8ff", accent: "#1d6fff", text: "#10203d", border: "#8da9cf" } },
  { id: "anti-design", name: "Anti-Design", description: "Clashing zine yellow, hot pink, cobalt ink, and tilted chaos.", preview: { bg: "#fff56d", surface: "#ff5fa2", accent: "#1d35ff", text: "#0e0e0e", border: "#0e0e0e", hardShadow: true, sharp: true } },
  { id: "sketch", name: "Hand-Drawn Sketch", description: "Warm dot-grid sketchbook paper, wobbly ink, and highlighter notes.", preview: { bg: "#faf6eb", surface: "#fffdf7", accent: "#e05a2b", text: "#22201c", border: "#2c2a26" } },
  { id: "terminal", name: "Terminal CRT", description: "Phosphor green monospace shell, scanlines, and sharp box frames.", preview: { bg: "#050a06", surface: "#071008", accent: "#39ff6a", text: "#39ff6a", border: "#1e6b2e", sharp: true } },
];
