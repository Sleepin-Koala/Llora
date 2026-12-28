use std::{borrow::Cow, fs::File, path::Path};

use lofty::{
    config::ParseOptions,
    file::AudioFile,
    id3::v2::FrameId,
    mpeg::MpegFile,
};

pub struct TrackId2v3 {
    pub title: Option<String>,
    pub main_artist: Option<String>,
    pub album_artist: Option<String>,
    pub album_name: Option<String>,
    pub track_number: Option<String>,
    pub recording_time: Option<String>,
}

fn non_empty(value: Option<&str>) -> Option<String> {
    value
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
}

pub fn get_id2v3_tags(music_path: impl AsRef<Path>) -> Result<Option<TrackId2v3>, String> {
    let mut file = File::open(music_path.as_ref()).map_err(|op| op.to_string())?;
    let mpeg = MpegFile::read_from(&mut file, ParseOptions::new()).map_err(|op| op.to_string())?;
    let Some(id3v2) = mpeg.id3v2() else {
        return Ok(None);
    };

    const TITLE_ID: FrameId<'_> = FrameId::Valid(Cow::Borrowed("TIT2"));
    const MAIN_ARTIST: FrameId<'_> = FrameId::Valid(Cow::Borrowed("TPE1"));
    const ALBUM_ARTIST: FrameId<'_> = FrameId::Valid(Cow::Borrowed("TPE2"));
    const ALBUM_NAME: FrameId<'_> = FrameId::Valid(Cow::Borrowed("TALB"));
    const TRACK_NUMBER: FrameId<'_> = FrameId::Valid(Cow::Borrowed("TRCK"));
    const RECORDING_TIME: FrameId<'_> = FrameId::Valid(Cow::Borrowed("TDRC"));

    Ok(Some(TrackId2v3 {
        title: non_empty(id3v2.get_text(&TITLE_ID)),
        main_artist: non_empty(id3v2.get_text(&MAIN_ARTIST)),
        album_artist: non_empty(id3v2.get_text(&ALBUM_ARTIST)),
        album_name: non_empty(id3v2.get_text(&ALBUM_NAME)),
        track_number: non_empty(id3v2.get_text(&TRACK_NUMBER)),
        recording_time: non_empty(id3v2.get_text(&RECORDING_TIME)),
    }))
}
