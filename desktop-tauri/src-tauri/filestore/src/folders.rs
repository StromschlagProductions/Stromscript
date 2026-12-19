//! I25: Zielordner der Sammelausgabe (Sprecher-/Rollen-PDFs).
//!
//! Ein Ordner wird ausschließlich über den nativen Ordnerdialog freigegeben.
//! Der Renderer nennt danach nur noch die Freigabe und einen reinen Dateinamen,
//! nie einen Pfad. Vorhandene Dateien werden nie still überschrieben: Ersetzen
//! geschieht nur auf ausdrücklichen Wunsch (`replace`), sonst schlägt das
//! Schreiben mit `AlreadyExists` fehl. Jede Datei entsteht vollständig in einer
//! temporären Datei im selben Ordner und wird erst danach sichtbar.
use std::{
    collections::VecDeque,
    fs::{self, OpenOptions},
    io::{self, Write},
    path::{Path, PathBuf},
    sync::Mutex,
};
use uuid::Uuid;

const MAX_FOLDERS: usize = 16;
/// Obergrenze je PDF der Sammelausgabe.
pub const MAX_FOLDER_FILE_BYTES: usize = 200_000_000;

fn denied(message: &str) -> io::Error {
    io::Error::new(io::ErrorKind::PermissionDenied, message)
}

/// Nur ein schlichter PDF-Dateiname: keine Pfadteile, keine unter Windows
/// unzulässigen Zeichen, keine reservierten Gerätenamen.
pub fn valid_pdf_name(name: &str) -> io::Result<()> {
    let invalid = || io::Error::new(io::ErrorKind::InvalidInput, "Ungültiger Dateiname.");
    if name.is_empty()
        || name.chars().count() > 200
        || name.chars().any(|c| c.is_control() || r#"<>:"/\|?*"#.contains(c))
        || name.ends_with([' ', '.'])
        || name.starts_with([' ', '.'])
        || !name.to_lowercase().ends_with(".pdf")
    {
        return Err(invalid());
    }
    let stem = name[..name.len() - 4].to_ascii_lowercase();
    let reserved = ["con", "prn", "aux", "nul"].contains(&stem.as_str())
        || ((stem.starts_with("com") || stem.starts_with("lpt"))
            && stem.len() == 4
            && stem.as_bytes()[3].is_ascii_digit()
            && stem.as_bytes()[3] != b'0');
    if reserved || stem.trim().is_empty() {
        return Err(invalid());
    }
    Ok(())
}

#[derive(Default)]
pub struct FolderGrants {
    memory: Mutex<VecDeque<(String, PathBuf)>>,
}

impl FolderGrants {
    /// Nur nach einer Auswahl im nativen Ordnerdialog aufrufen.
    pub fn issue(&self, folder: &Path) -> io::Result<(String, PathBuf)> {
        let folder = fs::canonicalize(folder)?;
        if !folder.is_dir() {
            return Err(denied("Der gewählte Zielordner ist kein Ordner."));
        }
        let id = Uuid::new_v4().to_string();
        let mut memory = self.memory.lock().map_err(|_| denied("Ordnerfreigaben gesperrt."))?;
        memory.push_back((id.clone(), folder.clone()));
        while memory.len() > MAX_FOLDERS {
            memory.pop_front();
        }
        Ok((id, folder))
    }

    fn folder(&self, id: &str) -> io::Result<PathBuf> {
        self.memory
            .lock()
            .map_err(|_| denied("Ordnerfreigaben gesperrt."))?
            .iter()
            .find(|(grant, _)| grant == id)
            .map(|(_, path)| path.clone())
            .ok_or_else(|| denied("Ordnerfreigabe fehlt. Bitte den Zielordner erneut wählen."))
    }

    /// Welche der vorgesehenen Dateinamen gibt es im Ordner bereits?
    pub fn existing(&self, id: &str, names: &[String]) -> io::Result<Vec<String>> {
        let folder = self.folder(id)?;
        let mut found = Vec::new();
        for name in names {
            valid_pdf_name(name)?;
            if fs::symlink_metadata(folder.join(name)).is_ok() {
                found.push(name.clone());
            }
        }
        Ok(found)
    }

    /// Schreibt eine vollständige Datei in den freigegebenen Ordner.
    /// Ohne `replace` bleibt eine vorhandene Datei unberührt (`AlreadyExists`).
    pub fn write(&self, id: &str, name: &str, bytes: &[u8], replace: bool) -> io::Result<PathBuf> {
        valid_pdf_name(name)?;
        if bytes.len() > MAX_FOLDER_FILE_BYTES {
            return Err(io::Error::new(io::ErrorKind::InvalidInput, "Die Datei ist zu groß."));
        }
        let folder = self.folder(id)?;
        let target = folder.join(name);
        let temporary = folder.join(format!(".{}.{}.tmp", Uuid::new_v4(), "stromscript"));
        let written = (|| {
            let mut file = OpenOptions::new().write(true).create_new(true).open(&temporary)?;
            file.write_all(bytes)?;
            file.sync_all()?;
            drop(file);
            if fs::read(&temporary)? != bytes {
                return Err(io::Error::new(io::ErrorKind::InvalidData, "Die Datei wurde nicht vollständig geschrieben."));
            }
            if replace {
                if fs::symlink_metadata(&target).map(|m| m.is_dir()).unwrap_or(false) {
                    return Err(denied("Am Ziel liegt ein Ordner mit demselben Namen."));
                }
                return fs::rename(&temporary, &target);
            }
            match fs::hard_link(&temporary, &target) {
                Ok(()) => Ok(()),
                Err(error) if error.kind() == io::ErrorKind::AlreadyExists => Err(error),
                // Dateisysteme ohne harte Verknüpfungen (z. B. FAT/exFAT auf USB):
                // weiterhin ohne Überschreiben über create_new.
                Err(_) => {
                    let mut file = OpenOptions::new().write(true).create_new(true).open(&target)?;
                    let result = file.write_all(bytes).and_then(|_| file.sync_all());
                    if result.is_err() {
                        drop(file);
                        let _ = fs::remove_file(&target);
                    }
                    result
                }
            }
        })();
        let _ = fs::remove_file(&temporary);
        written.map(|_| target)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn folder(name: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!("strom-folders-{name}-{}", Uuid::new_v4()));
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn writes_new_files_and_never_silently_overwrites() {
        let dir = folder("new");
        let grants = FolderGrants::default();
        let (id, _) = grants.issue(&dir).unwrap();
        let name = "KADAITCHA – DARIUS.pdf".to_string();
        assert!(grants.existing(&id, &[name.clone()]).unwrap().is_empty());
        let path = grants.write(&id, &name, b"%PDF-eins", false).unwrap();
        assert_eq!(fs::read(&path).unwrap(), b"%PDF-eins");
        assert_eq!(grants.existing(&id, &[name.clone()]).unwrap(), vec![name.clone()]);
        let error = grants.write(&id, &name, b"%PDF-zwei", false).unwrap_err();
        assert_eq!(error.kind(), io::ErrorKind::AlreadyExists);
        assert_eq!(fs::read(&path).unwrap(), b"%PDF-eins");
        grants.write(&id, &name, b"%PDF-drei", true).unwrap();
        assert_eq!(fs::read(&path).unwrap(), b"%PDF-drei");
        // Keine temporären Reste im Zielordner.
        let names: Vec<_> = fs::read_dir(&dir).unwrap().map(|e| e.unwrap().file_name()).collect();
        assert_eq!(names.len(), 1, "{names:?}");
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn renderer_names_cannot_escape_the_chosen_folder() {
        let dir = folder("escape");
        let grants = FolderGrants::default();
        let (id, _) = grants.issue(&dir).unwrap();
        for bad in ["../x.pdf", "a/b.pdf", "a\\b.pdf", "C:x.pdf", "con.pdf", "COM1.pdf", ".pdf", "x.exe", "x.pdf.", "", "a\u{0}.pdf"] {
            assert!(grants.write(&id, bad, b"%PDF", false).is_err(), "{bad}");
        }
        assert!(valid_pdf_name("STROMSCRIPT – ÄÖÜ ß (2).pdf").is_ok());
        assert!(grants.write("unbekannt", "x.pdf", b"%PDF", false).is_err());
        assert_eq!(fs::read_dir(&dir).unwrap().count(), 0);
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn a_file_path_is_not_a_folder_grant() {
        let dir = folder("file");
        let file = dir.join("datei.txt");
        fs::write(&file, b"x").unwrap();
        assert!(FolderGrants::default().issue(&file).is_err());
        fs::remove_dir_all(dir).unwrap();
    }
}
