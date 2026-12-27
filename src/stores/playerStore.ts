import { create } from "zustand";
import { TrackItem } from "../types/Track";
import { VOLUME_KEY } from "./const";

interface PlayerStoreProps {
  current_track: TrackItem | null;
  is_playing: boolean;
  is_finished: boolean;
  current_time: number;
  listened_secs: number;
  has_counted_play: boolean;
  duration: number;
  volume: number;
  queue : TrackItem[];
  current_index : number;

  set_current_track: (track: TrackItem) => void;
  toggle_is_playing: () => void;
  set_is_finished: (value : boolean) => void;
  toggle_is_finished: () => void;
  set_current_time: (value: number) => void;
  add_listened_secs: (delta: number) => void;
  set_has_counted_play: (value: boolean) => void;
  set_duration: (value: number) => void;
  set_volume: (value: number) => void;

  //queue
  set_queue: (musics : TrackItem[], startIndex?: number) => void

  add_index: () =>void
  back_index: () =>void
}

const savedVolume = localStorage.getItem(VOLUME_KEY);
const initialVolume =
  savedVolume !== null && savedVolume !== "" && !Number.isNaN(Number(savedVolume))
    ? Number(savedVolume)
    : 0.7;

export const usePlayerStore = create<PlayerStoreProps>((set) => ({
  current_track: null,
  is_playing: false,
  current_time: 0,
  listened_secs: 0,
  has_counted_play: false,
  is_finished : false,
  duration: 0,
  volume: initialVolume,
  queue : [], 
  current_index : 0,

  
  set_current_track: (track) =>
    set({
      current_track: track,
      current_time: 0,
      listened_secs: 0,
      has_counted_play: false,
      duration : track.duration_secs,
      is_playing: true,
      is_finished : false
    }),

  toggle_is_playing: () =>
    set((state) => ({ is_playing: !state.is_playing })),

  toggle_is_finished: () =>
    set((state) => ({ is_finished: !state.is_finished })),

  set_is_finished: (value) =>
    set({ is_finished: value }),


  set_current_time: (value) =>
    set({ current_time: value }),

  add_listened_secs: (delta) =>
    set((state) => ({ listened_secs: state.listened_secs + delta })),

  set_has_counted_play: (value) =>
    set({ has_counted_play: value }),

  set_duration: (value) =>
    set({ duration: value }),

  set_volume: (value) =>
    set({ volume: value }),


  set_queue: (musics : TrackItem[], startIndex = 0) => set({queue : musics , current_index : startIndex}),


  add_index: () => set((v)=>({current_index : v.current_index+1})),
  back_index: () => set((v)=>({current_index : v.current_index-1})) 

}));