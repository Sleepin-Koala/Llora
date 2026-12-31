mod create;
mod insert;
pub mod select;
mod delete;
mod update;

pub use create::create_database::create_database;
pub use insert::insert_album::insert_album;
pub use insert::insert_artist::insert_artist;
pub use insert::insert_track::{insert_track, insert_track_artist};
pub use select::get_all_tracks::get_all_tracks;
pub use select::get_analytics::get_analytics;
pub use select::get_musics_path::get_musics_path;
pub use delete::delete_music::delete_music;
pub use update::update_album::update_album;
pub use update::increment_play_count::increment_track_play_count;
pub use update::split_artist::split_artist_in_db;
