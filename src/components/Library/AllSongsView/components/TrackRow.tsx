import React, { useState } from "react";
import { Link } from "react-router";
import { TrackRowProps } from "../types/types";
import { formatDuration } from "../../../../utils/format";
import { getAlbumKey, getAlbumRoute, getArtistRoute, getSongRoute } from "../../../../utils/routes";
import { Artwork } from "../../../widgets/Artwork";
import { getContextMenuCoords, TrackContextMenu } from "../../../widgets/TrackContextMenu";

export const TrackRow: React.FC<TrackRowProps> = ({
  track,
  isActive,
  onPlay,
  onOpenOptions,
}) => {
  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null);
  const artists = track.artists ? track.artists : [track.artist];

  return (
    <>
      <tr
        onClick={() => onPlay?.(track)}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setMenuPos(getContextMenuCoords(e.clientX, e.clientY));
        }}
        className={`group h-12 hover:bg-(--color-surface-hover) text-(--color-text-primary) transition-colors cursor-pointer ${
          isActive ? "bg-(--color-accent-soft) text-(--color-accent)" : ""
        }`}
      >
        <td className="text-center p-1 w-12">
          <Artwork path={track.artwork_path} alt={track.title} kind="track" sizeClass="w-9 h-9" className="mx-auto shadow-sm" />
        </td>
        <td className="pl-2 max-w-0">
          <Link
            to={getSongRoute(track.id)}
            onClick={(e) => e.stopPropagation()}
            className={`block font-medium truncate hover:underline transition-colors ${
              isActive ? "text-(--color-accent)" : "text-(--color-text-primary) hover:text-(--color-accent)"
            }`}
          >
            {track.title}
          </Link>
        </td>

        <td className="text-(--color-text-secondary) truncate max-w-0 pr-2">
         <div className="flex gap-1">
                      {artists.map((artist, index)=> {
                        const comma = index!= artists.length-1 ;
                      return (
                        <Link
                      to={getArtistRoute(artist)}
                      onClick={(e) => e.stopPropagation()}
                      className="block truncate text-(length:--text-xs) text-(--color-text-secondary) hover:text-(--color-accent) hover:underline"
                    >
                      {artist}{comma ? "," : ""}
                    </Link>)})}
                      </div>
        </td>

        <td className="text-(--color-text-muted) truncate max-w-0 pr-2 hidden md:table-cell">
          <Link to={getAlbumRoute(getAlbumKey(track))} onClick={(e) => e.stopPropagation()} className="hover:text-(--color-accent) hover:underline">
            {track.album}
          </Link>
        </td>
        <td className="text-right pr-4 font-(family-name:--font-mono) text-(length:--text-xs) tabular-nums text-(--color-text-muted) group-hover:text-(--color-text-primary)">
          {formatDuration(track.duration_secs)}
        </td>
        <td className="w-20">
          <div className="flex items-center justify-center">
            <button
              type="button"
              title="Options"
              onClick={(e) => {
                e.stopPropagation();
                onOpenOptions?.(track);
              }}
              className="p-1 opacity-0 group-hover:opacity-100 hover:text-(--color-text-primary)"
            />
          </div>
        </td>
      </tr>
      <TrackContextMenu track={track} position={menuPos} onClose={() => setMenuPos(null)} onPlay={onPlay} />
    </>
  );
};
