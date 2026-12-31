use serde::{Deserialize, Serialize};

use crate::files::tagger::{get_id2v3_tags, get_lofty_tag};
use crate::r#type::LyricLine;
use crate::utils::{format_sylt_as_lrc, is_ttml, parse_lrc, parse_sylt, parse_ttml};


#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum LyricsSource {
    Ttml,
    Sylt,
    Uslt,
}


#[derive(Serialize)]
#[serde(tag = "kind", content = "data")]
pub enum LyricsDatas {
    Plain(String),
    Synced(Vec<(u32, String)>),
}

#[derive(Serialize)]
pub struct LyricsData {
    plain : Option<String>,
    synced : Option<Vec<LyricLine>>
}


// for stockage in music file , uslt and ttml share often the same space and sylt is different , it has its proper space like binary
// but when its  about sending it to front , we can see ttml as a sylt ++ thats why we created LyricsLine and LyricWord both can be in it 

#[tauri::command]
pub async fn get_lyrics(
    music_path: String,
) -> Result<LyricsData, String> {

    let text_lyrics = get_lofty_tag::read_embedded_lyrics_text(&music_path); //mosty uslt , usually a ll the lyrics the app put itself goes here
    let id3_frames = get_id2v3_tags::read_id3_lyrics_frames(&music_path);

    let ttml_raw = id3_frames
        .txxx_ttml
        .as_deref()
        .or_else(|| text_lyrics.as_deref().filter(|raw| is_ttml(raw)));

    let uslt_raw = text_lyrics
        .as_deref()
        .filter(|raw| !is_ttml(raw))
        .or(id3_frames.txxx_lyrics.as_deref());

    let sylt_raw = id3_frames.sylt.clone();



    let synced = match ttml_raw.map(|f| parse_ttml(f)).transpose()? {
        Some(lines) => Some(lines),
        None => sylt_raw.map(|f| parse_sylt(f)).transpose()?
        
    };

     Ok(LyricsData{
        plain : 
            ttml_raw.map(|f| f.to_string())
            .or(uslt_raw.map(|f|f.to_string())),
        synced
     })
           
}
