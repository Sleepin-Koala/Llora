import { invoke } from "@tauri-apps/api/core";
import { listen, UnlistenFn } from "@tauri-apps/api/event";
import { TrackItem } from "../../types/Track";
import { usePlayerStore } from "../../stores/playerStore";
import AudioPlayer from "../AudioPlayer";

export type MprisAction =
  | "play"
  | "pause"
  | "play_pause"
  | "stop"
  | "next"
  | "previous"
  | "seek"
  | "set_position"
  | "set_volume";

export interface MprisActionPayload {
  action: MprisAction;
  value: number | null;
}

export async function updateMprisMetadata(track: TrackItem): Promise<void> {
  try {
    await invoke("mpris_update_metadata", {
      title: track.title,
      artist: track.artist,
      album: track.album,
      artworkPath: track.artwork_path ?? null,
      durationSecs: track.duration_secs,
    });
  } catch {
    // Non-Linux platforms do not register the MPRIS command
  }
}

export async function updateMprisStatus(
  isPlaying: boolean,
  positionSecs: number
): Promise<void> {
  try {
    await invoke("mpris_update_status", {
      isPlaying,
      positionSecs,
    });
  } catch {
    // Non-Linux platforms do not register the MPRIS command
  }
}

export function listenToMprisActions(): Promise<UnlistenFn> {
  return listen<MprisActionPayload>("mpris-action", async ({ payload }) => {
    const store = usePlayerStore.getState();

    switch (payload.action) {
      case "play_pause":
        if (store.current_track) await AudioPlayer.HandleTogglePlay();
        break;
      case "play":
        if (store.current_track && !store.is_playing) {
          await AudioPlayer.HandleTogglePlay();
        }
        break;
      case "pause":
        if (store.current_track && store.is_playing) {
          await AudioPlayer.HandleTogglePlay();
        }
        break;
      case "stop":
        if (store.current_track) {
          if (store.is_playing) await AudioPlayer.HandleTogglePlay();
          await AudioPlayer.seekTo(0);
        }
        break;
      case "next":
        await AudioPlayer.HandleNext();
        break;
      case "previous":
        await AudioPlayer.HandlePrevious();
        break;
      case "set_position":
        if (payload.value !== null) {
          await AudioPlayer.seekTo(Math.max(0, payload.value));
        }
        break;
      case "seek":
        if (payload.value !== null) {
          const target = Math.max(0, store.current_time + payload.value);
          await AudioPlayer.seekTo(target);
        }
        break;
      case "set_volume":
        if (payload.value !== null) {
          const clamped = Math.min(1, Math.max(0, payload.value));
          store.set_volume(clamped);
          await AudioPlayer.changeVolumeTo(clamped);
        }
        break;
    }
  });
}
