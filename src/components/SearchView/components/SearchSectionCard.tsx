import { ReactNode } from "react";

export interface SearchSectionCardProps {
  title: string;
  count: number;
  emptyText: string;
  children: ReactNode;
}

export function SearchSectionCard({
  title,
  count,
  emptyText,
  children,
}: SearchSectionCardProps) {
  return (
    <section className="flex flex-col gap-(--space-3) p-(--space-4) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
      <div className="flex items-center justify-between">
        <h2 className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-text-muted)">
          {title}
        </h2>
        <span className="font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted)">
          {count}
        </span>
      </div>

      {count === 0 ? (
        <p className="py-(--space-4) text-(length:--text-sm) text-(--color-text-muted)">
          {emptyText}
        </p>
      ) : (
        <ul className="flex flex-col gap-1">{children}</ul>
      )}
    </section>
  );
}
