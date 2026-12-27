use std::path::Path;
use lofty::picture::Picture;

const COVER_DIR: &str = "cover";
const MAX_COVER_SIZE: u32 = 256;

fn resize_and_save_cover(data: &[u8], file_path: &Path) -> Result<(), String> {
    if let Ok(img) = image::load_from_memory(data) {
        let thumb = img.thumbnail(MAX_COVER_SIZE, MAX_COVER_SIZE);
        thumb.to_rgb8().save(file_path).map_err(|e| e.to_string())?;
    } else {
        std::fs::write(file_path, data).map_err(|e| e.to_string())?;
    }
    Ok(())
}

/// One-time pass over `cover/`: shrinks any existing oversized `.jpg` covers in place.
pub fn resize_existing_covers(app_data_dir: &Path) {
    let cover_dir = app_data_dir.join(COVER_DIR);
    let Ok(entries) = std::fs::read_dir(cover_dir) else {
        return;
    };

    for entry in entries.flatten() {
        let path = entry.path();
        if !path.is_file() {
            continue;
        }
        // Reads only the image header (fast) to skip covers that are already <= 256x256
        if let Ok((w, h)) = image::image_dimensions(&path) {
            if w <= MAX_COVER_SIZE && h <= MAX_COVER_SIZE {
                continue;
            }
            if let Ok(img) = image::open(&path) {
                let thumb = img.thumbnail(MAX_COVER_SIZE, MAX_COVER_SIZE);
                let _ = thumb.to_rgb8().save(&path);
            }
        }
    }
}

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
        resize_and_save_cover(pic.data(), &file_path)?;
    }

    Ok(Some(file_path.to_string_lossy().to_string()))
}
