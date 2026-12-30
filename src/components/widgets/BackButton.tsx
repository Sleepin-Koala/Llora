import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router";
import { NavigationPath } from "../../stores/core";

export interface BackButtonProps {
  label?: string;
  fallbackTo?: string;
}

export function BackButton({
  label = "Back",
  fallbackTo = NavigationPath.Library,
}: BackButtonProps) {
  const navigate = useNavigate();

  function handleBack() {
    if ((window.history.state?.idx ?? 0) > 0) {
      navigate(-1);
    } else {
      navigate(fallbackTo, { replace: true });
    }
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      className="self-start inline-flex items-center gap-2 px-(--space-3) py-1.5 rounded-(--radius-sm) bg-(--color-surface) border border-(--color-border-subtle) text-(length:--text-xs) text-(--color-text-secondary) hover:text-(--color-text-primary) hover:border-(--color-border) transition-colors cursor-pointer"
    >
      <ArrowLeft size={14} aria-hidden="true" />
      {label}
    </button>
  );
}
