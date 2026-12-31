
export interface ToggleButtonProps {
    name : string,
  active: boolean;
  onToggle: () => void;
}

export function ToggleButton({name ,  active, onToggle }: ToggleButtonProps) {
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
      {name}
    </button>
  );
}

