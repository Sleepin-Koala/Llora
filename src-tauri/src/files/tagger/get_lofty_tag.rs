use std::path::Path;
use lofty::file::{AudioFile, FileType, TaggedFileExt};
use lofty::id3::v2::SynchronizedTextFrame;
use lofty::probe::Probe;
use lofty::tag::{Accessor, ItemKey, Tag};
use crate::files::tagger::get_id2v3_tags::get_id2v3_tags;
use crate::r#type::TrackMetadata;

fn read_field(tag: Option<&Tag>, key: ItemKey, fallback: &str) -> String {
    tag.and_then(|t| t.get_string(key))
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(str::to_owned)
        .unwrap_or_else(|| fallback.to_string())
}

fn parse_track_number_str(raw: &str) -> Option<i64> {
    raw.split('/')
        .next()
        .and_then(|part| part.trim().parse::<i64>().ok())
}

fn parse_year_str(raw: &str) -> Option<i64> {
    let digits: String = raw.chars().take_while(|c| c.is_ascii_digit()).collect();
    if digits.len() >= 4 {
        digits[..4].parse::<i64>().ok()
    } else {
        None
    }
}

fn read_track_number(tag: Option<&Tag>) -> Option<i64> {
    let t = tag?;
    if let Some(n) = t.track() {
        return Some(n as i64);
    }
    t.get_string(ItemKey::TrackNumber)
        .and_then(parse_track_number_str)
}

fn read_release_year(tag: Option<&Tag>) -> Option<i64> {
    let t = tag?;
    if let Some(date) = t.date() {
        return Some(date.year as i64);
    }
    for key in [ItemKey::RecordingDate, ItemKey::OriginalReleaseDate, ItemKey::Year] {
        if let Some(raw) = t.get_string(key) {
            if let Some(year) = parse_year_str(raw) {
                return Some(year);
            }
        }
    }
    None
}

pub fn extract_metadata(path: &String) -> Result<Option<TrackMetadata>, String> {
    let file_path = Path::new(path);
    let tagged_file = Probe::open(file_path).map_err(|e| e.to_string())?;

    let Ok(prop) = tagged_file.read() else {
        return Ok(None);
    };

    let duration_secs = prop.properties().duration().as_secs();
    let tag = prop.primary_tag().or_else(|| prop.first_tag());

    // MP3 first via get_id2v3_tags; per-field fallback to lofty generic Tag for missing tags or non-MP3 files
    let id3 = if prop.file_type() == FileType::Mpeg {
        get_id2v3_tags(path).ok().flatten()
    } else {
        None
    };

    let title = id3
        .as_ref()
        .and_then(|t| t.title.clone())
        .unwrap_or_else(|| read_field(tag, ItemKey::TrackTitle, "Titre inconnu"));

    let artist = id3
        .as_ref()
        .and_then(|t| t.main_artist.clone())
        .unwrap_or_else(|| read_field(tag, ItemKey::TrackArtist, "Artiste inconnu"));

    let album_artist = id3
        .as_ref()
        .and_then(|t| t.album_artist.clone())
        .unwrap_or_else(|| read_field(tag, ItemKey::AlbumArtist, &artist));

    let album = id3
        .as_ref()
        .and_then(|t| t.album_name.clone())
        .unwrap_or_else(|| read_field(tag, ItemKey::AlbumTitle, "Album inconnu"));

    let genre = id3
        .as_ref()
        .and_then(|t| t.album_name.clone())
        .unwrap_or_else(|| read_field(tag, ItemKey::Genre, "Genre inconnu"));

    let track_number = id3
        .as_ref()
        .and_then(|t| t.track_number.as_deref())
        .and_then(parse_track_number_str)
        .or_else(|| read_track_number(tag));

    let release_year = id3
        .as_ref()
        .and_then(|t| t.recording_time.as_deref())
        .and_then(parse_year_str)
        .or_else(|| read_release_year(tag));

    let artwork: Option<lofty::picture::Picture> =
        tag.and_then(|t| t.pictures().first().cloned());

    Ok(Some(TrackMetadata {
        title,
        artist,
        album,
        album_artist,
        track_number,
        release_year,
        duration_secs,
        genre,
        file_path: file_path.to_string_lossy().to_string(),
        artwork,
    }))
}

pub fn read_embedded_lyrics_text(music_path: &str) -> Option<String> {
    let tagged_file = Probe::open(music_path).ok()?.read().ok()?;
    let tag = tagged_file.primary_tag().or_else(|| tagged_file.first_tag())?;

    [ItemKey::Lyrics,ItemKey::UnsyncLyrics].into_iter()
    .find_map(|f| tag
        .get_string(f)
        .map(str::trim)
        .filter(|s| !s
            .is_empty())
            .map(str::to_owned))
}

