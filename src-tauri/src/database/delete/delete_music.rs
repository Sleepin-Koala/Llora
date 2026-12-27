use rusqlite::{Connection, params};

pub fn delete_music(file_path : &str , conn : &Connection){
    conn.execute("DELETE FROM tracks WHERE file_path = ?1",
    params![file_path])
    .map_err(|op| op.to_string());
}