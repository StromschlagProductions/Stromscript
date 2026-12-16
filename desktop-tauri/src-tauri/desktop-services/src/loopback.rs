use crate::Work;
use std::{
    io::{Read, Write},
    net::{TcpListener, TcpStream},
    thread,
    time::{Duration, Instant},
};
use url::Url;

pub enum Callback {
    Code(String),
    Folder(String),
    Cancelled,
}
pub struct Receiver {
    listener: TcpListener,
    pub redirect: String,
    host: String,
    path: &'static str,
}
impl Receiver {
    pub fn bind(path: &'static str) -> Result<Self, String> {
        let listener = TcpListener::bind((std::net::Ipv4Addr::LOCALHOST, 0))
            .map_err(|_| "Lokaler Anmelderückkanal konnte nicht geöffnet werden.")?;
        listener
            .set_nonblocking(true)
            .map_err(|_| "Lokaler Rückkanal ist nicht verfügbar.")?;
        let host = format!(
            "127.0.0.1:{}",
            listener
                .local_addr()
                .map_err(|_| "Lokaler Rückkanal ist nicht verfügbar.")?
                .port()
        );
        Ok(Self {
            redirect: format!("http://{host}{path}"),
            host,
            path,
            listener,
        })
    }
    pub fn receive(
        &self,
        work: &Work,
        state: &str,
        account: Option<&str>,
        timeout: Duration,
    ) -> Result<Callback, String> {
        let deadline = Instant::now() + timeout;
        loop {
            work.check()?;
            if Instant::now() >= deadline {
                return Err(
                    "Die Anmeldung oder Ordnerauswahl ist abgelaufen. Bitte erneut öffnen.".into(),
                );
            }
            match self.listener.accept() {
                Ok((mut stream, peer)) => {
                    if !peer.ip().is_loopback() {
                        continue;
                    }
                    let result = self.request(&mut stream, work, state, account, deadline);
                    let accepted = matches!(result, Ok(Some(_)));
                    let body = if accepted {
                        "Anfrage empfangen. Bitte zu STROMSCRIPT zurueckkehren."
                    } else {
                        "Ungueltige Anfrage. Bitte zu STROMSCRIPT zurueckkehren."
                    };
                    let status = if accepted {
                        "200 OK"
                    } else {
                        "400 Bad Request"
                    };
                    let _ = stream.write_all(format!("HTTP/1.1 {status}\r\nContent-Type: text/plain; charset=utf-8\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer\r\nContent-Security-Policy: default-src 'none'\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\nContent-Length: {}\r\n\r\n{body}", body.len()).as_bytes());
                    match result {
                        Ok(Some(callback)) => return Ok(callback),
                        Err(error) if work.cancelled() => return Err(error),
                        _ => {}
                    }
                }
                Err(error) if error.kind() == std::io::ErrorKind::WouldBlock => {
                    thread::sleep(Duration::from_millis(20))
                }
                Err(_) => return Err("Lokaler Rückkanal wurde beendet.".into()),
            }
        }
    }
    fn request(
        &self,
        stream: &mut TcpStream,
        work: &Work,
        state: &str,
        account: Option<&str>,
        deadline: Instant,
    ) -> Result<Option<Callback>, String> {
        stream
            .set_read_timeout(Some(Duration::from_millis(50)))
            .map_err(|_| "Rückkanal nicht lesbar.")?;
        stream
            .set_write_timeout(Some(Duration::from_millis(100)))
            .map_err(|_| "Rückkanal nicht schreibbar.")?;
        let mut bytes = Vec::new();
        let deadline = deadline.min(Instant::now() + Duration::from_secs(2));
        loop {
            work.check()?;
            if Instant::now() >= deadline || bytes.len() > 8192 {
                return Ok(None);
            }
            let mut chunk = [0; 1024];
            match stream.read(&mut chunk) {
                Ok(0) => return Ok(None),
                Ok(n) => {
                    bytes.extend_from_slice(&chunk[..n]);
                    if bytes.windows(4).any(|p| p == b"\r\n\r\n") {
                        break;
                    }
                }
                Err(error)
                    if matches!(
                        error.kind(),
                        std::io::ErrorKind::WouldBlock | std::io::ErrorKind::TimedOut
                    ) => {}
                Err(_) => return Ok(None),
            }
        }
        if bytes.len() > 8192 {
            return Ok(None);
        }
        let request = match std::str::from_utf8(&bytes) {
            Ok(text) => text,
            Err(_) => return Ok(None),
        };
        let mut headers = request.split("\r\n");
        let parts: Vec<_> = headers.next().unwrap_or_default().split(' ').collect();
        if parts.len() != 3
            || parts[0] != "GET"
            || !matches!(parts[2], "HTTP/1.1" | "HTTP/1.0")
            || !parts[1].starts_with('/')
            || parts[1].starts_with("//")
        {
            return Ok(None);
        }
        let host: Vec<_> = headers
            .filter_map(|header| header.split_once(':'))
            .filter(|(key, _)| key.eq_ignore_ascii_case("host"))
            .collect();
        if host.len() != 1 || host[0].1.trim() != self.host {
            return Ok(None);
        }
        let url = match Url::parse(&format!("http://{}{}", self.host, parts[1])) {
            Ok(url) => url,
            Err(_) => return Ok(None),
        };
        if url.path() != self.path || url.fragment().is_some() {
            return Ok(None);
        }
        let query: Vec<_> = url.query_pairs().collect();
        let one = |key: &str| {
            let values: Vec<_> = query
                .iter()
                .filter(|(name, _)| name == key)
                .map(|(_, value)| value.as_ref())
                .collect();
            if values.len() == 1 {
                Some(values[0])
            } else {
                None
            }
        };
        if !one("state").is_some_and(|value| equal(value.as_bytes(), state.as_bytes())) {
            return Ok(None);
        }
        if account.is_none() {
            if one("error").is_some() && !query.iter().any(|(key, _)| key == "code") {
                return Ok(Some(Callback::Cancelled));
            }
            if let Some(code) = one("code").filter(|code| !code.is_empty() && code.len() <= 4096) {
                if !query.iter().any(|(key, _)| key == "error") {
                    return Ok(Some(Callback::Code(code.into())));
                }
            }
        } else {
            if one("cancel") == Some("1") && !query.iter().any(|(key, _)| key == "folder") {
                return Ok(Some(Callback::Cancelled));
            }
            if one("account") == account {
                if let Some(folder) = one("folder").filter(|id| crate::identifier(id)) {
                    return Ok(Some(Callback::Folder(folder.into())));
                }
            }
        }
        Ok(None)
    }
}
fn equal(left: &[u8], right: &[u8]) -> bool {
    if left.len() != right.len() {
        return false;
    }
    left.iter()
        .zip(right)
        .fold(0u8, |diff, (a, b)| diff | (a ^ b))
        == 0
}

/// Only internally constructed, validated Google/picker URLs reach this function.
/// No shell interpreter, renderer URL or general opener capability.
pub fn system_browser(url: &Url) -> Result<(), String> {
    #[cfg(windows)]
    {
        #[link(name = "shell32")]
        extern "system" {
            fn ShellExecuteW(
                window: *mut std::ffi::c_void,
                operation: *const u16,
                file: *const u16,
                parameters: *const u16,
                directory: *const u16,
                show: i32,
            ) -> isize;
        }
        let wide: Vec<u16> = url.as_str().encode_utf16().chain(Some(0)).collect();
        let open: Vec<u16> = "open".encode_utf16().chain(Some(0)).collect();
        let result = unsafe {
            ShellExecuteW(
                std::ptr::null_mut(),
                open.as_ptr(),
                wide.as_ptr(),
                std::ptr::null(),
                std::ptr::null(),
                1,
            )
        };
        if result <= 32 {
            return Err("Systembrowser konnte nicht geöffnet werden.".into());
        }
        Ok(())
    }
    #[cfg(not(windows))]
    {
        let _ = url;
        Err(
            "Systembrowser-Anmeldung ist in dieser Testversion nur unter Windows angebunden."
                .into(),
        )
    }
}
