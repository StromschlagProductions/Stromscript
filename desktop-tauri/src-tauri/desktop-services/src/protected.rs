//! Only encrypted refresh credentials touch disk. No renderer-selected path.
use crate::Credential;
use sha2::{Digest, Sha256};
use std::{
    fs,
    io::{self, Read},
    path::PathBuf,
};
use zeroize::Zeroize;

pub struct ProtectedStore(pub PathBuf);
pub struct Snapshot {
    pub credential: Option<Credential>,
    pub version: String,
    pub warning: Option<String>,
}
impl ProtectedStore {
    pub fn snapshot(&self) -> Result<Snapshot, String> {
        let mut snapshot = Snapshot {
            credential: None,
            version: "missing".into(),
            warning: None,
        };
        let file = match fs::File::open(&self.0) {
            Ok(file) => file,
            Err(error) if error.kind() == io::ErrorKind::NotFound => return Ok(snapshot),
            Err(_) => return Err("Geschützte Anmeldung konnte nicht gelesen werden.".into()),
        };
        let mut encrypted = Vec::new();
        file.take(65_537)
            .read_to_end(&mut encrypted)
            .map_err(|_| "Geschützte Anmeldung konnte nicht gelesen werden.")?;
        // Version and credential come from the SAME bounded read. Do not use
        // the general 80-MB author-file reader for a tiny credential record.
        let hex: String = Sha256::digest(&encrypted)
            .iter()
            .map(|byte| format!("{byte:02x}"))
            .collect();
        snapshot.version = format!("sha256:{hex}");
        let decoded = if encrypted.len() > 65_536 {
            Err("Ungültige Größe der geschützten Anmeldung.".into())
        } else {
            unprotect(&encrypted)
        };
        match decoded {
            Ok(mut bytes) => {
                snapshot.credential = serde_json::from_slice::<Credential>(&bytes).ok().filter(Credential::valid);
                bytes.zeroize();
                if snapshot.credential.is_none() { snapshot.warning = Some("Vorhandene geschützte Anmeldung ist ungültig und bleibt unangetastet; neue Verbindung nur für diese Sitzung.".into()); }
            }
            Err(_) => snapshot.warning = Some("Vorhandene geschützte Anmeldung ist nicht lesbar und bleibt unangetastet; neue Verbindung nur für diese Sitzung.".into()),
        }
        Ok(snapshot)
    }
    pub fn save(&self, credential: &Credential, expected: &str) -> Result<(), String> {
        let mut bytes = serde_json::to_vec(credential)
            .map_err(|_| "Anmeldung konnte nicht vorbereitet werden.")?;
        let encrypted = protect(&bytes);
        bytes.zeroize();
        let encrypted = encrypted?;
        if let Some(parent) = self.0.parent() {
            fs::create_dir_all(parent)
                .map_err(|_| "Geschützte Anmeldung konnte nicht abgelegt werden.")?;
        }
        stromscript_filestore::save_checked(&self.0, &encrypted, expected, false)
            .map_err(|_| "Geschützte Anmeldung wurde inzwischen geändert oder konnte nicht abgelegt werden; Verbindung nur für diese Sitzung.")?;
        Ok(())
    }
    pub fn clear(&self) -> Result<(), String> {
        match fs::remove_file(&self.0) {
            Ok(()) => Ok(()),
            Err(error) if error.kind() == io::ErrorKind::NotFound => Ok(()),
            Err(_) => Err("Sitzung getrennt; die geschützte Anmeldung konnte nicht entfernt werden. Bitte Dateiberechtigungen prüfen.".into()),
        }
    }
}

#[cfg(not(windows))]
pub(crate) fn protect(_: &[u8]) -> Result<Vec<u8>, String> {
    Err("Geschützte Anmeldung ist auf dieser Entwicklungsplattform nicht angebunden; Verbindung nur für diese Sitzung.".into())
}
#[cfg(not(windows))]
pub(crate) fn unprotect(_: &[u8]) -> Result<Vec<u8>, String> {
    Err("Geschützte Anmeldung ist hier nicht verfügbar.".into())
}

#[cfg(windows)]
#[repr(C)]
struct Blob {
    size: u32,
    data: *mut u8,
}
#[cfg(windows)]
#[link(name = "crypt32")]
extern "system" {
    fn CryptProtectData(
        input: *const Blob,
        description: *const u16,
        entropy: *const Blob,
        reserved: *mut std::ffi::c_void,
        prompt: *mut std::ffi::c_void,
        flags: u32,
        output: *mut Blob,
    ) -> i32;
    fn CryptUnprotectData(
        input: *const Blob,
        description: *mut *mut u16,
        entropy: *const Blob,
        reserved: *mut std::ffi::c_void,
        prompt: *mut std::ffi::c_void,
        flags: u32,
        output: *mut Blob,
    ) -> i32;
}
#[cfg(windows)]
#[link(name = "kernel32")]
extern "system" {
    fn LocalFree(memory: *mut std::ffi::c_void) -> *mut std::ffi::c_void;
}
#[cfg(windows)]
fn dpapi(bytes: &[u8], encrypt: bool) -> Result<Vec<u8>, String> {
    use std::ptr::{null, null_mut};
    if bytes.len() > 65_536 {
        return Err("Anmeldung überschreitet die zulässige Größe.".into());
    }
    let input = Blob {
        size: bytes.len() as u32,
        data: bytes.as_ptr() as *mut u8,
    };
    let mut output = Blob {
        size: 0,
        data: null_mut(),
    };
    // CRYPTPROTECT_UI_FORBIDDEN; deliberately NOT CRYPTPROTECT_LOCAL_MACHINE.
    let ok = unsafe {
        if encrypt {
            CryptProtectData(
                &input,
                null(),
                null(),
                null_mut(),
                null_mut(),
                1,
                &mut output,
            )
        } else {
            CryptUnprotectData(
                &input,
                null_mut(),
                null(),
                null_mut(),
                null_mut(),
                1,
                &mut output,
            )
        }
    };
    if ok == 0 {
        return Err("Benutzergebundene Verschlüsselung der Anmeldung ist nicht verfügbar.".into());
    }
    let result = if output.size > 65_536 || output.size == 0 || output.data.is_null() {
        Err("Ungültige verschlüsselte Anmeldung.".into())
    } else {
        Ok(unsafe { std::slice::from_raw_parts(output.data, output.size as usize) }.to_vec())
    };
    unsafe {
        if !encrypt && !output.data.is_null() {
            std::ptr::write_bytes(output.data, 0, output.size as usize);
        }
        LocalFree(output.data.cast());
    }
    result
}
#[cfg(windows)]
pub(crate) fn protect(bytes: &[u8]) -> Result<Vec<u8>, String> {
    dpapi(bytes, true)
}
#[cfg(windows)]
pub(crate) fn unprotect(bytes: &[u8]) -> Result<Vec<u8>, String> {
    dpapi(bytes, false)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn malformed_store_is_preserved_and_no_plaintext_fallback_exists() {
        let folder =
            std::env::temp_dir().join(format!("stromscript-protected-{}", crate::nonce().unwrap()));
        fs::create_dir(&folder).unwrap();
        let path = folder.join("refresh.dpapi");
        fs::write(&path, b"synthetic malformed credential").unwrap();
        let store = ProtectedStore(path.clone());
        let snapshot = store.snapshot().unwrap();
        assert!(snapshot.credential.is_none());
        assert!(snapshot.warning.is_some());
        assert_eq!(fs::read(&path).unwrap(), b"synthetic malformed credential");
        store.clear().unwrap();
        assert!(!path.exists());
        fs::remove_dir_all(folder).unwrap();
    }
    #[cfg(windows)]
    #[test]
    fn windows_user_bound_roundtrip_cas_and_clear() {
        let folder =
            std::env::temp_dir().join(format!("stromscript-dpapi-{}", crate::nonce().unwrap()));
        fs::create_dir(&folder).unwrap();
        let path = folder.join("refresh.dpapi");
        let store = ProtectedStore(path.clone());
        let snapshot = store.snapshot().unwrap();
        let credential = Credential {
            refresh: "SYNTHETIC_REFRESH_ONLY".into(),
            account: "synthetic-account".into(),
            scope: crate::SCOPE.into(),
        };
        store.save(&credential, &snapshot.version).unwrap();
        let needle = b"SYNTHETIC_REFRESH_ONLY";
        assert!(!fs::read(&path)
            .unwrap()
            .windows(needle.len())
            .any(|bytes| bytes == needle));
        assert_eq!(
            store.snapshot().unwrap().credential.unwrap().refresh,
            credential.refresh
        );
        assert!(store.save(&credential, &snapshot.version).is_err());
        store.clear().unwrap();
        assert!(!path.exists());
        fs::remove_dir_all(folder).unwrap();
    }
}
