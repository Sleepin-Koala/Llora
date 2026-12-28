// beside lyrics

// prop.properties() retourne une structure (&FileProperties) contenant les infos techniques du son : durée, bitrate (débit), fréquence d'échantillonnage (Hz), nombre de canaux (stéréo/mono).
// prop.tags() retourne un tableau (&[Tag]) contenant les métadonnées : titre, artiste, album, pochette, etc.

use std::{borrow::Cow, fs::File, string};

use lofty::{
    config::ParseOptions, file::{AudioFile, TaggedFileExt}, id3::v2::{Frame, FrameId, TextInformationFrame}, mpeg::MpegFile, probe::Probe, tag::Accessor,
};
use serde_json::to_string;

struct Track_id2V3 {
    title: Option<String>,
    main_artist: Option<String>,
    album_artist: Option<String>,
    album_name: Option<String>,
    track_number: Option<String>,
    recording_time: Option<String>,
}


pub fn get_tags(music_path: String) -> Result<Option<Track_id2V3> , String>{
    let mut file = File::open(music_path).map_err(|op|op.to_string())?;
    let mpeg = MpegFile::read_from(&mut file, ParseOptions::new()).map_err(|op| op.to_string())?;
    let Some(id3v2) = mpeg.id3v2() else {
        return  Ok(None)
    };

    const TITLE_ID : FrameId<'_>= FrameId::Valid(Cow::Borrowed("TIT2"));
    const MAIN_ARTIST : FrameId<'_>= FrameId::Valid(Cow::Borrowed("TPE1"));
    const ALBUM_ARTIST: FrameId<'_> = FrameId::Valid(Cow::Borrowed("TPE2"));
    const ALBUM_NAME : FrameId<'_>= FrameId::Valid(Cow::Borrowed("TALB"));
    const TRACK_NUMBER: FrameId<'_> = FrameId::Valid(Cow::Borrowed("TRCK"));
    const SET_PART : FrameId<'_>= FrameId::Valid(Cow::Borrowed("TIT2")); //Numéro de disque (ex. "1/2" pour un double album). // not used 
    const RECORDING_TIME : FrameId<'_>= FrameId::Valid(Cow::Borrowed("TDRC"));
    const SOFTWARE_USED : FrameId<'_>= FrameId::Valid(Cow::Borrowed("TSSE")); // not used 
    const PICTURE : FrameId<'_>= FrameId::Valid(Cow::Borrowed("APIC")); // not used 
    const SYNCHRONIZED_LYRICS : FrameId<'_>= FrameId::Valid(Cow::Borrowed("SYLT")); // deprecaded



    Ok(Some(Track_id2V3 {
        title : id3v2.get_text(&TITLE_ID).and_then(|f|Some(f.to_string())),
        main_artist : id3v2.get_text(&MAIN_ARTIST).and_then(|f|Some(f.to_string())),
        album_artist : id3v2.get_text(&ALBUM_ARTIST).and_then(|f|Some(f.to_string())),
        album_name : id3v2.get_text(&ALBUM_NAME).and_then(|f|Some(f.to_string())),
        track_number : id3v2.get_text(&TRACK_NUMBER).and_then(|f|Some(f.to_string())),
        recording_time : id3v2.get_text(&RECORDING_TIME).and_then(|f|Some(f.to_string())),
}))

            

}
