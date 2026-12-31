use crate::r#type::LyricLine;


fn parse_lrc_timestamp(token: &str) -> Option<u32> {
    let (mins_str, secs_part) = token.split_once(':')?;
    let mins: u32 = mins_str.trim().parse().ok()?;
    let (secs_str, frac_str) = match secs_part.split_once('.') {
        Some((s, f)) => (s, f),
        None => (secs_part, "0"),
    };
    let secs: u32 = secs_str.trim().parse().ok()?;
    let frac_trimmed = frac_str.trim();
    let millis: u32 = match frac_trimmed.len() {
        0 => 0,
        1 => frac_trimmed.parse::<u32>().ok()? * 100,
        2 => frac_trimmed.parse::<u32>().ok()? * 10,
        _ => frac_trimmed[..3].parse::<u32>().ok()?,
    };
    Some((mins * 60 + secs) * 1000 + millis)
}


pub fn format_sylt_as_lrc(lines: &[(u32, String)]) -> String {
    lines
        .iter()
        .map(|(ms, text)| {
            let total_secs = ms / 1000;
            let mins = total_secs / 60;
            let secs = total_secs % 60;
            let centis = (ms % 1000) / 10;
            format!("[{mins:02}:{secs:02}.{centis:02}] {text}")
        })
        .collect::<Vec<_>>()
        .join("\n")
}


pub fn parse_sylt(sylt : Vec<(u32, String)>) -> Result<Vec<LyricLine> , String> {
    let mut lines: Vec<LyricLine> = Vec::new(); 

    for line in sylt {
        lines.push(LyricLine{
            start_ms : Some(line.0),
            end_ms : None,
            text : Some(line.1),
            is_background : None,
            words : None
        });
    }
    Ok(lines)
}



pub fn parse_lrc(raw: &str) -> Vec<(u32, String)> {
    let mut lines = Vec::new();
    for line in raw.lines() {
        let mut rest = line.trim();
        let mut timestamps = Vec::new();

        while rest.starts_with('[') {
            let Some(close_idx) = rest.find(']') else {
                break;
            };
            let inside = &rest[1..close_idx];
            if let Some(ms) = parse_lrc_timestamp(inside) {
                timestamps.push(ms);
                rest = rest[close_idx + 1..].trim_start();
            } else {
                // Metadata header tag like [ti:...] or [ar:...]
                timestamps.clear();
                rest = "";
                break;
            }
        }

        for ms in timestamps {
            lines.push((ms, rest.to_string()));
        }
    }

    lines.sort_by_key(|(ms, _)| *ms);
    lines
}
