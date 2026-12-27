use rusqlite::{params, Connection};

pub fn update_album(
    conn: &Connection,
    album_id: &String,
    artwork_path: &str,
) -> Result<(), String> {
    conn.execute(
        "UPDATE albums SET artwork_path = ?1 WHERE id = ?2",
        params![artwork_path, album_id],
    )
    .map_err(|e| e.to_string())?;

    Ok(())
}
