use rusqlite::{params, Connection};
use uuid::Uuid;

pub fn insert_album(
    conn: &Connection,
    title: &str,
    artist_id: &str,
    release_year: Option<i64>,
) -> Result<Option<(String, Option<String>)>, String> {
    if title.trim().is_empty() {
        return Ok(None);
    }
    let id = Uuid::new_v4().to_string();

    conn.execute(
        "INSERT INTO albums (id, title, artist_id, release_year)
         VALUES (?1, ?2, ?3, ?4)
         ON CONFLICT(title, artist_id) DO UPDATE SET
             release_year = COALESCE(albums.release_year, excluded.release_year)",
        params![id, title, artist_id, release_year],
    )
    .map_err(|e| e.to_string() + " (source : insert_album - insert_into) ")?;

    let (id, artwork_path): (String, Option<String>) = conn
        .query_row(
            "SELECT id, artwork_path FROM albums
         WHERE title = ?1 AND artist_id = ?2",
            params![title, artist_id],
            |row| Ok((row.get(0)?, row.get(1)?)),
        )
        .map_err(|e| e.to_string() + " (source : insert_album - select) ")?;

    Ok(Some((id, artwork_path)))
}
