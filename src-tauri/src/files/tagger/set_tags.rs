use std::borrow::Cow;

use lofty::{
    config::WriteOptions,
    file::FileType,
    id3::v2::{
        BinaryFrame, Frame, FrameId, Id3v2Tag, SyncTextContentType, SynchronizedTextFrame,
        TextInformationFrame, TimestampFormat, UnsynchronizedTextFrame,
    },
    prelude::*,
    tag::{ItemKey, Tag, TagType},
    TextEncoding,
};
use rusqlite::params;
use serde::Deserialize;
use tauri::AppHandle;

use crate::{
    cache::get_app_data_path, database::{create_database, delete_music, get_all_tracks}, files::save_track::save_track, r#type::TrackItem, utils::parse_lrc,
};

#[derive(Deserialize)]
pub struct SetTagsPayload {
    pub file_path: String,
    pub title: Option<String>,
    pub artist: Option<String>,
    pub album: Option<String>,
    pub album_artist: Option<String>,
    pub year: Option<u32>,
    pub genre: Option<String>,
    pub track: Option<u32>,
    pub lyrics: Option<String>,
    pub lyrics_mode: Option<String>,
}

fn set_text_tag(tag: &mut Id3v2Tag, frame_id_str: &'static str, value: String) {
    if let Ok(frame_id) = FrameId::new(Cow::Borrowed(frame_id_str)) {
        let frame = Frame::Text(TextInformationFrame::new(
            frame_id,
            TextEncoding::UTF16,
            value,
        ));
        tag.insert(frame);
    }
}

fn apply_mp3_tags(path: &str, payload: &SetTagsPayload, mut id3_tag: Id3v2Tag) -> Result<(), String> {
    if let Some(title) = &payload.title {
        set_text_tag(&mut id3_tag, "TIT2", title.clone());
    }
    if let Some(artist) = &payload.artist {
        set_text_tag(&mut id3_tag, "TPE1", artist.clone());
    }
    if let Some(album) = &payload.album {
        set_text_tag(&mut id3_tag, "TALB", album.clone());
    }
    if let Some(album_artist) = &payload.album_artist {
        set_text_tag(&mut id3_tag, "TPE2", album_artist.clone());
    }
    if let Some(year) = payload.year {
        set_text_tag(&mut id3_tag, "TDRC", year.to_string());
    }
    if let Some(genre) = &payload.genre {
        set_text_tag(&mut id3_tag, "TCON", genre.clone());
    }
    if let Some(track) = payload.track {
        set_text_tag(&mut id3_tag, "TRCK", track.to_string());
    }

    if let Some(lyrics_text) = &payload.lyrics {
        let trimmed = lyrics_text.trim();
        let uslt_id = FrameId::Valid(Cow::Borrowed("USLT"));
        let sylt_id = FrameId::Valid(Cow::Borrowed("SYLT"));

        if trimmed.is_empty() {
            let _ = id3_tag.remove(&uslt_id);
            let _ = id3_tag.remove(&sylt_id);
        } else {
            // Store plain text, LRC, or raw TTML XML in USLT
            id3_tag.insert(Frame::UnsynchronizedText(UnsynchronizedTextFrame::new(
                TextEncoding::UTF16,
                *b"eng",
                String::new(),
                trimmed.to_string(),
            )));

            // If Synced LRC mode, also update binary SYLT for legacy MP3 players
            if payload.lyrics_mode.as_deref() == Some("synced") {
                let parsed = parse_lrc(trimmed);
                if !parsed.is_empty() {
                    let sylt_frame = SynchronizedTextFrame::new(
                        TextEncoding::UTF16,
                        *b"eng",
                        TimestampFormat::MS,
                        SyncTextContentType::Lyrics,
                        None,
                        parsed,
                    );
                    if let Ok(bytes) = sylt_frame.as_bytes(WriteOptions::default()) {
                        id3_tag.insert(Frame::Binary(BinaryFrame::new(sylt_id, bytes)));
                    }
                }
            } else {
                let _ = id3_tag.remove(&sylt_id);
            }
        }
    }

    id3_tag
        .save_to_path(path, WriteOptions::default())
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn set_tags(app: AppHandle, payload: SetTagsPayload) -> Result<Vec<TrackItem>, String> {
    let mut tagged_file: lofty::file::TaggedFile =
        lofty::read_from_path(&payload.file_path).map_err(|e| e.to_string())?;

    if tagged_file.file_type() == FileType::Mpeg {

        let id3_tag = tagged_file
            .remove(TagType::Id3v2)
            .map(Id3v2Tag::from)
            .unwrap_or_default();

        apply_mp3_tags(&payload.file_path, &payload, id3_tag)?;
        // i am not paste on it , i remove take the value removed create new , with what i have written in the tags files and return it

    } else {
        let tag = match tagged_file.primary_tag_mut() {

            Some(t) => t,

            None => {
                let tag_type = tagged_file.primary_tag_type();

                tagged_file.insert_tag(Tag::new(tag_type));
                tagged_file
                    .primary_tag_mut()
                    .ok_or_else(|| "Unable to create primary tag".to_string())?
            }
        };

        if let Some(title) = &payload.title {
            tag.set_title(title.clone());
        }
        if let Some(artist) = &payload.artist {
            tag.set_artist(artist.clone());
        }
        if let Some(album) = &payload.album {
            tag.set_album(album.clone());
        }
        if let Some(album_artist) = &payload.album_artist {
            tag.insert_text(ItemKey::AlbumArtist, album_artist.clone());
        }
        if let Some(year) = payload.year {
            tag.insert_text(ItemKey::RecordingDate, year.to_string());
        }
        if let Some(genre) = &payload.genre {
            tag.set_genre(genre.clone());
        }
        if let Some(track) = payload.track {
            tag.set_track(track);
        }
        if let Some(lyrics_text) = &payload.lyrics {
            let trimmed = lyrics_text.trim();
            if trimmed.is_empty() {
                tag.remove_key(ItemKey::Lyrics);
            } else {
                tag.insert_text(ItemKey::Lyrics, trimmed.to_string());
            }
        }

        tagged_file
            .save_to_path(&payload.file_path, WriteOptions::default())
            .map_err(|e| e.to_string())?;
    }

    let app_data_path = get_app_data_path(&app)?;
    let app_data_str = app_data_path
        .to_str()
        .ok_or_else(|| "Invalid app data path".to_string())?;
    let mut conn = create_database(app_data_str)?;

    let tx = conn.transaction().map_err(|e| e.to_string())?;
    let old_play_count: i64 = tx
        .query_row(
            "SELECT play_count FROM tracks WHERE file_path = ?1",
            params![payload.file_path],
            |row| row.get(0),
        )
        .unwrap_or(0);

    delete_music(&payload.file_path, &tx);
    save_track(&payload.file_path, &tx, &app_data_path)?;
    tx.execute(
        "UPDATE tracks SET play_count = ?1 WHERE file_path = ?2",
        params![old_play_count, payload.file_path],
    )
    .map_err(|e| e.to_string())?;
    tx.commit().map_err(|e| e.to_string())?;

    get_all_tracks(&conn)
}
