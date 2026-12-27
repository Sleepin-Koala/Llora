use std::sync::{Arc, Mutex, OnceLock};

use mpris_server::{Metadata, PlaybackStatus, Server};
use serde::Serialize;
use tauri::{AppHandle, Emitter};

#[derive(Clone)]
pub struct MprisHandle {
    pub(super) server: Arc<OnceLock<Server<LloraMpris>>>,
    pub(super) snapshot: Arc<Mutex<MprisSnapshot>>,
}

pub struct MprisSnapshot {
    pub playback_status: PlaybackStatus,
    pub metadata: Metadata,
    pub position_secs: f64,
}

pub struct LloraMpris {
    pub(super) app: AppHandle,
    pub(super) snapshot: Arc<Mutex<MprisSnapshot>>,
}

#[derive(Clone, Serialize)]
pub struct MprisActionPayload {
    pub action: &'static str,
    pub value: Option<f64>,
}

impl Default for MprisSnapshot {
    fn default() -> Self {
        Self {
            playback_status: PlaybackStatus::Stopped,
            metadata: Metadata::new(),
            position_secs: 0.0,
        }
    }
}




impl MprisHandle {
    pub fn new() -> Self {
        Self {
            server: Arc::new(OnceLock::new()),
            snapshot: Arc::new(Mutex::new(MprisSnapshot::default())),
        }
    }

    pub fn spawn(&self, app: AppHandle) {
        let server_cell = Arc::clone(&self.server);
        let snapshot = Arc::clone(&self.snapshot);

        tauri::async_runtime::spawn(async move {
            let mpris = LloraMpris { app, snapshot };
            match Server::new("free.koala.llora", mpris).await {
                Ok(server) => {
                    let _ = server_cell.set(server);
                }
                Err(err) => {
                    eprintln!("Failed to start MPRIS server: {err}");
                }
            }
        });
    }
}

pub(super) fn emit_action(app: &AppHandle, action: &'static str, value: Option<f64>) {
    let _ = app.emit("mpris-action", MprisActionPayload { action, value });
}

