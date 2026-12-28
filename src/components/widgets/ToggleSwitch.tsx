export interface ToggleSwitchProps {
  checked: boolean;
  onChange: () => void;
  ariaLabel?: string;
}

export function ToggleSwitch({ checked, onChange, ariaLabel }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onChange}
      className={`relative w-10 h-5.5 rounded-full transition-colors cursor-pointer flex-none ${
        checked
          ? "bg-(--color-accent)"
          : "bg-(--color-surface-elevated) border border-(--color-border)"
      }`}
    >
      <span
        className={`block w-4 h-4 rounded-full bg-(--color-text-primary) transition-transform ${
          checked ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

export interface ToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}

export function ToggleRow({ title, description, checked, onToggle }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-(--space-4) p-(--space-4)">
      <div>
        <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">
          {title}
        </div>
        <div className="text-(length:--text-xs) text-(--color-text-muted)">
          {description}
        </div>
      </div>
      <ToggleSwitch checked={checked} onChange={onToggle} ariaLabel={title} />
    </div>
  );
}
