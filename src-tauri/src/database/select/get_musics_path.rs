use rusqlite::Connection;
use std::collections::HashSet;


pub fn get_musics_path(conn : &Connection) -> Result<HashSet<String> , String>{
    let query ="SELECT file_path FROM tracks";
    let mut stmt = conn.prepare(query).map_err(|op| format!("bad sql query or database : {} " , op.to_string()))?;

    let rows = stmt
    .query_map([], |row| {
        Ok(row.get(0)?)
    })
    .map_err(|op| op.to_string())?;

    let mut tracks = HashSet::new();
    for track in rows {
        tracks.insert(track.map_err(|e| e.to_string())?);
    }

    Ok(tracks)
}

