import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";

export interface ModalDialogProps {
  id: string;
  title: string;
  icon?: LucideIcon;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function ModalDialog({
  id,
  title,
  icon: Icon,
  onClose,
  children,
  footer,
}: ModalDialogProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={id}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-(--space-4)"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-(--radius-md) bg-(--color-surface) border border-(--color-border) p-(--space-6) shadow-(--shadow-popover) flex flex-col gap-(--space-4)"
      >
        <div className="flex items-center gap-(--space-2)">
          {Icon && <Icon size={18} className="text-(--color-accent)" aria-hidden="true" />}
          <h2 id={id} className="text-(length:--text-lg) font-medium text-(--color-text-primary)">
            {title}
          </h2>
        </div>
        {children}
        {footer && <div className="flex items-center justify-end gap-(--space-2)">{footer}</div>}
      </div>
    </div>
  );
}
