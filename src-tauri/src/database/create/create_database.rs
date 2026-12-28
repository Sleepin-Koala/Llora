use std::path::Path;
use rusqlite::Connection;

pub fn create_database(app_data_path: &str) -> Result<Connection, String> {
    const FILEPATH: &str = "music.db";
    let conn = Connection::open(Path::new(app_data_path).join(FILEPATH)).map_err(|e| e.to_string())?;

    // Activer les clés étrangères
    conn.execute("PRAGMA foreign_keys = ON", [])
        .map_err(|e| e.to_string())?;



    const ALBUM_TABLE: &str = "
    CREATE TABLE IF NOT EXISTS albums (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            artist_id TEXT,
            release_year INTEGER,
            artwork_path TEXT,

            UNIQUE(title, artist_id),

            FOREIGN KEY (artist_id)
                REFERENCES artists(id)
                ON DELETE SET NULL
        );";


    const ARTISTS_TABLE: &str = "CREATE TABLE IF NOT EXISTS artists (
            id TEXT PRIMARY KEY,
            name TEXT UNIQUE NOT NULL,
            play_count INTEGER NOT NULL DEFAULT 0
        );";

    const TRACKS_TABLE: &str = "CREATE TABLE IF NOT EXISTS tracks (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            album_id TEXT,
            track_number INTEGER,
            duration_secs INTEGER NOT NULL,
            file_path TEXT UNIQUE NOT NULL,
            play_count INTEGER NOT NULL DEFAULT 0,

            FOREIGN KEY (album_id)
                REFERENCES albums(id)
                ON DELETE SET NULL
        );";

    const TRACK_ARTISTS_TABLE: &str = "CREATE TABLE IF NOT EXISTS track_artists (
            track_id TEXT NOT NULL,
            artist_id TEXT NOT NULL,
            PRIMARY KEY (track_id, artist_id),

            FOREIGN KEY (track_id)
                REFERENCES tracks(id)
                ON DELETE CASCADE,

            FOREIGN KEY (artist_id)
                REFERENCES artists(id)
                ON DELETE CASCADE
        );";

    const PLAYLIST_TABLE: &str = "CREATE TABLE IF NOT EXISTS playlists (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            image_path TEXT
        );";


        const PLAYLIST_TRACKS_TABLE: &str = "CREATE TABLE IF NOT EXISTS playlist_tracks (
            playlist_id TEXT NOT NULL,
            track_id TEXT NOT NULL,
            position INTEGER NOT NULL,

            PRIMARY KEY (playlist_id, track_id),

            FOREIGN KEY (playlist_id)
                REFERENCES playlists(id)
                ON DELETE CASCADE,

            FOREIGN KEY (track_id)
                REFERENCES tracks(id)
                ON DELETE CASCADE
        );";



    // Création des tables
    conn.execute_batch(
        &format!("{ARTISTS_TABLE} \n {ALBUM_TABLE} \n {TRACKS_TABLE} \n {TRACK_ARTISTS_TABLE} \n {PLAYLIST_TABLE} \n {PLAYLIST_TRACKS_TABLE}"),
    )
    .map_err(|e| e.to_string())?;

    // Migration for existing databases created before play_count / track_number existed
    let _ = conn.execute(
        "ALTER TABLE tracks ADD COLUMN play_count INTEGER NOT NULL DEFAULT 0",
        [],
    );
    let _ = conn.execute(
        "ALTER TABLE tracks ADD COLUMN track_number INTEGER",
        [],
    );

    Ok(conn)
}
