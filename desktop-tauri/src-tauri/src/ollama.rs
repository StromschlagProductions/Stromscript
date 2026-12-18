use serde::{Deserialize, Serialize};
use std::{collections::HashMap, io::Write, path::PathBuf, process::{Child, Command, Stdio}, sync::{Arc, atomic::{AtomicBool, Ordering}}};
use tauri::Manager;

#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Settings {
    pub mode: String,
    pub endpoint: String,
    pub model: String,
    pub executable: String,
    pub machine: String,
}

pub struct Ollama {
    pub settings: std::sync::Mutex<Settings>,
    pub child: std::sync::Mutex<Option<Child>>,
    pub closing: AtomicBool,
    pub loaded: AtomicBool,
    pub owns_load: AtomicBool,
    pub cancelled: tokio::sync::Notify,
    pub start_lock: tokio::sync::Mutex<()>,
    pub load_lock: tokio::sync::Mutex<()>,
    pub client: reqwest::Client,
    pub path: PathBuf,
    pub last_error: std::sync::Mutex<Option<String>>,
    pub requests: std::sync::Mutex<HashMap<String, Arc<RequestCancel>>>,
}

pub struct RequestCancel { cancelled: AtomicBool, notify: tokio::sync::Notify }
impl RequestCancel { fn new() -> Self { Self { cancelled: AtomicBool::new(false), notify: tokio::sync::Notify::new() } } }
struct RequestGuard { service: Arc<Ollama>, id: String }
impl Drop for RequestGuard { fn drop(&mut self) { self.service.requests.lock().unwrap().remove(&self.id); } }

fn machine() -> String {
    format!("{}:{}", std::env::var("COMPUTERNAME").unwrap_or_default(), std::env::var("USERNAME").unwrap_or_default())
}

fn default_settings() -> Settings {
    Settings { mode: "off".into(), endpoint: "http://127.0.0.1:11434".into(), model: String::new(), executable: String::new(), machine: machine() }
}

impl Ollama {
    pub fn new(path: PathBuf) -> Self {
        let mut settings: Settings = std::fs::read(&path).ok().and_then(|b| serde_json::from_slice(&b).ok()).unwrap_or_else(default_settings);
        if settings.machine != machine() { settings = default_settings(); }
        Self { settings: settings.into(), child: std::sync::Mutex::new(None), closing: AtomicBool::new(false), loaded: AtomicBool::new(false), owns_load: AtomicBool::new(false), cancelled: tokio::sync::Notify::new(), start_lock: tokio::sync::Mutex::new(()), load_lock: tokio::sync::Mutex::new(()), client: reqwest::Client::builder().timeout(std::time::Duration::from_secs(120)).build().unwrap(), path, last_error: std::sync::Mutex::new(None), requests: std::sync::Mutex::new(HashMap::new()) }
    }
    fn save(&self, settings: Settings) -> Result<(), String> {
        if !["off", "onDemand", "automatic"].contains(&settings.mode.as_str()) { return Err("Unbekannte KI-Betriebsart".into()); }
        let endpoint = reqwest::Url::parse(&settings.endpoint).map_err(|_| "Ungültiger Ollama-Endpunkt".to_string())?;
        if endpoint.scheme() != "http" || !["127.0.0.1", "localhost"].contains(&endpoint.host_str().unwrap_or("")) ||
            !endpoint.username().is_empty() || endpoint.password().is_some() || endpoint.port().is_none() ||
            endpoint.path() != "/" || endpoint.query().is_some() || endpoint.fragment().is_some() {
            return Err("Nur ein lokaler Ollama-Endpunkt ohne Zusatzpfad ist erlaubt".into());
        }
        if settings.mode == "automatic" && settings.model.trim().is_empty() { return Err("Für Automatisch ein lokal verfügbares Modell wählen".into()); }
        if self.loaded.load(Ordering::SeqCst) || self.child.lock().unwrap().is_some() {
            let current = self.settings.lock().unwrap();
            if current.mode != settings.mode || current.model != settings.model || current.endpoint != settings.endpoint || current.executable != settings.executable {
                return Err("KI-Einstellung nach dem Beenden und erneuten Öffnen ändern".into());
            }
        }
        let mut settings = settings;
        settings.machine = machine();
        if let Some(parent) = self.path.parent() { std::fs::create_dir_all(parent).map_err(|e| e.to_string())?; }
        std::fs::write(&self.path, serde_json::to_vec(&settings).map_err(|e| e.to_string())?).map_err(|e| e.to_string())?;
        *self.settings.lock().unwrap() = settings;
        *self.last_error.lock().unwrap() = None;
        Ok(())
    }
    fn record(&self, message: &str) {
        if let Some(parent) = self.path.parent() { let _ = std::fs::create_dir_all(parent); }
        if let Ok(mut file) = std::fs::OpenOptions::new().create(true).append(true).open(self.path.with_extension("cleanup.log")) {
            let _ = writeln!(file, "{:?}: {}", std::time::SystemTime::now(), message);
        }
        eprintln!("STROMSCRIPT Ollama: {message}");
    }
    fn executable(settings: &Settings) -> String {
        if !settings.executable.is_empty() { return settings.executable.clone(); }
        if let Ok(local) = std::env::var("LOCALAPPDATA") {
            let candidate = PathBuf::from(local).join("Programs/Ollama/ollama.exe");
            if candidate.exists() { return candidate.to_string_lossy().into_owned(); }
        }
        "ollama".into()
    }
    fn installed(settings: &Settings) -> bool {
        let exe = Self::executable(settings);
        if PathBuf::from(&exe).is_file() { return true; }
        std::env::split_paths(&std::env::var_os("PATH").unwrap_or_default()).any(|p| p.join("ollama.exe").is_file())
    }
    async fn reachable(&self, endpoint: &str) -> bool {
        self.client.get(format!("{endpoint}/api/version")).timeout(std::time::Duration::from_secs(2)).send().await.map(|r| r.status().is_success()).unwrap_or(false)
    }
    pub async fn prepare(&self) -> Result<(), String> {
        let _guard = self.start_lock.lock().await;
        if self.closing.load(Ordering::SeqCst) { return Err("STROMSCRIPT wird beendet".into()); }
        let settings = self.settings.lock().unwrap().clone();
        if settings.mode == "off" { return Err("Lokale KI ist ausgeschaltet".into()); }
        if self.reachable(&settings.endpoint).await { return Ok(()); }
        let executable = Self::executable(&settings);
        let child = Command::new(executable).arg("serve").stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null()).spawn().map_err(|e| format!("Ollama konnte nicht gestartet werden: {e}"))?;
        *self.child.lock().unwrap() = Some(child);
        for _ in 0..30 {
            if self.closing.load(Ordering::SeqCst) { return Err("Start abgebrochen".into()); }
            if self.reachable(&settings.endpoint).await {
                let mut owned = self.child.lock().unwrap();
                if owned.as_mut().is_some_and(|child| matches!(child.try_wait(), Ok(Some(_)))) { owned.take(); }
                return Ok(());
            }
            tokio::time::sleep(std::time::Duration::from_millis(200)).await;
        }
        Err("Ollama antwortet nach dem Start nicht".into())
    }
    pub async fn warm(&self) -> Result<(), String> {
        self.prepare().await?;
        let _guard = self.load_lock.lock().await;
        if self.closing.load(Ordering::SeqCst) { return Err("Modellladen abgebrochen".into()); }
        if self.loaded.load(Ordering::SeqCst) { return Ok(()); }
        let settings = self.settings.lock().unwrap().clone();
        if settings.model.is_empty() { return Err("Kein lokales Modell ausgewählt".into()); }
        let tags: serde_json::Value = self.client.get(format!("{}/api/tags", settings.endpoint)).send().await.map_err(|e| e.to_string())?.json().await.map_err(|e| e.to_string())?;
        let installed = tags["models"].as_array().is_some_and(|models| models.iter().any(|m| m["name"] == settings.model));
        if !installed { return Err("Das gewählte Modell ist lokal nicht installiert".into()); }
        if self.closing.load(Ordering::SeqCst) { return Err("Modellladen abgebrochen".into()); }
        let absent_before = match self.client.get(format!("{}/api/ps", settings.endpoint)).timeout(std::time::Duration::from_secs(2)).send().await {
            Ok(response) => response.json::<serde_json::Value>().await.ok().and_then(|data| data["models"].as_array().map(|models| !models.iter().any(|m| m["name"] == settings.model))).unwrap_or(false),
            Err(_) => false,
        };
        let request = self.client.post(format!("{}/api/generate", settings.endpoint))
            .json(&serde_json::json!({"model": settings.model, "prompt": "", "stream": false, "think": false, "keep_alive": "5m"}))
            .send();
        let response = tokio::select! {
            result = request => result.map_err(|e| e.to_string())?,
            _ = self.cancelled.notified() => return Err("Modellladen abgebrochen".into()),
        };
        if !response.status().is_success() { return Err(format!("Modellladen: HTTP {}", response.status())); }
        if self.closing.load(Ordering::SeqCst) { return Err("Modellladen abgebrochen".into()); }
        self.owns_load.store(absent_before, Ordering::SeqCst);
        self.loaded.store(true, Ordering::SeqCst);
        *self.last_error.lock().unwrap() = None;
        Ok(())
    }
    pub async fn shutdown(&self) {
        if self.closing.swap(true, Ordering::SeqCst) { return; }
        self.cancelled.notify_waiters();
        let owned = self.child.lock().unwrap().is_some();
        let settings = self.settings.lock().unwrap().clone();
        // A service found before this app started may belong to another application.
        if self.loaded.load(Ordering::SeqCst) && (owned || self.owns_load.load(Ordering::SeqCst)) && !settings.model.is_empty() {
            let result = self.client.post(format!("{}/api/generate", settings.endpoint))
                .json(&serde_json::json!({"model": settings.model, "prompt": "", "stream": false, "keep_alive": 0}))
                .timeout(std::time::Duration::from_secs(3)).send().await;
            match result {
                Ok(response) if response.status().is_success() => {},
                Ok(response) => self.record(&format!("Modellfreigabe HTTP {}", response.status())),
                Err(error) => self.record(&format!("Modellfreigabe fehlgeschlagen: {error}")),
            }
        }
        let (others, still_loaded) = match self.client.get(format!("{}/api/ps", settings.endpoint)).timeout(std::time::Duration::from_secs(2)).send().await {
            Ok(response) => match response.json::<serde_json::Value>().await {
                Ok(data) => data["models"].as_array().map(|models| (models.iter().any(|m| m["name"] != settings.model), models.iter().any(|m| m["name"] == settings.model))).unwrap_or((true, false)),
                Err(_) => (true, false),
            },
            Err(_) => (self.reachable(&settings.endpoint).await, false),
        };
        if still_loaded && (owned || self.owns_load.load(Ordering::SeqCst)) { self.record("Modell nach Freigabe weiterhin geladen"); }
        let owned_child = { self.child.lock().unwrap().take() };
        if let Some(mut child) = owned_child {
            if others { self.record("Dienststatus unsicher oder fremdes Modell geladen; eigener Dienst bleibt zum Schutz anderer Nutzer aktiv"); return; }
            #[cfg(windows)]
            {
                let mut command = tokio::process::Command::new("taskkill");
                command.args(["/PID", &child.id().to_string(), "/T", "/F"]);
                let result = tokio::time::timeout(std::time::Duration::from_secs(5), command.output()).await;
                match result {
                    Ok(Ok(output)) if output.status.success() => {},
                    Ok(Ok(output)) => self.record(&format!("Prozessbaum konnte nicht beendet werden: {}", output.status)),
                    Ok(Err(error)) => self.record(&format!("Prozessbaum konnte nicht beendet werden: {error}")),
                    Err(_) => self.record("Prozessbaum-Stopp nach fünf Sekunden abgebrochen"),
                }
            }
            let stopped = match child.try_wait() {
                Ok(Some(_)) => true,
                Ok(None) => match child.kill() { Ok(()) => true, Err(error) => { self.record(&format!("Dienst-Stopp fehlgeschlagen: {error}")); false } },
                Err(error) => { self.record(&format!("Dienststatus nicht prüfbar: {error}")); false },
            };
            if stopped { if let Err(error) = child.wait() { self.record(&format!("Dienst-Warten fehlgeschlagen: {error}")); } }
            if self.reachable(&settings.endpoint).await { self.record("Dienst nach dem Beenden weiter erreichbar; Eigentümerschaft und Fremdnutzung prüfen"); }
        }
    }
}

impl Drop for Ollama {
    fn drop(&mut self) {
        if let Ok(mut guard) = self.child.lock() {
            if let Some(mut child) = guard.take() { let _ = child.kill(); let _ = child.wait(); }
        }
    }
}

#[tauri::command]
pub async fn native_ollama_shutdown(app: tauri::AppHandle) { app.state::<Arc<Ollama>>().shutdown().await }

#[tauri::command]
pub fn native_ollama_cancel(app: tauri::AppHandle, request_id: String) {
    if let Some(request) = app.state::<Arc<Ollama>>().requests.lock().unwrap().get(&request_id) {
        request.cancelled.store(true, Ordering::SeqCst);
        request.notify.notify_waiters();
    }
}

#[tauri::command]
pub async fn native_ollama_status(app: tauri::AppHandle) -> serde_json::Value {
    let service = app.state::<Arc<Ollama>>();
    let settings = service.settings.lock().unwrap().clone();
    let status = if settings.mode == "off" { "off" } else if service.loaded.load(Ordering::SeqCst) { "ready" }
        else if service.reachable(&settings.endpoint).await { "available" }
        else if Ollama::installed(&settings) { "unreachable" } else { "missing" };
    serde_json::json!({"status": status, "error": service.last_error.lock().unwrap().clone()})
}

#[tauri::command]
pub fn native_ollama_settings(app: tauri::AppHandle) -> Settings { app.state::<Arc<Ollama>>().settings.lock().unwrap().clone() }

#[tauri::command]
pub fn native_ollama_configure(app: tauri::AppHandle, settings: Settings) -> Result<(), String> { app.state::<Arc<Ollama>>().save(settings) }

#[tauri::command]
pub async fn native_ollama_prepare(app: tauri::AppHandle) -> Result<(), String> { app.state::<Arc<Ollama>>().warm().await }

#[tauri::command]
pub async fn native_ollama_generate(app: tauri::AppHandle, prompt: String, request_id: String) -> Result<String, String> {
    let service = app.state::<Arc<Ollama>>().inner().clone();
    let request_cancel = Arc::new(RequestCancel::new());
    {
        let mut requests = service.requests.lock().unwrap();
        if requests.contains_key(&request_id) { return Err("Anfragekennung bereits in Gebrauch".into()); }
        requests.insert(request_id.clone(), request_cancel.clone());
    }
    let _guard = RequestGuard { service: service.clone(), id: request_id };
    tokio::select! {
        result = service.warm() => result?,
        _ = request_cancel.notify.notified() => return Err("Anfrage abgebrochen".into()),
    }
    if service.closing.load(Ordering::SeqCst) || request_cancel.cancelled.load(Ordering::SeqCst) { return Err("Anfrage abgebrochen".into()); }
    let settings = service.settings.lock().unwrap().clone();
    if settings.model.is_empty() { return Err("Kein lokales Modell ausgewählt".into()); }
    let request = service.client.post(format!("{}/api/generate", settings.endpoint))
        .json(&serde_json::json!({"model": settings.model, "prompt": prompt, "stream": false, "think": false, "keep_alive": "5m"}))
        .send();
    let response = tokio::select! {
        result = request => result.map_err(|e| e.to_string())?,
        _ = service.cancelled.notified() => return Err("Antwort abgebrochen".into()),
        _ = request_cancel.notify.notified() => return Err("Antwort abgebrochen".into()),
    };
    if !response.status().is_success() { return Err(format!("Ollama: HTTP {}", response.status())); }
    let data: serde_json::Value = response.json().await.map_err(|e| e.to_string())?;
    if service.closing.load(Ordering::SeqCst) || request_cancel.cancelled.load(Ordering::SeqCst) { return Err("Antwort abgebrochen".into()); }
    data["response"].as_str().map(str::to_owned).ok_or_else(|| "Ollama lieferte keine Antwort".into())
}
