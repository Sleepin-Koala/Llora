import { useMemo, useState } from "react";
import { Mic2, Split } from "lucide-react";
import { useNavigate } from "react-router";
import { TracksStore } from "../../../stores/music";
import { useSettingsStore } from "../../../stores/settingsStore";
import { TrackItem } from "../../../types/Track";
import { DatabaseService } from "../../../services/database";
import { getArtistRoute } from "../../../utils/routes";
import { groupByLetter } from "../../../utils/groupByLetter";
import { EmptyState } from "../../widgets/EmptyState";
import { LetterSection, LetterToggleButton } from "../../widgets/LetterSection";
import { ModalDialog } from "../../widgets/ModalDialog";
import { ArtistCard, ArtistSummary } from "./components/ArtistCard";

export default function ArtistsView() {
  const navigate = useNavigate();
  const tracks = TracksStore((p) => p.musics);
  const updateMusics = TracksStore((p) => p.updateMusics);
  const groupLetters = useSettingsStore((s) => s.groupByLetter);
  const toggleGroupByLetter = useSettingsStore((s) => s.toggleGroupByLetter);
  const [pendingSplitArtist, setPendingSplitArtist] = useState<string | null>(null);
  const [isSplitting, setIsSplitting] = useState(false);

  const artists = useMemo<ArtistSummary[]>(() => {
    const map = new Map<string, { name: string; artwork_path: string | null; albums: Set<string>; tracks: TrackItem[] }>();
    for (const track of tracks) {
      for (const name of track.artists?.length ? track.artists : [track.artist]) {
        const existing = map.get(name);
        if (existing) {
          existing.tracks.push(track);
          existing.albums.add(track.album_id ?? track.album);
          if (!existing.artwork_path && track.artwork_path) existing.artwork_path = track.artwork_path;
        } else {
          map.set(name, { name, artwork_path: track.artwork_path, albums: new Set([track.album_id ?? track.album]), tracks: [track] });
        }
      }
    }
    return Array.from(map.values())
      .map((e) => ({ name: e.name, artwork_path: e.artwork_path, albumCount: e.albums.size, tracks: e.tracks }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [tracks]);

  const letterGroups = useMemo(() => (groupLetters ? groupByLetter(artists, (a) => a.name) : []), [artists, groupLetters]);

  async function handleConfirmSplit() {
    if (!pendingSplitArtist) return;
    setIsSplitting(true);
    try {
      updateMusics(await DatabaseService.splitArtist(pendingSplitArtist));
      setPendingSplitArtist(null);
    } catch (e) {
      console.error("Failed to split artist:", e);
    } finally {
      setIsSplitting(false);
    }
  }

  if (artists.length === 0) {
    return <EmptyState icon={Mic2} title="No artists yet" description="Load a music folder in Library to see your artists here." />;
  }

  const splitParts = pendingSplitArtist ? pendingSplitArtist.split(",").map((s) => s.trim()).filter(Boolean) : [];
  const renderGrid = (items: ArtistSummary[]) => (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-(--space-4)">
      {items.map((artist) => (
        <ArtistCard key={artist.name} artist={artist} onOpenArtist={(name) => navigate(getArtistRoute(name))} onRequestSplit={setPendingSplitArtist} />
      ))}
    </div>
  );

  return (
    <div className="py-(--space-6) flex flex-col gap-(--space-6)">
      <header className="flex flex-wrap items-center justify-between gap-(--space-4) pb-(--space-3) border-b border-(--color-border-subtle)">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-(length:--text-xl) font-medium text-(--color-text-primary)">Artists</h1>
          <p className="font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
            {artists.length} {artists.length === 1 ? "artist" : "artists"} · {tracks.length} {tracks.length === 1 ? "track" : "tracks"}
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
        renderGrid(artists)
      )}

      {pendingSplitArtist && (
        <ModalDialog
          id="split-artist-title"
          title="Split combined artist?"
          icon={Split}
          onClose={() => !isSplitting && setPendingSplitArtist(null)}
          footer={
            <>
              <button type="button" disabled={isSplitting} onClick={() => setPendingSplitArtist(null)} className="px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) hover:border-(--color-accent) cursor-pointer">
                Cancel
              </button>
              <button type="button" disabled={isSplitting} onClick={handleConfirmSplit} className="px-(--space-4) py-(--space-2) rounded-(--radius-sm) bg-(--color-accent) text-(--color-accent-contrast) text-(length:--text-xs) font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer">
                {isSplitting ? "Splitting..." : "Yes, split"}
              </button>
            </>
          }
        >
          <p className="text-(length:--text-sm) text-(--color-text-secondary)">
            Separate <strong className="text-(--color-text-primary)">{pendingSplitArtist}</strong> into <strong className="text-(--color-accent)">{splitParts.join(" & ")}</strong>? All tracks and play counts will be preserved and linked to each artist.
          </p>
        </ModalDialog>
      )}
    </div>
  );
}
