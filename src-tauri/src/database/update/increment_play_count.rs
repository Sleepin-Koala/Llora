use rusqlite::{params, Connection};

pub fn increment_track_play_count(conn: &Connection, track_id: &str) -> Result<(), String> {
    conn.execute(
        "UPDATE tracks SET play_count = play_count + 1 WHERE id = ?1",
        params![track_id],
    )
    .map_err(|e| e.to_string())?;

    Ok(())
}
