import { Link } from "react-router";
import { TrackItem } from "../../../types/Track";
import { formatDuration } from "../../../utils/format";
import { AlbumSummary } from "../../Library/AllSongsView/types/album";
import { ArtistMatch } from "../../../utils/loadArtist";
import AudioPlayer from "../../../services/AudioPlayer";
import { getAlbumRoute, getArtistRoute, getSongRoute } from "../../../utils/routes";
import { Artwork } from "../../widgets/Artwork";
import { SearchSectionCard } from "./SearchSectionCard";

export function SongSection({
  matchingSongs,
  currentSongId,
}: {
  matchingSongs: TrackItem[];
  currentSongId: string | undefined;
}) {
  return (
    <SearchSectionCard title="Songs" count={matchingSongs.length} emptyText="No matching songs">
      {matchingSongs.slice(0, 12).map((track) => {
        const isActive = track.id === currentSongId;
        const artists = track.artists ? track.artists : [track.artist]
        return (
          <li key={track.id}>
            <div
              onClick={() => AudioPlayer.handleTrackClick(track, matchingSongs)}
              className={`w-full flex items-center gap-(--space-3) p-(--space-2) rounded-(--radius-sm) text-left transition-colors cursor-pointer ${
                isActive ? "bg-(--color-accent-soft)" : "hover:bg-(--color-surface-hover)"
              }`}
            >
              <Artwork path={track.artwork_path} alt={track.title} kind="track" sizeClass="w-9 h-9" iconSize={15} />
              <div className="flex-1 min-w-0">
                <Link
                  to={getSongRoute(track.id)}
                  onClick={(e) => e.stopPropagation()}
                  className={`block truncate text-(length:--text-base) font-medium hover:underline ${
                    isActive ? "text-(--color-accent)" : "text-(--color-text-primary)"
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
              <span className="font-(family-name:--font-mono) text-(length:--text-2xs) tabular-nums text-(--color-text-muted) flex-none">
                {formatDuration(track.duration_secs)}
              </span>
            </div>
          </li>
        );
      })}
    </SearchSectionCard>
  );
}




