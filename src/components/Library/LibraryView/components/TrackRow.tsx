import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Disc3, Mic2, Music, Play, Tag } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { TrackRowProps } from '../types/types';
import { convertFileSrc } from '@tauri-apps/api/core';
import { formatDuration } from '../../../../utils/format';
import { getAlbumKey, getAlbumRoute, getArtistRoute, getEditTagRoute, getSongRoute } from '../../../../utils/routes';

export const TrackRow: React.FC<TrackRowProps> = ({
  track,
  isActive,
  onPlay,
  onOpenOptions,
}) => {
  const navigate = useNavigate();
  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!menuPos) return;
    const close = () => setMenuPos(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('click', close);
    window.addEventListener('contextmenu', close);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('contextmenu', close);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuPos]);

  const handleOptionsClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onOpenOptions?.(track);
  };

  const handleContextMenu = (e: React.MouseEvent<HTMLTableRowElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const x = Math.min(e.clientX, window.innerWidth - 200);
    const y = Math.min(e.clientY, window.innerHeight - 210);
    setMenuPos({ x, y });
  };

  return (
    <>
    <tr
      onClick={() => onPlay?.(track)}
      onContextMenu={handleContextMenu}
      className={`group h-12 hover:bg-(--color-surface-hover) text-(--color-text-primary) transition-colors cursor-pointer ${
        isActive ? 'bg-(--color-accent-soft) text-(--color-accent)' : ''
      }`}
    >
      <td className="text-center p-1 w-12">
        <div className="w-9 h-9 rounded-(--radius-artwork) overflow-hidden bg-(--color-surface-elevated) relative shadow-sm mx-auto flex items-center justify-center">
          {track.artwork_path ? (
            <img
              src={convertFileSrc(track.artwork_path)}
              alt={track.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          ) : (
            <Music
              size={16}
              strokeWidth={1.6}
              className="text-(--color-text-muted)"
              aria-hidden="true"
            />
          )}
        </div>
      </td>

      {/* Titre */}
      <td className="pl-2 max-w-0">
        <div className="flex items-center gap-(--space-2) min-w-0">
          <Link
            to={getSongRoute(track.id)}
            onClick={(e) => e.stopPropagation()}
            className={`font-medium truncate hover:underline transition-colors ${
              isActive
                ? 'text-(--color-accent)'
                : 'text-(--color-text-primary) hover:text-(--color-accent)'
            }`}
          >
            {track.title}
          </Link>
        </div>
      </td>

      {/* Artiste */}
      <td className="text-(--color-text-secondary) truncate max-w-0 pr-2">
        <Link
          to={getArtistRoute(track.artist)}
          onClick={(e) => e.stopPropagation()}
          className="hover:text-(--color-accent) hover:underline transition-colors"
        >
          {track.artist}
        </Link>
      </td>

      {/* Album */}
      <td className="text-(--color-text-muted) truncate max-w-0 pr-2 hidden md:table-cell">
        <Link
          to={getAlbumRoute(getAlbumKey(track))}
          onClick={(e) => e.stopPropagation()}
          className="hover:text-(--color-accent) hover:underline transition-colors"
        >
          {track.album}
        </Link>
      </td>

      {/* Durée formatée depuis duration_secs */}
      <td className="text-right pr-4 font-(family-name:--font-mono) text-(length:--text-xs) tabular-nums text-(--color-text-muted) group-hover:text-(--color-text-primary)">
        {formatDuration(track.duration_secs)}
      </td>

      {/* Actions */}
      <td className="w-20">
        <div className="flex items-center justify-center gap-1 text-(--color-text-muted)">
          <button
            onClick={handleOptionsClick}
            className="hover:text-(--color-text-primary) transition-colors p-1 opacity-0 group-hover:opacity-100"
            title="Options"
            type="button"
          />
        </div>
      </td>
    </tr>

    {menuPos &&
      createPortal(
        <div
          role="menu"
          style={{ left: menuPos.x, top: menuPos.y }}
          onClick={(e) => e.stopPropagation()}
          className="fixed z-50 w-48 py-1 rounded-(--radius-md) bg-(--color-surface-elevated) border border-(--color-border) shadow-(--shadow-popover) text-(length:--text-xs) text-(--color-text-primary)"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuPos(null);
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
              setMenuPos(null);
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
              setMenuPos(null);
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
              setMenuPos(null);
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
              setMenuPos(null);
              navigate(getAlbumRoute(getAlbumKey(track)));
            }}
            className="w-full flex items-center gap-2.5 px-(--space-3) py-(--space-2) hover:bg-(--color-surface-hover) text-left cursor-pointer"
          >
            <Disc3 size={13} aria-hidden="true" />
            Go to album
          </button>
        </div>,
        document.body
      )}
    </>
  );
};
