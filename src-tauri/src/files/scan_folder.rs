use std::collections::HashSet;
use std::path::Path;

use rusqlite::Connection;
use tauri::AppHandle;

use crate::cache::get_app_data_path;
use crate::database::{
    create_database, delete_music, get_all_tracks, get_musics_path,
};
use crate::files::artwork;
use crate::files::save_track::save_track;
use crate::r#type::TrackItem;
use crate::utils;

#[tauri::command]
pub async fn scan_folder(path: &str, app: AppHandle) -> Result<Vec<TrackItem>, String> {
    let app_data_path = get_app_data_path(&app)?;
    let app_data_path_str = app_data_path.to_str().ok_or("path error".to_string())?;

    let db_exists = app_data_path.join("music.db").exists();
    let mut conn = create_database(app_data_path_str)?;
    artwork::resize_existing_covers(&app_data_path);

    if db_exists {
        update_library(&mut conn, path, &app_data_path)?;
    } else {
        load_library(path, &mut conn, &app_data_path)?;
    }

    get_all_tracks(&conn)
}

pub fn update_library(
    conn: &mut Connection,
    folder_path: &str,
    app_data_path: &Path,
) -> Result<(), String> {
    let items_in_db = get_musics_path(conn).ok().unwrap_or_default();
    let items_in_path = utils::listdir(folder_path).unwrap_or_default();
    let disk_set: HashSet<String> = items_in_path.iter().cloned().collect();

    let tx = conn.transaction().map_err(|e| e.to_string())?;

    for music_path in &items_in_path {
        if !items_in_db.contains(music_path) {
            let _ = save_track(music_path, &tx, app_data_path);
        }
    }

    for music_path in items_in_db {
        if !disk_set.contains(&music_path) {
            let _ = delete_music(&music_path, &tx);
        }
    }

    tx.commit().map_err(|e| e.to_string())?;
    Ok(())
}

pub fn load_library(path: &str, conn: &mut Connection, app_data_path: &Path) -> Result<(), String> {
    let items = utils::listdir(path).unwrap_or_default();
    let tx = conn.transaction().map_err(|e| e.to_string())?;

    for file_path in items {
        let _ = save_track(&file_path, &tx, app_data_path)?;
    }

    tx.commit().map_err(|e| e.to_string())?;
    Ok(())
}