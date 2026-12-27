use rodio::{MixerDeviceSink, Player};
use std::sync::Mutex;

mod r#type;
use crate::r#type::AudioState;

pub mod database;
pub mod cache;
pub mod audio;
pub mod files;
pub mod utils;




#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let sink: MixerDeviceSink =
        rodio::DeviceSinkBuilder::open_default_sink().expect("no audio sink declared");
        
    let player: Player = Player::connect_new(&sink.mixer());
    let engine: AudioState = AudioState { sink, player };

    tauri::Builder::default()
        .manage(Mutex::new(engine))
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            files::scan_folder::scan_folder,
            audio::get_lyrics::get_lyrics,
            audio::commands::play_music,
            audio::commands::pause_music,
            audio::commands::resume_music,
            audio::commands::toggle_playback,
            audio::commands::stop_music,
            audio::commands::seek_position,
            audio::commands::set_volume,
            audio::commands::set_speed,
            audio::commands::skip_current,
            audio::commands::get_position,
            audio::commands::get_player_status
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
