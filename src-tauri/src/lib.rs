use rodio::{MixerDeviceSink, Player};
use std::sync::Mutex;

mod r#type;
use crate::{files::tagger::get_lyrics::get_lyrics, r#type::AudioState};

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
    get_lyrics("/home/sr/Music/Crowns for Kings (Feat. Black Thought).mp3".to_string());

    #[cfg(target_os = "linux")]
    let mpris_handle = audio::mpris::MprisHandle::new();

    let builder = tauri::Builder::default()
        .manage(Mutex::new(engine))
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init());

    #[cfg(target_os = "linux")]
    let builder = builder
        .manage(mpris_handle.clone())
        .setup(move |app| {
            mpris_handle.spawn(app.handle().clone());
            Ok(())
        });

    builder
        .invoke_handler(tauri::generate_handler![
            files::scan_folder::scan_folder,
            files::tagger::set_tags::set_tags,
            database::select::get_analytics::get_analytics,
            files::tagger::get_lyrics::get_lyrics,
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
            audio::commands::get_player_status,
            audio::commands::increment_play_count,
            audio::commands::split_artist,


            #[cfg(target_os = "linux")]
            audio::mpris::command::mpris_update_metadata,
            #[cfg(target_os = "linux")]
            audio::mpris::command::mpris_update_status
            
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
