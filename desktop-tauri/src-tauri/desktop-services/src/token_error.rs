use serde::Deserialize;
use zeroize::{Zeroize, ZeroizeOnDrop, Zeroizing};

// Borrow no provider text into the public error. Even an unexpected response
// can echo a code, token, verifier or client parameter in any string field.
#[derive(Deserialize, Zeroize, ZeroizeOnDrop)]
struct ProviderError {
    error: String,
    #[serde(default)]
    error_description: String,
}

/// Only fixed application text and allowlisted provider codes enter this type.
#[derive(Debug)]
pub struct Failure {
    pub message: String,
    pub reauthorize: bool,
}
impl From<&'static str> for Failure {
    fn from(message: &'static str) -> Self {
        Self {
            message: message.into(),
            reauthorize: false,
        }
    }
}
impl From<Failure> for String {
    fn from(error: Failure) -> Self {
        error.message
    }
}
pub fn failure(status: u16, body: &[u8], configured_secret: bool) -> Failure {
    let parsed = serde_json::from_slice::<ProviderError>(body).ok();
    let (code, hint) = match parsed.as_ref().map(|error| error.error.as_str()) {
        Some("invalid_request") => ("invalid_request", "Der Token-Endpunkt hat die Anmeldeparameter zurückgewiesen."),
        Some("invalid_client") => ("invalid_client", "Desktop-Client-Kennung und zugehörige lokale Client-Konfiguration passen nicht oder fehlen."),
        Some("invalid_grant") => ("invalid_grant", "Anmeldecode ist abgelaufen, bereits verwendet oder passt nicht zu PKCE beziehungsweise Rückkanal. Anmeldung erneut starten."),
        Some("unauthorized_client") => ("unauthorized_client", "Der Desktop-Client ist für diesen Anmeldeweg nicht freigegeben."),
        Some("unsupported_grant_type") => ("unsupported_grant_type", "Der Token-Endpunkt unterstützt diesen Anmeldeweg nicht."),
        Some("invalid_scope") => ("invalid_scope", "Google hat die angeforderte Dateiberechtigung zurückgewiesen."),
        Some("access_denied") => ("access_denied", "Die Google-Anmeldung wurde nicht freigegeben."),
        Some("redirect_uri_mismatch") => ("redirect_uri_mismatch", "Der Rückkanal passt nicht zum Desktop-Client."),
        Some("deleted_client") => ("deleted_client", "Der konfigurierte Desktop-Client wurde bei Google gelöscht."),
        Some("disabled_client") => ("disabled_client", "Der konfigurierte Desktop-Client ist bei Google deaktiviert."),
        Some("temporarily_unavailable") => ("temporarily_unavailable", "Google-Anmeldung ist vorübergehend nicht verfügbar."),
        Some("server_error") => ("server_error", "Google konnte die Anmeldung vorübergehend nicht abschließen."),
        _ => ("unbekannter OAuth-Fehler", "Die Antwort enthält keinen sicher auswertbaren OAuth-Fehlercode."),
    };
    let mut detail = hint;
    if matches!(code, "invalid_request" | "invalid_client") {
        if let Some(error) = &parsed {
            let description = Zeroizing::new(error.error_description.to_ascii_lowercase());
            if description.contains("client_secret")
                && ["missing", "required", "not provided"]
                    .iter()
                    .any(|word| description.contains(word))
            {
                detail = if configured_secret {
                    "Google meldet einen fehlenden client_secret, obwohl ein lokaler Wert mitgesendet wurde. Zugehörigkeit der Desktop-Konfiguration prüfen."
                } else {
                    "Google verlangt den zum Desktop-Client gehörenden client_secret. Die native Desktop-OAuth-Konfiguration fehlt. Sie gehört ausschließlich in die lokale Windows-Konfiguration, nicht in Web-Vorschau oder Projektdateien."
                };
            }
        }
    }
    Failure { message: format!("Google-Tokenaustausch der Desktop-Anmeldung abgewiesen (HTTP {status}, {code}). {detail}"),
        reauthorize: code == "invalid_grant" }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn message(status: u16, body: &[u8], configured_secret: bool) -> String {
        failure(status, body, configured_secret).message
    }
    #[test]
    fn token_errors_expose_only_allowlisted_codes_and_fixed_reasons() {
        for code in [
            "invalid_request",
            "invalid_client",
            "invalid_grant",
            "unauthorized_client",
            "invalid_scope",
            "redirect_uri_mismatch",
            "temporarily_unavailable",
            "server_error",
        ] {
            let bytes = serde_json::to_vec(&serde_json::json!({ "error": code,
                "error_description": "PRIVATE_CODE PRIVATE_TOKEN PRIVATE_VERIFIER PRIVATE_CLIENT_SECRET",
                "error_uri": "https://example.invalid/PRIVATE_URL", "access_token": "PRIVATE_ACCESS" })).unwrap();
            let result = message(400, &bytes, false);
            assert!(result.contains(code));
            assert!(result.contains("HTTP 400"));
            assert!(!result.contains("PRIVATE"));
            assert!(!result.contains("example.invalid"));
        }
        for bytes in [
            br#"{"error":"PRIVATE_TOKEN","error_description":"PRIVATE_CODE"}"#.as_slice(),
            b"PRIVATE_RESPONSE",
            br#"{"error":{"code":400,"message":"PRIVATE_RESPONSE"}}"#.as_slice(),
        ] {
            let result = message(400, bytes, false);
            assert!(result.contains("unbekannter OAuth-Fehler"));
            assert!(!result.contains("PRIVATE"));
        }
    }
    #[test]
    fn only_a_rejected_refresh_grant_should_start_a_new_browser_consent() {
        assert!(failure(400, br#"{"error":"invalid_grant"}"#, true).reauthorize);
        for bytes in [
            br#"{"error":"invalid_client"}"#.as_slice(),
            br#"{"error":"invalid_request"}"#.as_slice(),
            br#"{"error":"server_error"}"#.as_slice(),
            b"PRIVATE_RESPONSE",
        ] {
            assert!(!failure(400, bytes, true).reauthorize);
        }
        assert!(!Failure::from("Google ist nicht erreichbar.").reauthorize);
    }
    #[test]
    fn missing_native_client_parameter_is_classified_without_returning_description() {
        let bytes = br#"{"error":"invalid_request","error_description":"client_secret is missing. PRIVATE_ECHO"}"#;
        let missing = message(400, bytes, false);
        let present = message(400, bytes, true);
        assert!(missing.contains("Google verlangt"));
        assert!(missing.contains("native Desktop-OAuth-Konfiguration fehlt"));
        assert!(present.contains("mitgesendet"));
        assert!(!missing.contains("PRIVATE"));
        assert!(!present.contains("PRIVATE"));
    }
}
