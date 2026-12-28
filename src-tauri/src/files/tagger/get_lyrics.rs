use std::fs::File;

use lofty::config::ParseOptions;
use lofty::file::{AudioFile, FileType, TaggedFileExt};
use lofty::id3::v2::{Frame, SynchronizedTextFrame};
use lofty::mpeg::MpegFile;
use lofty::probe::Probe;
use lofty::tag::ItemKey;
use serde::{Deserialize, Serialize};

use crate::utils::parse_ttml;
use crate::utils::parse_lrc;

#[derive(PartialEq, Serialize, Deserialize)]
pub enum LyricsType {
    SYNCED,
    UNSYNCED,
}

#[derive(Serialize)]
#[serde(tag = "kind", content = "data")]
pub enum LyricsData {
    Plain(String),
    Synced(Vec<(u32, String)>),
}


pub fn get_sylt(music_path: &str) -> Option<Vec<(u32, String)>> {
    let mut file = File::open(music_path).ok()?;
    let mpeg = MpegFile::read_from(&mut file, ParseOptions::new()).ok()?;
    let id3v2 = mpeg.id3v2()?;

    for frame in id3v2 {
        if let Frame::Binary(bin_frame) = frame {
            if frame.id_str() == "SYLT" {
                if let Ok(sylt) = SynchronizedTextFrame::parse(
                    &bin_frame.data[..],
                    lofty::config::ParsingMode::BestAttempt,
                    frame.flags(),
                ) {
                    return Some(sylt.content);
                }
            }
        }
    }
    None
}

fn read_embedded_lyrics_text(music_path: &str) -> Option<String> {
    let tagged_file = Probe::open(music_path).ok()?.read().ok()?;
    let tag = tagged_file.primary_tag().or_else(|| tagged_file.first_tag())?;
    tag.get_string(ItemKey::Lyrics)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(str::to_owned)
}

fn format_sylt_as_lrc(lines: &[(u32, String)]) -> String {
    lines
        .iter()
        .map(|(ms, text)| {
            let total_secs = ms / 1000;
            let mins = total_secs / 60;
            let secs = total_secs % 60;
            let centis = (ms % 1000) / 10;
            format!("[{mins:02}:{secs:02}.{centis:02}] {text}")
        })
        .collect::<Vec<_>>()
        .join("\n")
}

#[tauri::command]
pub async fn get_lyrics(
    music_path: String,
    lyrics_type: LyricsType,
) -> Result<Option<LyricsData>, String> {
    let text_lyrics = read_embedded_lyrics_text(&music_path);

    if lyrics_type == LyricsType::SYNCED {
        if let Some(raw) = &text_lyrics {
            if raw.contains("<tt") && raw.contains("<p") {
                let ttml_lines = parse_ttml(raw);
                if !ttml_lines.is_empty() {
                    return Ok(Some(LyricsData::Synced(ttml_lines)));
                }
            }
            let lrc_lines = parse_lrc(raw);
            if !lrc_lines.is_empty() {
                return Ok(Some(LyricsData::Synced(lrc_lines)));
            }
        }

        if let Some(sylt_lines) = get_sylt(&music_path) {
            return Ok(Some(LyricsData::Synced(sylt_lines)));
        }

        return Ok(text_lyrics.map(LyricsData::Plain));
    }

    Ok(text_lyrics.map(LyricsData::Plain))
}

#[tauri::command]
pub fn get_raw_lyrics(music_path: String) -> Result<Option<String>, String> {
    if let Some(raw) = read_embedded_lyrics_text(&music_path) {
        return Ok(Some(raw));
    }
    if let Ok(tagged) = Probe::open(&music_path).and_then(|p| p.read()) {
        if tagged.file_type() == FileType::Mpeg {
            if let Some(sylt) = get_sylt(&music_path) {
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
