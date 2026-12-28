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