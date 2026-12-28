import { Outlet } from "react-router";
import { getCoreStore } from "./stores/core";
import { Sidebar } from "./components/Sidebar";
import { PlayerBar } from "./components/Playerbar";
import { usePlayerStore } from "./stores/playerStore";
import { useEffect } from "react";
import AudioPlayer from "./services/AudioPlayer";
import { useSettingsStore } from "./stores/settingsStore";
import {
  listenToMprisActions,
  updateMprisMetadata,
  updateMprisStatus,
} from "./services/mpris";


export function AppLayout() {
  const theme = getCoreStore(p => p.theme);
  const current_track = usePlayerStore(p => p.current_track);
  const music_playing = usePlayerStore(p=>p.is_playing)
  const music_finished = usePlayerStore(p=>p.is_finished)
  const music_current_index = usePlayerStore(p=>p.current_index)
  const music_queue = usePlayerStore(p=>p.queue)
  const music_duration = usePlayerStore(p=>p.duration)
  const music_position = usePlayerStore(p=>p.current_time)

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function handlePlaying(){
      if (music_finished && music_current_index + 1 < music_queue.length) {
        AudioPlayer.HandleNext()
      }
  }

  console.log(current_track)



  useEffect(()=> {
    handlePlaying();
    let id = setInterval(AudioPlayer.handlePostion, 500);
    return ()=>clearInterval(id)
  } , [music_finished ,music_position ])



  useEffect(()=>{
    AudioPlayer.changeVolumeTo(usePlayerStore.getState().volume);
    const { playbackSpeed, rememberLastTrack, lastTrack } = useSettingsStore.getState();
    AudioPlayer.changeSpeed(playbackSpeed);
    if (rememberLastTrack && lastTrack && !usePlayerStore.getState().current_track) {
      usePlayerStore.getState().restore_last_track(lastTrack);
    }
  } , [])

  useEffect(() => {
    let unlisten: (() => void) | undefined;
    listenToMprisActions().then((fn) => {
      unlisten = fn;
    });
    return () => {
      unlisten?.();
    };
  }, []);

  useEffect(() => {
    if (current_track) {
      updateMprisMetadata(current_track);
      const { rememberLastTrack, setLastTrack } = useSettingsStore.getState();
      if (rememberLastTrack) {
        setLastTrack(current_track);
      }
    }
  }, [current_track]);

  useEffect(() => {
    if (current_track) {
      updateMprisStatus(music_playing, usePlayerStore.getState().current_time);
    }
  }, [music_playing, current_track]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === "Space" || e.key === "MediaPlayPause") {
        if (!usePlayerStore.getState().current_track) return;
        e.preventDefault();
        AudioPlayer.HandleTogglePlay();
      } else if (e.key === "ArrowRight" || e.key === "MediaTrackNext") {
        e.preventDefault();
        AudioPlayer.HandleNext();
      } else if (e.key === "ArrowLeft" || e.key === "MediaTrackPrevious") {
        e.preventDefault();
        AudioPlayer.HandlePrevious();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);




  return (
    <div className="grid 
    grid-cols-[var(--layout-sidebar-width)_minmax(0,1fr)] 
    grid-rows-[minmax(0,1fr)_var(--layout-player-height)] 
    h-screen bg-bg">

      <div className="col-start-1 row-start-1 border-r-2 border-accent">
        <Sidebar />
      </div>

      <div className="col-start-2 row-start-1 flex flex-col min-h-0 min-w-0">
        <main className="flex-1 min-h-0 overflow-y-auto px-(--layout-gutter) scrollbar-gutter-stable">
          <Outlet />
        </main>

      </div>

      {/* player bar */}
      <PlayerBar onTogglePlay={AudioPlayer.HandleTogglePlay} isPlaying={music_playing} duration={music_duration} 
      onNext={AudioPlayer.HandleNext} onPrevious={AudioPlayer.HandlePrevious}/>
    </div>
  );
}