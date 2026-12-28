import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";

export interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = "h-full",
}: EmptyStateProps) {
  return (
    <div
      className={`flex ${className} flex-col items-center justify-center gap-(--space-2) text-center`}
    >
      <Icon
        size={36}
        strokeWidth={1.4}
        className="text-(--color-text-muted)"
        aria-hidden="true"
      />
      <p className="text-(length:--text-sm) font-medium text-(--color-text-primary)">
        {title}
      </p>
      {description && (
        <p className="text-(length:--text-xs) text-(--color-text-muted)">
          {description}
        </p>
      )}
      {action && <div className="mt-(--space-2)">{action}</div>}
    </div>
  );
}
