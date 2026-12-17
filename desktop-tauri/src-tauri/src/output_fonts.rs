//! Read-only access to eight original Windows cover-font resources for PDF
//! embedding. This command never paints, starts a process or reads user paths.
use std::io::Read;

const MAX_FONT_BYTES: u64 = 15_000_000;

fn filename(family: &str, bold: bool, italic: bool) -> Result<&'static str, String> {
    match (family, bold, italic) {
        ("Arial", false, false) => Ok("arial.ttf"),
        ("Arial", true, false) => Ok("arialbd.ttf"),
        ("Arial", false, true) => Ok("ariali.ttf"),
        ("Arial", true, true) => Ok("arialbi.ttf"),
        ("Times New Roman", false, false) => Ok("times.ttf"),
        ("Times New Roman", true, false) => Ok("timesbd.ttf"),
        ("Times New Roman", false, true) => Ok("timesi.ttf"),
        ("Times New Roman", true, true) => Ok("timesbi.ttf"),
        _ => Err("Diese Originalschrift ist nicht als Windows-Ausgabeschrift freigegeben.".into()),
    }
}

#[cfg(windows)]
fn windows_fonts() -> Result<std::path::PathBuf, String> {
    // The OS directory comes from Windows, never an environment variable or an
    // IPC path. Only the fixed filenames above are joined to its Fonts folder.
    #[link(name = "kernel32")]
    extern "system" {
        fn GetWindowsDirectoryW(buffer: *mut u16, size: u32) -> u32;
    }
    use std::os::windows::ffi::OsStringExt;
    let mut buffer = vec![0u16; 32_768];
    let length = unsafe { GetWindowsDirectoryW(buffer.as_mut_ptr(), buffer.len() as u32) };
    if length == 0 || length as usize >= buffer.len() {
        return Err("Windows-Schriftordner ist nicht verfügbar.".into());
    }
    Ok(std::path::PathBuf::from(std::ffi::OsString::from_wide(
        &buffer[..length as usize],
    ))
    .join("Fonts"))
}

fn bounded_font(path: &std::path::Path) -> Result<Vec<u8>, String> {
    let file = std::fs::File::open(path)
        .map_err(|_| "Originale Windows-Ausgabeschrift ist nicht verfügbar.".to_string())?;
    let mut bytes = Vec::new();
    file.take(MAX_FONT_BYTES + 1)
        .read_to_end(&mut bytes)
        .map_err(|_| "Originale Windows-Ausgabeschrift konnte nicht gelesen werden.".to_string())?;
    if bytes.len() < 12 || bytes.len() as u64 > MAX_FONT_BYTES {
        return Err("Originale Windows-Ausgabeschrift hat eine ungültige Größe.".into());
    }
    if ![&b"\x00\x01\x00\x00"[..], &b"OTTO"[..], &b"true"[..]].iter().any(|signature| bytes.starts_with(signature)) {
        return Err("Originale Windows-Ausgabeschrift hat ein ungültiges Format.".into());
    }
    Ok(bytes)
}

#[tauri::command]
pub async fn native_output_font(
    family: String,
    bold: bool,
    italic: bool,
) -> Result<tauri::ipc::Response, String> {
    let name = filename(&family, bold, italic)?;
    #[cfg(windows)]
    {
        let path = windows_fonts()?.join(name);
        let bytes = tauri::async_runtime::spawn_blocking(move || bounded_font(&path))
            .await
            .map_err(|_| "Lesen der Ausgabeschrift wurde unterbrochen.".to_string())??;
        Ok(tauri::ipc::Response::new(bytes))
    }
    #[cfg(not(windows))]
    {
        let _ = name;
        Err("Originale Windows-Ausgabeschriften sind auf diesem System nicht verfügbar.".into())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_installed_font_variants_are_addressable() {
        let mut files = std::collections::BTreeSet::new();
        for family in ["Arial", "Times New Roman"] {
            for bold in [false, true] {
                for italic in [false, true] {
                    files.insert(filename(family, bold, italic).unwrap());
                }
            }
        }
        assert_eq!(files.len(), 8);
        for family in ["", "../Arial", "C:\\private.ttf", "Courier Prime", "arial.ttf"] {
            assert!(filename(family, false, false).is_err());
        }
    }

    #[test]
    fn truncated_and_oversized_resources_fail_closed() {
        let path = std::env::temp_dir().join(format!("strom-font-{}.tmp", std::process::id()));
        std::fs::write(&path, b"invalid font data").unwrap();
        assert!(bounded_font(&path).is_err());
        let file = std::fs::File::create(&path).unwrap();
        file.set_len(MAX_FONT_BYTES + 1).unwrap();
        assert!(bounded_font(&path).is_err());
        std::fs::remove_file(path).unwrap();
    }
}
