
export interface TrackItem {
  id: string;
  title: string;
  artist: string;
  artists?: string[];
  album: string;
  album_artist : string;
  album_artist_id : string;
  album_id: string | null;
  track_number?: number | null;
  release_year?: number | null;
  duration_secs: number;
  file_path: string;
  artwork_path: string | null; 
  artist_id : string
}
