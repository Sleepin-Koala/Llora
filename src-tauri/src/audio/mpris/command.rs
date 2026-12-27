use mpris_server::{Metadata, PlaybackStatus, Property, Time};
use tauri::State;

use crate::audio::mpris::object::MprisHandle;

#[tauri::command]
pub async fn mpris_update_metadata(
    title: String,
    artist: String,
    album: String,
    artwork_path: Option<String>,
    duration_secs: f64,
    mpris: State<'_, MprisHandle>,
) -> Result<(), String> {
    let mut builder = Metadata::builder()
        .title(title)
        .artist([artist])
        .album(album)
        .length(Time::from_millis((duration_secs.max(0.0) * 1000.0) as i64));

    if let Some(path) = artwork_path {
        if !path.is_empty() {
            builder = builder.art_url(format!("file://{path}"));
        }
    }

    let metadata = builder.build();
    {
        let mut guard = mpris.snapshot.lock().map_err(|e| e.to_string())?;
        guard.metadata = metadata.clone();
        guard.playback_status = PlaybackStatus::Playing;
    }

    if let Some(server) = mpris.server.get() {
        server
            .properties_changed([
                Property::Metadata(metadata),
                Property::PlaybackStatus(PlaybackStatus::Playing),
            ])
            .await
            .map_err(|e| e.to_string())?;
    }

    Ok(())
}

#[tauri::command]
pub async fn mpris_update_status(
    is_playing: bool,
    position_secs: f64,
    mpris: State<'_, MprisHandle>,
) -> Result<(), String> {
    let status = if is_playing {
        PlaybackStatus::Playing
    } else {
        PlaybackStatus::Paused
    };

    {
        let mut guard = mpris.snapshot.lock().map_err(|e| e.to_string())?;
        guard.playback_status = status;
        guard.position_secs = position_secs.max(0.0);
    }

    if let Some(server) = mpris.server.get() {
        server
            .properties_changed([Property::PlaybackStatus(status)])
            .await
            .map_err(|e| e.to_string())?;
    }

    Ok(())
}
