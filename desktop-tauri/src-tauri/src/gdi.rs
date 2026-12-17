//! Fixed local paint service. Bounded raw tiles; no author files or logs.
use std::io::{BufReader, Read, Write};
use std::process::{Child, Command, Stdio};
use std::sync::{mpsc, Arc, Mutex, atomic::{AtomicBool,Ordering}};
use std::thread::JoinHandle;
use std::time::{Duration, Instant};
use serde_json::Value;
use tauri::{ipc::{InvokeBody, Request, Response}, State};
#[cfg(windows)]
#[path="gdi_shared.rs"]
mod shared;
struct Packet { meta: Value, pixels: Vec<u8>, write_ms: f64, read_ms: f64 }
struct Renderer { child: Child, input: Option<mpsc::Sender<Vec<u8>>>, output: mpsc::Receiver<Result<Packet,String>>, worker: Option<JoinHandle<()>> }
impl Drop for Renderer { fn drop(&mut self) { self.input.take(); let _=self.child.kill();let _=self.child.wait();if let Some(worker)=self.worker.take(){let _=worker.join();} } }
#[derive(Default)]
pub struct Surface(Mutex<Option<Renderer>>, AtomicBool, #[cfg(windows)] Mutex<Option<Arc<shared::Mapping>>>);
struct ActiveCall(Arc<Surface>);
impl Drop for ActiveCall {fn drop(&mut self){self.0.1.store(false,Ordering::Release);}}
#[tauri::command]
pub async fn native_gdi_shared_init(window:tauri::WebviewWindow,surface:State<'_,Arc<Surface>>)->Result<bool,String>{
    #[cfg(windows)]{shared::initialize(window,Arc::clone(surface.inner())).await}
    #[cfg(not(windows))]{let _=(window,surface);Ok(false)}
}
#[tauri::command]
pub async fn native_gdi_render(window:tauri::WebviewWindow,surface: State<'_,Arc<Surface>>, request: Request<'_>) -> Result<Response,String> {
    let received_wall=wall_ms();
    let encoded=match request.body(){InvokeBody::Raw(bytes)=>bytes.clone(),_=>return Err("Binärer GDI-Auftrag erforderlich.".into())};
    if encoded.len()>2_000_000 {
        let end=encoded.iter().position(|b|*b==b'\n').filter(|n|*n<4096).ok_or("Zeichenauftrag zu groß.")?;
        let meta:Value=serde_json::from_slice(&encoded[..end]).map_err(|_|"Ungültiger Schriftauftrag.")?;
        let n=meta["font"]["bytes"].as_u64().ok_or("Ungültiger Schriftumfang.")? as usize;
        if n>15_000_000||encoded.len()!=end+1+n{return Err("Originalschrift maximal 15 MB.".into())}
    }
    #[cfg(windows)]
    let shared=if let Some(id)=request.headers().get("x-strom-gdi-id") {
        let id=id.to_str().ok().and_then(|v|v.parse::<u32>().ok()).filter(|id|*id!=0).ok_or("Ungültige GDI-Auftragskennung.")?;
        let generation=request.headers().get("x-strom-gdi-generation").and_then(|v|v.to_str().ok()).and_then(|v|v.parse::<u32>().ok()).ok_or("GDI-Pufferzuordnung fehlt.")?;
        let mapping=surface.2.lock().map_err(|_|"Zeichenpuffer gesperrt.")?.as_ref().filter(|m|m.generation==generation).cloned().ok_or("GDI-Puffer gehört nicht zur aktuellen Ansicht.")?;
        Some((id,mapping))
    } else {None};
    let surface=Arc::clone(surface.inner());drop(request);
    if surface.1.compare_exchange(false,true,Ordering::AcqRel,Ordering::Acquire).is_err(){return Err("Ein GDI-Auftrag läuft bereits.".into())}
    let active=ActiveCall(Arc::clone(&surface));
    #[cfg(windows)]
    if let Some((id,mapping))=shared {
        // Acceptance is not a paint acknowledgement. Only published pixels and
        // their matching completion marker finish the JS operation. Returning
        // this empty response promptly prevents old fetch acknowledgements
        // accumulating behind repeated input on WebView2's scheduling lane.
        tauri::async_runtime::spawn_blocking(move||{
            let result=exchange(&surface,encoded,received_wall);
            drop(active); // Next input may start only after this exchange is complete.
            let result=result.and_then(|bytes|mapping.publish(id,&bytes));
            shared::notify(window,id,mapping.generation,result.err());
        });
        return Ok(Response::new(Vec::<u8>::new()));
    }
    #[cfg(not(windows))]
    let _=window;
    let bytes=tauri::async_runtime::spawn_blocking(move||{let result=exchange(&surface,encoded,received_wall);drop(active);result})
        .await.map_err(|_|"Zeichendienst unterbrochen.".to_string())??;
    Ok(Response::new(bytes))
}
fn spawn_renderer()->Result<Renderer,String>{
    let path=std::env::current_exe().map_err(|_|"Programmpfad fehlt.")?.parent().ok_or("Programmordner fehlt.")?.join("gdi/stromscript-gdi.exe");
    let mut command=Command::new(path);command.stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::null());
    #[cfg(windows)] {use std::os::windows::process::CommandExt;command.creation_flags(0x08000000);}
    let mut child=command.spawn().map_err(|error|format!("Gebündelter Qt-/GDI-Dienst nicht startbar (Windows-Fehler {}). Bitte vollständigen gdi-Unterordner prüfen.",error.raw_os_error().unwrap_or(0)))?;
    let mut input=child.stdin.take().ok_or("Zeichenkanal fehlt.")?;
    let mut output=BufReader::new(child.stdout.take().ok_or("Antwortkanal fehlt.")?);
    let(tx,rx)=mpsc::channel::<Vec<u8>>();let(reply,answers)=mpsc::channel();
    let worker=std::thread::spawn(move||while let Ok(bytes)=rx.recv(){
        let result=(||{
            let clock=Instant::now();input.write_all(&bytes).and_then(|_|input.write_all(b"\n")).and_then(|_|input.flush()).map_err(|_|"Zeichenkanal unterbrochen.")?;
            let write_ms=clock.elapsed().as_secs_f64()*1000.;let clock=Instant::now();
            let mut size=[0u8;4];output.read_exact(&mut size).map_err(|_|"GDI-Antwort fehlt.")?;
            let n=u32::from_le_bytes(size)as usize;if n>131072{return Err("GDI-Antwortkopf zu groß.".into())}
            let mut head=vec![0u8;n];output.read_exact(&mut head).map_err(|_|"GDI-Kopf unvollständig.")?;
            let meta:Value=serde_json::from_slice(&head).map_err(|_|"Ungültige GDI-Antwort.")?;
            if meta.get("error").is_some(){return Err("Die gewählte Originalschrift ist im Zeichendienst nicht verfügbar.".into())}
            let count=meta.get("bytes").and_then(Value::as_u64).ok_or("GDI-Pixelumfang fehlt.")?as usize;
            if count>32000000{return Err("GDI-Pixelumfang zu groß.".into())}
            let mut pixels=vec![0u8;count];output.read_exact(&mut pixels).map_err(|_|"GDI-Pixelantwort unvollständig.")?;
            Ok(Packet{meta,pixels,write_ms,read_ms:clock.elapsed().as_secs_f64()*1000.})
        })();let failed=result.is_err();if reply.send(result).is_err()||failed{break;}
    });
    Ok(Renderer{child,input:Some(tx),output:answers,worker:Some(worker)})
}
fn wall_ms()->f64{std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap_or_default().as_secs_f64()*1000.}
fn exchange(surface:&Surface,encoded:Vec<u8>,received_wall:f64)->Result<Vec<u8>,String>{
    let work_wall=wall_ms();
    let queued=Instant::now();let mut guard=surface.0.lock().map_err(|_|"Zeichendienst gesperrt.")?;let queue_ms=queued.elapsed().as_secs_f64()*1000.;
    if guard.is_none(){*guard=Some(spawn_renderer()?)}
    let result=(||{
        let clock=Instant::now();let renderer=guard.as_mut().unwrap();
        renderer.input.as_ref().ok_or("Zeichenkanal fehlt.")?.send(encoded).map_err(|_|"Zeichenkanal beendet.")?;
        // One caller is in flight. Timeout includes a blocked pipe write, Qt
        // startup and a stalled read. Dropping kills and joins only our helper.
        let mut reply=renderer.output.recv_timeout(Duration::from_secs(5)).map_err(|_|"GDI-Zeichendienst antwortet nicht rechtzeitig.")??;
        reply.meta["rustCommandWallMs"]=received_wall.into();reply.meta["rustWorkWallMs"]=work_wall.into();reply.meta["rustFinishWallMs"]=wall_ms().into();
        reply.meta["rustQueueMs"]=queue_ms.into();reply.meta["rustWriteMs"]=reply.write_ms.into();reply.meta["rustReadMs"]=reply.read_ms.into();reply.meta["rustTotalMs"]=(clock.elapsed().as_secs_f64()*1000.).into();
        let head=serde_json::to_vec(&reply.meta).map_err(|_|"Ungültiger GDI-Datenkopf.")?;
        let mut bytes=Vec::with_capacity(4+head.len()+reply.pixels.len());bytes.extend_from_slice(&(head.len()as u32).to_le_bytes());bytes.extend_from_slice(&head);bytes.extend_from_slice(&reply.pixels);Ok(bytes)
    })();
    let result=result.map_err(|error:String|{
        match guard.as_mut().and_then(|renderer|renderer.child.try_wait().ok().flatten()).and_then(|status|status.code()){
            Some(code)=>format!("{error} Zeichendienst beendet (Windows-Code 0x{:08X}).",code as u32),None=>error,
        }
    });
    if result.is_err(){*guard=None;}result
}
