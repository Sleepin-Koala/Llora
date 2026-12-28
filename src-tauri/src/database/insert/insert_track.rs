use rusqlite::{params, Connection};
use uuid::Uuid;

use crate::r#type::TrackMetadata;

pub fn insert_track(
    track: &TrackMetadata,
    album_id: Option<&str>,
    conn: &Connection,
) -> Result<String, String> {
    let id = Uuid::new_v4().to_string();

    conn.execute(
        "INSERT OR IGNORE INTO tracks (id, title, album_id, track_number, duration_secs, file_path)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
        params![
            id,
            track.title,
            album_id,
            track.track_number,
            track.duration_secs as i64,
            track.file_path
        ],
    )
    .map_err(|e| e.to_string())?;

    let existing_id: String = conn
        .query_row(
            "SELECT id FROM tracks WHERE file_path = ?1",
            params![track.file_path],
            |row| row.get(0),
        )
        .map_err(|e| e.to_string())?;

    Ok(existing_id)
}

pub fn insert_track_artist(
    conn: &Connection,
    track_id: &str,
    artist_id: &str,
) -> Result<(), String> {
    conn.execute(
        "INSERT OR IGNORE INTO track_artists (track_id, artist_id)
         VALUES (?1, ?2)",
        params![track_id, artist_id],
    )
    .map_err(|e| e.to_string())?;

    Ok(())
}
