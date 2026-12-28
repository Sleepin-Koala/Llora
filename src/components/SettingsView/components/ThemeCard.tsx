import { Check } from "lucide-react";
import { ThemeOption } from "./themes";

export interface ThemeCardProps {
  item: ThemeOption;
  isActive: boolean;
  onSelect: () => void;
}

export function ThemeCard({ item, isActive, onSelect }: ThemeCardProps) {
  const r = item.preview.sharp ? "rounded-none" : "rounded-full";
  const bColor = item.preview.border ?? "rgba(255,255,255,0.15)";

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isActive}
      className={`group flex flex-col text-left p-(--space-4) rounded-(--radius-md) bg-(--color-surface) border transition-colors duration-200 cursor-pointer ${
        isActive
          ? "border-(--color-accent)"
          : "border-(--color-border-subtle) hover:bg-(--color-surface-hover) hover:border-(--color-border)"
      }`}
    >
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
          <span className={`w-2.5 h-2.5 ${r}`} style={{ backgroundColor: item.preview.accent }} />
          <div className="flex gap-1.5">
            {[item.preview.bg, item.preview.surface, item.preview.accent].map((c, i) => (
              <span key={i} className={`w-4 h-4 border ${r}`} style={{ backgroundColor: c, borderColor: bColor }} />
            ))}
          </div>
        </div>
        <div
          className={`px-(--space-2) py-1.5 flex items-center gap-2 ${
            item.preview.sharp ? "rounded-none border border-[#111111]" : "rounded-(--radius-sm)"
          }`}
          style={{ backgroundColor: item.preview.surface }}
        >
          <span className={`h-1.5 w-16 opacity-90 ${r}`} style={{ backgroundColor: item.preview.text }} />
          <span className={`h-1.5 w-8 ml-auto ${r}`} style={{ backgroundColor: item.preview.accent }} />
        </div>
      </div>

      <div className="flex items-center justify-between gap-(--space-2) w-full">
        <span className="text-(length:--text-base) font-medium text-(--color-text-primary)">{item.name}</span>
        {isActive && (
          <span className="inline-flex items-center gap-1 px-(--space-2) py-0.5 rounded-(--radius-full) bg-(--color-accent-soft) text-(--color-accent) font-(family-name:--font-mono) text-(length:--text-2xs)">
            <Check size={11} strokeWidth={2} aria-hidden="true" />
            Active
          </span>
        )}
      </div>
      <span className="mt-(--space-1) text-(length:--text-xs) text-(--color-text-secondary)">{item.description}</span>
    </button>
  );
}
