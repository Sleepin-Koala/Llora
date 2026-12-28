use std::fs::File;

use lofty::config::{ParseOptions, ParsingMode};
use lofty::file::{AudioFile, FileType, TaggedFileExt};
use lofty::id3::v2::{Frame, SynchronizedTextFrame};
use lofty::mpeg::MpegFile;
use lofty::probe::Probe;
use lofty::tag::ItemKey;
use serde::{Deserialize, Serialize};

use crate::utils::{format_sylt_as_lrc, is_ttml, parse_lrc, parse_ttml, parse_ttml_plain};

#[derive(PartialEq, Serialize, Deserialize)]
pub enum LyricsType {
    SYNCED,
    UNSYNCED,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum LyricsSource {
    Ttml,
    Sylt,
    Uslt,
}

const DEFAULT_PRIORITY: [LyricsSource; 3] = [
    LyricsSource::Ttml,
    LyricsSource::Sylt,
    LyricsSource::Uslt,
];

#[derive(Serialize)]
#[serde(tag = "kind", content = "data")]
pub enum LyricsData {
    Plain(String),
    Synced(Vec<(u32, String)>),
}

struct Id3LyricsFrames {
    sylt: Option<Vec<(u32, String)>>,
    txxx_ttml: Option<String>,
    txxx_lyrics: Option<String>,
}

fn read_id3_lyrics_frames(music_path: &str) -> Id3LyricsFrames {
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
        match frame {
            Frame::Binary(bin_frame) if frame.id_str() == "SYLT" && frames.sylt.is_none() => {
                if let Ok(sylt) = SynchronizedTextFrame::parse(
                    &bin_frame.data[..],
                    ParsingMode::BestAttempt,
                    frame.flags(),
                ) {
                    if !sylt.content.is_empty() {
                        frames.sylt = Some(sylt.content);
                    }
                }
            }
            Frame::UserText(ext) => {
                let desc = ext.description.trim();
                let value = ext.content.trim();
                if value.is_empty() {
                    continue;
                }
                if desc.eq_ignore_ascii_case("TTML") && frames.txxx_ttml.is_none() {
                    frames.txxx_ttml = Some(value.to_string());
                } else if desc.eq_ignore_ascii_case("LYRICS") && frames.txxx_lyrics.is_none() {
                    frames.txxx_lyrics = Some(value.to_string());
                }
            }
            _ => {}
        }
    }

    frames
}

pub fn get_sylt(music_path: &str) -> Option<Vec<(u32, String)>> {
    read_id3_lyrics_frames(music_path).sylt
}

fn read_embedded_lyrics_text(music_path: &str) -> Option<String> {
    let tagged_file = Probe::open(music_path).ok()?.read().ok()?;
    let tag = tagged_file.primary_tag().or_else(|| tagged_file.first_tag())?;
    tag.get_string(ItemKey::Lyrics)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(str::to_owned)
}

fn parse_ttml_data(raw: &str, synced_allowed: bool) -> Option<LyricsData> {
    if synced_allowed {
        let synced = parse_ttml(raw);
        if !synced.is_empty() {
            return Some(LyricsData::Synced(synced));
        }
    }
    parse_ttml_plain(raw).map(LyricsData::Plain)
}

fn parse_uslt_data(raw: &str, synced_allowed: bool) -> Option<LyricsData> {
    let trimmed = raw.trim();
    if trimmed.is_empty() {
        return None;
    }
    if synced_allowed {
        let lrc_lines = parse_lrc(trimmed);
        if !lrc_lines.is_empty() {
            return Some(LyricsData::Synced(lrc_lines));
        }
    }
    Some(LyricsData::Plain(trimmed.to_string()))
}

#[tauri::command]
pub async fn get_lyrics(
    music_path: String,
    lyrics_type: LyricsType,
    priority: Option<Vec<LyricsSource>>,
) -> Result<Option<LyricsData>, String> {
    let synced_allowed = lyrics_type == LyricsType::SYNCED;
    let text_lyrics = read_embedded_lyrics_text(&music_path);
    let id3_frames = read_id3_lyrics_frames(&music_path);

    let ttml_raw = id3_frames
        .txxx_ttml
        .as_deref()
        .or_else(|| text_lyrics.as_deref().filter(|raw| is_ttml(raw)));

    let uslt_raw = text_lyrics
        .as_deref()
        .filter(|raw| !is_ttml(raw))
        .or(id3_frames.txxx_lyrics.as_deref());

    let mut order: Vec<LyricsSource> = priority.unwrap_or_default();
    for fallback in DEFAULT_PRIORITY {
        if !order.contains(&fallback) {
            order.push(fallback);
        }
    }

    for source in order {
        let candidate = match source {
            LyricsSource::Ttml => ttml_raw.and_then(|raw| parse_ttml_data(raw, synced_allowed)),
            LyricsSource::Sylt if synced_allowed => {
                id3_frames.sylt.clone().map(LyricsData::Synced)
            }
            LyricsSource::Sylt => None,
            LyricsSource::Uslt => uslt_raw.and_then(|raw| parse_uslt_data(raw, synced_allowed)),
        };
        if candidate.is_some() {
            return Ok(candidate);
        }
    }

    Ok(None)
}

#[tauri::command]
pub fn get_raw_lyrics(music_path: String) -> Result<Option<String>, String> {
    let frames = read_id3_lyrics_frames(&music_path);
    if let Some(ttml) = frames.txxx_ttml {
        return Ok(Some(ttml));
    }
    if let Some(raw) = read_embedded_lyrics_text(&music_path) {
        return Ok(Some(raw));
    }
    if let Some(raw) = frames.txxx_lyrics {
        return Ok(Some(raw));
    }
    if let Ok(tagged) = Probe::open(&music_path).and_then(|p| p.read()) {
        if tagged.file_type() == FileType::Mpeg {
            if let Some(sylt) = frames.sylt {
                return Ok(Some(format_sylt_as_lrc(&sylt)));
            }
        }
    }
    Ok(None)
}

#[tauri::command]
pub fn read_lyrics_file(path: String) -> Result<String, String> {
    std::fs::read_to_string(&path).map_err(|e| e.to_string())
}
