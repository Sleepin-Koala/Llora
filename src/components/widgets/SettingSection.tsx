import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";

export interface SettingSectionProps {
  id: string;
  title: string;
  icon: LucideIcon;
  children: ReactNode;
  divided?: boolean;
}

export function SettingSection({
  id,
  title,
  icon: Icon,
  children,
  divided = true,
}: SettingSectionProps) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-(--space-4)">
      <div className="flex items-center gap-(--space-2)">
        <Icon size={16} strokeWidth={1.6} className="text-(--color-accent)" aria-hidden="true" />
        <h2
          id={id}
          className="text-(length:--text-md) font-medium text-(--color-text-primary)"
        >
          {title}
        </h2>
      </div>

      {divided ? (
        <div className="flex flex-col divide-y divide-(--color-border-subtle) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
          {children}
        </div>
      ) : (
        children
      )}
    </section>
  );
}
