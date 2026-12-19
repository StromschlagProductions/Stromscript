//! Atomares Schreiben und lokale Sicherungen für `.stromscript`-Dateien.
//!
//! Ablauf von [`save`]:
//! 1. Die neuen Bytes werden in eine temporäre Datei im selben Ordner geschrieben
//!    und mit `sync_all` auf den Datenträger gezwungen.
//! 2. Die temporäre Datei wird zurückgelesen und mit den Eingangsdaten verglichen.
//! 3. Die bisherige Fassung (falls vorhanden und abweichend) wird in den
//!    internen Anwendungsdatenordner kopiert. Alte benachbarte Sicherungen
//!    bleiben lesbar und werden weder verschoben noch gelöscht.
//! 4. Erst danach ersetzt ein Umbenennen die Zieldatei. Bei jedem Fehler vorher
//!    bleibt die vorhandene Datei unverändert und die temporäre Datei wird entfernt.

use sha2::{Digest, Sha256};
pub mod folders;
pub mod grants;
use std::fs::{self, File, OpenOptions};
use std::io::{self, Read, Write};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::OnceLock;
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
    pub version: String,
    /// Cleanup follows the committed file replacement. Its failure must not
    /// turn a successful write into a false "file not saved" acknowledgement.
    pub warning: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct BackupInfo {
    pub id: String,
    pub bytes: u64,
    /// Millisekunden seit 1970 (aus dem Dateinamen, nicht aus Dateizeiten).
    pub at_ms: u128,
}

static PRIVATE_STORAGE: OnceLock<PathBuf> = OnceLock::new();
/// The application supplies its private data directory before exposing file
/// commands. Standalone legacy callers retain their existing private-file API.
pub fn configure_private_storage(root: &Path) -> io::Result<()> {
    if root.exists() && fs::symlink_metadata(root)?.file_type().is_symlink() {
        return Err(io::Error::new(io::ErrorKind::PermissionDenied, "Interne Ablage ist umgeleitet."));
    }
    fs::create_dir_all(root)?;
    let root = fs::canonicalize(root)?;
    if let Some(existing) = PRIVATE_STORAGE.get() {
        if existing == &root { return Ok(()); }
        return Err(io::Error::new(io::ErrorKind::AlreadyExists, "Interne Ablage wurde bereits eingerichtet."));
    }
    PRIVATE_STORAGE.set(root).map_err(|_| io::Error::new(io::ErrorKind::AlreadyExists, "Interne Ablage wurde bereits eingerichtet."))
}
fn private_storage() -> Option<&'static Path> {
    #[cfg(test)] {
        static TEST_ROOT: OnceLock<PathBuf> = OnceLock::new();
        Some(TEST_ROOT.get_or_init(|| {
            let root = std::env::temp_dir().join(format!("stromscript-private-test-{}", uuid::Uuid::new_v4()));
            fs::create_dir_all(root.join("file-backups-v2")).unwrap(); root
        }).as_path())
    }
    #[cfg(not(test))] { PRIVATE_STORAGE.get().map(PathBuf::as_path) }
}
fn legacy_backup_dir(path: &Path) -> PathBuf {
    let stem = path.file_stem().map(|s| s.to_string_lossy().into_owned()).unwrap_or_else(|| "Projekt".into());
    path.with_file_name(format!("{stem}.sicherungen"))
}
pub fn backup_dir(path: &Path) -> PathBuf {
    if let Some(root) = private_storage() {
        // Existing targets resolve aliases to the same actual path. New targets
        // have no previous version; their canonical parent is sufficient.
        let identity = fs::canonicalize(path).unwrap_or_else(|_| {
            fs::canonicalize(path.parent().unwrap_or(Path::new("."))).unwrap_or_default().join(path.file_name().unwrap_or_default())
        });
        let key: String = Sha256::digest(identity.as_os_str().as_encoded_bytes()).iter().map(|b| format!("{b:02x}")).collect();
        root.join("file-backups-v2").join(key)
    } else { legacy_backup_dir(path) }
}

fn now_ms() -> u128 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis())
        .unwrap_or(0)
}

fn temp_file(path: &Path) -> io::Result<(PathBuf, File)> {
    static NEXT: AtomicU64 = AtomicU64::new(0);
    let name = path
        .file_name()
        .map(|s| s.to_string_lossy().into_owned())
        .unwrap_or_else(|| "projekt".into());
    for _ in 0..64 {
        let sequence = NEXT.fetch_add(1, Ordering::Relaxed);
        let tmp = path.with_file_name(format!(".{name}.{}.{sequence}.tmp", std::process::id()));
        match OpenOptions::new().write(true).create_new(true).open(&tmp) {
            Ok(file) => return Ok((tmp, file)),
            Err(error) if error.kind() == io::ErrorKind::AlreadyExists => continue,
            Err(error) => return Err(error),
        }
    }
    Err(io::Error::new(
        io::ErrorKind::AlreadyExists,
        "Kein freier temporärer Dateiname.",
    ))
}

fn content_version(bytes: &[u8]) -> String {
    let hex: String = Sha256::digest(bytes)
        .iter()
        .map(|byte| format!("{byte:02x}"))
        .collect();
    format!("sha256:{hex}")
}

fn existing(path: &Path) -> io::Result<Option<Vec<u8>>> {
    match File::open(path) {
        Err(error) if error.kind() == io::ErrorKind::NotFound => Ok(None),
        Err(error) => Err(error),
        Ok(file) => {
            let meta = file.metadata()?;
            if !meta.is_file() || meta.len() > MAX_PROJECT_BYTES {
                return Err(io::Error::new(
                    io::ErrorKind::InvalidInput,
                    "Speicherziel ist keine zulässige Projektdatei (höchstens 80 MB).",
                ));
            }
            let mut bytes = Vec::new();
            file.take(MAX_PROJECT_BYTES + 1).read_to_end(&mut bytes)?;
            if bytes.len() as u64 > MAX_PROJECT_BYTES {
                return Err(io::Error::new(
                    io::ErrorKind::InvalidData,
                    "Datei wurde während des Lesens zu groß.",
                ));
            }
            Ok(Some(bytes))
        }
    }
}

pub fn version(path: &Path) -> io::Result<String> {
    Ok(existing(path)?
        .as_deref()
        .map(content_version)
        .unwrap_or_else(|| "missing".into()))
}

/// Canonical parent and target identity are shared by all cooperating writers.
/// Unix retains its inode lock. Windows exclusively opens the legacy lock name
/// and marks that same handle for deletion after verifying it is empty. No
/// other handle can survive the deletion, including an older application.
struct TargetLock(File);
impl Drop for TargetLock {
    fn drop(&mut self) {
        let _ = self.0.unlock();
    }
}
fn lock_target(path: &Path) -> io::Result<(PathBuf, TargetLock)> {
    let path = if path.exists() {
        fs::canonicalize(path)?
    } else {
        let parent = path
            .parent()
            .filter(|p| !p.as_os_str().is_empty())
            .unwrap_or(Path::new("."));
        fs::canonicalize(parent)?.join(
            path.file_name()
                .ok_or_else(|| io::Error::new(io::ErrorKind::InvalidInput, "Dateiname fehlt."))?,
        )
    };
    let name = path.file_name().unwrap().to_string_lossy();
    let lock_path = path.with_file_name(format!(".{name}.stromscript-lock"));
    let mut options = OpenOptions::new();
    options.read(true).write(true).create(true).truncate(false);
    #[cfg(windows)] {
        use std::os::windows::fs::OpenOptionsExt;
        // DELETE access and no sharing: even an unlocked handle from an older
        // process prevents cleanup. OPEN_REPARSE_POINT avoids following links.
        options.access_mode(0x80000000 | 0x40000000 | 0x00010000).share_mode(0).custom_flags(0x00200000);
    }
    let lock = options.open(&lock_path).map_err(|error| {
        #[cfg(windows)] if error.raw_os_error() == Some(32) || error.raw_os_error() == Some(33) || error.raw_os_error() == Some(5) {
            return io::Error::new(io::ErrorKind::WouldBlock, "Speicherziel ist gesperrt oder nicht zugänglich. Bitte erneut speichern.");
        }
        error
    })?;
    #[cfg(windows)] {
        use std::os::windows::io::AsRawHandle;
        use std::ffi::c_void;
        #[repr(C)] struct Disposition { delete_file: i32 }
        #[link(name = "kernel32")]
        extern "system" {
            fn SetFileInformationByHandle(handle: *mut c_void, class: i32, info: *const c_void, size: u32) -> i32;
        }
        if !lock.metadata()?.is_file() || lock.metadata()?.len() != 0 || fs::symlink_metadata(&lock_path)?.file_type().is_symlink() {
            return Err(io::Error::new(io::ErrorKind::PermissionDenied, "Sperrpfad enthält fremde Daten oder eine Verknüpfung; keine Bereinigung."));
        }
        let disposition = Disposition { delete_file: 1 };
        if unsafe { SetFileInformationByHandle(lock.as_raw_handle(), 4, &disposition as *const _ as *const c_void, std::mem::size_of::<Disposition>() as u32) } == 0 {
            return Err(io::Error::last_os_error());
        }
    }
    lock.try_lock().map_err(|error| match error {
        std::fs::TryLockError::WouldBlock => io::Error::new(
            io::ErrorKind::WouldBlock,
            "Eine andere Speicherung verwendet dieses Ziel. Bitte erneut speichern.",
        ),
        std::fs::TryLockError::Error(error) => error,
    })?;
    Ok((path, TargetLock(lock)))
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

fn backup_order(id: &str) -> Option<(u128, u64)> {
    let stem = id.strip_suffix(".stromscript")?;
    let (time, counter) = stem.split_once('-').unwrap_or((stem, "0"));
    if time.len() != 20
        || !time.bytes().all(|c| c.is_ascii_digit())
        || counter.is_empty()
        || !counter.bytes().all(|c| c.is_ascii_digit())
    {
        return None;
    }
    Some((time.parse().ok()?, counter.parse().ok()?))
}

fn checked_dir(dir: PathBuf, parent: &Path, create: bool) -> io::Result<PathBuf> {
    if parent.exists() && fs::symlink_metadata(parent)?.file_type().is_symlink() {
        return Err(io::Error::new(io::ErrorKind::PermissionDenied, "Sicherungsablage ist umgeleitet."));
    }
    if create { fs::create_dir_all(&dir)?; }
    if dir.exists() && (fs::symlink_metadata(&dir)?.file_type().is_symlink()
        || fs::canonicalize(&dir)?.parent() != Some(fs::canonicalize(parent)?.as_path())) {
        return Err(io::Error::new(io::ErrorKind::PermissionDenied, "Sicherungsordner ist ein umgeleitetes Ziel."));
    }
    Ok(dir)
}
fn checked_backup_dir(path: &Path, create: bool) -> io::Result<PathBuf> {
    let dir = backup_dir(path);
    let parent = dir.parent().ok_or_else(|| io::Error::new(io::ErrorKind::InvalidInput, "Sicherungsablage fehlt."))?;
    checked_dir(dir.clone(), parent, create)
}

/// Speichert `bytes` atomar nach `path` und sichert die vorherige Fassung.
/// Siehe Moduldokumentation.
pub fn save(path: &Path, bytes: &[u8]) -> io::Result<SaveReport> {
    save_with(path, bytes, true, None)
}

/// Wie [`save`], aber ohne Sicherungen. Für Exporte (PDF, Fountain, CSV), bei denen
/// das Überschreiben einer älteren Ausgabe gewollt ist.
pub fn save_plain(path: &Path, bytes: &[u8]) -> io::Result<SaveReport> {
    save_with(path, bytes, false, None)
}

/// Compare-and-write under the cross-process target lock. An identical retry
/// only acknowledges bytes actually present; it never rewinds newer contents.
pub fn save_checked(
    path: &Path,
    bytes: &[u8],
    expected: &str,
    keep_previous: bool,
) -> io::Result<SaveReport> {
    save_with(path, bytes, keep_previous, Some(expected))
}

fn save_with(
    path: &Path,
    bytes: &[u8],
    keep_previous: bool,
    expected: Option<&str>,
) -> io::Result<SaveReport> {
    if bytes.len() as u64 > MAX_PROJECT_BYTES {
        return Err(io::Error::new(
            io::ErrorKind::InvalidInput,
            "Projekt überschreitet die zulässige Größe von 80 MB.",
        ));
    }
    let (path, _lock) = lock_target(path)?;
    let path = path.as_path();
    let old = existing(path)?;
    let current = old
        .as_deref()
        .map(content_version)
        .unwrap_or_else(|| "missing".into());
    let written_version = content_version(bytes);
    if old.as_deref() == Some(bytes) {
        return Ok(SaveReport {
            bytes: bytes.len(),
            backup: None,
            version: written_version,
            warning: None,
        });
    }
    if expected.is_some_and(|expected| expected != current) {
        return Err(io::Error::new(io::ErrorKind::InvalidData,
            "Die Datei wurde außerhalb dieses Dokumentstands geändert. Bitte separat sichern oder die geänderte Datei neu öffnen."));
    }
    let (tmp, mut temporary) = temp_file(path)?;
    let result = (|| -> io::Result<SaveReport> {
        {
            temporary.write_all(bytes)?;
            temporary.sync_all()?;
        }
        // Windows cannot rename a file while our write handle is still open.
        drop(temporary);
        if fs::read(&tmp)? != bytes {
            return Err(io::Error::new(
                io::ErrorKind::InvalidData,
                "Die geschriebene Datei stimmt nicht mit dem Inhalt überein.",
            ));
        }
        let mut backup = None;
        if keep_previous {
            if let Some(old) = &old {
                if old != bytes {
                    let dir = checked_backup_dir(path, true)?;
                    let name = backup_name(now_ms(), &dir);
                    let mut f = OpenOptions::new()
                        .write(true)
                        .create_new(true)
                        .open(dir.join(&name))?;
                    f.write_all(&old)?;
                    f.sync_all()?;
                    backup = Some(name);
                    if fs::read(dir.join(backup.as_ref().unwrap()))? != *old {
                        return Err(io::Error::new(
                            io::ErrorKind::InvalidData,
                            "Die Sicherung stimmt nicht mit der vorherigen Datei überein.",
                        ));
                    }
                }
            }
        }
        // Detect uncooperative external writes during preparation as well.
        // Such tools do not honor our lock; a final OS rename cannot provide
        // universal CAS against them on every supported filesystem.
        if existing(path)? != old {
            return Err(io::Error::new(
                io::ErrorKind::InvalidData,
                "Datei während der Speicherung geändert. Keine Übernahme.",
            ));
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
            version: written_version,
            warning: if keep_previous {
                prune(&backup_dir(path)).err().map(|error| format!("Datei gespeichert; alte Sicherungen konnten nicht vollständig bereinigt werden: {error}"))
            } else {
                None
            },
        })
    })();
    if result.is_err() {
        let _ = fs::remove_file(&tmp);
    }
    result
}

fn prune(dir: &Path) -> io::Result<()> {
    if !dir.exists() {
        return Ok(());
    }
    let mut names: Vec<String> = fs::read_dir(dir)?
        .filter_map(|e| e.ok())
        .filter(|e| e.file_type().is_ok_and(|kind| kind.is_file()))
        .map(|e| e.file_name().to_string_lossy().into_owned())
        .filter(|n| backup_order(n).is_some())
        .collect();
    names.sort_by_key(|name| backup_order(name));
    while names.len() > KEEP_BACKUPS {
        fs::remove_file(dir.join(names.remove(0)))?;
    }
    Ok(())
}

/// Vorherige Fassungen, neueste zuerst.
pub fn list_backups(path: &Path) -> io::Result<Vec<BackupInfo>> {
    let internal = checked_backup_dir(path, false)?;
    let mut dirs = vec![(internal.clone(), "")];
    let legacy = legacy_backup_dir(path);
    if legacy != internal && legacy.exists() {
        let parent = path.parent().unwrap_or(Path::new("."));
        dirs.push((checked_dir(legacy, parent, false)?, "legacy:"));
    }
    let mut out = vec![];
    for (dir, prefix) in dirs {
        if !dir.is_dir() { continue; }
        for entry in fs::read_dir(&dir)? {
            let entry = entry?;
            let id = entry.file_name().to_string_lossy().into_owned();
            let Some((at_ms, _)) = backup_order(&id) else { continue; };
            if !entry.file_type()?.is_file() { continue; }
            out.push(BackupInfo { bytes: entry.metadata()?.len(), id: format!("{prefix}{id}"), at_ms });
        }
    }
    out.sort_by_key(|item| std::cmp::Reverse(backup_order(item.id.strip_prefix("legacy:").unwrap_or(&item.id))));
    Ok(out)
}

/// Liest eine Sicherung. `id` darf nur ein Dateiname aus [`list_backups`] sein.
pub fn read_backup(path: &Path, id: &str) -> io::Result<Vec<u8>> {
    let (legacy, id) = id.strip_prefix("legacy:").map_or((false, id), |id| (true, id));
    if backup_order(id).is_none() {
        return Err(io::Error::new(
            io::ErrorKind::InvalidInput,
            "Ungültige Sicherungskennung.",
        ));
    }
    let dir = if legacy {
        checked_dir(legacy_backup_dir(path), path.parent().unwrap_or(Path::new(".")), false)?
    } else { checked_backup_dir(path, false)? };
    let source = dir.join(id);
    if fs::symlink_metadata(&source)?.file_type().is_symlink() {
        return Err(io::Error::new(
            io::ErrorKind::PermissionDenied,
            "Umgeleitete Sicherung ist nicht zulässig.",
        ));
    }
    existing(&source)?.ok_or_else(|| io::Error::new(io::ErrorKind::NotFound, "Sicherung fehlt."))
}

/// Liest eine Projektdatei mit Größenprüfung. Gibt UTF-8-Text ohne BOM zurück.
pub fn read_project(path: &Path) -> io::Result<String> {
    Ok(read_project_version(path)?.0)
}

/// Content and version come from the SAME bounded read, including a possible
/// BOM in the version. A separate second read could acknowledge different bytes.
pub fn read_project_version(path: &Path) -> io::Result<(String, String)> {
    let bytes = existing(path)?
        .ok_or_else(|| io::Error::new(io::ErrorKind::NotFound, "Projektdatei fehlt."))?;
    let version = content_version(&bytes);
    let bytes = bytes.strip_prefix(&[0xEF, 0xBB, 0xBF]).unwrap_or(&bytes);
    String::from_utf8(bytes.to_vec())
        .map(|text| (text, version))
        .map_err(|_| {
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
    fn internal_backups_preserve_legacy_history_without_new_side_directories() {
        let d = dir("private-backups"); let p = d.join("project.stromscript");
        fs::write(&p, b"original").unwrap();
        let legacy = legacy_backup_dir(&p);
        fs::create_dir(&legacy).unwrap();
        fs::write(legacy.join("00000000000000000001.stromscript"), b"historic").unwrap();
        save_checked(&p, b"new", &version(&p).unwrap(), true).unwrap();
        assert_ne!(backup_dir(&p).parent(), Some(d.as_path()));
        let copies = list_backups(&p).unwrap();
        assert_eq!(copies.len(), 2);
        assert_eq!(read_backup(&p, "legacy:00000000000000000001.stromscript").unwrap(), b"historic");
        assert_eq!(fs::read_dir(legacy).unwrap().count(), 1);
        let names: Vec<_> = fs::read_dir(&d).unwrap().map(|e| e.unwrap().file_name().to_string_lossy().into_owned()).collect();
        assert!(!names.iter().any(|name| name.ends_with(".tmp")));
        #[cfg(windows)] assert!(!names.iter().any(|name| name.ends_with(".stromscript-lock")));
    }
    #[cfg(windows)]
    #[test]
    fn legacy_locks_are_cleaned_only_without_other_handles_or_user_data() {
        let d = dir("legacy-lock-cleanup"); let p = d.join("project.stromscript");
        let lock = d.join(".project.stromscript.stromscript-lock");
        fs::write(&lock, b"user data").unwrap();
        assert!(save_plain(&p, b"new").is_err());
        assert_eq!(fs::read(&lock).unwrap(), b"user data");
        fs::write(&lock, b"").unwrap();
        let older_process_handle = OpenOptions::new().read(true).write(true).open(&lock).unwrap();
        assert!(save_plain(&p, b"new").is_err());
        assert!(lock.exists()); drop(older_process_handle);
        save_plain(&p, b"new").unwrap(); assert!(!lock.exists());
    }

    #[test]
    fn checked_write_preserves_an_external_change_and_lost_ack_retry_never_rewinds() {
        let d = dir("cas");
        let p = d.join("a.stromscript");
        assert_eq!(version(&p).unwrap(), "missing");
        save_checked(&p, b"abc", "missing", true).unwrap();
        let first = version(&p).unwrap();
        assert_eq!(
            first,
            "sha256:ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );
        let second = save_checked(&p, b"second", &first, true).unwrap();
        // The write committed, but its response was lost. Retrying is harmless.
        assert_eq!(
            save_checked(&p, b"second", &first, true).unwrap().version,
            second.version
        );
        assert_eq!(list_backups(&p).unwrap().len(), 1);
        fs::write(&p, b"external change").unwrap();
        assert!(save_checked(&p, b"third", &second.version, true).is_err());
        assert!(save_checked(&p, b"second", &first, true).is_err());
        assert_eq!(fs::read(&p).unwrap(), b"external change");
        assert_eq!(list_backups(&p).unwrap().len(), 1);
    }

    #[test]
    fn expected_missing_does_not_replace_a_newly_created_file() {
        let d = dir("new-cas");
        let p = d.join("a.stromscript");
        let expected = version(&p).unwrap();
        fs::write(&p, b"created elsewhere").unwrap();
        assert!(save_checked(&p, b"ours", &expected, true).is_err());
        assert_eq!(fs::read(&p).unwrap(), b"created elsewhere");
    }

    #[test]
    fn two_writers_of_the_same_version_produce_one_winner_and_one_backup() {
        use std::sync::{Arc, Barrier};
        let d = dir("writers");
        let p = d.join("a.stromscript");
        save(&p, b"original").unwrap();
        let expected = version(&p).unwrap();
        let barrier = Arc::new(Barrier::new(2));
        let writers: Vec<_> = [b"writer a", b"writer b"]
            .into_iter()
            .map(|bytes| {
                let (path, expected, barrier) = (p.clone(), expected.clone(), barrier.clone());
                std::thread::spawn(move || {
                    barrier.wait();
                    (bytes, save_checked(&path, bytes, &expected, true).is_ok())
                })
            })
            .collect();
        let results: Vec<_> = writers.into_iter().map(|w| w.join().unwrap()).collect();
        assert_eq!(results.iter().filter(|(_, ok)| *ok).count(), 1);
        assert_eq!(
            fs::read(&p).unwrap(),
            results.iter().find(|(_, ok)| *ok).unwrap().0
        );
        let backups = list_backups(&p).unwrap();
        assert_eq!(backups.len(), 1);
        assert_eq!(read_backup(&p, &backups[0].id).unwrap(), b"original");
    }

    #[test]
    fn lock_child_worker() {
        if std::env::var("STROM_TEST_LOCK_CHILD").as_deref() != Ok("1") {
            return;
        }
        let path = PathBuf::from(std::env::var_os("STROM_TEST_LOCK_PATH").unwrap());
        let (_path, _lock) = lock_target(&path).unwrap();
        fs::write(path.with_extension("ready"), b"ready").unwrap();
        for _ in 0..200 {
            if path.with_extension("release").exists() {
                return;
            }
            std::thread::sleep(std::time::Duration::from_millis(50));
        }
        panic!("parent did not release the synthetic target lock");
    }

    #[test]
    fn an_independent_process_holds_the_target_lock_and_exit_releases_it() {
        let d = dir("process-lock");
        let p = d.join("a.stromscript");
        save(&p, b"original").unwrap();
        let expected = version(&p).unwrap();
        let mut child = std::process::Command::new(std::env::current_exe().unwrap())
            .args(["--exact", "tests::lock_child_worker", "--nocapture"])
            .env("STROM_TEST_LOCK_CHILD", "1")
            .env("STROM_TEST_LOCK_PATH", &p)
            .stdout(std::process::Stdio::null())
            .spawn()
            .unwrap();
        for _ in 0..100 {
            if p.with_extension("ready").exists() {
                break;
            }
            std::thread::sleep(std::time::Duration::from_millis(50));
        }
        assert!(p.with_extension("ready").exists());
        assert_eq!(
            save_checked(&p, b"ours", &expected, true)
                .unwrap_err()
                .kind(),
            io::ErrorKind::WouldBlock
        );
        assert_eq!(fs::read(&p).unwrap(), b"original");
        // Simulate process interruption rather than a graceful unlock.
        child.kill().unwrap();
        child.wait().unwrap();
        save_checked(&p, b"ours", &expected, true).unwrap();
        assert_eq!(fs::read(&p).unwrap(), b"ours");
    }

    #[test]
    fn retention_ignores_unmanaged_files_and_orders_same_millisecond_counters_numerically() {
        let d = dir("managed-backups");
        let p = d.join("a.stromscript");
        let backups = backup_dir(&p);
        fs::create_dir(&backups).unwrap();
        fs::write(backups.join("do-not-delete.stromscript"), b"unmanaged").unwrap();
        for i in 0..15 {
            fs::write(
                backups.join(format!("00000000000000000001-{i}.stromscript")),
                format!("{i}"),
            )
            .unwrap();
        }
        prune(&backups).unwrap();
        assert_eq!(
            fs::read(backups.join("do-not-delete.stromscript")).unwrap(),
            b"unmanaged"
        );
        let list = list_backups(&p).unwrap();
        assert_eq!(list.len(), 10);
        assert_eq!(read_backup(&p, &list[0].id).unwrap(), b"14");
        assert_eq!(read_backup(&p, &list[9].id).unwrap(), b"5");
        assert!(read_backup(&p, "do-not-delete.stromscript").is_err());
    }

    #[cfg(unix)]
    #[test]
    fn backup_symlinks_are_neither_followed_nor_pruned() {
        let d = dir("symlinks");
        let p = d.join("a.stromscript");
        let outside = d.join("outside");
        fs::create_dir(&outside).unwrap();
        fs::write(outside.join("00000000000000000001.stromscript"), b"outside").unwrap();
        std::os::unix::fs::symlink(&outside, backup_dir(&p)).unwrap();
        save_plain(&p, b"original").unwrap();
        assert!(save_checked(&p, b"new", &version(&p).unwrap(), true).is_err());
        assert!(read_backup(&p, "00000000000000000001.stromscript").is_err());
        assert_eq!(fs::read(&p).unwrap(), b"original");
        assert_eq!(
            fs::read(outside.join("00000000000000000001.stromscript")).unwrap(),
            b"outside"
        );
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

    #[cfg(windows)]
    #[test]
    fn failed_retention_reports_a_warning_after_the_file_was_saved() {
        use std::os::windows::fs::OpenOptionsExt;
        let d = dir("retention-warning");
        let p = d.join("a.stromscript");
        for i in 0..=KEEP_BACKUPS {
            save(&p, format!("version {i}").as_bytes()).unwrap();
        }
        let oldest = backup_dir(&p).join(&list_backups(&p).unwrap().last().unwrap().id);
        // Modern Rust can delete a read-only Windows file. Hold a real handle
        // without FILE_SHARE_DELETE to cause an actual sharing violation.
        let held = OpenOptions::new()
            .read(true)
            .share_mode(1)
            .open(&oldest)
            .unwrap();
        let report = save(&p, b"committed version").unwrap();
        assert_eq!(fs::read(&p).unwrap(), b"committed version");
        assert!(report.warning.is_some());
        drop(held);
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
