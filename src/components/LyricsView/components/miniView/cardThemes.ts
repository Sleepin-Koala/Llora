export interface CardThemePreset {
  id: string;
  name: string;
  bgFrom: string;
  bgTo: string;
  text: string;
  subtext: string;
  accent: string;
  border: string;
}

export const CARD_THEMES: CardThemePreset[] = [
  {
    id: "midnight",
    name: "Midnight Gold",
    bgFrom: "#1c1a17",
    bgTo: "#111110",
    text: "#eae8e1",
    subtext: "#a19f97",
    accent: "#d5a66b",
    border: "rgba(213, 166, 107, 0.28)",
  },
  {
    id: "crimson",
    name: "Crimson Velvet",
    bgFrom: "#4c1421",
    bgTo: "#1d090e",
    text: "#fff1f2",
    subtext: "#fda4af",
    accent: "#fb7185",
    border: "rgba(251, 113, 133, 0.28)",
  },
  {
    id: "ocean",
    name: "Deep Ocean",
    bgFrom: "#102a43",
    bgTo: "#091522",
    text: "#f0f9ff",
    subtext: "#93c5fd",
    accent: "#38bdf8",
    border: "rgba(56, 189, 248, 0.28)",
  },
  {
    id: "forest",
    name: "Forest Tape",
    bgFrom: "#143326",
    bgTo: "#0a1913",
    text: "#ecfdf5",
    subtext: "#86efac",
    accent: "#4ade80",
    border: "rgba(74, 222, 128, 0.28)",
  },
  {
    id: "paper",
    name: "Warm Paper",
    bgFrom: "#f5f0e6",
    bgTo: "#e6decb",
    text: "#181715",
    subtext: "#5c5850",
    accent: "#b45309",
    border: "rgba(24, 23, 21, 0.14)",
  },
];
