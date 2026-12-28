use rusqlite::Connection;
use crate::r#type::TrackItem;

pub fn get_all_tracks(conn: &Connection) -> Result<Vec<TrackItem>, String> {
    let mut stmt = conn
        .prepare(
            "SELECT
                t.id,
                t.album_id,
                t.title,
                COALESCE(GROUP_CONCAT(ar.name, '|||'), '') AS raw_artists,
                COALESCE(a.title, 'Album inconnu') AS album,
                COALESCE(a_ar.name, '') AS album_artist,
                a.artist_id AS album_artist_id,
                t.track_number,
                a.release_year,
                t.duration_secs,
                t.file_path,
                a.artwork_path
             FROM tracks t
             LEFT JOIN albums a ON t.album_id = a.id
             LEFT JOIN track_artists ta ON t.id = ta.track_id
             LEFT JOIN artists ar ON ta.artist_id = ar.id
             LEFT JOIN artists a_ar ON a.artist_id = a_ar.id
             GROUP BY t.id
             ORDER BY a.title, COALESCE(t.track_number, 9999), t.title",
        )
        .map_err(|e| e.to_string())?;

    let rows = stmt
        .query_map([], |row| {
            let raw_artists: String = row.get(3)?;
            let artists: Vec<String> = if raw_artists.is_empty() {
                vec!["Artiste inconnu".to_string()]
            } else {
                raw_artists.split("|||").map(|s| s.to_string()).collect()
            };
            let artist = artists.join(", ");
            let raw_album_artist: String = row.get(5)?;
            let album_artist = if raw_album_artist.is_empty() {
                artist.clone()
            } else {
                raw_album_artist
            };

            Ok(TrackItem {
                id: row.get(0)?,
                album_id: row.get(1)?,
                title: row.get(2)?,
                artist,
                artists,
                album: row.get(4)?,
                album_artist,
                album_artist_id: row.get(6)?,
                track_number: row.get(7)?,
                release_year: row.get(8)?,
                duration_secs: row.get(9)?,
                file_path: row.get(10)?,
                artwork_path: row.get(11)?,
            })
        })
        .map_err(|e| e.to_string())?;

    let mut tracks = Vec::new();
    for track in rows {
        tracks.push(track.map_err(|e| e.to_string())?);
    }
    Ok(tracks)
}
