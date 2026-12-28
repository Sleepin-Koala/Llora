import { TrackItem } from "../types/Track";

export function getAlbumKey(track: Pick<TrackItem, "album_id" | "album" | "artist">): string {
  return track.album_id ?? `${track.album}__${track.artist}`;
}

export function getSongRoute(trackId: string): string {
  return `/song/${encodeURIComponent(trackId)}`;
}

export function getAlbumRoute(albumKey: string): string {
  return `/album/${encodeURIComponent(albumKey)}`;
}

export function getArtistRoute(artistName: string): string {
  return `/artist/${encodeURIComponent(artistName)}`;
}

export function getEditTagRoute(trackId: string): string {
  return `/edit-tag/${encodeURIComponent(trackId)}`;
}
