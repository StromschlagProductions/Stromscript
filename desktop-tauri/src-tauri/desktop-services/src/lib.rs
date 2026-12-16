//! Narrow platform authorization/selection services. Document semantics and
//! Drive revisions, ETags, uploads and readback remain in the common editor.
mod client_config;
mod loopback;
mod protected;
mod token_error;
use base64::{engine::general_purpose::URL_SAFE_NO_PAD, Engine};
use protected::ProtectedStore;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::{
    collections::VecDeque,
    io::Read,
    path::PathBuf,
    sync::{
        atomic::{AtomicBool, Ordering},
        Arc, Mutex,
    },
    time::{Duration, Instant},
};
use token_error::Failure as TokenFailure;
use url::Url;
use zeroize::{Zeroize, ZeroizeOnDrop, Zeroizing};

const SCOPE: &str = "https://www.googleapis.com/auth/drive.file";
const TOKEN_URL: &str = "https://oauth2.googleapis.com/token";
const PICKER_PAGE: &str = "https://larseickstaedt.de/Stromscript/picker.html";

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Config {
    desktop_client_id: String,
    scope: String,
    picker_page: String,
}
impl Config {
    pub fn bundled() -> Result<Self, String> {
        let config: Self = serde_json::from_str(include_str!("../../../../shared/drive-v1.json"))
            .map_err(|_| "Desktop-Anmeldung ist nicht konfiguriert.")?;
        if !config
            .desktop_client_id
            .ends_with(".apps.googleusercontent.com")
            || config.desktop_client_id.len() > 256
            || !config
                .desktop_client_id
                .bytes()
                .all(|c| c.is_ascii_alphanumeric() || matches!(c, b'.' | b'-'))
            || config.scope != SCOPE
            || config.picker_page != PICKER_PAGE
        {
            return Err("Desktop-Anmeldung ist nicht gültig konfiguriert.".into());
        }
        Ok(config)
    }
}
#[derive(Serialize, Deserialize, Zeroize, ZeroizeOnDrop)]
struct Credential {
    refresh: String,
    account: String,
    scope: String,
}
impl Credential {
    fn valid(&self) -> bool {
        !self.refresh.is_empty()
            && self.refresh.len() <= 16_384
            && identifier(&self.account)
            && self.scope == SCOPE
    }
}
#[derive(Deserialize, Zeroize, ZeroizeOnDrop)]
struct Tokens {
    access_token: String,
    #[serde(default)]
    refresh_token: String,
    expires_in: u64,
    #[serde(default)]
    scope: String,
}
impl Tokens {
    fn validate(&self) -> Result<(), String> {
        if self.access_token.is_empty()
            || self.access_token.len() > 16_384
            || self.refresh_token.len() > 16_384
            || self.expires_in <= 30
            || self.expires_in > 86_400
            || !self.scope.split(' ').any(|scope| scope == SCOPE)
        {
            return Err("Google hat keine vollständige Drive-Dateiberechtigung bestätigt.".into());
        }
        Ok(())
    }
}
#[derive(Serialize, Zeroize, ZeroizeOnDrop)]
#[serde(rename_all = "camelCase")]
pub struct Candidate {
    pub authorization_id: String,
    #[serde(rename = "access_token")]
    pub access_token: String,
    #[serde(rename = "expires_in")]
    pub expires_in: u64,
    pub scope: String,
}
#[derive(Serialize)]
pub struct Acceptance {
    pub warning: Option<String>,
}

/// No Debug impl: transport errors and credentials must never be logged.
trait TokenTransport: Send + Sync {
    fn exchange(&self, form: &[(&str, &str)]) -> Result<Tokens, TokenFailure>;
}
struct GoogleTransport;
fn token_request<'a>(
    client: &reqwest::blocking::Client,
    form: &[(&'a str, &'a str)],
) -> reqwest::blocking::RequestBuilder {
    client.post(TOKEN_URL).form(form)
}
impl TokenTransport for GoogleTransport {
    fn exchange(&self, form: &[(&str, &str)]) -> Result<Tokens, TokenFailure> {
        let client = reqwest::blocking::Client::builder()
            .https_only(true)
            .redirect(reqwest::redirect::Policy::none())
            .timeout(Duration::from_secs(20))
            .build()
            .map_err(|_| "Google-Anmeldung konnte nicht vorbereitet werden.")?;
        let response = token_request(&client, form).send().map_err(|_| {
            "Google-Anmeldung ist momentan nicht erreichbar. Lokales Schreiben bleibt möglich."
        })?;
        let status = response.status();
        let mut bytes = Zeroizing::new(Vec::new());
        response
            .take(65_537)
            .read_to_end(&mut bytes)
            .map_err(|_| "Google-Anmeldung wurde unterbrochen.")?;
        if bytes.len() > 65_536 {
            return Err("Ungültige Google-Anmeldeantwort.".into());
        }
        if !status.is_success() {
            return Err(token_error::failure(
                status.as_u16(),
                &bytes,
                form.iter()
                    .any(|(key, value)| *key == "client_secret" && !value.is_empty()),
            ));
        }
        let tokens = serde_json::from_slice(&bytes)
            .map_err(|_| TokenFailure::from("Ungültige Google-Anmeldeantwort."));
        tokens
    }
}
pub struct Work {
    id: String,
    epoch: u64,
    cancelled: Arc<AtomicBool>,
}
impl Work {
    fn check(&self) -> Result<(), String> {
        if self.cancelled() {
            Err("Der ursprüngliche Desktop-Auftrag wurde beendet.".into())
        } else {
            Ok(())
        }
    }
    fn cancelled(&self) -> bool {
        self.cancelled.load(Ordering::Acquire)
    }
}
struct Pending {
    id: String,
    epoch: u64,
    credential: Credential,
    expected: String,
    warning: Option<String>,
    at: Instant,
}
#[derive(Default)]
struct State {
    active: Option<(String, Arc<AtomicBool>)>,
    cancelled: VecDeque<String>,
    epoch: u64,
    pending: Option<Pending>,
    accepted: Option<(String, String, Option<String>)>,
    account: Option<String>,
}
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ClientConfiguration {
    pub configured: bool,
    pub client_id: String,
    pub warning: Option<String>,
}
struct ClientState {
    secret: Zeroizing<String>,
    warning: Option<String>,
}
pub struct DesktopServices {
    config: Config,
    store: ProtectedStore,
    state: Mutex<State>,
    transport: Arc<dyn TokenTransport>,
    client: Mutex<ClientState>,
}
struct Active<'a>(&'a DesktopServices, &'a Work);
impl Drop for Active<'_> {
    fn drop(&mut self) {
        self.0.finish(self.1);
    }
}
impl DesktopServices {
    pub fn new(path: PathBuf) -> Result<Self, String> {
        let config = Config::bundled()?;
        let secret = match client_config::load_protected(
            &config.desktop_client_id,
            &path.with_file_name("desktop-client-v1.dpapi"),
        ) {
            Ok(Some(secret)) => Ok(secret),
            Ok(None) => client_config::load(
                &config.desktop_client_id,
                &path.with_file_name("desktop-oauth.json"),
                std::env::var_os("STROMSCRIPT_DESKTOP_OAUTH_CONFIG"),
                std::env::var_os("STROMSCRIPT_DESKTOP_OAUTH_CLIENT_SECRET"),
            ),
            Err(error) => Err(error),
        };
        let (secret, warning) = match secret {
            Ok(secret) => (secret, None),
            Err(error) => (Zeroizing::new(String::new()), Some(error)),
        };
        Ok(Self {
            config,
            store: ProtectedStore(path),
            state: Mutex::new(State::default()),
            transport: Arc::new(GoogleTransport),
            client: Mutex::new(ClientState { secret, warning }),
        })
    }
    fn exchange(&self, form: &[(&str, &str)]) -> Result<Tokens, TokenFailure> {
        let secret = self
            .client
            .lock()
            .map_err(|_| TokenFailure::from("Desktop-Konfiguration ist nicht verfügbar."))?
            .secret
            .clone();
        if secret.is_empty() {
            return Err(TokenFailure::from(
                "Desktop-Anmeldung bitte zuerst über die lokale Google-JSON einrichten.",
            ));
        }
        let mut form = form.to_vec();
        form.push(("client_secret", &secret));
        self.transport.exchange(&form)
    }
    pub fn configuration(&self) -> Result<ClientConfiguration, String> {
        let client = self
            .client
            .lock()
            .map_err(|_| "Desktop-Konfiguration ist nicht verfügbar.")?;
        Ok(ClientConfiguration {
            configured: !client.secret.is_empty(),
            client_id: self.config.desktop_client_id.clone(),
            warning: client.warning.clone(),
        })
    }
    /// The caller supplies only a native chooser, never a renderer-selected path.
    /// One active native work owns chooser, validation and the atomic local write.
    pub fn configure(
        &self,
        work: Work,
        choose: impl FnOnce() -> Option<PathBuf>,
    ) -> Result<Option<ClientConfiguration>, String> {
        let _active = Active(self, &work);
        work.check()?;
        let path = self.store.0.with_file_name("desktop-client-v1.dpapi");
        let expected = client_config::snapshot(&path).map(|(_, version)| version);
        let Some(chosen) = choose() else {
            return Ok(None);
        };
        work.check()?;
        let secret = client_config::read_installed(&chosen, &self.config.desktop_client_id)?;
        work.check()?;
        // Serialize the short local commit against cancellation/disconnect. No
        // lock is held during the chooser or file parsing; no account activates.
        let state = self
            .state
            .lock()
            .map_err(|_| "Desktop-Anmeldedienst nicht verfügbar.")?;
        work.check()?;
        if state.epoch != work.epoch {
            return Err("Desktop-Einrichtung wurde inzwischen beendet.".into());
        }
        let persisted = expected.and_then(|expected| {
            client_config::save_protected(&self.config.desktop_client_id, &path, &secret, &expected)
        });
        let warning = persisted.err().map(|_| "Desktop-Konfiguration nur für diese Sitzung aktiv: Die geschützte Ablage ist nicht verfügbar oder wurde inzwischen geändert. Vorhandene Daten bleiben erhalten; nach Neustart erneut einrichten.".to_string());
        let mut client = self
            .client
            .lock()
            .map_err(|_| "Desktop-Konfiguration ist nicht verfügbar.")?;
        client.secret = secret;
        client.warning = warning;
        drop(client);
        drop(state);
        self.configuration().map(Some)
    }
    pub fn begin(&self, id: &str) -> Result<Work, String> {
        if !identifier(id) {
            return Err("Ungültige Desktop-Auftragskennung.".into());
        }
        let mut state = self
            .state
            .lock()
            .map_err(|_| "Desktop-Anmeldedienst nicht verfügbar.")?;
        if state.active.is_some() {
            return Err("Der vorherige Desktop-Auftrag wird noch beendet. Bitte kurz warten und erneut versuchen.".into());
        }
        if state.cancelled.iter().any(|old| old == id) {
            return Err("Desktop-Auftrag wurde bereits beendet.".into());
        }
        state.pending = None;
        let cancelled = Arc::new(AtomicBool::new(false));
        state.active = Some((id.into(), cancelled.clone()));
        Ok(Work {
            id: id.into(),
            epoch: state.epoch,
            cancelled,
        })
    }
    pub fn cancel(&self, id: &str) {
        if !identifier(id) {
            return;
        }
        if let Ok(mut state) = self.state.lock() {
            if let Some((active, flag)) = &state.active {
                if active == id {
                    flag.store(true, Ordering::Release);
                }
            }
            if state
                .pending
                .as_ref()
                .is_some_and(|pending| pending.id == id)
            {
                state.pending = None;
            }
            if !state.cancelled.iter().any(|old| old == id) {
                state.cancelled.push_back(id.into());
            }
            while state.cancelled.len() > 128 {
                state.cancelled.pop_front();
            }
        }
    }
    fn finish(&self, work: &Work) {
        if let Ok(mut state) = self.state.lock() {
            if state.active.as_ref().is_some_and(|(id, _)| id == &work.id) {
                state.active = None;
            }
        }
    }
    pub fn authorize(&self, work: Work, select_account: bool) -> Result<Candidate, String> {
        let _active = Active(self, &work);
        self.authorize_with(&work, select_account, loopback::system_browser)
    }
    /// Reuse an existing protected grant without ever opening the browser.
    /// A missing/expired grant requires a later explicit user login.
    pub fn restore(&self, work: Work) -> Result<Candidate, String> {
        let _active = Active(self, &work);
        self.authorize_with(&work, false, |_| Err("Bitte erneut mit Google anmelden; die lokale Fassung bleibt erhalten.".into()))
    }
    fn authorize_with(
        &self,
        work: &Work,
        select_account: bool,
        open: impl FnOnce(&Url) -> Result<(), String>,
    ) -> Result<Candidate, String> {
        work.check()?;
        if !self.configuration()?.configured {
            return Err(
                "Desktop-Anmeldung bitte zuerst über die lokale Google-JSON einrichten.".into(),
            );
        }
        let snapshot = self.store.snapshot()?;
        work.check()?;
        let mut account = String::new();
        let mut refresh = Zeroizing::new(String::new());
        let mut tokens = None;
        if !select_account {
            if let Some(credential) = &snapshot.credential {
                let result = self.exchange(&[
                    ("client_id", &self.config.desktop_client_id),
                    ("grant_type", "refresh_token"),
                    ("refresh_token", &credential.refresh),
                ]);
                work.check()?;
                match result {
                    Ok(mut result) => {
                        if result.scope.is_empty() {
                            result.scope = credential.scope.clone();
                        }
                        result.validate()?;
                        account = credential.account.clone();
                        *refresh = credential.refresh.clone();
                        tokens = Some(result);
                    }
                    Err(error) if error.reauthorize => {}
                    Err(error) => return Err(error.into()),
                }
            }
        }
        work.check()?;
        if tokens.is_none() {
            let receiver = loopback::Receiver::bind("/oauth2/callback")?;
            let state = nonce()?;
            let verifier = Zeroizing::new(nonce()?);
            let challenge = URL_SAFE_NO_PAD.encode(Sha256::digest(verifier.as_bytes()));
            let mut url = Url::parse("https://accounts.google.com/o/oauth2/v2/auth")
                .map_err(|_| "Ungültige Google-Anmeldeadresse.")?;
            url.query_pairs_mut().extend_pairs([
                ("client_id", self.config.desktop_client_id.as_str()),
                ("redirect_uri", receiver.redirect.as_str()),
                ("response_type", "code"),
                ("scope", self.config.scope.as_str()),
                ("access_type", "offline"),
                ("prompt", "consent select_account"),
                ("state", state.as_str()),
                ("code_challenge", challenge.as_str()),
                ("code_challenge_method", "S256"),
                ("include_granted_scopes", "false"),
            ]);
            open(&url)?;
            let code = Zeroizing::new(
                match receiver.receive(work, &state, None, Duration::from_secs(180))? {
                    loopback::Callback::Code(code) => code,
                    _ => return Err("Google-Anmeldung wurde abgebrochen.".into()),
                },
            );
            work.check()?;
            let response = self.exchange(&[
                ("client_id", &self.config.desktop_client_id),
                ("grant_type", "authorization_code"),
                ("code", &code),
                ("code_verifier", &verifier),
                ("redirect_uri", &receiver.redirect),
            ]);
            work.check()?;
            tokens = Some(response?);
        }
        let mut tokens = tokens.ok_or("Google-Anmeldung wurde nicht bestätigt.")?;
        tokens.validate()?;
        if !tokens.refresh_token.is_empty() {
            *refresh = std::mem::take(&mut tokens.refresh_token);
        }
        work.check()?;
        let mut state = self
            .state
            .lock()
            .map_err(|_| "Desktop-Anmeldedienst nicht verfügbar.")?;
        work.check()?;
        if state.epoch != work.epoch {
            return Err("Desktop-Anmeldung wurde inzwischen beendet.".into());
        }
        // Refresh bytes stay native until shared account verification accepts.
        state.pending = Some(Pending {
            id: work.id.clone(),
            epoch: work.epoch,
            credential: Credential {
                refresh: std::mem::take(&mut *refresh),
                account,
                scope: SCOPE.into(),
            },
            expected: snapshot.version,
            warning: snapshot.warning,
            at: Instant::now(),
        });
        Ok(Candidate {
            authorization_id: work.id.clone(),
            access_token: std::mem::take(&mut tokens.access_token),
            expires_in: tokens.expires_in,
            scope: std::mem::take(&mut tokens.scope),
        })
    }
    pub fn accept(&self, id: &str, account: &str) -> Result<Acceptance, String> {
        if !identifier(id) || !identifier(account) {
            return Err("Ungültige Kontobestätigung.".into());
        }
        let mut state = self
            .state
            .lock()
            .map_err(|_| "Desktop-Anmeldedienst nicht verfügbar.")?;
        if let Some((old_id, old_account, warning)) = &state.accepted {
            if old_id == id && old_account == account {
                return Ok(Acceptance {
                    warning: warning.clone(),
                });
            }
        }
        let pending = state
            .pending
            .as_ref()
            .ok_or("Desktop-Anmeldung ist nicht mehr aktuell.")?;
        if pending.id != id
            || pending.epoch != state.epoch
            || pending.at.elapsed() > Duration::from_secs(120)
            || (!pending.credential.account.is_empty() && pending.credential.account != account)
        {
            return Err(
                "Desktop-Konto wurde inzwischen geändert oder die Bestätigung ist abgelaufen."
                    .into(),
            );
        }
        let mut pending = state.pending.take().unwrap();
        pending.credential.account = account.into();
        let warning = if pending.warning.is_some() {
            pending.warning
        } else if pending.credential.refresh.is_empty() {
            Some(
                "Google hat keine erneuerbare Anmeldung erteilt; Verbindung nur für diese Sitzung."
                    .into(),
            )
        } else {
            self.store
                .save(&pending.credential, &pending.expected)
                .err()
        };
        state.account = Some(account.into());
        state.accepted = Some((id.into(), account.into(), warning.clone()));
        Ok(Acceptance { warning })
    }
    pub fn disconnect(&self) -> Result<(), String> {
        let mut state = self
            .state
            .lock()
            .map_err(|_| "Desktop-Anmeldedienst nicht verfügbar.")?;
        if let Some((_, flag)) = &state.active {
            flag.store(true, Ordering::Release);
        }
        state.epoch += 1;
        state.pending = None;
        state.accepted = None;
        state.account = None;
        self.store.clear()
    }
    pub fn pick_folder(&self, work: Work, account: &str) -> Result<Option<String>, String> {
        let _active = Active(self, &work);
        self.pick_with(&work, account, loopback::system_browser)
    }
    fn pick_with(
        &self,
        work: &Work,
        account: &str,
        open: impl FnOnce(&Url) -> Result<(), String>,
    ) -> Result<Option<String>, String> {
        work.check()?;
        if !identifier(account)
            || self
                .state
                .lock()
                .map_err(|_| "Desktop-Anmeldedienst nicht verfügbar.")?
                .account
                .as_deref()
                != Some(account)
        {
            return Err("Bitte zuerst das aktuelle Google-Konto verbinden.".into());
        }
        let receiver = loopback::Receiver::bind("/drive-folder/callback")?;
        let state = nonce()?;
        let mut url = Url::parse(&self.config.picker_page)
            .map_err(|_| "Ordnerauswahl ist nicht konfiguriert.")?;
        let fragment = url::form_urlencoded::Serializer::new(String::new())
            .extend_pairs([
                ("callback", receiver.redirect.as_str()),
                ("state", state.as_str()),
                ("account", account),
            ])
            .finish();
        url.set_fragment(Some(&fragment));
        open(&url)?;
        let value = receiver.receive(work, &state, Some(account), Duration::from_secs(300))?;
        work.check()?;
        if self
            .state
            .lock()
            .map_err(|_| "Desktop-Anmeldedienst nicht verfügbar.")?
            .epoch
            != work.epoch
        {
            return Err("Ordnerauswahl wurde beendet.".into());
        }
        match value {
            loopback::Callback::Folder(folder) => Ok(Some(folder)),
            loopback::Callback::Cancelled => Ok(None),
            _ => Err("Ungültige Ordnerauswahl.".into()),
        }
    }
}
fn identifier(value: &str) -> bool {
    !value.is_empty()
        && value.len() <= 256
        && value
            .bytes()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, b'-' | b'_'))
}
fn nonce() -> Result<String, String> {
    let mut bytes = [0; 32];
    getrandom::fill(&mut bytes).map_err(|_| "Sicherer Anmeldezufall ist nicht verfügbar.")?;
    Ok(URL_SAFE_NO_PAD.encode(bytes))
}

#[cfg(test)]
mod tests;
