use lofty::picture::Picture;
use rodio::MixerDeviceSink;
use rodio::Player;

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
    pub artwork : Option<Picture>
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