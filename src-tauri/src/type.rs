use lofty::picture::Picture;
use rodio::MixerDeviceSink;
use rodio::Player;
use serde::Serialize;

#[derive(Debug)]
pub struct TrackMetadata {
    pub title: String,
    pub artist: String,
    pub album: String,
    pub album_artist : String,
    pub track_number: Option<i64>,
    pub release_year: Option<i64>,

    pub duration_secs: u64,
    pub file_path: String,
    pub artwork : Option<Picture>,
    pub genre : String
}

#[derive(serde::Serialize)]
pub struct TrackItem {
    pub id: String,
    pub album_id: Option<String>,

    pub title: String,
    pub artist: String,
    pub artists: Vec<String>,
    pub album: String,
    pub album_artist: String,
    pub album_artist_id: Option<String>,
    pub track_number: Option<i64>,
    pub release_year: Option<i64>,

    pub duration_secs: i64,
    pub file_path: String,
    pub artwork_path: Option<String>,
}

pub struct AudioState {


    pub sink : MixerDeviceSink,
    pub player : Player,
}


#[derive(Serialize)]
pub struct LyricWord {
    pub start_ms: Option<u32>,
    pub end_ms: Option<u32>,
    pub text: Option<String>,
}

#[derive(Serialize)]
pub struct LyricLine {
    pub start_ms: Option<u32>,
    pub end_ms: Option<u32>,          // Some(...) in TTML, None in LRC/SYLT
    pub text: Option<String>,
    pub is_background: Option<bool>,          // true for x-bg vocals
    pub words: Option<Vec<LyricWord>> // Some(...) for word-timed TTML, None otherwise
}