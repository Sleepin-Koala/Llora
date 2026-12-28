export interface SegmentedOption<T extends string | number> {
  id: T;
  label: string;
}

export interface SegmentedControlProps<T extends string | number> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  mono?: boolean;
  className?: string;
}

export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  mono = false,
  className = "",
}: SegmentedControlProps<T>) {
  return (
    <div
      className={`inline-flex p-0.5 rounded-(--radius-sm) bg-(--color-bg) border border-(--color-border-subtle) ${className}`}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={String(opt.id)}
            type="button"
            onClick={() => onChange(opt.id)}
            aria-pressed={active}
            className={`px-(--space-3) py-1 rounded-(--radius-sm) text-(length:--text-xs) transition-colors cursor-pointer ${
              mono ? "font-(family-name:--font-mono)" : ""
            } ${
              active
                ? "bg-(--color-surface-elevated) text-(--color-accent) font-medium"
                : "text-(--color-text-muted) hover:text-(--color-text-primary)"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
