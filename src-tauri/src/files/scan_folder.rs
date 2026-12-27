use std::collections::HashSet;
use std::path::Path;

use rusqlite::Connection;
use tauri::AppHandle;

use crate::audio::get_metadata::extract_metadata;
use crate::cache::get_app_data_path;
use crate::database::{
    create_database, delete_music, get_all_tracks, get_musics_path, insert_album, insert_track,
    update_album,
};
use crate::files::artwork;
use crate::r#type::TrackItem;
use crate::utils;

fn save_track_and_artwork(file_path: &str, conn: &Connection, app_data_path: &Path) -> Result<(), String> {
    let Some(track) = extract_metadata(&file_path.to_string())? else {
        return Ok(());
    };

    let album_info = insert_album(conn, &track.album, &track.album_artist)?;
    let album_id = if let Some((id, existing_artwork)) = album_info {
        if existing_artwork.is_none() {
            if let Some(saved_path) = artwork::mid_resolve_artwork(&track.artwork, app_data_path, &id)? {
                update_album(conn, &id, &saved_path)?;
            }
        }
        Some(id)
    } else {
        None
    };

    insert_track(&track, album_id.as_deref(), conn)
}

pub fn load_library(path: &str, conn: &Connection, app_data_path: &Path) {
    let items = utils::listdir(path).unwrap_or_default();
    for file_path in items {
        let _ = save_track_and_artwork(&file_path, conn, app_data_path);
    }
}

#[tauri::command]
pub async fn scan_folder(path: &str, app: AppHandle) -> Result<Vec<TrackItem>, String> {
    let app_data_path = get_app_data_path(&app)?;
    let app_data_path_str = app_data_path.to_str().ok_or("path error".to_string())?;

    let db_exists = app_data_path.join("music.db").exists();
    let conn = create_database(app_data_path_str)?;
    artwork::resize_existing_covers(&app_data_path);

    if db_exists {
        update_library(&conn, path, &app_data_path);
    } else {
        load_library(path, &conn, &app_data_path);
    }

    get_all_tracks(&conn)
}

pub fn update_library(conn: &Connection, folder_path: &str, app_data_path: &Path) {
    let items_in_db = get_musics_path(conn).ok().unwrap_or_default();
    let items_in_path = utils::listdir(folder_path).unwrap_or_default();
    let disk_set: HashSet<String> = items_in_path.iter().cloned().collect();

    for music_path in &items_in_path {
        if !items_in_db.contains(music_path) {
            let _ = save_track_and_artwork(music_path, conn, app_data_path);
        }
    }

    for music_path in items_in_db {
        if !disk_set.contains(&music_path) {
            let _ = delete_music(&music_path, conn);
        }
    }
}
