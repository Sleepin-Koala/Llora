use std::path::Path;
use lofty::picture::Picture;

const COVER_DIR: &str = "cover";

pub fn mid_resolve_artwork(
    picture: &Option<Picture>,
    app_data_dir: &Path,
    album_id: &str,
) -> Result<Option<String>, String> {
    let Some(pic) = picture else {
        return Ok(None);
    };

    let file_path = app_data_dir
        .join(COVER_DIR)
        .join(format!("{}.jpg", album_id));

    if let Some(parent) = file_path.parent() {
        std::fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }

    if !file_path.exists() {
        std::fs::write(&file_path, pic.data()).map_err(|e| e.to_string())?;
    }

    Ok(Some(file_path.to_string_lossy().to_string()))
}
