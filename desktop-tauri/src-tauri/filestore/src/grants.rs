//! Dialog-issued file capabilities. Renderer paths never authorize an access.
//! Project grants survive restart; export grants and retry receipts are bounded.
use super::{content_version, read_project_version, save_checked, version, SaveReport};
use serde::{Deserialize, Serialize};
use std::{
    collections::{HashMap, VecDeque},
    fs, io,
    path::{Path, PathBuf},
    sync::Mutex,
};
use uuid::Uuid;
const MAX_PROJECT_GRANTS: usize = 4096;
const MAX_EPHEMERAL: usize = 64;

#[derive(Clone, Serialize, Deserialize)]
struct Registry {
    version: u8,
    entries: HashMap<String, PathBuf>,
}
impl Default for Registry {
    fn default() -> Self {
        Self {
            version: 1,
            entries: HashMap::new(),
        }
    }
}
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Target {
    pub grant: String,
    pub path: String,
    pub version: String,
    pub warning: Option<String>,
}
#[derive(Default)]
struct Memory {
    projects: HashMap<String, PathBuf>,
    ephemeral: VecDeque<(String, PathBuf, bool)>,
    requests: VecDeque<(String, String)>,
}
pub struct FileGrants {
    registry: PathBuf,
    memory: Mutex<Memory>,
}
fn denied(message: &str) -> io::Error {
    io::Error::new(io::ErrorKind::PermissionDenied, message)
}
fn target_path(path: &Path) -> io::Result<PathBuf> {
    if path.exists() {
        return fs::canonicalize(path);
    }
    let parent = path
        .parent()
        .filter(|p| !p.as_os_str().is_empty())
        .unwrap_or(Path::new("."));
    Ok(fs::canonicalize(parent)?.join(path.file_name().ok_or_else(|| denied("Dateiname fehlt."))?))
}
impl FileGrants {
    pub fn new(registry: PathBuf) -> Self {
        let projects = Self::read_registry(&registry)
            .map(|(r, _)| r.entries)
            .unwrap_or_default();
        Self {
            registry,
            memory: Mutex::new(Memory {
                projects,
                ..Memory::default()
            }),
        }
    }
    fn read_registry(path: &Path) -> io::Result<(Registry, String)> {
        if !path.exists() {
            return Ok((Registry::default(), "missing".into()));
        }
        if fs::metadata(path)?.len() > 2_000_000 {
            return Err(denied("Dateifreigaben sind zu groß."));
        }
        let (text, version) = read_project_version(path)?;
        let r: Registry = serde_json::from_str(&text)
            .map_err(|e| io::Error::new(io::ErrorKind::InvalidData, e))?;
        if r.version != 1
            || r.entries.len() > MAX_PROJECT_GRANTS
            || r.entries
                .iter()
                .any(|(id, path)| Uuid::parse_str(id).is_err() || !path.is_absolute())
        {
            return Err(denied(
                "Unbekannte Dateifreigaben bleiben unverändert erhalten.",
            ));
        }
        Ok((r, version))
    }
    fn persist(&self, path: &Path) -> io::Result<(String, HashMap<String, PathBuf>)> {
        fs::create_dir_all(
            self.registry
                .parent()
                .ok_or_else(|| denied("Freigabenablage fehlt."))?,
        )?;
        for _ in 0..3 {
            // Read/merge/CAS prevents two application instances from losing
            // each other's newly authorized targets. Corrupt bytes stay intact.
            let (mut current, expected) = Self::read_registry(&self.registry)?;
            if let Some((id, _)) = current.entries.iter().find(|(_, p)| p.as_path() == path) {
                return Ok((id.clone(), current.entries));
            }
            if current.entries.len() >= MAX_PROJECT_GRANTS {
                return Err(denied("Die dauerhafte Dateifreigabenablage ist voll."));
            }
            let id = Uuid::new_v4().to_string();
            current.entries.insert(id.clone(), path.to_path_buf());
            let bytes = serde_json::to_vec(&current)?;
            match save_checked(&self.registry, &bytes, &expected, false) {
                Ok(_) => return Ok((id, current.entries)),
                Err(error)
                    if matches!(
                        error.kind(),
                        io::ErrorKind::InvalidData | io::ErrorKind::WouldBlock
                    ) =>
                {
                    continue
                }
                Err(error) => return Err(error),
            }
        }
        Err(denied(
            "Dateifreigaben werden gerade in einer anderen Instanz geändert.",
        ))
    }
    /// Call ONLY after a native dialog or native open operation selected path.
    /// observed_version must belong to the same bytes returned by native_open.
    pub fn issue(
        &self,
        path: &Path,
        project: bool,
        observed_version: Option<String>,
    ) -> io::Result<Target> {
        let path = target_path(path)?;
        let version = match observed_version {
            Some(version) => version,
            None => version(&path)?,
        };
        let mut memory = self
            .memory
            .lock()
            .map_err(|_| denied("Dateifreigaben nicht verfügbar."))?;
        let (id, warning) = if project {
            match self.persist(&path) {
                Ok((id, entries)) => {
                    memory.projects = entries;
                    (id, None)
                }
                Err(error) => {
                    // A quota/corrupt permission registry must not prevent
                    // saving the explicitly selected author file itself.
                    let id = memory
                        .projects
                        .iter()
                        .find(|(_, p)| *p == &path)
                        .map(|(id, _)| id.clone())
                        .or_else(|| {
                            memory
                                .ephemeral
                                .iter()
                                .find(|(_, p, project)| *project && p == &path)
                                .map(|(id, _, _)| id.clone())
                        })
                        .unwrap_or_else(|| Uuid::new_v4().to_string());
                    if !memory.projects.contains_key(&id)
                        && !memory.ephemeral.iter().any(|(key, _, _)| key == &id)
                    {
                        memory.ephemeral.push_back((id.clone(), path.clone(), true));
                    }
                    (id, Some(format!("Dateiziel ist für diese Sitzung freigegeben. Nach Neustart bitte erneut auswählen: {error}")))
                }
            }
        } else {
            let id = Uuid::new_v4().to_string();
            memory
                .ephemeral
                .push_back((id.clone(), path.clone(), false));
            (id, None)
        };
        while memory.ephemeral.len() > MAX_EPHEMERAL {
            memory.ephemeral.pop_front();
        }
        Ok(Target {
            grant: id,
            path: path.to_string_lossy().into_owned(),
            version,
            warning,
        })
    }
    pub fn resolve(&self, id: &str, project_only: bool) -> io::Result<PathBuf> {
        if Uuid::parse_str(id).is_err() {
            return Err(denied("Dateiziel bitte im Dateidialog auswählen."));
        }
        let mut memory = self
            .memory
            .lock()
            .map_err(|_| denied("Dateifreigaben nicht verfügbar."))?;
        if !memory.projects.contains_key(id) {
            if let Ok((registry, _)) = Self::read_registry(&self.registry) {
                memory.projects = registry.entries;
            }
        }
        let path = memory
            .projects
            .get(id)
            .cloned()
            .or_else(|| {
                memory
                    .ephemeral
                    .iter()
                    .find(|(key, _, project)| key == id && (!project_only || *project))
                    .map(|(_, p, _)| p.clone())
            })
            .ok_or_else(|| {
                denied("Dateifreigabe fehlt. Ziel bitte erneut im Dateidialog auswählen.")
            })?;
        if target_path(&path)? != path {
            return Err(denied(
                "Das ausgewählte Dateiziel wurde umgeleitet. Bitte erneut auswählen.",
            ));
        }
        Ok(path)
    }
    pub fn write(
        &self,
        id: &str,
        bytes: &[u8],
        expected: &str,
        commit: &str,
        project: bool,
    ) -> io::Result<SaveReport> {
        if Uuid::parse_str(commit).is_err() {
            return Err(denied("Ungültiger Speicherauftrag."));
        }
        let path = self.resolve(id, project)?;
        if !project {
            let memory = self
                .memory
                .lock()
                .map_err(|_| denied("Dateifreigaben nicht verfügbar."))?;
            if !memory
                .ephemeral
                .iter()
                .any(|(key, _, is_project)| key == id && !is_project)
            {
                return Err(denied(
                    "Export benötigt ein ausdrücklich gewähltes Exportziel.",
                ));
            }
        }
        let intent = format!("{id}|{expected}|{project}|{}", content_version(bytes));
        {
            let mut memory = self
                .memory
                .lock()
                .map_err(|_| denied("Dateifreigaben nicht verfügbar."))?;
            if memory
                .requests
                .iter()
                .any(|(key, value)| key == commit && value != &intent)
            {
                return Err(denied(
                    "Speicherauftrag wurde mit anderem Inhalt wiederverwendet.",
                ));
            }
            if !memory.requests.iter().any(|(key, _)| key == commit) {
                memory.requests.push_back((commit.into(), intent));
            }
            while memory.requests.len() > 256 {
                memory.requests.pop_front();
            }
        }
        save_checked(&path, bytes, expected, project)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn fixture() -> (PathBuf, FileGrants) {
        let dir = std::env::temp_dir().join(format!("stromscript-grants-{}", Uuid::new_v4()));
        fs::create_dir_all(&dir).unwrap();
        let service = FileGrants::new(dir.join("app/grants.json"));
        (dir, service)
    }
    #[test]
    fn only_issued_capabilities_survive_restart_and_exports_do_not_grant_project_access() {
        let (dir, service) = fixture();
        let project = fs::canonicalize(&dir).unwrap().join("project.stromscript");
        assert!(service.resolve(&project.to_string_lossy(), true).is_err());
        let selected = service.issue(&project, true, None).unwrap();
        assert_eq!(
            service.issue(&project, true, None).unwrap().grant,
            selected.grant
        );
        let restarted = FileGrants::new(dir.join("app/grants.json"));
        assert_eq!(restarted.resolve(&selected.grant, true).unwrap(), project);
        let export = service.issue(&dir.join("export.pdf"), false, None).unwrap();
        assert!(service.resolve(&export.grant, true).is_err());
        assert!(service
            .write(
                &selected.grant,
                b"export",
                &selected.version,
                &Uuid::new_v4().to_string(),
                false
            )
            .is_err());
        assert!(restarted.resolve(&export.grant, false).is_err());
        assert!(service.resolve(&Uuid::new_v4().to_string(), false).is_err());
    }
    #[test]
    fn separate_instances_merge_authorizations_and_retry_ids_cannot_change_payload() {
        let (dir, first) = fixture();
        let second = FileGrants::new(dir.join("app/grants.json"));
        let a = first.issue(&dir.join("a.stromscript"), true, None).unwrap();
        let b = second
            .issue(&dir.join("b.stromscript"), true, None)
            .unwrap();
        assert!(second.resolve(&a.grant, true).is_ok());
        assert!(first.resolve(&b.grant, true).is_ok());
        let commit = Uuid::new_v4().to_string();
        first
            .write(&a.grant, b"original", &a.version, &commit, true)
            .unwrap();
        first
            .write(&a.grant, b"original", &a.version, &commit, true)
            .unwrap();
        assert!(first
            .write(&a.grant, b"changed", &a.version, &commit, true)
            .is_err());
        assert_eq!(fs::read(&a.path).unwrap(), b"original");
    }
    #[test]
    fn corrupt_registry_is_preserved_and_explicit_selection_still_allows_this_session_to_save() {
        let (dir, service) = fixture();
        fs::create_dir_all(dir.join("app")).unwrap();
        fs::write(dir.join("app/grants.json"), b"corrupt registry").unwrap();
        let target = service
            .issue(&dir.join("author.stromscript"), true, None)
            .unwrap();
        assert!(target.warning.is_some());
        assert_eq!(
            service
                .issue(&dir.join("author.stromscript"), true, None)
                .unwrap()
                .grant,
            target.grant
        );
        service
            .write(
                &target.grant,
                b"author text",
                &target.version,
                &Uuid::new_v4().to_string(),
                true,
            )
            .unwrap();
        assert_eq!(
            fs::read(dir.join("app/grants.json")).unwrap(),
            b"corrupt registry"
        );
        assert_eq!(fs::read(&target.path).unwrap(), b"author text");
    }
    #[cfg(unix)]
    #[test]
    fn a_target_redirect_after_selection_is_rejected() {
        let (dir, service) = fixture();
        let path = dir.join("selected.stromscript");
        let target = service.issue(&path, true, None).unwrap();
        let other = dir.join("other.stromscript");
        fs::write(&other, b"preserve").unwrap();
        std::os::unix::fs::symlink(&other, &path).unwrap();
        assert!(service
            .write(
                &target.grant,
                b"must not write",
                &target.version,
                &Uuid::new_v4().to_string(),
                true
            )
            .is_err());
        assert_eq!(fs::read(&other).unwrap(), b"preserve");
    }
}
