//! Atomares Schreiben und lokale Sicherungen für `.stromscript`-Dateien.
//!
//! Ablauf von [`save`]:
//! 1. Die neuen Bytes werden in eine temporäre Datei im selben Ordner geschrieben
//!    und mit `sync_all` auf den Datenträger gezwungen.
//! 2. Die temporäre Datei wird zurückgelesen und mit den Eingangsdaten verglichen.
//! 3. Die bisherige Fassung (falls vorhanden und abweichend) wird in den
//!    Sicherungsordner `<Name>.sicherungen` neben der Datei kopiert.
//! 4. Erst danach ersetzt ein Umbenennen die Zieldatei. Bei jedem Fehler vorher
//!    bleibt die vorhandene Datei unverändert und die temporäre Datei wird entfernt.

use std::fs::{self, File, OpenOptions};
use std::io::{self, Write};
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

/// Anzahl der gehaltenen vorherigen Fassungen je Datei.
pub const KEEP_BACKUPS: usize = 10;
/// Obergrenze der Projektdatei, wie in der Web-Anwendung (80 MB).
pub const MAX_PROJECT_BYTES: u64 = 80_000_000;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SaveReport {
    pub bytes: usize,
    /// Dateiname der angelegten Sicherung der vorherigen Fassung.
    pub backup: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct BackupInfo {
    pub id: String,
    pub bytes: u64,
    /// Millisekunden seit 1970 (aus dem Dateinamen, nicht aus Dateizeiten).
    pub at_ms: u128,
}

pub fn backup_dir(path: &Path) -> PathBuf {
    let stem = path
        .file_stem()
        .map(|s| s.to_string_lossy().into_owned())
        .unwrap_or_else(|| "Projekt".into());
    path.with_file_name(format!("{stem}.sicherungen"))
}

fn now_ms() -> u128 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis())
        .unwrap_or(0)
}

fn temp_path(path: &Path) -> PathBuf {
    let name = path
        .file_name()
        .map(|s| s.to_string_lossy().into_owned())
        .unwrap_or_else(|| "projekt".into());
    path.with_file_name(format!(".{name}.{}.tmp", std::process::id()))
}

fn backup_name(at_ms: u128, existing: &Path) -> String {
    // Lexikographisch sortierbar; bei gleicher Millisekunde Zähler anhängen.
    let mut counter = 0;
    loop {
        let name = if counter == 0 {
            format!("{at_ms:020}.stromscript")
        } else {
            format!("{at_ms:020}-{counter}.stromscript")
        };
        if !existing.join(&name).exists() {
            return name;
        }
        counter += 1;
    }
}

/// Speichert `bytes` atomar nach `path` und sichert die vorherige Fassung.
/// Siehe Moduldokumentation.
pub fn save(path: &Path, bytes: &[u8]) -> io::Result<SaveReport> {
    save_with(path, bytes, true)
}

/// Wie [`save`], aber ohne Sicherungen. Für Exporte (PDF, Fountain, CSV), bei denen
/// das Überschreiben einer älteren Ausgabe gewollt ist.
pub fn save_plain(path: &Path, bytes: &[u8]) -> io::Result<SaveReport> {
    save_with(path, bytes, false)
}

fn save_with(path: &Path, bytes: &[u8], keep_previous: bool) -> io::Result<SaveReport> {
    if bytes.len() as u64 > MAX_PROJECT_BYTES {
        return Err(io::Error::new(
            io::ErrorKind::InvalidInput,
            "Projekt überschreitet die zulässige Größe von 80 MB.",
        ));
    }
    if path.is_dir() {
        return Err(io::Error::new(
            io::ErrorKind::InvalidInput,
            "Das Speicherziel ist ein Ordner.",
        ));
    }
    let tmp = temp_path(path);
    let result = (|| -> io::Result<SaveReport> {
        {
            let mut f = OpenOptions::new().write(true).create_new(true).open(&tmp)?;
            f.write_all(bytes)?;
            f.sync_all()?;
        }
        if fs::read(&tmp)? != bytes {
            return Err(io::Error::new(
                io::ErrorKind::InvalidData,
                "Die geschriebene Datei stimmt nicht mit dem Inhalt überein.",
            ));
        }
        let mut backup = None;
        if keep_previous && path.is_file() {
            let old = fs::read(path)?;
            if old != bytes {
                let dir = backup_dir(path);
                fs::create_dir_all(&dir)?;
                let name = backup_name(now_ms(), &dir);
                let mut f = OpenOptions::new()
                    .write(true)
                    .create_new(true)
                    .open(dir.join(&name))?;
                f.write_all(&old)?;
                f.sync_all()?;
                backup = Some(name);
                prune(&dir)?;
            }
        }
        fs::rename(&tmp, path)?;
        // Ordnereintrag sichern, soweit das System es erlaubt (unter Windows nicht möglich).
        #[cfg(unix)]
        if let Some(parent) = path.parent() {
            if let Ok(d) = File::open(parent) {
                let _ = d.sync_all();
            }
        }
        Ok(SaveReport {
            bytes: bytes.len(),
            backup,
        })
    })();
    if result.is_err() {
        let _ = fs::remove_file(&tmp);
    }
    result
}

fn prune(dir: &Path) -> io::Result<()> {
    let mut names: Vec<String> = fs::read_dir(dir)?
        .filter_map(|e| e.ok())
        .map(|e| e.file_name().to_string_lossy().into_owned())
        .filter(|n| n.ends_with(".stromscript"))
        .collect();
    names.sort();
    while names.len() > KEEP_BACKUPS {
        fs::remove_file(dir.join(names.remove(0)))?;
    }
    Ok(())
}

/// Vorherige Fassungen, neueste zuerst.
pub fn list_backups(path: &Path) -> io::Result<Vec<BackupInfo>> {
    let dir = backup_dir(path);
    if !dir.is_dir() {
        return Ok(vec![]);
    }
    let mut out = vec![];
    for e in fs::read_dir(&dir)? {
        let e = e?;
        let id = e.file_name().to_string_lossy().into_owned();
        if !id.ends_with(".stromscript") {
            continue;
        }
        let at_ms = id
            .split(['-', '.'])
            .next()
            .and_then(|s| s.parse().ok())
            .unwrap_or(0);
        out.push(BackupInfo {
            bytes: e.metadata()?.len(),
            id,
            at_ms,
        });
    }
    out.sort_by(|a, b| b.id.cmp(&a.id));
    Ok(out)
}

/// Liest eine Sicherung. `id` darf nur ein Dateiname aus [`list_backups`] sein.
pub fn read_backup(path: &Path, id: &str) -> io::Result<Vec<u8>> {
    if id.contains(['/', '\\']) || id.contains("..") || !id.ends_with(".stromscript") {
        return Err(io::Error::new(
            io::ErrorKind::InvalidInput,
            "Ungültige Sicherungskennung.",
        ));
    }
    fs::read(backup_dir(path).join(id))
}

/// Liest eine Projektdatei mit Größenprüfung. Gibt UTF-8-Text ohne BOM zurück.
pub fn read_project(path: &Path) -> io::Result<String> {
    let meta = fs::metadata(path)?;
    if meta.len() > MAX_PROJECT_BYTES {
        return Err(io::Error::new(
            io::ErrorKind::InvalidInput,
            "Projekt überschreitet die zulässige Größe von 80 MB.",
        ));
    }
    let bytes = fs::read(path)?;
    let bytes = bytes.strip_prefix(&[0xEF, 0xBB, 0xBF]).unwrap_or(&bytes);
    String::from_utf8(bytes.to_vec()).map_err(|_| {
        io::Error::new(
            io::ErrorKind::InvalidData,
            "Die Datei ist kein gültiger UTF-8-Text.",
        )
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn dir(name: &str) -> PathBuf {
        let d = std::env::temp_dir().join(format!(
            "stromscript-filestore-{name}-{}-{}",
            std::process::id(),
            now_ms()
        ));
        fs::create_dir_all(&d).unwrap();
        d
    }

    #[test]
    fn creates_file_without_backup() {
        let d = dir("neu");
        let p = d.join("a.stromscript");
        let r = save(&p, b"eins").unwrap();
        assert_eq!(r.backup, None);
        assert_eq!(fs::read(&p).unwrap(), b"eins");
        assert!(list_backups(&p).unwrap().is_empty());
    }

    #[test]
    fn replaces_and_keeps_previous_version() {
        let d = dir("ersetzen");
        let p = d.join("a.stromscript");
        save(&p, b"eins").unwrap();
        let r = save(&p, b"zwei").unwrap();
        assert!(r.backup.is_some());
        assert_eq!(fs::read(&p).unwrap(), b"zwei");
        let b = list_backups(&p).unwrap();
        assert_eq!(b.len(), 1);
        assert_eq!(read_backup(&p, &b[0].id).unwrap(), b"eins");
    }

    #[test]
    fn plain_export_overwrites_without_backup() {
        let d = dir("export");
        let p = d.join("a.pdf");
        save_plain(&p, b"eins").unwrap();
        let r = save_plain(&p, b"zwei").unwrap();
        assert_eq!(r.backup, None);
        assert_eq!(fs::read(&p).unwrap(), b"zwei");
        assert!(!backup_dir(&p).exists());
    }

    #[test]
    fn identical_content_makes_no_backup() {
        let d = dir("gleich");
        let p = d.join("a.stromscript");
        save(&p, b"eins").unwrap();
        assert_eq!(save(&p, b"eins").unwrap().backup, None);
        assert!(list_backups(&p).unwrap().is_empty());
    }

    #[test]
    fn keeps_only_the_newest_versions() {
        let d = dir("rotation");
        let p = d.join("a.stromscript");
        for i in 0..(KEEP_BACKUPS + 6) {
            save(&p, format!("fassung {i}").as_bytes()).unwrap();
        }
        let b = list_backups(&p).unwrap();
        assert_eq!(b.len(), KEEP_BACKUPS);
        // Neueste Sicherung enthält die vorletzte Fassung.
        let last = KEEP_BACKUPS + 5;
        assert_eq!(
            read_backup(&p, &b[0].id).unwrap(),
            format!("fassung {}", last - 1).as_bytes()
        );
    }

    #[test]
    fn failed_write_leaves_original_and_no_temp_file() {
        let d = dir("fehler");
        let p = d.join("a.stromscript");
        save(&p, b"original").unwrap();
        // Ziel ist ein Ordner: Speichern muss scheitern, nichts darf verloren gehen.
        let folder = d.join("ordner.stromscript");
        fs::create_dir(&folder).unwrap();
        assert!(save(&folder, b"neu").is_err());
        // Zielordner existiert nicht.
        assert!(save(&d.join("fehlt").join("a.stromscript"), b"neu").is_err());
        assert_eq!(fs::read(&p).unwrap(), b"original");
        let leftovers: Vec<_> = fs::read_dir(&d)
            .unwrap()
            .filter_map(|e| e.ok())
            .filter(|e| e.file_name().to_string_lossy().ends_with(".tmp"))
            .collect();
        assert!(leftovers.is_empty());
    }

    #[test]
    fn stale_temp_file_does_not_block_saving() {
        let d = dir("tmp-rest");
        let p = d.join("a.stromscript");
        save(&p, b"alt").unwrap();
        // Rest einer früher abgebrochenen Sicherung mit anderer Prozesskennung.
        fs::write(d.join(".a.stromscript.1.tmp"), b"muell").unwrap();
        save(&p, b"neu").unwrap();
        assert_eq!(fs::read(&p).unwrap(), b"neu");
    }

    #[test]
    fn rejects_path_tricks_in_backup_id() {
        let d = dir("pfad");
        let p = d.join("a.stromscript");
        assert!(read_backup(&p, "../a.stromscript").is_err());
        assert!(read_backup(&p, "..\\x.stromscript").is_err());
        assert!(read_backup(&p, "x.txt").is_err());
    }

    #[test]
    fn reads_utf8_and_strips_bom() {
        let d = dir("lesen");
        let p = d.join("a.stromscript");
        fs::write(&p, b"\xEF\xBB\xBF{\"ae\":\"\xC3\xA4\"}").unwrap();
        assert_eq!(read_project(&p).unwrap(), "{\"ae\":\"ä\"}");
        fs::write(&p, [0xFF, 0xFE, 0x00]).unwrap();
        assert!(read_project(&p).is_err());
    }

    #[test]
    fn restoring_a_backup_roundtrips() {
        let d = dir("wiederherstellen");
        let p = d.join("a.stromscript");
        save(&p, b"gute fassung").unwrap();
        save(&p, b"kaputt").unwrap();
        let b = list_backups(&p).unwrap();
        let good = read_backup(&p, &b[0].id).unwrap();
        save(&p, &good).unwrap();
        assert_eq!(fs::read(&p).unwrap(), b"gute fassung");
        // Die kaputte Fassung ist dadurch ebenfalls gesichert.
        assert_eq!(list_backups(&p).unwrap().len(), 2);
    }
}
