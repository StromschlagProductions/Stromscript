//! A read-only WebView2 reply mapping. Only this fixed bounded anonymous
//! buffer is shared. No named mapping, path, network or author-file access.
use super::Surface;
use std::sync::{
    atomic::{AtomicU32, Ordering},
    Arc, Mutex,
};
use tauri::WebviewWindow;
use webview2_com::Microsoft::Web::WebView2::Win32::{
    ICoreWebView2Environment12, ICoreWebView2_17, COREWEBVIEW2_SHARED_BUFFER_ACCESS_READ_ONLY,
};
use windows::{
    core::{Interface, PCWSTR},
    Win32::{
        Foundation::{CloseHandle, DuplicateHandle, DUPLICATE_SAME_ACCESS, HANDLE},
        System::{
            Memory::{MapViewOfFile, UnmapViewOfFile, FILE_MAP_WRITE, MEMORY_MAPPED_VIEW_ADDRESS},
            Threading::GetCurrentProcess,
        },
    },
};
const CAPACITY: usize = 33 * 1024 * 1024;
const PREFIX: usize = 16;
static GENERATION: AtomicU32 = AtomicU32::new(0);
pub struct Mapping {
    pub generation: u32,
    address: usize,
    handle: HANDLE,
    writer: Mutex<()>,
}
// Only a duplicated kernel mapping handle and its mapped bytes cross threads.
// No WebView/COM interface leaves its owning UI thread. Writers serialize;
// JavaScript receives READ_ONLY access and validates the publication counter.
unsafe impl Send for Mapping {}
unsafe impl Sync for Mapping {}
impl Drop for Mapping {
    fn drop(&mut self) {
        unsafe {
            let _ = UnmapViewOfFile(MEMORY_MAPPED_VIEW_ADDRESS {
                Value: self.address as *mut _,
            });
            let _ = CloseHandle(self.handle);
        }
    }
}
impl Mapping {
    pub fn publish(&self, id: u32, bytes: &[u8]) -> Result<(), String> {
        if bytes.len() < 4 || bytes.len() > CAPACITY - PREFIX {
            return Err("GDI-Antwort überschreitet gemeinsamen Puffer.".into());
        }
        let _guard = self
            .writer
            .lock()
            .map_err(|_| "Gemeinsamer Zeichenpuffer gesperrt.")?;
        unsafe {
            let words = self.address as *mut AtomicU32;
            let sequence = (*words).load(Ordering::Relaxed).wrapping_add(1) | 1;
            (*words).store(sequence, Ordering::SeqCst);
            (*words.add(1)).store(id, Ordering::Relaxed);
            (*words.add(2)).store(bytes.len() as u32, Ordering::Relaxed);
            std::ptr::copy_nonoverlapping(
                bytes.as_ptr(),
                (self.address + PREFIX) as *mut u8,
                bytes.len(),
            );
            let published = std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap_or_default()
                .as_millis() as u32;
            (*words.add(3)).store(published, Ordering::Relaxed);
            (*words).store(sequence.wrapping_add(1), Ordering::Release);
        }
        Ok(())
    }
}
pub async fn initialize(window: WebviewWindow, surface: Arc<Surface>) -> Result<bool, String> {
    let (tx, rx) = std::sync::mpsc::channel();
    window
        .with_webview(move |view| {
            let result = (|| -> windows::core::Result<Mapping> {
                unsafe {
                    let environment: ICoreWebView2Environment12 = view.environment().cast()?;
                    let core: ICoreWebView2_17 = view.controller().CoreWebView2()?.cast()?;
                    let shared = environment.CreateSharedBuffer(CAPACITY as u64)?;
                    let mut original = HANDLE::default();
                    shared.FileMappingHandle(&mut original)?;
                    let mut handle = HANDLE::default();
                    DuplicateHandle(
                        GetCurrentProcess(),
                        original,
                        GetCurrentProcess(),
                        &mut handle,
                        0,
                        false,
                        DUPLICATE_SAME_ACCESS,
                    )?;
                    let address = MapViewOfFile(handle, FILE_MAP_WRITE, 0, 0, CAPACITY);
                    if address.Value.is_null() {
                        let _ = CloseHandle(handle);
                        return Err(windows::core::Error::from_thread());
                    }
                    let generation = GENERATION.fetch_add(1, Ordering::Relaxed).wrapping_add(1);
                    let mapping = Mapping {
                        generation,
                        address: address.Value as usize,
                        handle,
                        writer: Mutex::new(()),
                    };
                    let metadata =
                        format!("{{\"type\":\"strom-gdi-reply-v1\",\"generation\":{generation}}}")
                            .encode_utf16()
                            .chain(Some(0))
                            .collect::<Vec<_>>();
                    core.PostSharedBufferToScript(
                        &shared,
                        COREWEBVIEW2_SHARED_BUFFER_ACCESS_READ_ONLY,
                        PCWSTR(metadata.as_ptr()),
                    )?;
                    // The browser and our duplicate mapping own their own lifetimes.
                    // Closing this UI-side COM object does not invalidate either view.
                    shared.Close()?;
                    Ok(mapping)
                }
            })();
            let ok = match result {
                Ok(mapping) => surface
                    .2
                    .lock()
                    .map(|mut slot| *slot = Some(Arc::new(mapping)))
                    .is_ok(),
                Err(_) => false,
            };
            let _ = tx.send(ok);
        })
        .map_err(|_| "WebView-Zeichenpuffer nicht erreichbar.".to_string())?;
    tauri::async_runtime::spawn_blocking(move || {
        rx.recv_timeout(std::time::Duration::from_secs(5))
            .unwrap_or(false)
    })
    .await
    .map_err(|_| "Zeichenpufferaufbau unterbrochen.".to_string())
}

// Only a bounded completion marker is posted, after pixels are published. All
// COM use stays on the owning UI thread; neither document text nor font bytes
// travel in this notification. Generation prevents callbacks from a prior page
// lifetime from completing a newly numbered request after reload.
pub fn notify(window: WebviewWindow, id: u32, generation: u32, error: Option<String>) {
    let _ = window.with_webview(move |view| unsafe {
        let marker = serde_json::json!({"type":"strom-gdi-ready-v1","id":id,"generation":generation,
            "failed":error.is_some(),"error":error.map(|message|message.chars().take(200).collect::<String>())})
            .to_string().encode_utf16().chain(Some(0)).collect::<Vec<_>>();
        if let Ok(core) = view.controller().CoreWebView2() {
            let _ = core.PostWebMessageAsJson(PCWSTR(marker.as_ptr()));
        }
    });
}
