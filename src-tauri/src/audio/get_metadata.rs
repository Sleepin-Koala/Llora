use std::path::Path;
use lofty::file::{AudioFile, TaggedFileExt};
use lofty::probe::Probe;
use lofty::tag::{ItemKey, Tag};
use crate::r#type::TrackMetadata;

fn read_field(tag: Option<&Tag>, key: ItemKey, fallback: &str) -> String {
    tag.and_then(|t| t.get_string(key))
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(str::to_owned)
        .unwrap_or_else(|| fallback.to_string())
}


pub fn extract_metadata(
    path: &String,
) -> Result<Option<TrackMetadata>, String> {

    let path = Path::new(path);
    let tagged_file = Probe::open(path).map_err(|e| e.to_string())?;
    
    let Ok(prop) = tagged_file.read() 
    
    else {
        return Ok(None);
    };

    let duration_secs = prop.properties().duration().as_secs();
    let tag = prop.primary_tag().or_else(|| prop.first_tag());

    let title = read_field(tag, ItemKey::TrackTitle, "Titre inconnu");
    let artist = read_field(tag, ItemKey::TrackArtist, "Artiste inconnu");
    let album_artist = read_field(tag, ItemKey::AlbumArtist, &artist);
    let album = read_field(tag, ItemKey::AlbumTitle, "Album inconnu");

    let artwork:Option<lofty::picture::Picture> =  tag.and_then(|t| t.pictures().first().cloned());


    Ok(Some(TrackMetadata {
        title,
        artist,
        album,
        album_artist,
        duration_secs,
        file_path: path.to_string_lossy().to_string(),
        artwork
    }))
}
