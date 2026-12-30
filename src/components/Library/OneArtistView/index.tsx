import { useEffect, useMemo, useState } from "react";
import { Mic2, Play, Shuffle, Split } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { TracksStore } from "../../../stores/music";
import { usePlayerStore } from "../../../stores/playerStore";
import { NavigationPath } from "../../../stores/core";
import AudioPlayer from "../../../services/AudioPlayer";
import { loadAlbums } from "../../../utils/loadAlbum";
import { getAlbumKey, getAlbumRoute } from "../../../utils/routes";
import { Artwork } from "../../widgets/Artwork";
import { BackButton } from "../../widgets/BackButton";
import { EmptyState } from "../../widgets/EmptyState";
import { TrackListRow } from "../../widgets/TrackListRow";
import { ModalDialog } from "../../widgets/ModalDialog";
import { DatabaseService } from "../../../services/database";

const SEP = ["," , ";"]

export default function OneArtistView() {

  const { name } = useParams();
  const navigate = useNavigate()
  const tracks = TracksStore((s) => s.musics);
  const currentTrack = usePlayerStore((s) => s.current_track);
  const setQueue = usePlayerStore((s) => s.set_queue);
  const toggleShuffle = usePlayerStore((s) => s.toggle_shuffle);
  const artistName = name ? decodeURIComponent(name) : "";
  const updateMusics = TracksStore((p) => p.updateMusics);
  

  const [separator , setSeparator] = useState<string | null>(null);
  const [pendingSplitArtist, setPendingSplitArtist] = useState<string | null>(null);
  const [isSplitting, setIsSplitting] = useState(false);
  



  const artistTracks = useMemo(
    () => tracks.filter((t) => (t.artists?.length ? t.artists : [t.artist]).includes(artistName) || t.album_artist === artistName),
    [tracks, artistName]
  );

  const artistAlbums = useMemo(() => loadAlbums(artistTracks), [artistTracks]);
  const artwork = artistTracks.find((t) => t.artwork_path)?.artwork_path ?? null;
  const CanBeSlipped = !!separator ;

  const splitParts = pendingSplitArtist && separator ? pendingSplitArtist.split(separator).map((s) => s.trim()).filter(Boolean) : [];
  


  useEffect(()=>{ 
    SEP.forEach((v)=> {
      artistName.includes(v) ? setSeparator(v) : null
      return
    })
   } , [])


  if (artistTracks.length === 0) {
    return <EmptyState icon={Mic2} title="Artist not found" action={<BackButton label="Go back" fallbackTo={NavigationPath.Artists} />} />;
  }

  function handlePlayAll() {
    setQueue(artistTracks, 0);
    AudioPlayer.HandlePlay(artistTracks[0]);
  }

  function handleShuffleAll() {
    const firstIdx = Math.floor(Math.random() * artistTracks.length);
    setQueue(artistTracks, firstIdx);
    AudioPlayer.HandlePlay(artistTracks[firstIdx]).then(() => {
      if (!usePlayerStore.getState().is_shuffled) toggleShuffle();
    });
  }

  async function handleConfirmSplit() {
    if (!pendingSplitArtist || !separator) return;
    setIsSplitting(true);
    try {
      updateMusics(await DatabaseService.splitArtist(pendingSplitArtist , separator));
      setPendingSplitArtist(null);
      if ((window.history.state?.idx ?? 0) > 0) {
        navigate(-1);
      } else {
        navigate(NavigationPath.Artists, { replace: true });
      }
    } catch (e) {
      console.error("Failed to split artist:", e);
    } finally {
      setIsSplitting(false);
    }
  }

  return (
    <div className="py-(--space-6) max-w-(--layout-content-max-width) flex flex-col gap-(--space-6)">
      <BackButton />
      <header className="flex flex-col sm:flex-row items-start sm:items-end gap-(--space-6) p-(--space-6) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
        <Artwork path={artwork} alt={artistName} kind="artist" sizeClass="w-36 h-36" iconSize={44} roundedClass="rounded-full" lazy={false} className="border border-(--color-border-subtle)" />
        
        
        <div className="flex-1 min-w-0 flex flex-col gap-(--space-2)">
          <span className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-accent)">Artist</span>
          <h1 className="text-(length:--text-2xl) font-semibold text-(--color-text-primary) truncate">{artistName}</h1>
          <span className="font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
            {artistAlbums.length} {artistAlbums.length === 1 ? "album" : "albums"} · {artistTracks.length} {artistTracks.length === 1 ? "track" : "tracks"}
          </span>
          <div className="mt-(--space-3) flex items-center gap-(--space-3)">
            <button type="button" onClick={handlePlayAll} className="inline-flex items-center gap-2 px-(--space-4) py-(--space-2) rounded-(--radius-sm) bg-(--color-accent) text-(--color-accent-contrast) text-(length:--text-xs) font-semibold hover:opacity-90 cursor-pointer">
              <Play size={14} fill="currentColor" aria-hidden="true" />
              Play all
            </button>
            <button type="button" onClick={handleShuffleAll} disabled={artistTracks.length <= 1} className="inline-flex items-center gap-2 px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) hover:border-(--color-accent) disabled:opacity-45 cursor-pointer">
              <Shuffle size={14} aria-hidden="true" />
              Shuffle
            </button>
          </div>
        </div>


        
      </header>

    {CanBeSlipped && 
      <section className="flex items-center gap-(--space-6) p-(--space-3) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
        <div>This artist is maybe many person , do you want to split it </div>
        <div className="flex items-center gap-(--space-3)">
            <button type="button" onClick={()=>setPendingSplitArtist(artistName)} className="inline-flex items-center gap-2 px-(--space-4) py-(--space-2) rounded-(--radius-sm) bg-(--color-accent) text-(--color-accent-contrast) text-(length:--text-xs) font-semibold hover:opacity-90 cursor-pointer">
              <Split size={12} fill="currentColor" aria-hidden="true" />
              Split
            </button>
            <button type="button" onClick={()=>setSeparator(null)}  className="inline-flex items-center gap-2 px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(--color-surface-elevated) border border-(--color-border) text-(length:--text-xs) text-(--color-text-primary) hover:border-(--color-accent) disabled:opacity-45 cursor-pointer">
              Never show this dialog here.
            </button>
          </div>
      </section>
    }


      <section className="flex flex-col gap-(--space-3)">
        <h2 className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-text-muted)">Albums</h2>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-(--space-4)">
          {artistAlbums.map((album) => (
            <Link key={album.key} to={getAlbumRoute(album.key)} className="group flex flex-col p-(--space-3) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle) hover:bg-(--color-surface-hover) hover:border-(--color-border)">
              <Artwork path={album.artwork_path} alt={album.title} kind="album" sizeClass="w-full aspect-square" iconSize={28} className="mb-(--space-2)" />
              <span className="truncate text-(length:--text-sm) font-medium text-(--color-text-primary) group-hover:text-(--color-accent)">{album.title}</span>
              <span className="font-(family-name:--font-mono) text-(length:--text-2xs) text-(--color-text-muted)">{album.tracks.length} {album.tracks.length === 1 ? "track" : "tracks"}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-(--space-3)">
        <h2 className="font-(family-name:--font-mono) text-(length:--text-2xs) uppercase tracking-(--tracking-wider) text-(--color-text-muted)">Tracks</h2>
        <div className="divide-y divide-(--color-border-subtle) rounded-(--radius-md) bg-(--color-surface) border border-(--color-border-subtle)">
          {artistTracks.map((track, idx) => (
            <TrackListRow
              key={track.id}
              track={track}
              indexLabel={idx + 1}
              isActive={currentTrack?.id === track.id}
              subtitle={track.album}
              subtitleTo={getAlbumRoute(getAlbumKey(track))}
              onPlay={() => AudioPlayer.handleTrackClick(track, artistTracks)}
            />
          ))}
        </div>
      </section>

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
