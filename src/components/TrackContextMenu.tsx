import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Disc3, Mic2, Music, Play, Tag } from "lucide-react";
import { useNavigate } from "react-router";
import { TrackItem } from "../types/Track";
import {
  getAlbumKey,
  getAlbumRoute,
  getArtistRoute,
  getEditTagRoute,
  getSongRoute,
} from "../utils/routes";

export interface TrackContextMenuProps {
  track: TrackItem;
  position: { x: number; y: number } | null;
  onClose: () => void;
  onPlay?: (track: TrackItem) => void;
}

export function getContextMenuCoords(clientX: number, clientY: number) {
  return {
    x: Math.min(clientX, window.innerWidth - 200),
    y: Math.min(clientY, window.innerHeight - 210),
  };
}

export function TrackContextMenu({
  track,
  position,
  onClose,
  onPlay,
}: TrackContextMenuProps) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!position) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("click", onClose);
    window.addEventListener("contextmenu", onClose);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("click", onClose);
      window.removeEventListener("contextmenu", onClose);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [position, onClose]);

  if (!position) return null;

  return createPortal(
    <div
      role="menu"
      style={{ left: position.x, top: position.y }}
      onClick={(e) => e.stopPropagation()}
      className="fixed z-50 w-48 py-1 rounded-(--radius-md) bg-(--color-surface-elevated) border border-(--color-border) shadow-(--shadow-popover) text-(length:--text-xs) text-(--color-text-primary)"
    >
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onClose();
          onPlay?.(track);
        }}
        className="w-full flex items-center gap-2.5 px-(--space-3) py-(--space-2) hover:bg-(--color-surface-hover) text-left cursor-pointer"
      >
        <Play size={13} aria-hidden="true" />
        Play track
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onClose();
          navigate(getEditTagRoute(track.id));
        }}
        className="w-full flex items-center gap-2.5 px-(--space-3) py-(--space-2) hover:bg-(--color-surface-hover) text-left text-(--color-accent) cursor-pointer"
      >
        <Tag size={13} aria-hidden="true" />
        Edit tags
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onClose();
          navigate(getSongRoute(track.id));
        }}
        className="w-full flex items-center gap-2.5 px-(--space-3) py-(--space-2) hover:bg-(--color-surface-hover) text-left cursor-pointer"
      >
        <Music size={13} aria-hidden="true" />
        Song details
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onClose();
          navigate(getArtistRoute(track.artist));
        }}
        className="w-full flex items-center gap-2.5 px-(--space-3) py-(--space-2) hover:bg-(--color-surface-hover) text-left cursor-pointer"
      >
        <Mic2 size={13} aria-hidden="true" />
        Go to artist
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onClose();
          navigate(getAlbumRoute(getAlbumKey(track)));
        }}
        className="w-full flex items-center gap-2.5 px-(--space-3) py-(--space-2) hover:bg-(--color-surface-hover) text-left cursor-pointer"
      >
        <Disc3 size={13} aria-hidden="true" />
        Go to album
      </button>
    </div>,
    document.body
  );
}
