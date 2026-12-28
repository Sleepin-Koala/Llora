use std::path::Path;
use rusqlite::Connection;
use crate::{database::{insert_album, insert_artist, insert_track, insert_track_artist, update_album }, files::{artwork, tagger::extract_metadata}};

pub fn save_track(file_path: &str, conn: &Connection, app_data_path: &Path) -> Result<(), String> {
    let Some(track) = extract_metadata(&file_path.to_string())? else {
        return Ok(());
    };


    let (artist_song_id , artist_album_id) = insert_artist(conn , &track.artist , &track.album_artist)?;
    let album_info = insert_album(conn, &track.album , artist_album_id.trim(), track.release_year)?;
    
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
    

    let track_id = insert_track(&track, album_id.as_deref(), conn)?;
    insert_track_artist(conn, &track_id, artist_song_id.trim())?;
    Ok(())
}