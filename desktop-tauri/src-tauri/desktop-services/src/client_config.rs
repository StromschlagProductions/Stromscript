use serde::Deserialize;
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
fn parse(bytes: &[u8], client_id: &str) -> Result<Zeroizing<String>, String> {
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
