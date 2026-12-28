import { useMemo } from "react";
import { Disc3 } from "lucide-react";
import { useNavigate } from "react-router";
import { TracksStore } from "../../../stores/music";
import { TrackItem } from "../../../types/Track";
import { loadAlbums } from "../../../utils/loadAlbum";
import { AlbumSummary } from "../AllSongsView/types/album";
import { usePlayerStore } from "../../../stores/playerStore";
import { useSettingsStore } from "../../../stores/settingsStore";
import AudioPlayer from "../../../services/AudioPlayer";
import { getAlbumRoute } from "../../../utils/routes";
import { formatTotalDuration } from "../../../utils/format";
import { groupByLetter } from "../../../utils/groupByLetter";
import { EmptyState } from "../../widgets/EmptyState";
import { LetterSection, LetterToggleButton } from "../../widgets/LetterSection";
import { AlbumCard } from "./components/AlbumCard";

export default function AlbumsView() {
  const navigate = useNavigate();
  const tracks = TracksStore((p) => p.musics);
  const updateQueue = usePlayerStore((p) => p.set_queue);
  const groupLetters = useSettingsStore((s) => s.groupByLetter);
  const toggleGroupByLetter = useSettingsStore((s) => s.toggleGroupByLetter);

  const albums = useMemo<AlbumSummary[]>(() => loadAlbums(tracks), [tracks]);
  const totalDuration = useMemo(() => tracks.reduce((sum, t) => sum + t.duration_secs, 0), [tracks]);
  const letterGroups = useMemo(() => (groupLetters ? groupByLetter(albums, (a) => a.title) : []), [albums, groupLetters]);

  if (albums.length === 0) {
    return <EmptyState icon={Disc3} title="No albums yet" description="Load a music folder in Library to see your albums here." />;
  }

  function onAlbumClick(albumTracks: TrackItem[]) {
    updateQueue(albumTracks);
    AudioPlayer.HandlePlay(albumTracks[0]);
  }

  const renderGrid = (items: AlbumSummary[]) => (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-(--space-4)">
      {items.map((album) => (
        <AlbumCard key={album.key} album={album} onPlayAlbum={onAlbumClick} onOpenAlbum={(key) => navigate(getAlbumRoute(key))} />
      ))}
    </div>
  );

  return (
    <div className="py-(--space-6) flex flex-col gap-(--space-6)">
      <header className="flex flex-wrap items-center justify-between gap-(--space-4) pb-(--space-3) border-b border-(--color-border-subtle)">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-(length:--text-xl) font-medium text-(--color-text-primary)">Albums</h1>
          <p className="font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
            {albums.length} {albums.length === 1 ? "album" : "albums"} · {tracks.length} {tracks.length === 1 ? "track" : "tracks"} · {formatTotalDuration(totalDuration)}
          </p>
        </div>
        <LetterToggleButton active={groupLetters} onToggle={toggleGroupByLetter} />
      </header>

      {groupLetters ? (
        <div className="flex flex-col gap-(--space-6)">
          {letterGroups.map((group) => (
            <LetterSection key={group.letter} letter={group.letter} count={group.items.length}>
              {renderGrid(group.items)}
            </LetterSection>
          ))}
        </div>
      ) : (
        renderGrid(albums)
      )}
    </div>
  );
}
