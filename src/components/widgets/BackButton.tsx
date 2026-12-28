import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router";

export interface BackButtonProps {
  label?: string;
}

export function BackButton({ label = "Back" }: BackButtonProps) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate(-1)}
      className="self-start inline-flex items-center gap-2 px-(--space-3) py-1.5 rounded-(--radius-sm) bg-(--color-surface) border border-(--color-border-subtle) text-(length:--text-xs) text-(--color-text-secondary) hover:text-(--color-text-primary) hover:border-(--color-border) transition-colors cursor-pointer"
    >
      <ArrowLeft size={14} aria-hidden="true" />
      {label}
    </button>
  );
}
