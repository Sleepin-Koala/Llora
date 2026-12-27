use rusqlite::{params, Connection};
use uuid::Uuid;

use crate::r#type::TrackMetadata;

pub fn insert_track(
    track: &TrackMetadata,
    album_id: Option<&str>,
    conn: &Connection,
) -> Result<(), String> {
    let id = Uuid::new_v4();

    conn.execute(
        "INSERT OR IGNORE INTO tracks (id, title, artist, album_id, duration_secs, file_path)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
        params![
            id.to_string(),
            track.title,
            track.artist,
            album_id,
            track.duration_secs as i64,
            track.file_path
        ],
    )
    .map_err(|e| e.to_string())?;

    Ok(())
}
