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

fn strip_xml_tags(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    let mut in_tag = false;
    for ch in input.chars() {
        match ch {
            '<' => in_tag = true,
            '>' => {
                in_tag = false;
                if !out.ends_with(' ') && !out.is_empty() {
                    out.push(' ');
                }
            }
            _ if !in_tag => out.push(ch),
            _ => {}
        }
    }
    out.replace("&amp;", "&")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&quot;", "\"")
        .replace("&apos;", "'")
        .split_whitespace()
        .collect::<Vec<_>>()
        .join(" ")
}

pub fn parse_ttml(raw: &str) -> Vec<(u32, String)> {
    let mut result = Vec::new();
    let mut cursor = raw;

    while let Some(p_start) = cursor.find("<p") {
        let after_p = &cursor[p_start + 2..];
        let Some(next_char) = after_p.chars().next() else {
            break;
        };
        if !next_char.is_whitespace() && next_char != '>' {
            cursor = after_p;
            continue;
        }

        let Some(tag_end) = after_p.find('>') else {
            break;
        };
        let attrs = &after_p[..tag_end];
        let body_and_rest = &after_p[tag_end + 1..];
        let Some(close_p) = body_and_rest.find("</p>") else {
            break;
        };
        let inner = &body_and_rest[..close_p];

        if let Some(begin) = extract_attr(attrs, "begin").and_then(parse_ttml_time) {
            let text = strip_xml_tags(inner);
            result.push((begin, text));
        }

        cursor = &body_and_rest[close_p + 4..];
    }

    result.sort_by_key(|(ms, _)| *ms);
    result
}
