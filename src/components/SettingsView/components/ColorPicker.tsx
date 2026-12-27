interface ColorPickerProps {
  label: string;
  description?: string;
  value: string;
  onChange: (color: string) => void;
  presets?: string[];
}

const DEFAULT_PRESETS = ["#eae8e1", "#d5a66b", "#7dd3fc", "#f472b6", "#a78bfa", "#9a9890"];

export function ColorPicker({
  label,
  description,
  value,
  onChange,
  presets = DEFAULT_PRESETS,
}: ColorPickerProps) {
  return (
    <div className="flex items-center justify-between gap-(--space-4) p-(--space-4)">
      <div className="min-w-0">
        <div className="text-(length:--text-base) font-medium text-(--color-text-primary)">
          {label}
        </div>
        {description && (
          <div className="text-(length:--text-xs) text-(--color-text-muted)">
            {description}
          </div>
        )}
      </div>

      <div className="flex items-center gap-(--space-2) flex-none">
        <div className="hidden sm:flex items-center gap-1.5 mr-(--space-1)">
          {presets.map((preset) => {
            const isSelected = value.toLowerCase() === preset.toLowerCase();
            return (
              <button
                key={preset}
                type="button"
                aria-label={`Select ${preset} for ${label}`}
                onClick={() => onChange(preset)}
                className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                  isSelected
                    ? "scale-115 border-(--color-text-primary)"
                    : "border-white/15 hover:scale-110"
                }`}
                style={{ backgroundColor: preset }}
              />
            );
          })}
        </div>

        <label className="inline-flex items-center gap-(--space-2) px-(--space-2) py-1 rounded-(--radius-sm) bg-(--color-bg) border border-(--color-border) hover:border-(--color-accent) transition-colors cursor-pointer">
          <span
            className="w-4 h-4 rounded-full border border-white/20"
            style={{ backgroundColor: value }}
            aria-hidden="true"
          />
          <span className="font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-secondary) uppercase">
            {value}
          </span>
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={`Pick color for ${label}`}
            className="sr-only"
          />
        </label>
      </div>
    </div>
  );
}
