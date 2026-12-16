//! Fixed bundled renderer, private pipes only; never logs or persists author text.
use std::io::{BufRead, BufReader, Write};
use std::process::{Child, ChildStdin, ChildStdout, Command, Stdio};
use std::sync::{Arc, Mutex};
use serde_json::Value;
use tauri::State;
struct Renderer { child: Child, input: ChildStdin, output: BufReader<ChildStdout> }
impl Drop for Renderer { fn drop(&mut self) { let _ = self.child.kill(); let _ = self.child.wait(); } }
#[derive(Default)]
pub struct Surface(Mutex<Option<Renderer>>);
#[tauri::command]
pub async fn native_gdi_render(surface: State<'_, Arc<Surface>>, request: Value) -> Result<Value, String> {
    let surface = Arc::clone(surface.inner());
    tauri::async_runtime::spawn_blocking(move || exchange(&surface, request)).await.map_err(|_| "Zeichendienst unterbrochen.".to_string())?
}
fn exchange(surface: &Surface, request: Value) -> Result<Value, String> {
    let encoded = serde_json::to_vec(&request).map_err(|_| "Ungültiger Zeichenauftrag.")?;
    if encoded.len() > 2_000_000 { return Err("Zeichenauftrag zu groß.".into()); }
    // The blocking exchange runs off the UI thread. The helper is part of this
    // explicitly experimental comparison package, never a path supplied by JS.
    let mut guard = surface.0.lock().map_err(|_| "Zeichendienst gesperrt.")?;
    if guard.is_none() {
        let path = std::env::current_exe().map_err(|_| "Programmpfad fehlt.")?.parent().ok_or("Programmordner fehlt.")?.join("gdi/stromscript-gdi.exe");
        let mut command = Command::new(path);
        command.stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::null());
        #[cfg(windows)] { use std::os::windows::process::CommandExt; command.creation_flags(0x08000000); }
        let mut child = command.spawn().map_err(|_| "Gebündelter Qt-/GDI-Dienst nicht startbar.")?;
        let input = child.stdin.take().ok_or("Zeichenkanal fehlt.")?;
        let output = BufReader::new(child.stdout.take().ok_or("Antwortkanal fehlt.")?);
        *guard = Some(Renderer { child, input, output });
    }
    let result = (|| {
        let renderer = guard.as_mut().unwrap();
        renderer.input.write_all(&encoded).and_then(|_| renderer.input.write_all(b"\n")).and_then(|_| renderer.input.flush()).map_err(|_| "Zeichenkanal unterbrochen.")?;
        let mut line = String::new();
        renderer.output.read_line(&mut line).map_err(|_| "Zeichenantwort fehlt.")?;
        if line.len() > 16_000_000 { return Err("Zeichenantwort zu groß.".to_string()); }
        serde_json::from_str(&line).map_err(|_| "GDI-Schriftausgabe nicht bestätigt.".to_string())
    })();
    if result.is_err() { *guard = None; }
    result
}
