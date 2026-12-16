use serde::{Deserialize, Serialize};
use std::{ffi::OsString, fs::File, io::Read, path::Path};
use zeroize::{Zeroize, ZeroizeOnDrop, Zeroizing};

const INVALID: &str = "Die native Desktop-OAuth-Konfiguration ist ungültig. Eine zum vorhandenen Desktop-Client gehörende Google-JSON-Konfiguration vom Typ installed verwenden; keine Web-Konfiguration.";

#[derive(Deserialize, Zeroize, ZeroizeOnDrop)]
struct Installed {
    client_id: String,
    client_secret: String,
    #[serde(default)]
    auth_uri: String,
    #[serde(default)]
    token_uri: String,
}
#[derive(Deserialize)]
struct ClientFile {
    installed: Installed,
}
fn secret(value: String) -> Result<Zeroizing<String>, String> {
    let value = Zeroizing::new(value);
    if value.is_empty() || value.len() > 4096 || !value.bytes().all(|byte| byte.is_ascii_graphic())
    {
        return Err(INVALID.into());
    }
    Ok(value)
}
pub(crate) fn parse(bytes: &[u8], client_id: &str) -> Result<Zeroizing<String>, String> {
    let mut config: ClientFile = serde_json::from_slice(bytes).map_err(|_| INVALID)?;
    let installed = &mut config.installed;
    if installed.client_id != client_id
        || (!installed.auth_uri.is_empty()
            && !matches!(
                installed.auth_uri.as_str(),
                "https://accounts.google.com/o/oauth2/auth"
                    | "https://accounts.google.com/o/oauth2/v2/auth"
            ))
        || (!installed.token_uri.is_empty() && installed.token_uri != super::TOKEN_URL)
    {
        return Err(INVALID.into());
    }
    secret(std::mem::take(&mut installed.client_secret))
}

/// Native-only operator configuration. No renderer path and no build-time
/// embedding into either package. Tests pass values directly, never race env.
pub fn load(
    client_id: &str,
    default_path: &Path,
    config_path: Option<OsString>,
    env_secret: Option<OsString>,
) -> Result<Zeroizing<String>, String> {
    if config_path.is_some() && env_secret.is_some() {
        return Err("Zwei native Desktop-OAuth-Konfigurationen sind gesetzt. Nur die installed-JSON-Datei oder den lokalen Clientparameter verwenden.".into());
    }
    if let Some(value) = env_secret {
        return secret(value.into_string().map_err(|_| INVALID)?);
    }
    let explicit = config_path.is_some();
    let path = config_path
        .as_deref()
        .map(Path::new)
        .unwrap_or(default_path);
    if !path.is_absolute() {
        return Err(INVALID.into());
    }
    let file = match File::open(path) {
        Ok(file) => file,
        Err(error) if !explicit && error.kind() == std::io::ErrorKind::NotFound => return Ok(Zeroizing::new(String::new())),
        Err(_) => return Err("Die lokale native Desktop-OAuth-Konfiguration konnte nicht gelesen werden. Sie wird nicht durch einen unvollständigen Anmeldeversuch ersetzt.".into()),
    };
    let mut bytes = Zeroizing::new(Vec::new());
    file.take(16_385)
        .read_to_end(&mut bytes)
        .map_err(|_| INVALID)?;
    if bytes.len() > 16_384 {
        return Err(INVALID.into());
    }
    parse(&bytes, client_id)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn installed_configuration_binds_client_and_fixed_endpoints_without_exposing_credentials() {
        let valid = br#"{"installed":{"client_id":"SYNTH.apps.googleusercontent.com","client_secret":"SYNTHETIC_+&=SECRET","auth_uri":"https://accounts.google.com/o/oauth2/auth","token_uri":"https://oauth2.googleapis.com/token","redirect_uris":["http://localhost"],"project_id":"SYNTHETIC"}}"#;
        assert!(
            parse(valid, "SYNTH.apps.googleusercontent.com")
                .unwrap()
                .as_str()
                == "SYNTHETIC_+&=SECRET"
        );
        assert!(parse(valid, "OTHER.apps.googleusercontent.com").is_err());
        for bytes in [
            br#"{"web":{"client_id":"SYNTH.apps.googleusercontent.com","client_secret":"PRIVATE"}}"#.as_slice(),
            br#"{"installed":{"client_id":"SYNTH.apps.googleusercontent.com","client_secret":"","token_uri":"https://oauth2.googleapis.com/token"}}"#.as_slice(),
            br#"{"installed":{"client_id":"SYNTH.apps.googleusercontent.com","client_secret":"PRIVATE","token_uri":"https://example.invalid/token"}}"#.as_slice(),
            br#"{"installed":{"client_id":"SYNTH.apps.googleusercontent.com","client_secret":"PRIVATE\nVALUE"}}"#.as_slice(),
        ] {
            let error = parse(bytes, "SYNTH.apps.googleusercontent.com").err().unwrap();
            assert!(!error.contains("PRIVATE")); assert!(!error.contains("example.invalid"));
        }
    }
    #[test]
    fn explicit_configuration_never_silently_falls_back_and_files_are_bounded_and_preserved() {
        let folder = std::env::temp_dir().join(format!(
            "strom-client-config-{}",
            super::super::nonce().unwrap()
        ));
        std::fs::create_dir(&folder).unwrap();
        let path = folder.join("desktop-oauth.json");
        assert!(load("SYNTH", &path, None, None).unwrap().is_empty());
        assert!(load("SYNTH", &path, Some(path.clone().into()), None).is_err());
        assert!(load("SYNTH", &path, Some("relative.json".into()), None).is_err());
        assert!(load(
            "SYNTH",
            &path,
            Some(path.clone().into()),
            Some("PRIVATE".into())
        )
        .is_err());
        let bytes = vec![b'x'; 16_385];
        std::fs::write(&path, &bytes).unwrap();
        assert!(load("SYNTH", &path, None, None).is_err());
        assert_eq!(std::fs::read(&path).unwrap(), bytes);
        assert!(
            load("SYNTH", &path, None, Some("SYNTHETIC_SECRET".into()))
                .unwrap()
                .as_str()
                == "SYNTHETIC_SECRET"
        );
        std::fs::remove_dir_all(folder).unwrap();
    }
}

// Only the two required values are persisted, never the source Google file.
#[derive(Serialize, Deserialize, Zeroize, ZeroizeOnDrop)]
struct LocalClient {
    client_id: String,
    client_secret: String,
}
const PROTECTED_INVALID: &str = "Die geschützte Desktop-Konfiguration ist nicht lesbar. Sie bleibt bis zu einer ausdrücklich gewählten neuen Einrichtung erhalten.";
pub(crate) fn snapshot(path: &Path) -> Result<(Option<Zeroizing<Vec<u8>>>, String), String> {
    use sha2::{Digest, Sha256};
    let file = match File::open(path) {
        Ok(file) => file,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => {
            return Ok((None, "missing".into()))
        }
        Err(_) => return Err(PROTECTED_INVALID.into()),
    };
    let mut bytes = Zeroizing::new(Vec::new());
    file.take(65_537)
        .read_to_end(&mut bytes)
        .map_err(|_| PROTECTED_INVALID)?;
    if bytes.len() > 65_536 {
        return Err(PROTECTED_INVALID.into());
    }
    let hash: String = Sha256::digest(&*bytes)
        .iter()
        .map(|byte| format!("{byte:02x}"))
        .collect();
    Ok((Some(bytes), format!("sha256:{hash}")))
}
pub(crate) fn load_protected(
    client_id: &str,
    path: &Path,
) -> Result<Option<Zeroizing<String>>, String> {
    let (bytes, _) = snapshot(path)?;
    let Some(bytes) = bytes else { return Ok(None) };
    let clear = Zeroizing::new(super::protected::unprotect(&bytes).map_err(|_| PROTECTED_INVALID)?);
    let mut config: LocalClient = serde_json::from_slice(&clear).map_err(|_| PROTECTED_INVALID)?;
    if config.client_id != client_id {
        return Err(PROTECTED_INVALID.into());
    }
    Ok(Some(secret(std::mem::take(&mut config.client_secret))?))
}
pub(crate) fn save_protected(
    client_id: &str,
    path: &Path,
    value: &str,
    expected: &str,
) -> Result<(), String> {
    let config = LocalClient {
        client_id: client_id.into(),
        client_secret: value.into(),
    };
    let bytes = Zeroizing::new(serde_json::to_vec(&config).map_err(|_| INVALID)?);
    let encrypted = super::protected::protect(&bytes)?;
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent).map_err(|_| PROTECTED_INVALID)?;
    }
    stromscript_filestore::save_checked(path, &encrypted, expected, true).map_err(|_| {
        "Desktop-Konfiguration wurde inzwischen geändert oder konnte nicht gespeichert werden."
    })?;
    Ok(())
}
pub(crate) fn read_installed(path: &Path, client_id: &str) -> Result<Zeroizing<String>, String> {
    load(client_id, path, Some(path.into()), None)
}
