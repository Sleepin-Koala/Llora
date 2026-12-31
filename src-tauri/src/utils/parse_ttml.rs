use roxmltree::Document;
use crate::{r#type::{LyricLine, LyricWord}};




fn parse_ttml_time(raw: &str) -> Option<u32> {
    let val = raw.trim();
    if let Some(ms_str) = val.strip_suffix("ms") {
        return ms_str.trim().parse::<f64>().ok().map(|v| v.max(0.0) as u32);
    }
    if let Some(sec_str) = val.strip_suffix('s') {
        return sec_str
            .trim()
            .parse::<f64>()
            .ok()
            .map(|v| (v.max(0.0) * 1000.0) as u32);
    }

    let parts: Vec<&str> = val.split(':').collect();
    match parts.as_slice() {
        [m, s] => {
            let mins: f64 = m.parse().ok()?;
            let secs: f64 = s.parse().ok()?;
            Some(((mins * 60.0 + secs).max(0.0) * 1000.0) as u32)
        }
        [h, m, s] => {
            let hours: f64 = h.parse().ok()?;
            let mins: f64 = m.parse().ok()?;
            let secs: f64 = s.parse().ok()?;
            Some(((hours * 3600.0 + mins * 60.0 + secs).max(0.0) * 1000.0) as u32)
        }
        _ => None,
    }
}

fn extract_attr<'a>(attrs: &'a str, name: &str) -> Option<&'a str> {
    for quote in ['"', '\''] {
        let pattern = format!("{name}={quote}");
        if let Some(start) = attrs.find(&pattern) {
            let after = &attrs[start + pattern.len()..];
            if let Some(end) = after.find(quote) {
                return Some(&after[..end]);
            }
        }
    }
    None
}

fn decode_xml_entities(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    let mut rest = input;

    while let Some(amp) = rest.find('&') {
        out.push_str(&rest[..amp]);
        let after_amp = &rest[amp + 1..];
        let Some(semi) = after_amp.find(';') else {
            out.push('&');
            rest = after_amp;
            continue;
        };
        let entity = &after_amp[..semi];
        let decoded = match entity {
            "amp" => Some('&'),
            "lt" => Some('<'),
            "gt" => Some('>'),
            "quot" => Some('"'),
            "apos" => Some('\''),
            "nbsp" => Some(' '),
            _ if entity.starts_with("#x") || entity.starts_with("#X") => {
                u32::from_str_radix(&entity[2..], 16).ok().and_then(char::from_u32)
            }
            _ if entity.starts_with('#') => {
                entity[1..].parse::<u32>().ok().and_then(char::from_u32)
            }
            _ => None,
        };
        if let Some(ch) = decoded {
            out.push(ch);
            rest = &after_amp[semi + 1..];
        } else {
            out.push('&');
            rest = after_amp;
        }
    }
    out.push_str(rest);
    out
}

fn strip_xml_tags(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    let mut in_tag = false;
    let mut tag_buf = String::new();

    for ch in input.chars() {
        match ch {
            '<' => {
                in_tag = true;
                tag_buf.clear();
            }
            '>' => {
                in_tag = false;
                let tag_name = tag_buf
                    .trim_start_matches('/')
                    .split_whitespace()
                    .next()
                    .unwrap_or("")
                    .to_ascii_lowercase();
                if (tag_name == "br" || tag_name == "tt:br") && !out.ends_with(' ') && !out.is_empty() {
                    out.push(' ');
                }
            }
            _ if in_tag => tag_buf.push(ch),
            _ => out.push(ch),
        }
    }

    decode_xml_entities(&out)
        .split_whitespace()
        .collect::<Vec<_>>()
        .join(" ")
}

fn first_span_begin(inner: &str) -> Option<u32> {
    let mut cursor = inner;
    while let Some(pos) = cursor.find("span") {
        let after = &cursor[pos + 4..];
        let is_open = (pos > 0 && (cursor.as_bytes()[pos - 1] == b'<' || cursor.as_bytes()[pos - 1] == b':'))
            && after.chars().next().is_some_and(|c| c.is_whitespace());
        if is_open {
            if let Some(end) = after.find('>') {
                if let Some(ms) = extract_attr(&after[..end], "begin").and_then(parse_ttml_time) {
                    return Some(ms);
                }
            }
        }
        cursor = after;
    }
    None
}


pub fn is_ttml(raw: &str) -> bool {
    let lower = raw.to_ascii_lowercase();
    (lower.contains("<tt") || lower.contains("http://www.w3.org/ns/ttml"))
        && (lower.contains("</p>") || lower.contains("</tt:p>"))
}

pub fn parse_ttml(raw: &str) -> Result<(Vec<LyricLine>) , String>{
    let dox = Document::parse(raw).map_err(|op| op.to_string())?;

    let mut lines: Vec<LyricLine> = Vec::new();


    for p in  dox.descendants().filter(|p|p.has_tag_name("p")) {

        let mut words: Vec<LyricWord> = Vec::new();

        for w in p.descendants().filter(|s|s.has_tag_name("span")) {
            let t = LyricWord {
                start_ms : w.attribute("begin")
                .map(|f| f.parse::<u32>().unwrap()),

                end_ms : w.attribute("end").map(|f| f.parse::<u32>().unwrap()),
                text : w.text().map(|g|g.to_string())
            };
            words.push(t);
        }

        let ll = LyricLine{
            start_ms : p.attribute("begin").map(|f| f.parse::<u32>().unwrap()),
            end_ms : p.attribute("end").map(|f| f.parse::<u32>().unwrap()),
            text : p.text().map(|g|g.to_string()),
            is_background : Some(false),
            words : Some(words)
        };

        lines.push(ll);
    }

    Ok(lines)


}

