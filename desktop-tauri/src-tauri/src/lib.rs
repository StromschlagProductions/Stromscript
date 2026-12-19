//! Kleine, getrennte native Schnittstelle des Prototyps.
//!
//! Der Web-Editor bleibt unverändert die einzige Implementierung von Eingabe,
//! Formatierung, Analyse und Seitenumbruch. Native Befehle gibt es nur für
//! Dateien und feste Systembrowser-Anmeldung/Ordnerauswahl. Es gibt weder ein
//! Shell- noch ein allgemeines Dateisystem-/Opener-Plugin.

mod output_fonts;
use serde::Serialize;
use std::path::{Path, PathBuf};
use store::folders::FolderGrants;
use store::grants::{FileGrants, Target};
use stromscript_desktop_services::DesktopServices;
use stromscript_filestore as store;
use tauri::ipc::{InvokeBody, Request};
use tauri::Manager as _;
use tauri_plugin_dialog::DialogExt;

/// Nur für automatische Prüfungen: `STROMSCRIPT_TEST_DIALOGS` nennt eine JSON-Datei
/// mit einer Liste von Pfaden (oder null für „Abbrechen“). Jeder Dateidialog
/// nimmt den nächsten Eintrag, statt ein Fenster zu öffnen. Ist die Variable
/// nicht gesetzt, erscheinen immer die echten Windows-Dialoge.
struct ScriptedDialogs(Option<PathBuf>);

impl ScriptedDialogs {
    fn from_env() -> Self {
        Self(std::env::var_os("STROMSCRIPT_TEST_DIALOGS").map(PathBuf::from))
    }
    fn active(&self) -> bool {
        self.0.is_some()
    }
    fn next(&self) -> Option<Option<PathBuf>> {
        let file = self.0.as_ref()?;
        let mut list: Vec<Option<String>> = std::fs::read_to_string(file)
            .ok()
            .and_then(|v| serde_json::from_str(&v).ok())
            .unwrap_or_default();
        let first = if list.is_empty() {
            None
        } else {
            list.remove(0)
        };
        let _ = std::fs::write(file, serde_json::to_string(&list).unwrap_or_default());
        Some(first.map(PathBuf::from))
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Opened {
    #[serde(flatten)]
    target: Target,
    text: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Saved {
    path: String,
    bytes: usize,
    backup: Option<String>,
    version: String,
    commit: String,
    warning: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Backup {
    id: String,
    bytes: u64,
    at_ms: f64,
}

fn text(e: std::io::Error) -> String {
    use std::io::ErrorKind::*;
    match e.kind() {
        NotFound => "Datei oder Ordner wurde nicht gefunden.".into(),
        PermissionDenied => "Zugriff verweigert (Datei schreibgeschützt oder in Benutzung).".into(),
        _ => e.to_string(),
    }
}

fn header(request: &Request<'_>, name: &str) -> Result<String, String> {
    let raw = request
        .headers()
        .get(name)
        .and_then(|v| v.to_str().ok())
        .ok_or_else(|| format!("Kopfzeile {name} fehlt."))?;
    // Der Web-Editor kodiert Pfade und Namen mit encodeURIComponent.
    let mut out = Vec::with_capacity(raw.len());
    let b = raw.as_bytes();
    let mut i = 0;
    while i < b.len() {
        if b[i] == b'%' && i + 2 < b.len() {
            let h = std::str::from_utf8(&b[i + 1..i + 3]).map_err(|e| e.to_string())?;
            out.push(u8::from_str_radix(h, 16).map_err(|e| e.to_string())?);
            i += 3;
        } else {
            out.push(b[i]);
            i += 1;
        }
    }
    String::from_utf8(out).map_err(|e| e.to_string())
}

fn body(request: &Request<'_>) -> Result<Vec<u8>, String> {
    match request.body() {
        InvokeBody::Raw(bytes) => Ok(bytes.clone()),
        InvokeBody::Json(_) => Err("Rohdaten erwartet.".into()),
    }
}

fn with_extension(mut path: PathBuf, extension: &str) -> PathBuf {
    if path.extension().is_none() {
        path.set_extension(extension);
    }
    path
}

#[tauri::command]
async fn native_info(app: tauri::AppHandle) -> serde_json::Value {
    serde_json::json!({
        "version": app.package_info().version.to_string(),
        "keepBackups": store::KEEP_BACKUPS,
        "scriptedDialogs": app.state::<ScriptedDialogs>().active(),
    })
}

#[tauri::command]
async fn native_open(app: tauri::AppHandle) -> Result<Option<Opened>, String> {
    let chosen = match app.state::<ScriptedDialogs>().next() {
        Some(scripted) => scripted,
        None => app
            .dialog()
            .file()
            .set_title("STROMSCRIPT-Projekt öffnen")
            .add_filter("STROMSCRIPT-Projekt", &["stromscript"])
            .blocking_pick_file()
            .and_then(|p| p.into_path().ok()),
    };
    let Some(path) = chosen else { return Ok(None) };
    let (text_, version) = store::read_project_version(&path).map_err(text)?;
    let target = app
        .state::<FileGrants>()
        .issue(&path, true, Some(version))
        .map_err(text)?;
    Ok(Some(Opened {
        target,
        text: text_,
    }))
}

/// Wählt ein Speicherziel für „Speichern unter“. Schreibt noch nichts.
#[tauri::command]
async fn native_choose_save(
    app: tauri::AppHandle,
    suggested: String,
    kind: String,
) -> Result<Option<Target>, String> {
    let (title, label, ext) = match kind.as_str() {
        "project" => ("Speichern unter", "STROMSCRIPT-Projekt", "stromscript"),
        "copy" => (
            "Projektkopie speichern",
            "STROMSCRIPT-Projekt",
            "stromscript",
        ),
        "pdf" => ("PDF speichern", "PDF", "pdf"),
        "fountain" => ("Fountain speichern", "Fountain", "fountain"),
        "csv" => ("Tabelle speichern", "CSV", "csv"),
        _ => ("Datei speichern", "Datei", ""),
    };
    let chosen = match app.state::<ScriptedDialogs>().next() {
        Some(scripted) => scripted,
        None => {
            let mut dialog = app
                .dialog()
                .file()
                .set_title(title)
                .set_file_name(&suggested);
            if !ext.is_empty() {
                dialog = dialog.add_filter(label, &[ext]);
            }
            dialog.blocking_save_file().and_then(|p| p.into_path().ok())
        }
    };
    chosen
        .map(|p| {
            let p = if ext.is_empty() {
                p
            } else {
                with_extension(p, ext)
            };
            app.state::<FileGrants>()
                .issue(&p, kind == "project", None)
                .map_err(text)
        })
        .transpose()
}

async fn write_granted(
    app: tauri::AppHandle,
    bytes: Vec<u8>,
    grant: String,
    expected: String,
    commit: String,
    project: bool,
) -> Result<Saved, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let service = app.state::<FileGrants>();
        let path = service.resolve(&grant, project).map_err(text)?;
        let report = service
            .write(&grant, &bytes, &expected, &commit, project)
            .map_err(text)?;
        Ok(Saved {
            path: path.to_string_lossy().into_owned(),
            bytes: report.bytes,
            backup: report.backup,
            version: report.version,
            warning: report.warning,
            commit,
        })
    })
    .await
    .map_err(|error| error.to_string())?
}

/// No renderer path is accepted: the native dialog issued this capability.
#[tauri::command]
async fn native_write(app: tauri::AppHandle, request: Request<'_>) -> Result<Saved, String> {
    let grant = header(&request, "x-grant")?;
    let expected = header(&request, "x-expected")?;
    let commit = header(&request, "x-commit")?;
    let bytes = body(&request)?;
    drop(request);
    write_granted(app, bytes, grant, expected, commit, true).await
}

/// Exporte (PDF, Fountain, CSV, Kopie): Zielpfad kam aus `native_choose_save`.
#[tauri::command]
async fn native_write_export(app: tauri::AppHandle, request: Request<'_>) -> Result<Saved, String> {
    let grant = header(&request, "x-grant")?;
    let expected = header(&request, "x-expected")?;
    let commit = header(&request, "x-commit")?;
    let bytes = body(&request)?;
    drop(request);
    write_granted(app, bytes, grant, expected, commit, false).await
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Folder {
    grant: String,
    path: String,
}

/// I25: Zielordner der Sammelausgabe. Nur der native Dialog gibt einen Ordner frei.
#[tauri::command]
async fn native_choose_folder(app: tauri::AppHandle, title: String) -> Result<Option<Folder>, String> {
    let chosen = match app.state::<ScriptedDialogs>().next() {
        Some(scripted) => scripted,
        None => app
            .dialog()
            .file()
            .set_title(if title.trim().is_empty() { "Zielordner wählen" } else { title.as_str() })
            .blocking_pick_folder()
            .and_then(|p| p.into_path().ok()),
    };
    let Some(folder) = chosen else { return Ok(None) };
    let (grant, path) = app.state::<FolderGrants>().issue(&folder).map_err(text)?;
    Ok(Some(Folder { grant, path: path.to_string_lossy().into_owned() }))
}

/// Welche Dateinamen gibt es im freigegebenen Ordner schon?
#[tauri::command]
async fn native_folder_existing(app: tauri::AppHandle, grant: String, names: Vec<String>) -> Result<Vec<String>, String> {
    tauri::async_runtime::spawn_blocking(move || app.state::<FolderGrants>().existing(&grant, &names).map_err(text))
        .await
        .map_err(|error| error.to_string())?
}

/// Schreibt ein PDF in den Ordner; ohne `x-replace: 1` nie über eine vorhandene Datei.
#[tauri::command]
async fn native_folder_write(app: tauri::AppHandle, request: Request<'_>) -> Result<String, String> {
    let grant = header(&request, "x-grant")?;
    let name = header(&request, "x-name")?;
    let replace = header(&request, "x-replace")? == "1";
    let bytes = body(&request)?;
    drop(request);
    tauri::async_runtime::spawn_blocking(move || {
        app.state::<FolderGrants>()
            .write(&grant, &name, &bytes, replace)
            .map(|path| path.to_string_lossy().into_owned())
            .map_err(|error| match error.kind() {
                std::io::ErrorKind::AlreadyExists => format!("Datei besteht bereits: {name}"),
                _ => text(error),
            })
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
async fn native_backups(app: tauri::AppHandle, grant: String) -> Result<Vec<Backup>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let path = app
            .state::<FileGrants>()
            .resolve(&grant, true)
            .map_err(text)?;
        Ok(store::list_backups(&path)
            .map_err(text)?
            .into_iter()
            .map(|b| Backup {
                id: b.id,
                bytes: b.bytes,
                at_ms: b.at_ms as f64,
            })
            .collect())
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
async fn native_read_backup(
    app: tauri::AppHandle,
    grant: String,
    id: String,
) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let path = app
            .state::<FileGrants>()
            .resolve(&grant, true)
            .map_err(text)?;
        let bytes = store::read_backup(&path, &id).map_err(text)?;
        String::from_utf8(bytes).map_err(|_| "Die Sicherung ist kein gültiger UTF-8-Text.".into())
    })
    .await
    .map_err(|error| error.to_string())?
}

// A missing external OAuth configuration disables only the optional service.
// Local editing/files must still start.
struct DesktopDrive(Result<DesktopServices, String>);
impl DesktopDrive {
    fn services(&self) -> Result<&DesktopServices, String> {
        self.0.as_ref().map_err(Clone::clone)
    }
}

#[tauri::command]
fn native_drive_configuration(
    app: tauri::AppHandle,
) -> Result<stromscript_desktop_services::ClientConfiguration, String> {
    app.state::<DesktopDrive>().services()?.configuration()
}
#[tauri::command]
async fn native_drive_configure(
    app: tauri::AppHandle,
    request_id: String,
) -> Result<Option<stromscript_desktop_services::ClientConfiguration>, String> {
    let work = app.state::<DesktopDrive>().services()?.begin(&request_id)?;
    tauri::async_runtime::spawn_blocking(move || {
        app.state::<DesktopDrive>().services()?.configure(work, || {
            match app.state::<ScriptedDialogs>().next() {
                Some(scripted) => scripted,
                None => app
                    .dialog()
                    .file()
                    .set_title("Google-Desktop-Client einrichten")
                    .add_filter("Google-OAuth-Konfiguration", &["json"])
                    .blocking_pick_file()
                    .and_then(|path| path.into_path().ok()),
            }
        })
    })
    .await
    .map_err(|_| "Desktop-Einrichtung wurde unterbrochen.".to_string())?
}

#[tauri::command]
async fn native_drive_authorize(
    app: tauri::AppHandle,
    request_id: String,
    select_account: bool,
    silent: Option<bool>,
) -> Result<stromscript_desktop_services::Candidate, String> {
    let work = app.state::<DesktopDrive>().services()?.begin(&request_id)?;
    tauri::async_runtime::spawn_blocking(move || {
        let state = app.state::<DesktopDrive>();
        let service = state.services()?;
        if silent.unwrap_or(false) { service.restore(work) }
        else { service.authorize(work, select_account) }
    })
    .await
    .map_err(|_| "Desktop-Anmeldung wurde unterbrochen.".to_string())?
}
#[tauri::command]
fn native_drive_cancel(app: tauri::AppHandle, request_id: String) -> Result<(), String> {
    app.state::<DesktopDrive>().services()?.cancel(&request_id);
    Ok(())
}
#[tauri::command]
async fn native_drive_accept(
    app: tauri::AppHandle,
    authorization_id: String,
    account_id: String,
) -> Result<stromscript_desktop_services::Acceptance, String> {
    tauri::async_runtime::spawn_blocking(move || {
        app.state::<DesktopDrive>()
            .services()?
            .accept(&authorization_id, &account_id)
    })
    .await
    .map_err(|_| "Desktop-Kontobestätigung wurde unterbrochen.".to_string())?
}
#[tauri::command]
async fn native_drive_disconnect(app: tauri::AppHandle) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || {
        app.state::<DesktopDrive>().services()?.disconnect()
    })
    .await
    .map_err(|_| "Desktop-Abmeldung wurde unterbrochen.".to_string())?
}
#[tauri::command]
async fn native_drive_pick_folder(
    app: tauri::AppHandle,
    request_id: String,
    account_id: String,
) -> Result<Option<String>, String> {
    let work = app.state::<DesktopDrive>().services()?.begin(&request_id)?;
    tauri::async_runtime::spawn_blocking(move || {
        app.state::<DesktopDrive>()
            .services()?
            .pick_folder(work, &account_id)
    })
    .await
    .map_err(|_| "Desktop-Ordnerauswahl wurde unterbrochen.".to_string())?
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .manage(ScriptedDialogs::from_env())
        .manage(FolderGrants::default())
        .setup(|app| {
            // The portable product has no installer/bundler-created window icon.
            // Supply the approved original pixels to the live Windows window
            // as well as the separately embedded PE icon resource.
            #[cfg(target_os = "windows")]
            app.get_webview_window("main")
                .ok_or("STROMSCRIPT-Hauptfenster fehlt")?
                .set_icon(tauri::image::Image::new(
                    include_bytes!("../icons/stromscript-white.rgba"),
                    256,
                    256,
                ))?;
            // The same shipping binary is qualified with scripted dialogs.
            // Make that deliberately selected mode visible without exposing
            // its queue path or changing normal storage/credential locations.
            if app.state::<ScriptedDialogs>().active() {
                app.get_webview_window("main")
                    .ok_or("STROMSCRIPT-Hauptfenster fehlt")?
                    .set_title("STROMSCRIPT · TESTMODUS (gesteuerte Dialoge)")?;
            }
            let registry = match &app.state::<ScriptedDialogs>().0 {
                Some(queue) => queue
                    .parent()
                    .unwrap_or(Path::new("."))
                    .join("native-data/file-grants-v1.json"),
                None => app.path().app_data_dir()?.join("file-grants-v1.json"),
            };
            store::configure_private_storage(registry.parent().ok_or("Interne Ablage fehlt")?)?;
            app.manage(FileGrants::new(registry));
            let auth_path = match &app.state::<ScriptedDialogs>().0 {
                Some(queue) => queue
                    .parent()
                    .unwrap_or(Path::new("."))
                    .join("native-data/drive-refresh-v1.dpapi"),
                None => app.path().app_data_dir()?.join("drive-refresh-v1.dpapi"),
            };
            app.manage(DesktopDrive(DesktopServices::new(auth_path)));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            output_fonts::native_output_font,
            native_info,
            native_open,
            native_choose_save,
            native_write,
            native_write_export,
            native_choose_folder,
            native_folder_existing,
            native_folder_write,
            native_backups,
            native_read_backup,
            native_drive_configuration,
            native_drive_configure,
            native_drive_authorize,
            native_drive_cancel,
            native_drive_accept,
            native_drive_disconnect,
            native_drive_pick_folder
        ])
        .run(tauri::generate_context!())
        .expect("STROMSCRIPT Desktop konnte nicht gestartet werden");
}
