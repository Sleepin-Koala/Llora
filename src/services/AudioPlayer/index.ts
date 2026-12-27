import { ChangeEvent } from "react";
import { invoke } from "@tauri-apps/api/core";
import { VOLUME_KEY } from "../../stores/const";
import { usePlayerStore } from "../../stores/playerStore";
import { useSettingsStore } from "../../stores/settingsStore";
import { TrackItem } from "../../types/Track";
import { ajustSound } from "../../utils/ajustSound";
import { audioPlayerBackend } from "./AudioPlayer";

let lastPositionTickMs: number | null = null;

const audio =  {

  async HandlePlay(track: TrackItem) {
  try {
    lastPositionTickMs = Date.now();
    const playerStore = usePlayerStore.getState()
    playerStore.set_current_track(track)
    await audioPlayerBackend.play(track.file_path);
  }
  catch {
    console.log("erreur")
  }
},


 async HandleTogglePlay() {
  try {
    const playerStore = usePlayerStore.getState();
    if (playerStore.is_playing) {
      await audioPlayerBackend.pause();
      playerStore.toggle_is_playing();
    } else if (playerStore.current_track) {
      const status = await audioPlayerBackend.getStatus();
      if (status.is_empty) {
        await audio.HandlePlay(playerStore.current_track);
      } else {
        await audioPlayerBackend.resume();
        playerStore.toggle_is_playing();
      }
    }
    lastPositionTickMs = usePlayerStore.getState().is_playing ? Date.now() : null;
  }
  catch {
    console.log("erreur")
  }
},


 async handleVolumeChange(e: ChangeEvent<HTMLInputElement>): Promise<void> {
  const nextVolume = Number(e.target.value);
  localStorage.setItem(VOLUME_KEY , String(nextVolume));
  try {
    const playerStore = usePlayerStore.getState();
    const curve = useSettingsStore.getState().volumeCurve;
    await audioPlayerBackend.setVolume(ajustSound(nextVolume, curve));
    playerStore.set_volume(nextVolume)
  } catch (err) {
    console.error("Failed to set volume:", err);
  }
},

 async  changeVolumeTo(volume : number){
  try {
     const curve = useSettingsStore.getState().volumeCurve;
     await audioPlayerBackend.setVolume(ajustSound(volume, curve));
  } catch (err){
    console.error("Somehting get wrong")
  }
},

 async changeSpeed(speed: number) {
  try {
    await audioPlayerBackend.setSpeed(speed);
  } catch (err) {
    console.error("Failed to set speed:", err);
  }
},


 async  HandleNext() {
  try {
    const playerStore = usePlayerStore.getState()
    if (playerStore.queue.length == 0) return;
    const taille = playerStore.queue.length

    if (playerStore.current_index + 1 >= taille) return
    playerStore.add_index()
    await audio.HandlePlay(playerStore.queue[usePlayerStore.getState().current_index])


  }
  catch (e) {
    console.error(e)
  }
},

 async  HandlePrevious() {
  try {
    const playerStore = usePlayerStore.getState()
    if (playerStore.queue.length == 0) return;
    if (playerStore.current_index - 1 < 0) return
    playerStore.back_index()
    await audio.HandlePlay(playerStore.queue[usePlayerStore.getState().current_index])


  }
  catch {
    console.log("erreur")
  }
},


  handleGroupTrack(tracks : TrackItem[]){
    const updateQueue = usePlayerStore.getState().set_queue;
    updateQueue(tracks)
    audio.HandlePlay(tracks[0])
},

  async handleTrackClick(track: TrackItem, list?: TrackItem[]) {
    const queueList = useSettingsStore.getState().queueListOnClick;
    const setQueue = usePlayerStore.getState().set_queue;

    if (queueList && list && list.length > 0) {
      const idx = list.findIndex((t) => t.id === track.id);
      setQueue(list, idx >= 0 ? idx : 0);
    } else {
      setQueue([track], 0);
    }

    await audio.HandlePlay(track);
  },


 async  handlePostion(){
  const  p = await audioPlayerBackend.getPosition()
  const store = usePlayerStore.getState();
  store.set_current_time(p);

  const current_track = store.current_track;
  if (!current_track) {
    lastPositionTickMs = null;
    return;
  }

  const now = Date.now();
  if (store.is_playing) {
    if (lastPositionTickMs !== null) {
      const delta = Math.min((now - lastPositionTickMs) / 1000, 1.5);
      store.add_listened_secs(delta);
    }
    lastPositionTickMs = now;


    // check whether the time recorded is above the limit for one added song 
    const updated = usePlayerStore.getState();//getState again , because it is not the at the same state , state is critical here
    const threshold = useSettingsStore.getState().playCountThreshold / 100;
    if (
      !updated.has_counted_play &&
      current_track.duration_secs > 0 &&
      updated.listened_secs >= current_track.duration_secs * threshold
    ) {
      updated.set_has_counted_play(true);
      invoke("increment_play_count", { trackId: current_track.id }).catch(console.error);
    }
  } else {
    lastPositionTickMs = null;
  }

  if (p >= current_track.duration_secs) {    
    store.toggle_is_finished();
    if (store.is_looped) audio.HandlePlay(current_track)
    }

},


  async seekTo(position: number) {
    try {
      await audioPlayerBackend.seekPosition(position);
      usePlayerStore.getState().set_current_time(position);
    } catch (err) {
      console.error(err);
    }
  },

  async handleSeekPostion(e: ChangeEvent<HTMLInputElement>) {
    await audio.seekTo(Number(e.target.value));
  }

  




}

export default audio;