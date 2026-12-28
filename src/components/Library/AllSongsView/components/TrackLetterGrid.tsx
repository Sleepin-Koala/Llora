import { useState } from "react";
import { Link } from "react-router";
import { TrackItem } from "../../../../types/Track";
import { LetterGroup } from "../../../../utils/groupByLetter";
import { formatDuration } from "../../../../utils/format";
import { getArtistRoute, getSongRoute } from "../../../../utils/routes";
import AudioPlayer from "../../../../services/AudioPlayer";
import { Artwork } from "../../../widgets/Artwork";
import { LetterSection } from "../../../widgets/LetterSection";
import { getContextMenuCoords, TrackContextMenu } from "../../../widgets/TrackContextMenu";

export interface TrackLetterGridProps {
  groups: LetterGroup<TrackItem>[];
  currentTrackId?: string;
}

export function TrackLetterGrid({ groups, currentTrackId }: TrackLetterGridProps) {
  const [gridMenu, setGridMenu] = useState<{
    track: TrackItem;
    position: { x: number; y: number };
    list: TrackItem[];
  } | null>(null);

  return (
    <div className="flex-1 overflow-y-auto flex flex-col gap-(--space-6) pr-1">
      
      {groups.map((group) => (
        <LetterSection key={group.letter} letter={group.letter} count={group.items.length}>

          <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-(--space-3)">
            {group.items.map((track) => {
              const active = currentTrackId === track.id;
              const artists = track.artists ? track.artists : [track.artist]

              return (
                <div
                  key={track.id}
                  onClick={() => AudioPlayer.handleTrackClick(track, group.items)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setGridMenu({
                      track,
                      position: getContextMenuCoords(e.clientX, e.clientY),
                      list: group.items,
                    });
                  }}

                  className={`group flex items-center gap-(--space-3) p-(--space-2) rounded-(--radius-md) border transition-colors cursor-pointer ${
                    active
                      ? "bg-(--color-accent-soft) border-(--color-accent)"
                      : "bg-(--color-surface) border-(--color-border-subtle) hover:bg-(--color-surface-hover) hover:border-(--color-border)"
                  }`}
                >
                  <Artwork path={track.artwork_path} alt={track.title} kind="track" sizeClass="w-10 h-10" iconSize={15} />
                  <div className="flex-1 min-w-0">
                    <Link
                      to={getSongRoute(track.id)}
                      onClick={(e) => e.stopPropagation()}
                      className={`block truncate text-(length:--text-sm) font-medium hover:underline ${
                        active ? "text-(--color-accent)" : "text-(--color-text-primary)"
                      }`}
                    >
                      {track.title}
                    </Link>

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

                    
                  </div>
                  <span className="font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted) flex-none">
                    {formatDuration(track.duration_secs)}
                  </span>
                </div>
              );
            })}
          </div>
        </LetterSection>
      ))}

      {gridMenu && (
        <TrackContextMenu
          track={gridMenu.track}
          position={gridMenu.position}
          onClose={() => setGridMenu(null)}
          onPlay={(t) => AudioPlayer.handleTrackClick(t, gridMenu.list)}
        />
      )}
    </div>
  );
}
