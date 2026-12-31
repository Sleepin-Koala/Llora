use serde::Serialize;
use tauri::AppHandle;

use crate::cache::get_app_data_path;
use crate::database::create_database;

#[derive(Serialize)]
pub struct TopTrackStat {
    pub id: String,
    pub title: String,
    pub artist: String,
    pub artwork_path: Option<String>,
    pub duration_secs: i64,
    pub play_count: i64,
}

#[derive(Serialize)]
pub struct TopArtistStat {
    pub id: String,
    pub name: String,
    pub play_count: i64,
    pub track_count: i64,
}

#[derive(Serialize)]
pub struct TopAlbumStat {
    pub key: String,
    pub title: String,
    pub artist: String,
    pub artwork_path: Option<String>,
    pub play_count: i64,
    pub track_count: i64,
}

#[derive(Serialize)]
pub struct DecadeStat {
    pub label: String,
    pub track_count: i64,
    pub play_count: i64,
}

#[derive(Serialize)]
pub struct AnalyticsSummary {
    pub total_plays: i64,
    pub total_tracks: i64,
    pub total_albums: i64,
    pub total_artists: i64,
    pub total_library_secs: i64,
    pub estimated_listen_secs: i64,
    pub played_tracks_count: i64,
    pub top_tracks: Vec<TopTrackStat>,
    pub top_artists: Vec<TopArtistStat>,
    pub top_albums: Vec<TopAlbumStat>,
    pub decades: Vec<DecadeStat>,
}

#[tauri::command]
pub fn get_analytics(app: AppHandle) -> Result<AnalyticsSummary, String> {
    let app_data_path = get_app_data_path(&app)?;
    let app_data_str = app_data_path
        .to_str()
        .ok_or_else(|| "Invalid app data path".to_string())?;
    let conn = create_database(app_data_str)?;

    let (total_tracks, total_plays, total_library_secs, estimated_listen_secs, played_tracks_count): (i64, i64, i64, i64, i64) = conn
        .query_row(
            "SELECT
                COUNT(*),
                COALESCE(SUM(play_count), 0),
                COALESCE(SUM(duration_secs), 0),
                COALESCE(SUM(duration_secs * play_count), 0),
                COALESCE(SUM(CASE WHEN play_count > 0 THEN 1 ELSE 0 END), 0)
             FROM tracks",
            [],
            |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?, r.get(4)?)),
        )
        .map_err(|e| e.to_string())?;

    let total_albums: i64 = conn
        .query_row("SELECT COUNT(*) FROM albums", [], |r| r.get(0))
        .map_err(|e| e.to_string())?;
    let total_artists: i64 = conn
        .query_row("SELECT COUNT(*) FROM artists", [], |r| r.get(0))
        .map_err(|e| e.to_string())?;

    let mut stmt = conn
        .prepare(
            "SELECT t.id, t.title, COALESCE(GROUP_CONCAT(ar.name, ', '), 'Unknown'),
                    a.artwork_path, t.duration_secs, t.play_count
             FROM tracks t
             LEFT JOIN albums a ON t.album_id = a.id
             LEFT JOIN track_artists ta ON t.id = ta.track_id
             LEFT JOIN artists ar ON ta.artist_id = ar.id
             WHERE t.play_count > 0
             GROUP BY t.id
             ORDER BY t.play_count DESC, t.title ASC
             LIMIT 8",
        )
        .map_err(|e| e.to_string())?;
    let top_tracks = stmt
        .query_map([], |r| {
            Ok(TopTrackStat {
                id: r.get(0)?,
                title: r.get(1)?,
                artist: r.get(2)?,
                artwork_path: r.get(3)?,
                duration_secs: r.get(4)?,
                play_count: r.get(5)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    let mut stmt = conn
        .prepare(
            "SELECT ar.id, ar.name, ar.play_count, COUNT(DISTINCT ta.track_id) AS track_count
             FROM artists ar
             LEFT JOIN track_artists ta ON ar.id = ta.artist_id
             WHERE ar.play_count > 0
             GROUP BY ar.id
             ORDER BY ar.play_count DESC, ar.name ASC
             LIMIT 8",
        )
        .map_err(|e| e.to_string())?;
    let top_artists = stmt
        .query_map([], |r| {
            Ok(TopArtistStat {
                id: r.get(0)?,
                name: r.get(1)?,
                play_count: r.get(2)?,
                track_count: r.get(3)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    let mut stmt = conn
        .prepare(
            "SELECT a.id, a.title, COALESCE(ar.name, 'Unknown'), a.artwork_path,
                    COALESCE(SUM(t.play_count), 0) AS plays, COUNT(t.id) AS track_count
             FROM albums a
             LEFT JOIN artists ar ON a.artist_id = ar.id
             LEFT JOIN tracks t ON a.id = t.album_id
             GROUP BY a.id
             HAVING plays > 0
             ORDER BY plays DESC, a.title ASC
             LIMIT 6",
        )
        .map_err(|e| e.to_string())?;
    let top_albums = stmt
        .query_map([], |r| {
            Ok(TopAlbumStat {
                key: r.get(0)?,
                title: r.get(1)?,
                artist: r.get(2)?,
                artwork_path: r.get(3)?,
                play_count: r.get(4)?,
                track_count: r.get(5)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    let mut stmt = conn
        .prepare(
            "SELECT CASE
                        WHEN a.release_year IS NOT NULL AND a.release_year >= 1900
                        THEN CAST((a.release_year / 10) * 10 AS TEXT) || 's'
                        ELSE 'Unknown'
                    END AS decade,
                    COUNT(t.id),
                    COALESCE(SUM(t.play_count), 0)
             FROM tracks t
             LEFT JOIN albums a ON t.album_id = a.id
             GROUP BY decade
             ORDER BY CASE WHEN decade = 'Unknown' THEN 1 ELSE 0 END, decade ASC",
        )
        .map_err(|e| e.to_string())?;
    let decades = stmt
        .query_map([], |r| {
            Ok(DecadeStat {
                label: r.get(0)?,
                track_count: r.get(1)?,
                play_count: r.get(2)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(AnalyticsSummary {
        total_plays,
        total_tracks,
        total_albums,
        total_artists,
        total_library_secs,
        estimated_listen_secs,
        played_tracks_count,
        top_tracks,
        top_artists,
        top_albums,
        decades,
    })
}
