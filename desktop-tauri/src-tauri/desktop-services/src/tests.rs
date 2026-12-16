use super::*;
use std::{
    fs,
    io::{Read, Write},
    net::TcpStream,
    thread,
};

struct FakeTransport {
    calls: Mutex<Vec<Vec<(String, String)>>>,
}
impl TokenTransport for FakeTransport {
    fn exchange(&self, form: &[(&str, &str)]) -> Result<Tokens, TokenFailure> {
        self.calls.lock().unwrap().push(
            form.iter()
                .map(|(key, value)| (key.to_string(), value.to_string()))
                .collect(),
        );
        Ok(Tokens {
            access_token: "SYNTHETIC_ACCESS".into(),
            refresh_token: "SYNTHETIC_REFRESH".into(),
            expires_in: 3600,
            scope: SCOPE.into(),
        })
    }
}
fn service() -> (Arc<DesktopServices>, Arc<FakeTransport>, PathBuf) {
    let folder = std::env::temp_dir().join(format!("stromscript-oauth-{}", nonce().unwrap()));
    fs::create_dir(&folder).unwrap();
    let fake = Arc::new(FakeTransport {
        calls: Mutex::new(Vec::new()),
    });
    let mut service = DesktopServices::new(folder.join("refresh.dpapi")).unwrap();
    service.client.lock().unwrap().secret = Zeroizing::new("SYNTHETIC_DEFAULT_SECRET".into());
    service.transport = fake.clone();
    (Arc::new(service), fake, folder)
}

#[test]
fn google_token_request_uses_fixed_https_endpoint_and_exact_form_encoding() {
    let client = reqwest::blocking::Client::builder()
        .https_only(true)
        .build()
        .unwrap();
    let form = [
        ("client_id", "SYNTH.apps.googleusercontent.com"),
        ("grant_type", "authorization_code"),
        ("code", "4/SYNTH+ code%&=value"),
        (
            "code_verifier",
            "SYNTHETIC_verifier-abcdefghijklmnopqrstuvwxyz_12345",
        ),
        ("redirect_uri", "http://127.0.0.1:49123/oauth2/callback"),
        ("client_secret", "SYNTHETIC_+&=SECRET"),
    ];
    let request = token_request(&client, &form).build().unwrap();
    assert_eq!(request.url().as_str(), TOKEN_URL);
    assert_eq!(request.method(), reqwest::Method::POST);
    assert_eq!(
        request.headers()["content-type"],
        "application/x-www-form-urlencoded"
    );
    assert!(!request.url().as_str().contains("SYNTH"));
    let body = request.body().unwrap().as_bytes().unwrap();
    let decoded: Vec<_> = url::form_urlencoded::parse(body).collect();
    assert_eq!(decoded.len(), form.len());
    for (key, value) in form {
        assert!(
            decoded
                .iter()
                .filter(|(name, actual)| name == key && actual == value)
                .count()
                == 1
        );
    }
}

#[test]
fn configured_native_client_parameter_applies_to_code_and_refresh_exchange() {
    let (service, transport, folder) = service();
    service.client.lock().unwrap().secret = Zeroizing::new("SYNTHETIC_NATIVE_SECRET".into());
    for grant in ["authorization_code", "refresh_token"] {
        service
            .exchange(&[
                ("client_id", &service.config.desktop_client_id),
                ("grant_type", grant),
            ])
            .unwrap();
    }
    let calls = transport.calls.lock().unwrap();
    assert_eq!(calls.len(), 2);
    for form in calls.iter() {
        assert!(
            form.iter()
                .filter(|(key, value)| key == "client_secret" && value == "SYNTHETIC_NATIVE_SECRET")
                .count()
                == 1
        );
    }
    fs::remove_dir_all(folder).unwrap();
}

#[test]
fn native_service_loads_the_installed_file_without_writing_or_exporting_it() {
    let folder = std::env::temp_dir().join(format!("strom-client-service-{}", nonce().unwrap()));
    fs::create_dir(&folder).unwrap();
    let config = Config::bundled().unwrap();
    let bytes = serde_json::to_vec(&serde_json::json!({"installed": {
        "client_id": config.desktop_client_id, "client_secret": "SYNTHETIC_FILE_SECRET",
        "token_uri": TOKEN_URL, "redirect_uris": ["http://localhost"] }}))
    .unwrap();
    fs::write(folder.join("desktop-oauth.json"), &bytes).unwrap();
    let fake = Arc::new(FakeTransport {
        calls: Mutex::new(Vec::new()),
    });
    let mut service = DesktopServices::new(folder.join("refresh.dpapi")).unwrap();
    service.transport = fake.clone();
    service
        .exchange(&[
            ("client_id", &service.config.desktop_client_id),
            ("grant_type", "authorization_code"),
        ])
        .unwrap();
    assert!(fake.calls.lock().unwrap()[0]
        .iter()
        .any(|(key, value)| key == "client_secret" && value == "SYNTHETIC_FILE_SECRET"));
    assert_eq!(fs::read(folder.join("desktop-oauth.json")).unwrap(), bytes);
    assert!(!folder.join("refresh.dpapi").exists());
    fs::remove_dir_all(folder).unwrap();
}

#[cfg(windows)]
#[test]
fn refresh_configuration_errors_never_open_repeated_consent_but_expired_grants_can_reauthorize() {
    struct RejectRefresh(&'static str);
    impl TokenTransport for RejectRefresh {
        fn exchange(&self, form: &[(&str, &str)]) -> Result<Tokens, TokenFailure> {
            if form
                .iter()
                .any(|(key, value)| *key == "grant_type" && *value == "refresh_token")
            {
                return Err(token_error::failure(
                    400,
                    format!(
                        r#"{{"error":"{}","error_description":"PRIVATE_ECHO"}}"#,
                        self.0
                    )
                    .as_bytes(),
                    true,
                ));
            }
            Ok(Tokens {
                access_token: "SYNTHETIC_NEW_ACCESS".into(),
                refresh_token: "SYNTHETIC_NEW_REFRESH".into(),
                expires_in: 3600,
                scope: SCOPE.into(),
            })
        }
    }
    for code in ["invalid_client", "invalid_request", "invalid_grant"] {
        let (mut service, _, folder) = service();
        Arc::get_mut(&mut service).unwrap().transport = Arc::new(RejectRefresh(code));
        service
            .store
            .save(
                &Credential {
                    refresh: "SYNTHETIC_OLD_REFRESH".into(),
                    account: "account-a".into(),
                    scope: SCOPE.into(),
                },
                "missing",
            )
            .unwrap();
        let original = fs::read(folder.join("refresh.dpapi")).unwrap();
        let work = service.begin("refresh-error").unwrap();
        let mut opened = false;
        let result = service.authorize_with(&work, false, |url| {
            opened = true;
            respond(url);
            Ok(())
        });
        service.finish(&work);
        if code == "invalid_grant" {
            assert!(result.is_ok());
            assert!(opened);
        } else {
            let message = result.err().unwrap();
            assert!(message.contains(code));
            assert!(!message.contains("PRIVATE"));
            assert!(!opened);
        }
        assert_eq!(fs::read(folder.join("refresh.dpapi")).unwrap(), original);
        fs::remove_dir_all(folder).unwrap();
    }
}
fn send(url: &Url, target: &str, host_override: Option<&str>) -> u16 {
    let host = format!("127.0.0.1:{}", url.port().unwrap());
    let mut stream = TcpStream::connect(&host).unwrap();
    stream
        .set_read_timeout(Some(Duration::from_secs(3)))
        .unwrap();
    write!(
        stream,
        "GET {target} HTTP/1.1\r\nHost: {}\r\n\r\n",
        host_override.unwrap_or(&host)
    )
    .unwrap();
    let mut response = String::new();
    stream.read_to_string(&mut response).unwrap();
    assert!(!response.contains("SYNTHETIC_CODE"));
    response.split(' ').nth(1).unwrap().parse().unwrap()
}
fn respond(url: &Url) -> thread::JoinHandle<()> {
    let args: std::collections::HashMap<_, _> = url
        .query_pairs()
        .map(|(key, value)| (key.into_owned(), value.into_owned()))
        .collect();
    assert_eq!(
        url.origin().ascii_serialization(),
        "https://accounts.google.com"
    );
    assert_eq!(args["code_challenge_method"], "S256");
    assert_eq!(args["scope"], SCOPE);
    assert_eq!(args["include_granted_scopes"], "false");
    assert!(!url.as_str().contains("SYNTHETIC_REFRESH"));
    let redirect = Url::parse(&args["redirect_uri"]).unwrap();
    assert_eq!(redirect.host_str(), Some("127.0.0.1"));
    let target = format!(
        "/oauth2/callback?state={}&code=SYNTHETIC_CODE",
        args["state"]
    );
    thread::spawn(move || {
        assert_eq!(send(&redirect, &target, None), 200);
    })
}

#[test]
fn pkce_flow_defers_refresh_persistence_until_verified_account_and_accept_is_idempotent() {
    let (service, transport, folder) = service();
    let work = service.begin("synthetic-1").unwrap();
    let mut challenge = String::new();
    let candidate = service
        .authorize_with(&work, true, |url| {
            challenge = url
                .query_pairs()
                .find(|(key, _)| key == "code_challenge")
                .unwrap()
                .1
                .into_owned();
            respond(url);
            Ok(())
        })
        .unwrap();
    service.finish(&work);
    assert_eq!(candidate.access_token, "SYNTHETIC_ACCESS");
    assert!(!folder.join("refresh.dpapi").exists());
    let calls = transport.calls.lock().unwrap();
    assert_eq!(calls.len(), 1);
    let form: std::collections::HashMap<_, _> = calls[0].iter().cloned().collect();
    assert_eq!(form["code"], "SYNTHETIC_CODE");
    assert_eq!(
        URL_SAFE_NO_PAD.encode(Sha256::digest(form["code_verifier"].as_bytes())),
        challenge
    );
    assert!(service.accept("unknown", "account-a").is_err());
    let first = service
        .accept(&candidate.authorization_id, "account-a")
        .unwrap();
    let retry = service
        .accept(&candidate.authorization_id, "account-a")
        .unwrap();
    assert_eq!(first.warning, retry.warning);
    #[cfg(windows)]
    assert!(first.warning.is_none());
    #[cfg(not(windows))]
    {
        assert!(first.warning.is_some());
        assert!(!folder.join("refresh.dpapi").exists());
    }
    service.disconnect().unwrap();
    assert!(!folder.join("refresh.dpapi").exists());
    fs::remove_dir_all(folder).unwrap();
}

#[test]
fn invalid_callback_host_path_state_and_duplicates_are_rejected_before_valid_return() {
    let (service, _, folder) = service();
    let work = service.begin("callback-test").unwrap();
    let receiver = loopback::Receiver::bind("/oauth2/callback").unwrap();
    let redirect = Url::parse(&receiver.redirect).unwrap();
    let client = thread::spawn(move || {
        assert_eq!(
            send(&redirect, "/oauth2/callback?state=wrong&code=x", None),
            400
        );
        assert_eq!(send(&redirect, "/wrong?state=expected&code=x", None), 400);
        assert_eq!(
            send(
                &redirect,
                "/oauth2/callback?state=expected&code=x",
                Some("other.invalid")
            ),
            400
        );
        assert_eq!(
            send(
                &redirect,
                "/oauth2/callback?state=expected&state=expected&code=x",
                None
            ),
            400
        );
        assert_eq!(
            send(
                &redirect,
                "/oauth2/callback?state=expected&code=x&code=y",
                None
            ),
            400
        );
        assert_eq!(
            send(
                &redirect,
                "/oauth2/callback?state=expected&code=SYNTHETIC_CODE",
                None
            ),
            200
        );
    });
    assert!(
        matches!(receiver.receive(&work, "expected", None, Duration::from_secs(5)).unwrap(), loopback::Callback::Code(code) if code == "SYNTHETIC_CODE")
    );
    client.join().unwrap();
    service.finish(&work);
    fs::remove_dir_all(folder).unwrap();
}

#[test]
fn cancel_before_dispatch_and_during_callback_are_prompt_and_request_bookkeeping_is_bounded() {
    let (service, _, folder) = service();
    service.cancel("not-started");
    assert!(service.begin("not-started").is_err());
    let work = service.begin("cancelled").unwrap();
    assert!(service.begin("concurrent").is_err());
    let receiver = loopback::Receiver::bind("/oauth2/callback").unwrap();
    service.cancel("cancelled");
    let start = Instant::now();
    assert!(receiver
        .receive(&work, "state", None, Duration::from_secs(180))
        .is_err());
    assert!(start.elapsed() < Duration::from_secs(1));
    service.finish(&work);
    for i in 0..300 {
        service.cancel(&format!("old-{i}"));
    }
    assert_eq!(service.state.lock().unwrap().cancelled.len(), 128);
    let next = service.begin("new-request").unwrap();
    service.finish(&next);
    fs::remove_dir_all(folder).unwrap();
}

#[test]
fn disconnect_and_expired_or_foreign_account_confirmation_cannot_persist_candidate() {
    let (service, _, folder) = service();
    for id in ["foreign", "expired", "disconnected"] {
        let work = service.begin(id).unwrap();
        let candidate = service
            .authorize_with(&work, true, |url| {
                respond(url);
                Ok(())
            })
            .unwrap();
        service.finish(&work);
        match id {
            "foreign" => {
                service
                    .state
                    .lock()
                    .unwrap()
                    .pending
                    .as_mut()
                    .unwrap()
                    .credential
                    .account = "account-a".into()
            }
            "expired" => {
                service.state.lock().unwrap().pending.as_mut().unwrap().at =
                    Instant::now() - Duration::from_secs(121)
            }
            _ => service.disconnect().unwrap(),
        }
        assert!(service
            .accept(&candidate.authorization_id, "account-b")
            .is_err());
        assert!(!folder.join("refresh.dpapi").exists());
    }
    fs::remove_dir_all(folder).unwrap();
}

#[test]
fn picker_uses_fixed_https_page_without_tokens_and_requires_current_account_return() {
    let (service, _, folder) = service();
    service.state.lock().unwrap().account = Some("account-a".into());
    let work = service.begin("picker-1").unwrap();
    let result = service.pick_with(&work, "account-a", |url| {
        assert_eq!(url.as_str().split('#').next().unwrap(), PICKER_PAGE);
        let args: std::collections::HashMap<_, _> = url::form_urlencoded::parse(url.fragment().unwrap().as_bytes()).map(|(k, v)| (k.into_owned(), v.into_owned())).collect();
        assert_eq!(args.len(), 3); assert_eq!(args["account"], "account-a");
        let redirect = Url::parse(&args["callback"]).unwrap();
        let state = args["state"].clone();
        thread::spawn(move || {
            assert_eq!(send(&redirect, &format!("/drive-folder/callback?state={state}&account=account-b&folder=synthetic-folder"), None), 400);
            assert_eq!(send(&redirect, &format!("/drive-folder/callback?state={state}&account=account-a&folder=synthetic-folder"), None), 200);
        }); Ok(())
    }).unwrap();
    assert_eq!(result.as_deref(), Some("synthetic-folder"));
    service.finish(&work);
    fs::remove_dir_all(folder).unwrap();
}

#[test]
fn callback_timeout_and_google_denial_do_not_produce_candidates() {
    let (service, _, folder) = service();
    let work = service.begin("timeout").unwrap();
    let receiver = loopback::Receiver::bind("/oauth2/callback").unwrap();
    assert!(receiver
        .receive(&work, "state", None, Duration::from_millis(40))
        .is_err());
    let redirect = Url::parse(&receiver.redirect).unwrap();
    let client = thread::spawn(move || {
        assert_eq!(
            send(
                &redirect,
                "/oauth2/callback?state=state&error=access_denied",
                None
            ),
            200
        );
    });
    assert!(matches!(
        receiver
            .receive(&work, "state", None, Duration::from_secs(2))
            .unwrap(),
        loopback::Callback::Cancelled
    ));
    client.join().unwrap();
    service.finish(&work);
    fs::remove_dir_all(folder).unwrap();
}

#[test]
fn candidate_validation_rejects_missing_scope_and_invalid_expiry() {
    let mut token = Tokens {
        access_token: "synthetic".into(),
        refresh_token: String::new(),
        expires_in: 3600,
        scope: SCOPE.into(),
    };
    assert!(token.validate().is_ok());
    token.scope = "unrelated".into();
    assert!(token.validate().is_err());
    token.scope = SCOPE.into();
    token.expires_in = 0;
    assert!(token.validate().is_err());
    token.expires_in = u64::MAX;
    assert!(token.validate().is_err());
}

#[test]
fn cancelled_token_exchange_cannot_leave_late_candidate_or_refresh_file() {
    use std::sync::Condvar;
    struct Held {
        started: AtomicBool,
        release: Mutex<bool>,
        gate: Condvar,
    }
    impl TokenTransport for Held {
        fn exchange(&self, _: &[(&str, &str)]) -> Result<Tokens, TokenFailure> {
            self.started.store(true, Ordering::Release);
            let guard = self.release.lock().unwrap();
            let (guard, _) = self
                .gate
                .wait_timeout_while(guard, Duration::from_secs(3), |released| !*released)
                .unwrap();
            if !*guard {
                return Err("Synthetic gate timed out".into());
            }
            Ok(Tokens {
                access_token: "SYNTHETIC_LATE".into(),
                refresh_token: "SYNTHETIC_REFRESH".into(),
                expires_in: 3600,
                scope: SCOPE.into(),
            })
        }
    }
    let (mut service, _, folder) = service();
    let transport = Arc::new(Held {
        started: AtomicBool::new(false),
        release: Mutex::new(false),
        gate: Condvar::new(),
    });
    Arc::get_mut(&mut service).unwrap().transport = transport.clone();
    let work = service.begin("late-http").unwrap();
    let worker_service = service.clone();
    let thread = thread::spawn(move || {
        let _active = Active(&worker_service, &work);
        worker_service.authorize_with(&work, true, |url| {
            respond(url);
            Ok(())
        })
    });
    let deadline = Instant::now() + Duration::from_secs(2);
    while !transport.started.load(Ordering::Acquire) && Instant::now() < deadline {
        thread::sleep(Duration::from_millis(5));
    }
    assert!(transport.started.load(Ordering::Acquire));
    service.cancel("late-http");
    *transport.release.lock().unwrap() = true;
    transport.gate.notify_all();
    assert!(thread.join().unwrap().is_err());
    assert!(service.state.lock().unwrap().active.is_none());
    assert!(service.state.lock().unwrap().pending.is_none());
    assert!(!folder.join("refresh.dpapi").exists());
    fs::remove_dir_all(folder).unwrap();
}

#[test]
fn new_verified_session_preserves_unreadable_existing_protected_credentials() {
    let (service, _, folder) = service();
    fs::write(
        folder.join("refresh.dpapi"),
        b"synthetic existing damaged protected file",
    )
    .unwrap();
    let work = service.begin("preserve-damaged").unwrap();
    let candidate = service
        .authorize_with(&work, false, |url| {
            respond(url);
            Ok(())
        })
        .unwrap();
    service.finish(&work);
    assert!(service
        .accept(&candidate.authorization_id, "account-a")
        .unwrap()
        .warning
        .is_some());
    assert_eq!(
        fs::read(folder.join("refresh.dpapi")).unwrap(),
        b"synthetic existing damaged protected file"
    );
    service.disconnect().unwrap();
    fs::remove_dir_all(folder).unwrap();
}

#[cfg(windows)]
#[test]
fn windows_refresh_reuses_protected_credential_without_browser_and_rejects_changed_account() {
    let (service, transport, folder) = service();
    let snapshot = service.store.snapshot().unwrap();
    service
        .store
        .save(
            &Credential {
                refresh: "SYNTHETIC_OLD_REFRESH".into(),
                account: "account-a".into(),
                scope: SCOPE.into(),
            },
            &snapshot.version,
        )
        .unwrap();
    let work = service.begin("refresh-session").unwrap();
    let candidate = service
        .authorize_with(&work, false, |_| Err("Unexpected browser opening".into()))
        .unwrap();
    service.finish(&work);
    assert_eq!(
        transport.calls.lock().unwrap()[0]
            .iter()
            .find(|(key, _)| key == "grant_type")
            .unwrap()
            .1,
        "refresh_token"
    );
    assert!(service
        .accept(&candidate.authorization_id, "account-b")
        .is_err());
    assert!(service
        .accept(&candidate.authorization_id, "account-a")
        .unwrap()
        .warning
        .is_none());
    service.disconnect().unwrap();
    fs::remove_dir_all(folder).unwrap();
}

#[test]
fn native_setup_preflights_missing_configuration_and_owns_cancellation_and_validation() {
    let (service, transport, folder) = service();
    service.client.lock().unwrap().secret.clear();
    let work = service.begin("missing-config").unwrap();
    let result = service.authorize_with(&work, false, |_| {
        panic!("Consent must not open before local setup")
    });
    service.finish(&work);
    assert!(result.err().unwrap().contains("zuerst"));
    assert!(transport.calls.lock().unwrap().is_empty());
    let installed = folder.join("downloaded.json");
    let bytes = serde_json::to_vec(&serde_json::json!({"installed": {
        "client_id": service.config.desktop_client_id, "client_secret": "SYNTHETIC_IMPORT_SECRET", "token_uri": TOKEN_URL
    }})).unwrap();
    fs::write(&installed, &bytes).unwrap();
    let work = service.begin("cancel-setup").unwrap();
    assert!(service
        .configure(work, || {
            service.cancel("cancel-setup");
            Some(installed.clone())
        })
        .is_err());
    assert!(!service.configuration().unwrap().configured);
    assert!(!folder.join("desktop-client-v1.dpapi").exists());
    let work = service.begin("dismiss-setup").unwrap();
    assert!(service.configure(work, || None).unwrap().is_none());
    fs::write(
        &installed,
        br#"{"web":{"client_id":"WRONG","client_secret":"PRIVATE_NOT_FOR_RENDERER"}}"#,
    )
    .unwrap();
    let work = service.begin("wrong-setup").unwrap();
    let error = service
        .configure(work, || Some(installed.clone()))
        .err()
        .unwrap();
    assert!(!error.contains("PRIVATE"));
    assert!(!service.configuration().unwrap().configured);
    fs::write(&installed, &bytes).unwrap();
    let work = service.begin("valid-setup").unwrap();
    let status = service
        .configure(work, || Some(installed.clone()))
        .unwrap()
        .unwrap();
    assert!(status.configured);
    let status_json = serde_json::to_string(&status).unwrap();
    assert!(!status_json.contains("SYNTHETIC_IMPORT_SECRET"));
    assert!(!status_json.contains("downloaded.json"));
    assert_eq!(fs::read(&installed).unwrap(), bytes);
    // The configuration is immediately usable, without env changes or restart.
    let work = service.begin("after-setup").unwrap();
    let candidate = service
        .authorize_with(&work, true, |url| {
            respond(url);
            Ok(())
        })
        .unwrap();
    service.finish(&work);
    assert_eq!(candidate.access_token, "SYNTHETIC_ACCESS");
    assert!(transport.calls.lock().unwrap()[0]
        .iter()
        .any(|(key, value)| key == "client_secret" && value == "SYNTHETIC_IMPORT_SECRET"));
    #[cfg(not(windows))]
    {
        assert!(status.warning.unwrap().contains("nur für diese Sitzung"));
        assert!(!folder.join("desktop-client-v1.dpapi").exists());
    }
    #[cfg(windows)]
    {
        assert!(status.warning.is_none());
        let encrypted = fs::read(folder.join("desktop-client-v1.dpapi")).unwrap();
        assert!(!encrypted
            .windows(b"SYNTHETIC_IMPORT_SECRET".len())
            .any(|bytes| bytes == b"SYNTHETIC_IMPORT_SECRET"));
        let reloaded = DesktopServices::new(folder.join("refresh.dpapi")).unwrap();
        assert!(reloaded.configuration().unwrap().configured);
        assert_eq!(
            reloaded.client.lock().unwrap().secret.as_str(),
            "SYNTHETIC_IMPORT_SECRET"
        );
    }
    fs::remove_dir_all(folder).unwrap();
}

#[cfg(windows)]
#[test]
fn protected_client_repair_backs_up_damage_and_rejects_concurrent_changes() {
    let (service, _, folder) = service();
    let path = folder.join("desktop-client-v1.dpapi");
    let damaged = b"SYNTHETIC damaged encrypted config";
    fs::write(&path, damaged).unwrap();
    let missing = DesktopServices::new(folder.join("refresh.dpapi")).unwrap();
    assert!(!missing.configuration().unwrap().configured);
    assert!(missing.configuration().unwrap().warning.is_some());
    let installed = folder.join("downloaded.json");
    fs::write(
        &installed,
        serde_json::to_vec(&serde_json::json!({"installed": {
            "client_id": service.config.desktop_client_id, "client_secret": "SYNTHETIC_NEW_SECRET"
        }}))
        .unwrap(),
    )
    .unwrap();
    let work = missing.begin("repair-client").unwrap();
    assert!(missing
        .configure(work, || Some(installed.clone()))
        .unwrap()
        .unwrap()
        .warning
        .is_none());
    let backups = stromscript_filestore::list_backups(&path).unwrap();
    assert!(!backups.is_empty());
    assert_eq!(
        stromscript_filestore::read_backup(&path, &backups[0].id).unwrap(),
        damaged
    );
    let snapshot = client_config::snapshot(&path).unwrap().1;
    client_config::save_protected(
        &service.config.desktop_client_id,
        &path,
        "SYNTHETIC_CONCURRENT_SECRET",
        &snapshot,
    )
    .unwrap();
    assert!(client_config::save_protected(
        &service.config.desktop_client_id,
        &path,
        "STALE",
        &snapshot
    )
    .is_err());
    assert_eq!(
        client_config::load_protected(&service.config.desktop_client_id, &path)
            .unwrap()
            .unwrap()
            .as_str(),
        "SYNTHETIC_CONCURRENT_SECRET"
    );
    let before = fs::read(&path).unwrap();
    let work = missing.begin("concurrent-client").unwrap();
    let configured = missing
        .configure(work, || {
            fs::write(&path, b"CONCURRENT").unwrap();
            Some(installed.clone())
        })
        .unwrap()
        .unwrap();
    assert!(configured.configured);
    assert!(configured
        .warning
        .unwrap()
        .contains("nur für diese Sitzung"));
    assert_eq!(fs::read(&path).unwrap(), b"CONCURRENT");
    assert_ne!(before, b"CONCURRENT");
    fs::remove_dir_all(folder).unwrap();
}

#[test]
fn silent_restore_without_a_protected_grant_never_starts_an_oauth_exchange() {
    let (service, transport, folder) = service();
    let work = service.begin("silent-restore").unwrap();
    let result = service.restore(work);
    assert!(result.is_err());
    assert!(transport.calls.lock().unwrap().is_empty());
    assert!(service.state.lock().unwrap().active.is_none());
    assert!(service.state.lock().unwrap().pending.is_none());
    assert!(!folder.join("refresh.dpapi").exists());
    fs::remove_dir_all(folder).unwrap();
}
