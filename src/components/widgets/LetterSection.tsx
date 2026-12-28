import { ReactNode } from "react";

export interface LetterToggleButtonProps {
  active: boolean;
  onToggle: () => void;
}

export function LetterToggleButton({ active, onToggle }: LetterToggleButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      className={`px-(--space-3) py-1.5 rounded-(--radius-sm) border font-(family-name:--font-mono) text-(length:--text-xs) transition-colors cursor-pointer ${
        active
          ? "bg-(--color-accent-soft) border-(--color-accent) text-(--color-accent)"
          : "bg-(--color-surface) border-(--color-border-subtle) text-(--color-text-secondary) hover:text-(--color-text-primary)"
      }`}
    >
      A–Z
    </button>
  );
}

export interface LetterSectionProps {
  letter: string;
  count: number;
  children: ReactNode;
}

export function LetterSection({ letter, count, children }: LetterSectionProps) {
  return (
    <section className="flex flex-col gap-(--space-3)">
      <div className="flex items-center gap-(--space-2)">
        <span className="font-(family-name:--font-mono) text-(length:--text-sm) font-semibold text-(--color-accent)">
          {letter}
        </span>
        <span className="font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted)">
          ({count})
        </span>
      </div>
      {children}
    </section>
  );
}
