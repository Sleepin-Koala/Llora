use std::borrow::Cow;

use lofty::{
    config::WriteOptions,
    file::FileType,
    id3::v2::{Frame, FrameId, Id3v2Tag, TextInformationFrame},
    prelude::*,
    tag::{ItemKey, Tag, TagType},
    TextEncoding,
};
use rusqlite::params;
use serde::Deserialize;
use tauri::AppHandle;

use crate::{
    cache::get_app_data_path,
    database::{create_database, delete_music, get_all_tracks},
    files::save_track::save_track,
    r#type::TrackItem,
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

    id3_tag
        .save_to_path(path, WriteOptions::default())
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn set_tags(app: AppHandle, payload: SetTagsPayload) -> Result<Vec<TrackItem>, String> {
    let mut tagged_file =
        lofty::read_from_path(&payload.file_path).map_err(|e| e.to_string())?;

    if tagged_file.file_type() == FileType::Mpeg {

        let id3_tag = tagged_file
            .remove(TagType::Id3v2)
            .map(Id3v2Tag::from)
            .unwrap_or_default();
        apply_mp3_tags(&payload.file_path, &payload, id3_tag)?;
        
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
