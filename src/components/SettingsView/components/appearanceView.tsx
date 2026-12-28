import { Palette, Sparkles } from "lucide-react";
import { getCoreStore } from "../../../stores/core";
import { useSettingsStore } from "../../../stores/settingsStore";
import { SettingSection } from "../../widgets/SettingSection";
import { ToggleRow } from "../../widgets/ToggleSwitch";
import { THEMES } from "./themes";
import { ThemeCard } from "./ThemeCard";

export function AppearanceView() {
  const currentTheme = getCoreStore((s) => s.theme);
  const setTheme = getCoreStore((s) => s.setTheme);
  const playerBarBlur = useSettingsStore((s) => s.playerBarBlur);
  const togglePlayerBarBlur = useSettingsStore((s) => s.togglePlayerBarBlur);
  const groupByLetter = useSettingsStore((s) => s.groupByLetter);
  const toggleGroupByLetter = useSettingsStore((s) => s.toggleGroupByLetter);

  return (
    <div className="flex flex-col gap-(--space-8)">
      <SettingSection id="theme-section-title" title="Theme" icon={Palette} divided={false}>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-(--space-4)">
          {THEMES.map((item) => (
            <ThemeCard
              key={item.id}
              item={item}
              isActive={currentTheme === item.id}
              onSelect={() => setTheme(item.id)}
            />
          ))}
        </div>
      </SettingSection>

      <SettingSection id="surface-effects-title" title="Player Bar & Layout" icon={Sparkles}>
        <ToggleRow
          title="Backdrop blur"
          description="Apply a translucent frosted-glass blur behind the bottom player bar."
          checked={playerBarBlur}
          onToggle={togglePlayerBarBlur}
        />
        <ToggleRow
          title="Group library by letter (A–Z)"
          description="Organize tracks, albums, and artists into alphabetical letter sections."
          checked={groupByLetter}
          onToggle={toggleGroupByLetter}
        />
      </SettingSection>
    </div>
  );
}
