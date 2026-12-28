import { convertFileSrc } from "@tauri-apps/api/core";
import { Disc3, Mic2, Music } from "lucide-react";

export type ArtworkKind = "track" | "album" | "artist";

export interface ArtworkProps {
  path?: string | null;
  alt: string;
  kind?: ArtworkKind;
  sizeClass?: string;
  iconSize?: number;
  roundedClass?: string;
  lazy?: boolean;
  className?: string;
}

const FALLBACK_ICONS = {
  track: Music,
  album: Disc3,
  artist: Mic2,
};

export function Artwork({
  path,
  alt,
  kind = "track",
  sizeClass = "w-10 h-10",
  iconSize = 16,
  roundedClass = "rounded-(--radius-artwork)",
  lazy = true,
  className = "",
}: ArtworkProps) {
  const FallbackIcon = FALLBACK_ICONS[kind];
  return (
    <div
      className={`${sizeClass} ${roundedClass} overflow-hidden bg-(--color-surface-elevated) flex items-center justify-center flex-none ${className}`}
    >
      {path ? (
        <img
          src={convertFileSrc(path)}
          alt={alt}
          loading={lazy ? "lazy" : undefined}
          decoding={lazy ? "async" : undefined}
          className="w-full h-full object-cover"
        />
      ) : (
        <FallbackIcon
          size={iconSize}
          strokeWidth={1.5}
          className="text-(--color-text-muted)"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
