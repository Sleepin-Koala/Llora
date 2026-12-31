import { useEffect, useMemo, useState } from "react";
import { FolderOpen, Loader2 } from "lucide-react";
import { open } from "@tauri-apps/plugin-dialog";
import { TracksStore } from "../../../stores/music";
import { usePlayerStore } from "../../../stores/playerStore";
import { useSettingsStore } from "../../../stores/settingsStore";
import AudioPlayer from "../../../services/AudioPlayer";
import { DatabaseService } from "../../../services/database";
import { formatTotalDuration } from "../../../utils/format";
import { groupByLetter } from "../../../utils/groupByLetter";
import { LetterToggleButton } from "../../widgets/LetterSection";
import { TrackTable } from "./components/TrackTable";
import { TrackLetterGrid } from "./components/TrackLetterGrid";

export default function LibraryView() {
  const tracks = TracksStore((p) => p.musics);
  const updateMusics = TracksStore((p) => p.updateMusics);
  const currentTrack = usePlayerStore((p) => p.current_track);

  const groupLetters = useSettingsStore((s) => s.groupByLetter);
  const toggleGroupByLetter = useSettingsStore((s) => s.toggleGroupByLetter);

  const savedPath = useSettingsStore((s) => s.musicFolder);
  const setMusicFolder = useSettingsStore((s) => s.setMusicFolder);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stats = useMemo(() => {
    let totalDuration = 0;
    const albums = new Set<string>();
    const artists = new Set<string>();
    for (const t of tracks) {
      totalDuration += t.duration_secs;
      albums.add(t.album_id ?? t.album);
      for (const n of t.artists?.length ? t.artists : [t.artist]) artists.add(n);
    }
    return { totalDuration, albumCount: albums.size, artistCount: artists.size };
  }, [tracks]);

  const letterGroups = useMemo(
    () => (groupLetters ? groupByLetter(tracks, (t) => t.title) : []),
    [tracks, groupLetters]
  );

  const scanPath = async (folderPath: string) => {
    setError(null);
    setIsLoading(true);
    try {
      updateMusics(await DatabaseService.scanFolder(folderPath));
    } catch (e) {
      setError(String(e));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (savedPath && tracks.length === 0) scanPath(savedPath);
  }, []);

  const handlePickFolder = async () => {
    setError(null);
    try {
      const path = await open({ directory: true, multiple: false });
      if (path) {
        setMusicFolder(path);
        await scanPath(path);
      }
    } catch (e) {
      setError(String(e));
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-(--space-4)">
        <Loader2 size={36} strokeWidth={1.6} className="animate-spin text-(--color-accent)" aria-hidden="true" />
        <p className="text-sm font-500 text-(--color-text-primary)">Scan du dossier musical en cours...</p>
      </div>
    );
  }

  if (tracks.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-(--space-6)">
        <button type="button" onClick={handlePickFolder} aria-label="Choisir le dossier de musique" className="flex items-center justify-center w-24 h-24 rounded-md text-(--color-text-secondary) bg-(--color-surface) border border-(--color-border-subtle) hover:text-(--color-accent) hover:border-(--color-accent) transition-colors cursor-pointer">
          <FolderOpen size={44} strokeWidth={1.4} aria-hidden="true" />
        </button>
        <div className="flex flex-col items-center gap-(--space-1) text-center">
          <p className="text-sm font-500 text-(--color-text-primary)">Choisissez votre dossier de musique</p>
          <p className="text-xs text-(--color-text-muted)">Cliquez sur l'icône pour ouvrir le sélecteur de dossier</p>
          {error && <p className="text-xs text-(--color-danger)">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="py-(--space-6) flex flex-col gap-(--space-4) h-full min-h-0">
      <header className="flex flex-wrap items-center justify-between gap-(--space-4) pb-(--space-3) border-b border-(--color-border-subtle) flex-none">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-(length:--text-xl) font-medium text-(--color-text-primary)">Library</h1>
          <p className="font-(family-name:--font-mono) text-(length:--text-xs) text-(--color-text-muted)">
            {tracks.length} {tracks.length === 1 ? "song" : "songs"} · {formatTotalDuration(stats.totalDuration)} · {stats.albumCount} {stats.albumCount === 1 ? "album" : "albums"} · {stats.artistCount} {stats.artistCount === 1 ? "artist" : "artists"}
          </p>
        </div>
        <LetterToggleButton active={groupLetters} onToggle={toggleGroupByLetter} />
      </header>

      {groupLetters ? (
        <TrackLetterGrid groups={letterGroups} currentTrackId={currentTrack?.id} />
      ) : (
        <TrackTable tracks={tracks} onPlay={AudioPlayer.HandlePlay} currentTrack={currentTrack} />
      )}
    </div>
  );
}
