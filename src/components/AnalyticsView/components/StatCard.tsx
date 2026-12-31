import { LucideIcon } from "lucide-react";

export interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  hint?: string;
}

export function StatCard({ icon: Icon, label, value, hint }: StatCardProps) {
  return (
    <div className="flex flex-col gap-(--space-2) p-(--space-4) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
      <div className="flex items-center justify-between text-(--color-text-muted)">
        <span className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider)">
          {label}
        </span>
        <Icon size={15} strokeWidth={1.6} aria-hidden="true" />
      </div>
      <div className="text-(length:--text-2xl) font-semibold tabular-nums text-(--color-text-primary)">
        {value}
      </div>
      {hint && (
        <span className="text-(length:--text-xs) text-(--color-text-muted)">
          {hint}
        </span>
      )}
    </div>
  );
}
