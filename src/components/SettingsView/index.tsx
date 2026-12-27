import { useState } from "react";
import { AppearanceView } from "./components/appearanceView";
import { AudioSettingsView } from "./components/AudioSettingsView";
import { GeneralView } from "./components/GeneralView";
import { LyricsSettingsView } from "./components/LyricsSettingsView";

type SettingCategoryType = "general" | "audio" | "appearance" | "lyrics";

interface SettingCategory {
  id: SettingCategoryType;
  name: string;
  desc: string;
}

const SETTINGS_CATEGORIES: SettingCategory[] = [
  {
    id: "general",
    name: "General",
    desc: "Manage your local music folder, playback rules, and library indexing.",
  },
  {
    id: "audio",
    name: "Audio",
    desc: "Tune volume response curves and playback speed.",
  },
  {
    id: "appearance",
    name: "Appearance",
    desc: "Customize how Llora looks and feels.",
  },
  {
    id: "lyrics",
    name: "Lyrics",
    desc: "Control synced lyrics scrolling, focus, and display.",
  },
];

export default function SettingsView() {
  const [category, setCategory] = useState<SettingCategoryType>("general");
  const activeMeta = SETTINGS_CATEGORIES.find((c) => c.id === category) ?? SETTINGS_CATEGORIES[0];

  return (
    <div className="py-(--space-6) max-w-(--layout-content-max-width)">
      <header className="mb-(--space-6) border-b border-(--color-border-subtle) pb-(--space-4)">
        <nav aria-label="Settings categories" className="flex items-center gap-(--space-6)">
          {SETTINGS_CATEGORIES.map((item) => {
            const isActive = item.id === category;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategory(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`relative pb-(--space-2) text-(length:--text-xl) font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "text-(--color-text-primary) after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-(--color-accent)"
                    : "text-(--color-text-muted) hover:text-(--color-text-secondary)"
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </nav>

        <p className="mt-(--space-2) text-(length:--text-sm) text-(--color-text-muted)">
          {activeMeta.desc}
        </p>
      </header>

      {category === "general" && <GeneralView />}
      {category === "audio" && <AudioSettingsView />}
      {category === "appearance" && <AppearanceView />}
      {category === "lyrics" && <LyricsSettingsView />}
    </div>
  );
}
