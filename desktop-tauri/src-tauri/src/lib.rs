//! Kleine, getrennte native Schnittstelle des Prototyps.
//!
//! Der Web-Editor bleibt unverändert die einzige Implementierung von Eingabe,
//! Formatierung, Analyse und Seitenumbruch. Native Befehle gibt es nur für
//! Dateien: öffnen, speichern, Sicherungen und Exporte. Es gibt weder ein
//! Shell- noch ein allgemeines Dateisystem-Plugin.

use serde::Serialize;
use std::path::{Path, PathBuf};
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
    path: String,
    text: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Saved {
    path: String,
    bytes: usize,
    backup: Option<String>,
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
    let text_ = store::read_project(&path).map_err(text)?;
    Ok(Some(Opened {
        path: path.to_string_lossy().into_owned(),
        text: text_,
    }))
}

/// Wählt ein Speicherziel für „Speichern unter“. Schreibt noch nichts.
#[tauri::command]
async fn native_choose_save(
    app: tauri::AppHandle,
    suggested: String,
    kind: String,
) -> Result<Option<String>, String> {
    let (title, label, ext) = match kind.as_str() {
        "project" => ("Speichern unter", "STROMSCRIPT-Projekt", "stromscript"),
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
    Ok(chosen.map(|p| {
        let p = if ext.is_empty() {
            p
        } else {
            with_extension(p, ext)
        };
        p.to_string_lossy().into_owned()
    }))
}

/// Schreibt ein Projekt atomar. Rohdaten im Rumpf, Zielpfad in `x-path`.
#[tauri::command]
async fn native_write(request: Request<'_>) -> Result<Saved, String> {
    let path = PathBuf::from(header(&request, "x-path")?);
    let bytes = body(&request)?;
    let report = store::save(&path, &bytes).map_err(text)?;
    Ok(Saved {
        path: path.to_string_lossy().into_owned(),
        bytes: report.bytes,
        backup: report.backup,
    })
}

/// Exporte (PDF, Fountain, CSV, Kopie): Zielpfad kam aus `native_choose_save`.
#[tauri::command]
async fn native_write_export(request: Request<'_>) -> Result<Saved, String> {
    let path = PathBuf::from(header(&request, "x-path")?);
    let bytes = body(&request)?;
    let report = store::save_plain(&path, &bytes).map_err(text)?;
    Ok(Saved {
        path: path.to_string_lossy().into_owned(),
        bytes: report.bytes,
        backup: None,
    })
}

#[tauri::command]
async fn native_backups(path: String) -> Result<Vec<Backup>, String> {
    Ok(store::list_backups(Path::new(&path))
        .map_err(text)?
        .into_iter()
        .map(|b| Backup {
            id: b.id,
            bytes: b.bytes,
            at_ms: b.at_ms as f64,
        })
        .collect())
}

#[tauri::command]
async fn native_read_backup(path: String, id: String) -> Result<String, String> {
    let bytes = store::read_backup(Path::new(&path), &id).map_err(text)?;
    String::from_utf8(bytes).map_err(|_| "Die Sicherung ist kein gültiger UTF-8-Text.".into())
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .manage(ScriptedDialogs::from_env())
        .invoke_handler(tauri::generate_handler![
            native_info,
            native_open,
            native_choose_save,
            native_write,
            native_write_export,
            native_backups,
            native_read_backup
        ])
        .run(tauri::generate_context!())
        .expect("STROMSCRIPT Desktop konnte nicht gestartet werden");
}
