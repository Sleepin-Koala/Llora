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
  original_queue : TrackItem[];
  current_index : number;
  is_looped : boolean;
  is_shuffled : boolean;


  set_current_track: (track: TrackItem) => void;
  restore_last_track: (track: TrackItem) => void;
  toggle_is_playing: () => void;
  set_is_finished: (value : boolean) => void;
  toggle_is_finished: () => void;
  toggle_loop: () => void;
  set_current_time: (value: number) => void;
  add_listened_secs: (delta: number) => void;
  set_has_counted_play: (value: boolean) => void;
  set_duration: (value: number) => void;
  set_volume: (value: number) => void;

  //queue
  set_queue: (musics : TrackItem[], startIndex?: number) => void
  toggle_shuffle: () => void

  add_index: () =>void
  back_index: () =>void
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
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
  original_queue : [],
  current_index : 0,
  is_looped : false,
  is_shuffled : false,

  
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

  restore_last_track: (track) =>
    set({
      current_track: track,
      current_time: 0,
      listened_secs: 0,
      has_counted_play: false,
      duration: track.duration_secs,
      is_playing: false,
      is_finished: false,
    }),

  toggle_is_playing: () =>
    set((state) => ({ is_playing: !state.is_playing })),

  toggle_is_finished: () =>
    set((state) => ({ is_finished: !state.is_finished })),

  toggle_loop: () =>
    set((state) => ({ is_looped: !state.is_looped })),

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


  set_queue: (musics : TrackItem[], startIndex = 0) =>
    set({
      queue : musics,
      original_queue : [],
      current_index : startIndex,
      is_shuffled : false,
    }),

  toggle_shuffle: () =>
    set((state) => {
      if (state.queue.length <= 1) return state;

      if (state.is_shuffled) {
        const restored = state.original_queue.length > 0 ? state.original_queue : state.queue;
        const activeId = state.current_track?.id;
        const restoredIdx = activeId ? restored.findIndex((t) => t.id === activeId) : 0;
        return {
          queue: restored,
          original_queue: [],
          current_index: restoredIdx >= 0 ? restoredIdx : 0,
          is_shuffled: false,
        };
      }

      const activeTrack = state.current_track ?? state.queue[state.current_index];
      const others = activeTrack
        ? state.queue.filter((t) => t.id !== activeTrack.id)
        : state.queue;
      const shuffled = activeTrack
        ? [activeTrack, ...shuffleArray(others)]
        : shuffleArray(others);

      return {
        original_queue: state.queue,
        queue: shuffled,
        current_index: 0,
        is_shuffled: true,
      };
    }),


  add_index: () => set((v)=>({current_index : v.current_index+1})),
  back_index: () => set((v)=>({current_index : v.current_index-1})) 

}));