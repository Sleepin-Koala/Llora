use std::collections::HashSet;
use rusqlite::{params, Connection};
use uuid::Uuid;

pub fn split_artist_in_db(conn: &mut Connection, artist_name: &str, separator : &str) -> Result<(), String> {
    let mut seen = HashSet::new();
    let parts: Vec<String> = artist_name
        .split(separator)
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty() && seen.insert(s.clone()))
        .collect();

    if parts.len() <= 1 {
        return Ok(());
    }

    let tx = conn.transaction().map_err(|e| e.to_string())?;

    let old_row: Option<(String, i64)> = tx
        .query_row(
            "SELECT id, play_count FROM artists WHERE name = ?1",
            params![artist_name],
            |row| Ok((row.get(0)?, row.get(1)?)),
        )
        .ok();

    let Some((old_id, old_play_count)) = old_row else {
        return Ok(());
    };

    let track_ids: Vec<String> = {
        let mut stmt = tx
            .prepare("SELECT track_id FROM track_artists WHERE artist_id = ?1")
            .map_err(|e| e.to_string())?;
        let rows = stmt
            .query_map(params![old_id], |row| row.get(0))
            .map_err(|e| e.to_string())?;
        rows.collect::<Result<Vec<String>, _>>()
            .map_err(|e| e.to_string())?
    };

    let mut primary_new_id: Option<String> = None;

    for part in &parts {
        let generated_id = Uuid::new_v4().to_string();
        tx.execute(
            "INSERT INTO artists (id, name, play_count)
             VALUES (?1, ?2, ?3)
             ON CONFLICT(name) DO UPDATE SET play_count = artists.play_count + excluded.play_count",
            params![generated_id, part, old_play_count],
        )
        .map_err(|e| e.to_string())?;

        let new_id: String = tx
            .query_row(
                "SELECT id FROM artists WHERE name = ?1",
                params![part],
                |row| row.get(0),
            )
            .map_err(|e| e.to_string())?;

        if primary_new_id.is_none() {
            primary_new_id = Some(new_id.clone());
        }

        for track_id in &track_ids {
            tx.execute(
                "INSERT OR IGNORE INTO track_artists (track_id, artist_id) VALUES (?1, ?2)",
                params![track_id, new_id],
            )
            .map_err(|e| e.to_string())?;
        }
    }

    if let Some(first_id) = primary_new_id {
        tx.execute(
            "UPDATE albums SET artist_id = ?1 WHERE artist_id = ?2",
            params![first_id, old_id],
        )
        .map_err(|e| e.to_string())?;
    }

    tx.execute("DELETE FROM artists WHERE id = ?1", params![old_id])
        .map_err(|e| e.to_string())?;

    tx.commit().map_err(|e| e.to_string())?;
    Ok(())
}
