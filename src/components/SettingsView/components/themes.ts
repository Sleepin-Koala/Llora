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
  { id: "neumorphism", name: "Neumorphism", description: "Soft UI clay surfaces sculpted with opposing light and dark shadows.", preview: { bg: "#e0e5ec", surface: "#e0e5ec", accent: "#5a67d8", text: "#2d3748", border: "#b8c2d1" } },
  { id: "flat", name: "Flat Design", description: "Pure 2D geometry, crisp solid colors, and zero shadows.", preview: { bg: "#ffffff", surface: "#f1f5f9", accent: "#2563eb", text: "#0f172a", border: "#cbd5e1" } },
  { id: "cyberpunk", name: "Cyberpunk HUD", description: "Deep void grid, neon cyan frames, and hot magenta telemetry.", preview: { bg: "#070712", surface: "#0d1024", accent: "#ff007f", text: "#00f0ff", border: "#00f0ff" } },
  { id: "liquid-glass", name: "Liquid Glass", description: "Luminous pastel air, pill curves, and bright specular glass rims.", preview: { bg: "#eaf1f8", surface: "#ffffff", accent: "#007aff", text: "#0f172a", border: "#ffffff" } },
];
