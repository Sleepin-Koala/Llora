use std::{fs, path::Path};


pub fn listdir(path : &str) -> Option<Vec<String>> {
    let p = path.clone();
    let mut list = Vec::new();
    let files = fs::read_dir(path).ok()?;

    for result_file in files {
        if let Ok(file) = result_file {
            let path_buf = Path::new(p).join(file.path());
            let opt_file_str = path_buf.to_str();
            if let Some(file_str) = opt_file_str {
                let filename = file_str.to_string();
                list.push(filename);
            }
        }
    }
    Some(list)
}
