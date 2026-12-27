use mpris_server::{
    LoopStatus, Metadata, PlaybackRate, PlaybackStatus, PlayerInterface, Time, TrackId, Volume,
    zbus::{Result as ZbusResult, fdo},
};

use super::object::{LloraMpris, emit_action};

impl PlayerInterface for LloraMpris {
    async fn next(&self) -> fdo::Result<()> {
        emit_action(&self.app, "next", None);
        Ok(())
    }

    async fn previous(&self) -> fdo::Result<()> {
        emit_action(&self.app, "previous", None);
        Ok(())
    }

    async fn pause(&self) -> fdo::Result<()> {
        emit_action(&self.app, "pause", None);
        Ok(())
    }

    async fn play_pause(&self) -> fdo::Result<()> {
        emit_action(&self.app, "play_pause", None);
        Ok(())
    }

    async fn stop(&self) -> fdo::Result<()> {
        emit_action(&self.app, "stop", None);
        Ok(())
    }

    async fn play(&self) -> fdo::Result<()> {
        emit_action(&self.app, "play", None);
        Ok(())
    }

    async fn seek(&self, offset: Time) -> fdo::Result<()> {
        emit_action(&self.app, "seek", Some(offset.as_millis() as f64 / 1000.0));
        Ok(())
    }

    async fn set_position(&self, _track_id: TrackId, position: Time) -> fdo::Result<()> {
        emit_action(
            &self.app,
            "set_position",
            Some(position.as_millis() as f64 / 1000.0),
        );
        Ok(())
    }

    async fn open_uri(&self, _uri: String) -> fdo::Result<()> {
        Ok(())
    }

    async fn playback_status(&self) -> fdo::Result<PlaybackStatus> {
        let guard = self.snapshot.lock().map_err(|_| fdo::Error::Failed("Lock failed".into()))?;
        Ok(guard.playback_status)
    }

    async fn loop_status(&self) -> fdo::Result<LoopStatus> {
        Ok(LoopStatus::None)
    }

    async fn set_loop_status(&self, _loop_status: LoopStatus) -> ZbusResult<()> {
        Ok(())
    }

    async fn rate(&self) -> fdo::Result<PlaybackRate> {
        Ok(1.0)
    }

    async fn set_rate(&self, _rate: PlaybackRate) -> ZbusResult<()> {
        Ok(())
    }

    async fn shuffle(&self) -> fdo::Result<bool> {
        Ok(false)
    }

    async fn set_shuffle(&self, _shuffle: bool) -> ZbusResult<()> {
        Ok(())
    }

    async fn metadata(&self) -> fdo::Result<Metadata> {
        let guard = self.snapshot.lock().map_err(|_| fdo::Error::Failed("Lock failed".into()))?;
        Ok(guard.metadata.clone())
    }

    async fn volume(&self) -> fdo::Result<Volume> {
        Ok(1.0)
    }

    async fn set_volume(&self, volume: Volume) -> ZbusResult<()> {
        emit_action(&self.app, "set_volume", Some(volume));
        Ok(())
    }

    async fn position(&self) -> fdo::Result<Time> {
        let guard = self.snapshot.lock().map_err(|_| fdo::Error::Failed("Lock failed".into()))?;
        Ok(Time::from_millis((guard.position_secs * 1000.0) as i64))
    }

    async fn minimum_rate(&self) -> fdo::Result<PlaybackRate> {
        Ok(1.0)
    }

    async fn maximum_rate(&self) -> fdo::Result<PlaybackRate> {
        Ok(1.0)
    }

    async fn can_go_next(&self) -> fdo::Result<bool> {
        Ok(true)
    }

    async fn can_go_previous(&self) -> fdo::Result<bool> {
        Ok(true)
    }

    async fn can_play(&self) -> fdo::Result<bool> {
        Ok(true)
    }

    async fn can_pause(&self) -> fdo::Result<bool> {
        Ok(true)
    }

    async fn can_seek(&self) -> fdo::Result<bool> {
        Ok(true)
    }

    async fn can_control(&self) -> fdo::Result<bool> {
        Ok(true)
    }
}

