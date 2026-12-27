use rusqlite::{Connection, params};
use uuid::Uuid;

pub fn insert_artist(
    conn: &Connection,
    artist_song: &str,
    artist_album: &str,
) -> Result<(String, String), String> {
    let song_name = artist_song.trim();
    let album_name = if artist_album.trim().is_empty() {
        song_name
    } else {
        artist_album.trim()
    };

    if song_name.is_empty() && album_name.is_empty() {
        return Err("Nom d'artiste non valide".to_string());
    }

    let song_id = insert_helper(conn, song_name)?;
    let album_id = if album_name == song_name {
        song_id.clone()
    } else {
        insert_helper(conn, album_name)?
    };

    Ok((song_id, album_id))
}

fn insert_helper(conn: &Connection, name: &str) -> Result<String , String>{
    let id = Uuid::new_v4().to_string();
    conn.execute(
        "INSERT INTO artists (id, name)
         VALUES (?1, ?2)
         ON CONFLICT(name) DO NOTHING",
        params![id, name],
    )
    .map_err(|e| format!("error in insert_artist  : {}",e.to_string()))?;


    let mut stmt = conn.prepare("SELECT id FROM artists WHERE name = ?1").map_err(|op| op.to_string())?;

    let id = stmt.query_one(params![name], |row|row.get(0)).map_err(|op|op.to_string())?;


    Ok(id)
}
