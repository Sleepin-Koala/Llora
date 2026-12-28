import { AlbumSummary } from "../components/Library/AllSongsView/types/album";
import { TrackItem } from "../types/Track";


export function loadAlbums(tracks : TrackItem[]){
    const map = new Map<string, AlbumSummary>();


    for (const track of tracks) {
      const key = track.album_id ?? `${track.album}__${track.artist}`;
      const existing = map.get(key);

      if (existing) {
        existing.tracks.push(track);
        if (!existing.artwork_path && track.artwork_path) {
          existing.artwork_path = track.artwork_path;
        }
      } else {
        map.set(key, {
          key,
          title: track.album,
          artist: track.album_artist,
          artwork_path: track.artwork_path,
          tracks: [track],
        });
      }
    }


    for (const album of map.values()) {
      album.tracks.sort(
        (a, b) =>
          (a.track_number ?? 9999) - (b.track_number ?? 9999) ||
          a.title.localeCompare(b.title, undefined, { sensitivity: "base" })
      );
    }

    return Array.from(map.values());
}