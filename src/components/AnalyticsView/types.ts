export interface TopTrackStat {
  id: string;
  title: string;
  artist: string;
  artwork_path: string | null;
  duration_secs: number;
  play_count: number;
}

export interface TopArtistStat {
  id: string;
  name: string;
  play_count: number;
  track_count: number;
}

export interface TopAlbumStat {
  key: string;
  title: string;
  artist: string;
  artwork_path: string | null;
  play_count: number;
  track_count: number;
}

export interface DecadeStat {
  label: string;
  track_count: number;
  play_count: number;
}

export interface AnalyticsSummary {
  total_plays: number;
  total_tracks: number;
  total_albums: number;
  total_artists: number;
  total_library_secs: number;
  estimated_listen_secs: number;
  played_tracks_count: number;
  top_tracks: TopTrackStat[];
  top_artists: TopArtistStat[];
  top_albums: TopAlbumStat[];
  decades: DecadeStat[];
}
