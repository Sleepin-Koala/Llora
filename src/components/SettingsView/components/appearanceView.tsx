import { Palette, Check, Sparkles } from "lucide-react";
import { getCoreStore, ThemeId } from "../../../stores/core";
import { useSettingsStore } from "../../../stores/settingsStore";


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


const THEMES: ThemeOption[] = [
  {
    id: "midnight",
    name: "Midnight",
    description: "Warm obsidian surfaces with amber gold accents.",
    preview: {
      bg: "#111110",
      surface: "#191918",
      accent: "#d5a66b",
      text: "#eae8e1",
    },
  },
  {
    id: "brutalist",
    name: "Neo-Brutalist",
    description: "Raw newsprint paper, bold black ink borders, and acid highlights.",
    preview: {
      bg: "#f6f4ec",
      surface: "#ffffff",
      accent: "#ff4800",
      text: "#111111",
      border: "#111111",
      hardShadow: true,
      sharp: true,
    },
  },
  {
    id: "retro",
    name: "Retro XP",
    description: "Nostalgic desktop beige, periwinkle panes, and Luna cobalt blue.",
    preview: {
      bg: "#ece9d8",
      surface: "#ffffff",
      accent: "#245edb",
      text: "#000000",
      border: "#7f9db9",
    },
  },
  {
    id: "glassmorphism",
    name: "Glassmorphism",
    description: "Frosted translucent layers floating over a deep ambient aurora.",
    preview: {
      bg: "#0b1021",
      surface: "#1e2949",
      accent: "#38bdf8",
      text: "#f8fafc",
      border: "rgba(255, 255, 255, 0.28)",
    },
  },
  {
    id: "neumorphism",
    name: "Neumorphism",
    description: "Soft UI clay surfaces sculpted with opposing light and dark shadows.",
    preview: {
      bg: "#e0e5ec",
      surface: "#e0e5ec",
      accent: "#5a67d8",
      text: "#2d3748",
      border: "#b8c2d1",
    },
  },
  {
    id: "flat",
    name: "Flat Design",
    description: "Pure 2D geometry, crisp solid colors, and zero shadows.",
    preview: {
      bg: "#ffffff",
      surface: "#f1f5f9",
      accent: "#2563eb",
      text: "#0f172a",
      border: "#cbd5e1",
    },
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk HUD",
    description: "Deep void grid, neon cyan frames, and hot magenta telemetry.",
    preview: {
      bg: "#070712",
      surface: "#0d1024",
      accent: "#ff007f",
      text: "#00f0ff",
      border: "#00f0ff",
    },
  },
  {
    id: "liquid-glass",
    name: "Liquid Glass",
    description: "Luminous pastel air, pill curves, and bright specular glass rims.",
    preview: {
      bg: "#eaf1f8",
      surface: "#ffffff",
      accent: "#007aff",
      text: "#0f172a",
      border: "#ffffff",
    },
  },
];


export function AppearanceView() {
    const currentTheme = getCoreStore((s) => s.theme);
    const setTheme = getCoreStore((s) => s.setTheme);
  const playerBarBlur = useSettingsStore((s) => s.playerBarBlur);
  const togglePlayerBarBlur = useSettingsStore((s) => s.togglePlayerBarBlur);
  const groupByLetter = useSettingsStore((s) => s.groupByLetter);
  const toggleGroupByLetter = useSettingsStore((s) => s.toggleGroupByLetter);

    return(
    <div className="flex flex-col gap-(--space-8)">
      <section aria-labelledby="theme-section-title" className="flex flex-col gap-(--space-4)">
        <div className="flex items-center gap-(--space-2)">
          <Palette size={16} strokeWidth={1.6} className="text-(--color-accent)" aria-hidden="true" />
          <h2
            id="theme-section-title"
            className="text-(length:--text-md) font-medium text-(--color-text-primary)"
          >
            Theme
          </h2>
        </div>

        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-(--space-4)">
          {THEMES.map((item) => {
            const isActive = currentTheme === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTheme(item.id)}
                aria-pressed={isActive}
                className={`group flex flex-col text-left p-(--space-4) rounded-(--radius-md) bg-(--color-surface) border transition-colors duration-200 cursor-pointer ${isActive
                    ? "border-(--color-accent)"
                    : "border-(--color-border-subtle) hover:bg-(--color-surface-hover) hover:border-(--color-border)"
                  }`}
              >
                {/* Mini Theme Preview */}
                <div
                  className={`w-full h-24 p-(--space-3) mb-(--space-3) flex flex-col justify-between border ${
                    item.preview.sharp ? "rounded-none" : "rounded-(--radius-sm)"
                  }`}
                  style={{
                    backgroundColor: item.preview.bg,
                    borderColor: item.preview.border ?? "rgba(255,255,255,0.1)",
                    boxShadow: item.preview.hardShadow ? "3px 3px 0 #111111" : undefined,
                  }}
                  aria-hidden="true"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`w-2.5 h-2.5 ${item.preview.sharp ? "rounded-none" : "rounded-full"}`}
                      style={{ backgroundColor: item.preview.accent }}
                    />
                    <div className="flex gap-1.5">
                      <span
                        className={`w-4 h-4 border ${item.preview.sharp ? "rounded-none" : "rounded-full"}`}
                        style={{
                          backgroundColor: item.preview.bg,
                          borderColor: item.preview.border ?? "rgba(255,255,255,0.15)",
                        }}
                      />
                      <span
                        className={`w-4 h-4 border ${item.preview.sharp ? "rounded-none" : "rounded-full"}`}
                        style={{
                          backgroundColor: item.preview.surface,
                          borderColor: item.preview.border ?? "rgba(255,255,255,0.15)",
                        }}
                      />
                      <span
                        className={`w-4 h-4 border ${item.preview.sharp ? "rounded-none" : "rounded-full"}`}
                        style={{
                          backgroundColor: item.preview.accent,
                          borderColor: item.preview.border ?? "rgba(255,255,255,0.15)",
                        }}
                      />
                    </div>
                  </div>

                  <div
                    className={`px-(--space-2) py-1.5 flex items-center gap-2 ${
                      item.preview.sharp ? "rounded-none border border-[#111111]" : "rounded-(--radius-sm)"
                    }`}
                    style={{ backgroundColor: item.preview.surface }}
                  >
                    <span
                      className={`h-1.5 w-16 opacity-90 ${item.preview.sharp ? "rounded-none" : "rounded-full"}`}
                      style={{ backgroundColor: item.preview.text }}
                    />
                    <span
                      className={`h-1.5 w-8 ml-auto ${item.preview.sharp ? "rounded-none" : "rounded-full"}`}
                      style={{ backgroundColor: item.preview.accent }}
                    />
                  </div>
                </div>

                {/* Title & Active Badge */}
                <div className="flex items-center justify-between gap-(--space-2) w-full">
                  <span className="text-(length:--text-base) font-medium text-(--color-text-primary)">
                    {item.name}
                  </span>
                  {isActive && (
                    <span className="inline-flex items-center gap-1 px-(--space-2) py-0.5 rounded-(--radius-full) bg-(--color-accent-soft) text-(--color-accent) font-(family-name:--font-mono) text-(length:--text-2xs)">
                      <Check size={11} strokeWidth={2} aria-hidden="true" />
                      Active
                    </span>
                  )}
                </div>

                <span className="mt-(--space-1) text-(length:--text-xs) text-(--color-text-secondary)">
                  {item.description}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="surface-effects-title" className="flex flex-col gap-(--space-4)">
        <div className="flex items-center gap-(--space-2)">
          <Sparkles size={16} strokeWidth={1.6} className="text-(--color-accent)" aria-hidden="true" />
          <h2
            id="surface-effects-title"
            className="text-(length:--text-md) font-medium text-(--color-text-primary)"
          >
            Player Bar
          </h2>
        </div>

        <div className="divide-y divide-(--color-border-subtle) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
          <div className="flex items-center justify-between gap-(--space-4) p-(--space-4)">
            <div>
              <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">
                Backdrop blur
              </div>
              <div className="text-(length:--text-xs) text-(--color-text-muted)">
                Apply a translucent frosted-glass blur behind the bottom player bar.
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={playerBarBlur}
              onClick={togglePlayerBarBlur}
              className={`relative w-10 h-5.5 rounded-full transition-colors cursor-pointer ${
                playerBarBlur
                  ? "bg-(--color-accent)"
                  : "bg-(--color-surface-elevated) border border-(--color-border)"
              }`}
            >
              <span
                className={`block w-4 h-4 rounded-full bg-(--color-text-primary) transition-transform ${
                  playerBarBlur ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-(--space-4) p-(--space-4)">
            <div>
              <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">
                Group library by letter (A–Z)
              </div>
              <div className="text-(length:--text-xs) text-(--color-text-muted)">
                Organize tracks, albums, and artists into alphabetical letter sections.
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={groupByLetter}
              onClick={toggleGroupByLetter}
              className={`relative w-10 h-5.5 rounded-full transition-colors cursor-pointer ${
                groupByLetter
                  ? "bg-(--color-accent)"
                  : "bg-(--color-surface-elevated) border border-(--color-border)"
              }`}
            >
              <span
                className={`block w-4 h-4 rounded-full bg-(--color-text-primary) transition-transform ${
                  groupByLetter ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
        </div>
      </section>
    </div>)
}