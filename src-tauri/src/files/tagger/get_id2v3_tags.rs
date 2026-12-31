use std::{borrow::Cow, fs::File, path::Path};

use lofty::{
    config::{ParseOptions, ParsingMode}, file::AudioFile, id3::v2::{Frame, FrameId, SynchronizedTextFrame}, mpeg::MpegFile,
};

pub struct TrackId2v3 {
    pub title: Option<String>,
    pub main_artist: Option<String>,
    pub album_artist: Option<String>,
    pub album_name: Option<String>,
    pub track_number: Option<String>,
    pub recording_time: Option<String>,
}

//lyrics

pub struct Id3LyricsFrames {
    pub sylt: Option<Vec<(u32, String)>>,
    pub txxx_ttml: Option<String>,
    pub txxx_lyrics: Option<String>,
}

fn get_sylt_from_id3_frame(frame: &Frame<'static>) -> Option<Vec<(u32, String)>> {
    let Frame::Binary(bin_frame) = frame else {
        return None;
    };

    if frame.id_str() != "SYLT" {
        return None;
    }

    let Ok(sylt) =
        SynchronizedTextFrame::parse(&bin_frame.data[..], ParsingMode::BestAttempt, frame.flags())
    else {
        return None;
    };

    return Some(sylt.content);
}

fn get_ttml_from_id3_frame(frame: &Frame<'static>) -> Option<String> {
    let Frame::UserText(ext) = frame else {
        return None;
    };

    let desc = ext.description.trim();
    let value = ext.content.trim();

    if value.is_empty() {
        return None;
    }

    if desc.eq_ignore_ascii_case("TTML") {
        return Some(value.to_string());
    } 

    return None;
}

fn get_txxx_lyrics_from_id3_frame(frame: &Frame<'static>) -> Option<String> {
    let Frame::UserText(ext) = frame else {
        return None;
    };

    let desc = ext.description.trim();
    let value = ext.content.trim();

    if value.is_empty() {
        return None;
    }

    if desc.eq_ignore_ascii_case("LYRICS") {
        return  Some(value.to_string());
    }

    return None;

}

pub fn read_id3_lyrics_frames(music_path: &str) -> Id3LyricsFrames {
    let mut frames = Id3LyricsFrames {
        sylt: None,
        txxx_ttml: None,
        txxx_lyrics: None,
    };

    let Ok(mut file) = File::open(music_path) else {
        return frames;
    };
    let Ok(mpeg) = MpegFile::read_from(&mut file, ParseOptions::new()) else {
        return frames;
    };
    let Some(id3v2) = mpeg.id3v2() else {
        return frames;
    };

    for frame in id3v2 {
        if frames.sylt.is_none() {frames.sylt = get_sylt_from_id3_frame(frame);}
        if frames.txxx_ttml.is_none() {get_ttml_from_id3_frame(frame);}
        if frames.txxx_lyrics.is_none() {get_txxx_lyrics_from_id3_frame(frame);}
    }

    frames
}


//tags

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
