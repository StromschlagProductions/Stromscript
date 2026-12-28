import {LabDrive} from './idea-lab/drive';
import { repairParagraphIds, validate } from "./model";
import {
  driveContract as c,
  metadata,
  infoFromFile,
  decodeRevision,
  canonical,
  heads,
  projectFilename,
  type Revision,
  type RevisionInfo,
} from "./sync-protocol";
export type DriveFailure =
  "auth" | "offline" | "permission" | "quota" | "network" | "invalid" | "superseded";
export class DriveError extends Error {
  constructor(
    public kind: DriveFailure,
    message: string,
    public status = 0,
    public retryAfter = 0,
  ) {
    super(message);
  }
}
const api = "https://www.googleapis.com/drive/v3/";
const upload = "https://www.googleapis.com/upload/drive/v3/files";
const fields =
  "id,name,mimeType,description,appProperties,createdTime,parents,size,trashed,capabilities(canAddChildren)";
const rootQuery =
  "trashed = false and appProperties has { key='ssApp' and value='stromscript' }";
export interface DriveAccount {
  permissionId: string;
  displayName: string;
  emailAddress?: string;
}
export class DriveApi {
  constructor(
    private token: () => string,
    private fetcher: typeof fetch = fetch,
    readonly signal?: AbortSignal,
  ) {}
  withSignal(signal:AbortSignal){return new DriveApi(this.token,this.fetcher,AbortSignal.any([signal,...(this.signal?[this.signal]:[])]));}
  check() {
    if (this.signal?.aborted) throw superseded();
  }
  private async request(url: string, init: RequestInit = {}) {
    this.check();
    const token = this.token();
    if (!token) throw new DriveError("auth", "Google-Anmeldung erforderlich.");
    const parsed = new URL(url);
    if (
      parsed.protocol !== "https:" ||
      parsed.hostname !== "www.googleapis.com"
    )
      throw new DriveError("invalid", "Ungültiges Google-Ziel.");
    let r: Response;
    try {
      r = await this.fetcher.call(globalThis, url, {
        ...init,
        signal: AbortSignal.any([AbortSignal.timeout(120000), ...[this.signal, init.signal].filter((s): s is AbortSignal => !!s)]),
        redirect: "error",
        credentials: "omit",
        cache: "no-store",
        headers: { ...init.headers, Authorization: `Bearer ${token}` },
      });
    } catch {
      this.check();
      throw new DriveError(
        navigator.onLine ? "network" : "offline",
        navigator.onLine
          ? "Google Drive ist momentan nicht erreichbar. Lokal gespeicherte Änderungen bleiben erhalten."
          : "Offline – lokal gespeichert.",
      );
    }
    this.check();
    if (!r.ok) {
      const retry = Number(r.headers.get("Retry-After")) || 0;
      if (r.status === 412)
        throw new DriveError(
          "invalid",
          "Konflikt – die Drive-Datei wurde gleichzeitig geändert. Lokale Änderungen und Historie bleiben erhalten.",
          412,
        );
      if (r.status === 401)
        throw new DriveError(
          "auth",
          "Google-Anmeldung erforderlich. Lokale Änderungen bleiben erhalten.",
          401,
        );
      if (r.status === 403)
        throw new DriveError(
          "permission",
          "Google Drive verweigert den Zugriff. Berechtigung und verfügbaren Speicher prüfen.",
          403,
          retry,
        );
      if (r.status === 429 || r.status >= 500)
        throw new DriveError(
          "quota",
          "Google Drive ist vorübergehend ausgelastet. Änderungen warten lokal.",
          r.status,
          retry,
        );
      throw new DriveError(
        "network",
        "Drive-Anfrage fehlgeschlagen. Keine lokale Fassung wurde ersetzt.",
        r.status,
        retry,
      );
    }
    return r;
  }
  async account(): Promise<DriveAccount> {
    const r = await (
      await this.request(
        api + "about?fields=user(permissionId,displayName,emailAddress)",
      )
    ).json();
    if (!r.user?.permissionId)
      throw new DriveError(
        "invalid",
        "Google-Konto konnte nicht eindeutig zugeordnet werden.",
      );
    return r.user;
  }
  private async list(q: string, extraFields = "") {
    const files: any[] = [];
    let pageToken = "";
    const seen = new Set<string>();
    do {
      const args = new URLSearchParams({
        q,
        spaces: "drive",
        includeItemsFromAllDrives: "true",
        supportsAllDrives: "true",
        pageSize: "1000",
        fields: `nextPageToken,files(${fields}${extraFields ? "," + extraFields : ""})`,
      });
      if (pageToken) args.set("pageToken", pageToken);
      const response = await (await this.request(api + "files?" + args)).json();
      if (!Array.isArray(response.files))
        throw new DriveError("invalid", "Ungültige Drive-Dokumentliste.");
      files.push(...response.files);
      pageToken = response.nextPageToken ?? "";
      if (
        typeof pageToken !== "string" ||
        files.length > 50000 ||
        (pageToken && seen.has(pageToken))
      )
        throw new DriveError(
          "invalid",
          "Drive-Dokumentliste ist unvollständig. Keine automatische Änderung.",
        );
      seen.add(pageToken);
    } while (pageToken);
    return files;
  }
  async revisions(documentId?: string): Promise<RevisionInfo[]> {
    if (documentId && !/^[0-9a-f-]{36}$/i.test(documentId))
      throw new DriveError("invalid", "Ungültige Dokument-ID.");
    const q =
      rootQuery +
      ` and mimeType='${c.mimeType}'` +
      (documentId
        ? ` and appProperties has { key='ssDocument' and value='${documentId}' }`
        : "");
    return (await this.list(q)).map(infoFromFile);
  }
  async file(id: string, extraFields = ""): Promise<any | undefined> {
    if (!/^[a-zA-Z0-9_-]+$/.test(id))
      throw new DriveError("invalid", "Ungültige Drive-ID.");
    try {
      return await (
        await this.request(
          api +
            `files/${id}?supportsAllDrives=true&fields=${encodeURIComponent(fields + (extraFields ? "," + extraFields : ""))}`,
        )
      ).json();
    } catch (e) {
      if (e instanceof DriveError && e.status === 404) return;
      throw e;
    }
  }
  async checkFolder(id: string) {
    const f = await this.file(id);
    if (
      !f ||
      f.trashed ||
      f.mimeType !== "application/vnd.google-apps.folder" ||
      f.capabilities?.canAddChildren !== true
    )
      throw new DriveError(
        "permission",
        "Der gewählte Ordner ist nicht verfügbar oder erlaubt keine neuen Dateien.",
      );
    return f;
  }
  async storage(): Promise<{ id: string; name: string } | undefined> {
    const files = await this.list(
      rootQuery +
        ` and mimeType='${c.storageMimeType}' and appProperties has { key='ssRole' and value='storage' }`,
    );
    files.sort(
      (a, b) =>
        String(b.createdTime).localeCompare(String(a.createdTime)) ||
        String(b.id).localeCompare(String(a.id)),
    );
    if (!files.length) return;
    let value: any;
    try {
      value = JSON.parse(files[0].description);
    } catch {
      throw new DriveError(
        "invalid",
        "Der Drive-Speicherort ist beschädigt. Bitte bewusst neu auswählen.",
      );
    }
    const f = await this.checkFolder(value.rootId);
    return { id: f.id, name: f.name };
  }
  private async createMetadata(meta: any) {
    const existing = await this.file(meta.id);
    if (existing) {
      if (
        existing.appProperties?.ssApp !== "stromscript" ||
        existing.appProperties?.ssRole !== meta.appProperties.ssRole ||
        existing.mimeType !== meta.mimeType ||
        (meta.description !== undefined &&
          existing.description !== meta.description) ||
        canonical(existing.parents ?? []) !== canonical(meta.parents ?? [])
      )
        throw new DriveError(
          "invalid",
          "Die vorgesehene Drive-ID wird bereits anders verwendet.",
        );
      return existing;
    }
    const result = await (
      await this.request(
        api +
          "files?supportsAllDrives=true&ignoreDefaultVisibility=true&fields=" +
          encodeURIComponent(fields),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(meta),
        },
      )
    ).json();
    if (result.id !== meta.id)
      throw new DriveError(
        "invalid",
        "Drive hat die angeforderte Datei-ID nicht bestätigt.",
      );
    return result;
  }
  private async ownFolder(
    role: string,
    parent: string,
    name: string,
    id: string,
    documentId = "",
  ) {
    const query =
      rootQuery +
      " and mimeType='application/vnd.google-apps.folder'" +
      ` and appProperties has { key='ssRole' and value='${role}' }` +
      (parent ? ` and '${parent}' in parents` : " and 'root' in parents") +
      (documentId
        ? ` and appProperties has { key='ssDocument' and value='${documentId}' }`
        : "");
    const folders = await this.list(query);
    folders.sort(
      (a, b) =>
        String(a.createdTime).localeCompare(String(b.createdTime)) ||
        String(a.id).localeCompare(String(b.id)),
    );
    if (folders.length) return folders[0];
    return await this.createMetadata({
      id,
      name,
      mimeType: "application/vnd.google-apps.folder",
      ...(parent ? { parents: [parent] } : {}),
      appProperties: {
        ssApp: "stromscript",
        ssRole: role,
        ...(documentId ? { ssDocument: documentId } : {}),
      },
    });
  }
  async configureStorage(plan: {
    mode: string;
    parent: string;
    ids: string[];
  }) {
    let f: any;
    if (plan.mode === "auto")
      f = await this.ownFolder("workspace", "", c.folderName, plan.ids[0]);
    else {
      f = await this.checkFolder(plan.parent);
      if (plan.mode === "child")
        f = await this.ownFolder("workspace", f.id, c.folderName, plan.ids[0]);
      else if (plan.mode !== "existing")
        throw new DriveError("invalid", "Unbekannter Speicherortmodus.");
    }
    f = await this.checkFolder(f.id);
    try {
      const current = await this.storage();
      if (current?.id === f.id) return current;
    } catch (e) {
      if (
        !(e instanceof DriveError) ||
        (!["invalid", "permission"].includes(e.kind) && e.status !== 404)
      )
        throw e;
    }
    await this.createMetadata({
      id: plan.ids[1],
      name: "STROMSCRIPT-Speicherort.json",
      mimeType: c.storageMimeType,
      parents: [f.id],
      description: JSON.stringify({ schema: 1, rootId: f.id }),
      appProperties: { ssApp: "stromscript", ssRole: "storage" },
    });
    return { id: String(f.id), name: String(f.name) };
  }
  async revisionFolder(documentId: string, base: string) {
    const revisions = await this.list(
      rootQuery +
        ` and mimeType='${c.mimeType}' and appProperties has { key='ssDocument' and value='${documentId}' } and appProperties has { key='ssRevision' and value='${base}' }`,
    );
    const f = revisions.sort((a, b) =>
      String(a.id).localeCompare(String(b.id)),
    )[0];
    if (!f || !Array.isArray(f.parents) || f.parents.length !== 1)
      throw new DriveError(
        "invalid",
        "Der bisherige Projektordner konnte nicht eindeutig bestimmt werden. Keine automatische Verschiebung.",
      );
    await this.checkFolder(f.parents[0]);
    return String(f.parents[0]);
  }
  async projectFolder(root: string, documentId: string, ids: string[]) {
    if (!/^[0-9a-f-]{36}$/i.test(documentId))
      throw new DriveError("invalid", "Ungültige Projekt-ID.");
    await this.checkFolder(root);
    const projects = await this.ownFolder("projects", root, "Projekte", ids[0]);
    const history = await this.ownFolder(
      "history",
      root,
      "Frühere Fassungen",
      ids[1],
    );
    return String(history.id);
  }

  /** Stable IDs are persisted by the caller before any mutation. History stays append-only. */
  async publishCurrent(revision: Revision, folderId: string, ids: string[]) {
    const documentId = revision.documentId;
    const tips = heads(await this.revisions(documentId), documentId);
    if (tips.length !== 1 || tips[0].revisionId !== revision.revisionId)
      throw new DriveError(
        "invalid",
        "Konflikt – die aktuelle Drive-Datei wurde nicht überschrieben.",
      );
    let folder = await this.checkFolder(folderId),
      root = "",
      legacy: any;
    const seen = new Set<string>();
    for (let i = 0; i < 10; i++) {
      if (seen.has(folder.id))
        throw new DriveError("invalid", "Zyklische Drive-Ablage.");
      seen.add(folder.id);
      const role = folder.appProperties?.ssRole;
      if (role === "project") legacy = folder;
      if (role === "history" || role === "projects") {
        root = folder.parents?.[0];
        break;
      }
      if (role === "workspace" || !["revisions", "project"].includes(role)) {
        root = folder.id;
        break;
      }
      if (folder.parents?.length !== 1) break;
      folder = await this.checkFolder(folder.parents[0]);
    }
    if (!root || ids.length !== 3)
      throw new DriveError(
        "invalid",
        "Der bisherige Speicherort ist nicht eindeutig.",
      );
    await this.checkFolder(root);
    const projects = await this.ownFolder("projects", root, "Projekte", ids[0]);
    const history = await this.ownFolder(
      "history",
      root,
      "Frühere Fassungen",
      ids[1],
    );
    const own = await this.list(
      rootQuery +
        ` and appProperties has { key='ssRole' and value='current' } and appProperties has { key='ssDocument' and value='${documentId}' }`,
    );
    if (own.length > 1)
      throw new DriveError(
        "invalid",
        "Mehrere aktuelle Drive-Dateien erkannt. Keine automatische Überschreibung; alle Fassungen bleiben erhalten.",
      );
    const name = projectFilename(revision.name);
    const escaped = name.replaceAll("\\", "\\\\").replaceAll("'", "\\'");
    const collisions = await this.list(
      `trashed=false and '${projects.id}' in parents and name='${escaped}'`,
    );
    if (collisions.some((f) => f.id !== own[0]?.id))
      throw new DriveError(
        "invalid",
        "Namenskollision auf Drive. Bitte das Projekt unter einem anderen Namen speichern. Keine fremde Datei wurde verändert.",
      );
    const previous = own[0];
    const fileId = previous?.id ?? ids[2];
    const body = canonical(revision.document),
      bytes = new TextEncoder().encode(body);
    if (previous) {
      // v3 has no JSON ETag; an HTTP header is not a browser-safe contract.
      // Capture v2's documented JSON ETag BEFORE reading metadata and content.
      const guard = await (
        await this.request(
          "https://www.googleapis.com/drive/v2/files/" +
            fileId +
            "?supportsAllDrives=true&fields=id,etag,properties(key,value,visibility)",
        )
      ).json();
      if (guard.id !== fileId)
        throw new DriveError(
          "invalid",
          "Drive hat die Dateiidentität nicht bestätigt.",
        );
      const response = await this.request(
        api +
          `files/${fileId}?supportsAllDrives=true&fields=${encodeURIComponent(fields)}`,
      );
      const fresh = await response.json();
      if (
        fresh.appProperties?.ssApp !== "stromscript" ||
        fresh.appProperties?.ssRole !== "current" ||
        fresh.appProperties?.ssDocument !== documentId ||
        fresh.trashed
      )
        throw new DriveError(
          "invalid",
          "Die aktuelle Drive-Datei wurde verändert. Keine Überschreibung.",
        );
      const currentBody = await (
        await this.request(
          api + `files/${fileId}?alt=media&supportsAllDrives=true`,
        )
      ).text();
      const parsed = validate(repairParagraphIds(JSON.parse(currentBody)));
      if (
        canonical(parsed) === body &&
        fresh.name === name &&
        fresh.appProperties?.ssRevision === revision.revisionId
      ) {
        // Already confirmed after a lost response; migration below remains restartable.
      } else {
        const source = (await this.revisions(documentId)).find(
          (r) => r.revisionId === fresh.appProperties?.ssRevision,
        );
        if (
          !source ||
          canonical((await this.download(source)).document) !==
            canonical(parsed)
        )
          throw new DriveError(
            "invalid",
            "Konflikt – die aktuelle Datei wurde außerhalb von STROMSCRIPT geändert. Original und Historie bleiben erhalten.",
          );
        await this.replaceCurrent(fileId, revision, name, bytes, guard);
      }
    } else await this.writeCurrent(fileId, projects.id, revision, name, bytes);
    const confirmed = await this.file(fileId);
    const content = validate(
      JSON.parse(
        await (
          await this.request(
            api + `files/${fileId}?alt=media&supportsAllDrives=true`,
          )
        ).text(),
      ),
    );
    if (
      confirmed?.name !== name ||
      confirmed.appProperties?.ssRevision !== revision.revisionId ||
      canonical(content) !== body
    )
      throw new DriveError(
        "invalid",
        "Drive hat die aktuelle Projektdatei noch nicht bestätigt.",
      );
    // Move the entire old app-owned folder, including unknown contents; never delete it.
    if (legacy && legacy.parents?.includes(projects.id))
      await this.moveOwned(
        legacy.id,
        history.id,
        revision.name + " – frühere Ablage",
      );
    for (const info of await this.revisions(documentId)) {
      const meta = await this.file(info.fileId);
      if (meta && meta.parents?.length === 1)
        await this.moveOwned(
          meta.id,
          meta.parents[0] === root ? history.id : meta.parents[0],
          metadata({
            ...info,
            application: "stromscript-sync",
            schema: 1,
            document: revision.document,
          }).name,
        );
    }
    const after = heads(await this.revisions(documentId), documentId);
    if (after.length !== 1 || after[0].revisionId !== revision.revisionId)
      throw new DriveError(
        "invalid",
        "Konflikt – eine weitere Fassung wurde gleichzeitig gespeichert. Alle Fassungen bleiben erhalten.",
      );
    const duplicates = await this.list(
      rootQuery +
        ` and appProperties has { key='ssRole' and value='current' } and appProperties has { key='ssDocument' and value='${documentId}' }`,
    );
    if (duplicates.length !== 1)
      throw new DriveError(
        "invalid",
        "Mehrere aktuelle Dateien erkannt. Bitte die Fassungen prüfen.",
      );
    return {
      fileId,
      folderId: String(history.id),
      projectsId: String(projects.id),
      root,
      name,
    };
  }
  private async moveOwned(id: string, parent: string, name?: string) {
    const f = await this.file(id);
    if (f?.appProperties?.ssApp !== "stromscript" || f.trashed)
      throw new DriveError("invalid", "Fremde Datei wird nicht verschoben.");
    const same = f.parents?.includes(parent);
    if (same && (!name || f.name === name)) return;
    const query = new URLSearchParams({
      supportsAllDrives: "true",
      ...(!same
        ? { addParents: parent, removeParents: (f.parents ?? []).join(",") }
        : {}),
      fields,
    });
    await this.request(api + `files/${id}?` + query, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(name ? { name } : {}),
    });
    const confirmed = await this.file(id);
    if (
      !confirmed?.parents?.includes(parent) ||
      (name && confirmed.name !== name)
    )
      throw new DriveError(
        "invalid",
        "Ablageumstellung noch nicht bestätigt. Sie wird erneut fortgesetzt.",
      );
  }
  private async writeCurrent(
    id: string,
    parent: string,
    revision: Revision,
    name: string,
    bytes: Uint8Array,
  ) {
    const meta = {
      name,
      mimeType: "application/json",
      appProperties: {
        ssApp: "stromscript",
        ssRole: "current",
        ssDocument: revision.documentId,
        ssRevision: revision.revisionId,
      },
      id,
      parents: [parent],
    };
    const response = await this.request(
      upload +
        "?uploadType=resumable&supportsAllDrives=true&fields=" +
        encodeURIComponent(fields),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=UTF-8",
          "X-Upload-Content-Type": "application/json",
          "X-Upload-Content-Length": String(bytes.byteLength),
        },
        body: JSON.stringify(meta),
      },
    );
    const location = response.headers.get("Location");
    if (
      !location ||
      new URL(location).origin !== "https://www.googleapis.com" ||
      !new URL(location).pathname.startsWith("/upload/drive/v3/files")
    )
      throw new DriveError("invalid", "Ungültiges Drive-Uploadziel.");
    await this.request(location, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: bytes as unknown as BodyInit,
    });
  }

  private async replaceCurrent(
    id: string,
    revision: Revision,
    name: string,
    bytes: Uint8Array,
    guard: any,
  ) {
    // Never use an absent/weak validator, '*' or a version number as If-Match.
    if (
      typeof guard.etag !== "string" ||
      !/^"[\x21\x23-\x7e]+"$/.test(guard.etag)
    )
      throw new DriveError(
        "invalid",
        "Drive hat keinen sicheren Dateistand bestätigt. Keine Überschreibung. Erneut speichern ist nach Wiederherstellung der Verbindung möglich.",
      );
    const properties = (
      Array.isArray(guard.properties) ? guard.properties : []
    ).map((p: any) => ({
      key: p.key,
      value: p.value,
      visibility: p.visibility ?? "PRIVATE",
    }));
    for (const [key, value] of Object.entries({
      ssApp: "stromscript",
      ssRole: "current",
      ssDocument: revision.documentId,
      ssRevision: revision.revisionId,
    })) {
      const old = properties.find(
        (p: any) => p.key === key && p.visibility === "PRIVATE",
      );
      if (old) old.value = value;
      else properties.push({ key, value, visibility: "PRIVATE" });
    }
    const meta = { title: name, mimeType: "application/json", properties };
    const boundary = "stromscript_" + crypto.randomUUID();
    // One conditional request commits metadata AND bytes; no unguarded
    // resumable-session commit or subsequent metadata repair window.
    const encoder = new TextEncoder();
    const prefix = encoder.encode(
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n`,
    );
    const suffix = encoder.encode(`\r\n--${boundary}--\r\n`);
    const body = new Uint8Array(prefix.length + bytes.length + suffix.length);
    body.set(prefix);
    body.set(bytes, prefix.length);
    body.set(suffix, prefix.length + bytes.length);
    await this.request(
      "https://www.googleapis.com/upload/drive/v2/files/" +
        id +
        "?uploadType=multipart&supportsAllDrives=true&fields=id,etag",
      {
        method: "PUT",
        headers: {
          "Content-Type": `multipart/related; boundary=${boundary}`,
          "If-Match": guard.etag,
        },
        body,
      },
    );
  }

  private async checkDictionaryFolder(root:string) {
    await this.checkFolder(root);
    const privacy = await (await this.request(api + `files/${root}?supportsAllDrives=true&fields=id,shared,driveId`)).json();
    if (privacy.id !== root || privacy.shared !== false || privacy.driveId)
      throw new DriveError('permission','Persönliches Wörterbuch benötigt einen privaten, nicht geteilten Drive-Speicherort. Lokale Wörter bleiben erhalten.');
  }
  /** Personal sidecar, isolated from project revision queries and formats. */
  async readPersonalDictionary(root: string): Promise<{id:string; etag:string; data:unknown}[]> {
    await this.checkDictionaryFolder(root);
    const files = await this.list(rootQuery + ` and '${root}' in parents and appProperties has { key='ssRole' and value='personal-dictionary-v1' }`);
    const values = [];
    for (const file of files.sort((a,b) => String(a.id).localeCompare(String(b.id)))) {
      if (Number(file.size) > 16000000) throw new DriveError('invalid','Wörterbuchdatei ist zu groß.');
      const guard = await (await this.request(`https://www.googleapis.com/drive/v2/files/${file.id}?supportsAllDrives=true&fields=id,etag`)).json();
      if (guard.id !== file.id || typeof guard.etag !== 'string' || !/^"[\x21\x23-\x7e]+"$/.test(guard.etag))
        throw new DriveError('invalid','Drive hat keinen sicheren Wörterbuchstand bestätigt.');
      const privacy = await (await this.request(api + `files/${file.id}?supportsAllDrives=true&fields=id,shared,driveId`)).json();
      if (privacy.shared !== false || privacy.driveId) throw new DriveError('permission','Wörterbuchdatei ist nicht privat. Abgleich angehalten.');
      const fresh = await this.file(file.id);
      if (!fresh || fresh.trashed || fresh.appProperties?.ssRole !== 'personal-dictionary-v1' || fresh.appProperties?.ssApp !== 'stromscript' || !fresh.parents?.includes(root))
        throw new DriveError('invalid','Wörterbuchdatei wurde verschoben oder verändert.');
      const response = await this.request(api + `files/${file.id}?alt=media&supportsAllDrives=true`);
      const text = await response.text();
      if (text.length > 16000000) throw new DriveError('invalid','Wörterbuchdatei ist zu groß.');
      values.push({id:file.id,etag:guard.etag,data:JSON.parse(text)});
    }
    return values;
  }
  async writePersonalDictionary(root:string, data:unknown, previous?:{id:string;etag:string}) {
    await this.checkDictionaryFolder(root);
    const boundary = 'stromscript_' + crypto.randomUUID();
    const meta = previous ? {} : {name:'Persönliches Wörterbuch.stromscript-dictionary.json',mimeType:'application/json',parents:[root],appProperties:{ssApp:'stromscript',ssRole:'personal-dictionary-v1'}};
    const body = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(data)}\r\n--${boundary}--\r\n`;
    if (previous && !/^"[\x21\x23-\x7e]+"$/.test(previous.etag)) throw new DriveError('invalid','Sicherer Wörterbuchstand fehlt.');
    await this.request(previous
      ? `https://www.googleapis.com/upload/drive/v2/files/${previous.id}?uploadType=multipart&supportsAllDrives=true&fields=id,etag`
      : upload + '?uploadType=multipart&supportsAllDrives=true&ignoreDefaultVisibility=true&fields=id', {
      method: previous ? 'PUT' : 'POST',
      headers:{'Content-Type':`multipart/related; boundary=${boundary}`,...(previous ? {'If-Match':previous.etag} : {})},body,
    });
  }

  private async privateFontResource(id:string) {
    const value=await(await this.request(api+`files/${encodeURIComponent(id)}?supportsAllDrives=true&fields=id,shared,driveId`)).json();
    if(value.id!==id||value.shared!==false||value.driveId)
      throw new DriveError('permission','Bohemian Typewriter benötigt einen privaten, nicht geteilten Drive-Bereich. Die lokale Schrift bleibt erhalten.');
  }
  private async fontFolder(root:string,createId?:string) {
    await this.checkFolder(root);await this.privateFontResource(root);
    const found=await this.list(rootQuery+` and mimeType='application/vnd.google-apps.folder' and '${root}' in parents and appProperties has { key='ssRole' and value='fonts' }`);
    found.sort((a,b)=>String(a.createdTime).localeCompare(String(b.createdTime))||String(a.id).localeCompare(String(b.id)));
    const chosen=found[0]??(createId?await this.ownFolder('fonts',root,'Schriften',createId):undefined);
    if(!chosen)return;
    const folder=await this.checkFolder(chosen.id);
    if(folder.appProperties?.ssApp!=='stromscript'||folder.appProperties?.ssRole!=='fonts'||folder.parents?.length!==1||folder.parents[0]!==root)
      throw new DriveError('invalid','Der appverwaltete Schriftordner wurde verändert. Die lokale Schrift bleibt erhalten.');
    await this.privateFontResource(folder.id);return String(folder.id);
  }
  private async describeBohemian(root:string,accountId:string,folderId:string,plannedId?:string) {
    if(!/^[a-zA-Z0-9_-]+$/.test(accountId))throw new DriveError('invalid','Schriftkonto konnte nicht zugeordnet werden.');
    const candidates=await this.list(rootQuery+` and '${folderId}' in parents and appProperties has { key='ssRole' and value='bohemian-typewriter-v1' } and appProperties has { key='ssAccount' and value='${accountId}' }`);
    // A lost creation response can precede catalogue visibility. The durable
    // reserved ID is authoritative as long as all ownership checks still pass.
    if(plannedId&&!candidates.some(f=>f.id===plannedId)){const planned=await this.file(plannedId);if(planned&&!planned.trashed)candidates.push(planned);}
    candidates.sort((a,b)=>String(a.createdTime).localeCompare(String(b.createdTime))||String(a.id).localeCompare(String(b.id)));
    const selected=candidates[0];if(!selected)return;
    const guard=await(await this.request(`https://www.googleapis.com/drive/v2/files/${encodeURIComponent(selected.id)}?supportsAllDrives=true&fields=id,etag`)).json();
    if(guard.id!==selected.id||typeof guard.etag!=='string'||!/^"[\x21\x23-\x7e]+"$/.test(guard.etag))throw new DriveError('invalid','Drive hat keinen sicheren Schriftstand bestätigt.');
    const file=await this.file(selected.id);
    if(!file||file.trashed||file.appProperties?.ssApp!=='stromscript'||file.appProperties?.ssRole!=='bohemian-typewriter-v1'||file.appProperties?.ssAccount!==accountId||file.parents?.length!==1||file.parents[0]!==folderId||!['font/ttf','font/otf'].includes(file.mimeType))
      throw new DriveError('invalid','Die appverwaltete Schriftressource wurde verändert. Die lokale Schrift bleibt erhalten.');
    await this.privateFontResource(file.id);
    return {file,etag:guard.etag as string,root,folderId};
  }
  private async fontBytes(file:any) {
    if(!Number.isSafeInteger(Number(file.size))||Number(file.size)<=0||Number(file.size)>15000000)throw new DriveError('invalid','Ungültige Schriftgröße; maximal 15 MB.');
    const response=await this.request(api+`files/${encodeURIComponent(file.id)}?alt=media&supportsAllDrives=true`);
    if(Number(response.headers.get('Content-Length'))>15000000)throw new DriveError('invalid','Schrift maximal 15 MB.');
    const bytes=await response.arrayBuffer();
    if(!bytes.byteLength||bytes.byteLength>15000000)throw new DriveError('invalid','Ungültige Schriftgröße.');
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
    if(digest!==file.appProperties?.ssDigest)throw new DriveError('invalid','Die übertragene Schrift stimmt nicht mit ihrer Ressourcenkennung überein. Die lokale Schrift bleibt erhalten.');
    return {bytes,digest};
  }
  /** Private device resource only; never part of project revision queries. */
  async readBohemianResource(root:string,accountId:string) {
    const folderId=await this.fontFolder(root);if(!folderId)return;
    const described=await this.describeBohemian(root,accountId,folderId);if(!described)return;
    const {bytes,digest}=await this.fontBytes(described.file);
    return {bytes,digest,id:String(described.file.id),folderId};
  }
  /** Caller persists IDs and checks the account/root incarnation before mutation. */
  async writeBohemianResource(root:string,accountId:string,bytes:ArrayBuffer,plan:{folderId:string;fileId:string}) {
    if(!/^[a-zA-Z0-9_-]+$/.test(accountId)||!bytes.byteLength||bytes.byteLength>15000000)throw new DriveError('invalid','Ungültige Schriftressource.');
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
    const folderId=(await this.fontFolder(root,plan.folderId))!;
    const current=await this.describeBohemian(root,accountId,folderId,plan.fileId);
    if(current?.file.appProperties?.ssDigest===digest){
      try{const existing=await this.fontBytes(current.file);if(existing.digest===digest)return {id:String(current.file.id),folderId,digest};}catch(error){if(!(error instanceof DriveError)||error.kind!=='invalid'||error.status)throw error;/* Explicit setup may repair its own invalid private resource under the same ETag. */}
    }
    const mimeType=new TextDecoder().decode(bytes.slice(0,4))==='OTTO'?'font/otf':'font/ttf';
    const name='Bohemian Typewriter.'+(mimeType==='font/otf'?'otf':'ttf');
    const properties={...current?.file.appProperties,ssApp:'stromscript',ssRole:'bohemian-typewriter-v1',ssAccount:accountId,ssDigest:digest};
    const meta=current?{title:name,mimeType,properties:Object.entries(properties).map(([key,value])=>({key,value,visibility:'PRIVATE'}))}:{id:plan.fileId,name,mimeType,parents:[folderId],appProperties:properties};
    const boundary='stromscript_font_'+crypto.randomUUID();
    const body=new Blob([`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${boundary}\r\nContent-Type: ${mimeType}\r\n\r\n`,bytes,`\r\n--${boundary}--\r\n`]);
    await this.request(current?`https://www.googleapis.com/upload/drive/v2/files/${current.file.id}?uploadType=multipart&supportsAllDrives=true&fields=id,etag`:upload+'?uploadType=multipart&supportsAllDrives=true&ignoreDefaultVisibility=true&fields=id',{
      method:current?'PUT':'POST',headers:{'Content-Type':`multipart/related; boundary=${boundary}`,...(current?{'If-Match':current.etag}:{})},body,
    });
    const confirmed=await this.readBohemianResource(root,accountId);
    if(!confirmed||confirmed.digest!==digest)throw new DriveError('invalid','Drive hat die Schriftübertragung noch nicht bestätigt. Die lokale Schrift bleibt erhalten.');
    return {id:confirmed.id,folderId:confirmed.folderId,digest};
  }

  pluginLibraryWire(){const extra='shared,driveId,sha256Checksum';return {request:(url:string,init?:RequestInit)=>this.request(url,init),list:(q:string)=>this.list(q,extra),file:(id:string)=>this.file(id,extra),checkFolder:async(id:string)=>{const f=await this.file(id,extra);if(!f||f.trashed||f.mimeType!=='application/vnd.google-apps.folder'||f.capabilities?.canAddChildren!==true||f.shared!==false||f.driveId)throw new DriveError('permission','Der Archivabgleich benötigt einen privaten, beschreibbaren STROMSCRIPT-Speicherordner.');return f;},createMetadata:(meta:any)=>this.createMetadata(meta)};}
  ideaLab(root:string,accountId:string,checkIdle:()=>void=()=>{}){
    return new LabDrive({request:(url,init)=>this.request(url,init),list:q=>this.list(q),file:id=>this.file(id),checkFolder:id=>this.checkFolder(id),createMetadata:meta=>this.createMetadata(meta)},{root,accountId},checkIdle);
  }

  async generateId(): Promise<string> {
    const r = await (
      await this.request(
        api + "files/generateIds?count=1&space=drive&type=files",
      )
    ).json();
    const id = r.ids?.[0];
    if (typeof id !== "string" || !/^[a-zA-Z0-9_-]+$/.test(id))
      throw new DriveError("invalid", "Drive-Datei-ID fehlt.");
    return id;
  }
  async download(info: RevisionInfo): Promise<Revision> {
    const response = await this.request(
      api +
        `files/${encodeURIComponent(info.fileId)}?alt=media&supportsAllDrives=true`,
    );
    const length = Number(response.headers.get("Content-Length"));
    if (length > c.maxBytes)
      throw new DriveError("invalid", "Drive-Projekt ist zu groß.");
    return decodeRevision(await response.text(), info);
  }
  async existing(fileId: string): Promise<Revision | undefined> {
    try {
      const f = await (
        await this.request(
          api +
            `files/${encodeURIComponent(fileId)}?supportsAllDrives=true&fields=${fields}`,
        )
      ).json();
      return await this.download(infoFromFile(f));
    } catch (error) {
      if (error instanceof DriveError && error.status === 404) return;
      throw error;
    }
  }
  async putNew(
    fileId: string,
    folderId: string,
    revision: Revision,
  ): Promise<Revision> {
    const text = canonical(revision),
      bytes = new TextEncoder().encode(text);
    if (bytes.byteLength > c.maxBytes)
      throw new DriveError(
        "invalid",
        "Drive-Projekt ist zu groß. Die lokale Fassung bleibt erhalten.",
      );
    const present = await this.existing(fileId);
    if (present) {
      if (canonical(present) !== text)
        throw new DriveError(
          "invalid",
          "Drive-Datei-ID enthält eine andere Revision.",
        );
      return present;
    }
    const response = await this.request(
      upload +
        "?uploadType=resumable&supportsAllDrives=true&ignoreDefaultVisibility=true&fields=" +
        encodeURIComponent(fields),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=UTF-8",
          "X-Upload-Content-Type": c.mimeType,
          "X-Upload-Content-Length": String(bytes.byteLength),
        },
        body: JSON.stringify({
          id: fileId,
          parents: [folderId],
          ...metadata(revision),
        }),
      },
    );
    const location = response.headers.get("Location");
    if (
      !location ||
      new URL(location).origin !== "https://www.googleapis.com" ||
      !new URL(location).pathname.startsWith("/upload/drive/v3/files")
    )
      throw new DriveError(
        "invalid",
        "Google hat kein gültiges Uploadziel bestätigt.",
      );
    await this.request(location, {
      method: "PUT",
      headers: { "Content-Type": c.mimeType },
      body: bytes,
    });
    const confirmed = await this.existing(fileId);
    if (!confirmed || canonical(confirmed) !== text)
      throw new DriveError(
        "invalid",
        "Drive hat die gespeicherte Revision noch nicht vollständig bestätigt.",
      );
    return confirmed;
  }
}
// Tokens intentionally never enter localStorage, IndexedDB, project files or logs.
export const superseded = () => new DriveError("superseded", "Der ursprüngliche Drive-Auftrag wurde beendet. Die lokale Fassung bleibt erhalten.");
export interface AccessCandidate { access_token: string; expires_in: number; scope: string; }
/** Platform authorization supplies a candidate only. Account verification and
 * session ownership are shared; credentials never become author/project data. */
export interface AuthorizationProvider {
  prepare(): Promise<void>;
  authorize(selectAccount: boolean, signal: AbortSignal, interactive?: boolean): Promise<AccessCandidate>;
  discard?(candidate: AccessCandidate): Promise<void>;
  disconnect?(): void;
  accept?(candidate: AccessCandidate, account: DriveAccount): Promise<string | undefined>;
  warning?: string;
  configurationRequired?: boolean;
  clientId?: string;
  configure?(signal: AbortSignal): Promise<boolean>;
}
export class BrowserAuthorization implements AuthorizationProvider {
  private loading?: Promise<void>;
  prepare() {
    return (this.loading ??= new Promise<void>((resolve, reject) => {
      if ((window as any).google?.accounts?.oauth2) { resolve(); return; }
      const s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client";
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        this.loading = undefined;
        s.remove();
        reject(new DriveError("network", "Google-Anmeldung konnte nicht geladen werden. Lokales Schreiben bleibt möglich."));
      };
      document.head.append(s);
    }));
  }
  authorize(selectAccount: boolean, signal: AbortSignal): Promise<AccessCandidate> {
    const google = (window as any).google;
    if (!google?.accounts?.oauth2) return Promise.reject(new DriveError("auth", "Google-Anmeldung bitte zunächst laden."));
    return new Promise((resolve, reject) => {
      let finished = false;
      const finish = (candidate?: AccessCandidate, error?: unknown) => {
        if (finished) return;
        finished = true;
        signal.removeEventListener("abort", cancel);
        if (error) reject(error); else resolve(candidate!);
      };
      const cancel = () => finish(undefined, superseded());
      signal.addEventListener("abort", cancel, { once: true });
      if (signal.aborted) { cancel(); return; }
      try {
        const client = google.accounts.oauth2.initTokenClient({
          client_id: c.webClientId, scope: c.scope, include_granted_scopes: false,
          callback: (r: AccessCandidate & { error?: string }) => r.error
            ? finish(undefined, new DriveError("auth", "Google-Anmeldung wurde nicht vollständig bestätigt.")) : finish(r),
          error_callback: () => finish(undefined, new DriveError("auth", "Google-Anmeldung wurde abgebrochen oder das Fenster blockiert.")),
        });
        client.requestAccessToken({ prompt: selectAccount ? "select_account" : "" });
      } catch (error) { finish(undefined, error); }
    });
  }
}
export class GoogleSession {
  private access = "";
  private expires = 0;
  private lifetime = new AbortController();
  private acceptedWarning?: string;
  constructor(private provider: AuthorizationProvider = new BrowserAuthorization(), private fetcher: typeof fetch = fetch) {}
  generation = 0;
  api = new DriveApi(() => this.token());
  get signal() { return this.lifetime.signal; }
  get setupAvailable() { return !!this.provider.configure; }
  get configurationRequired() { return !!this.provider.configurationRequired; }
  get clientId() { return this.provider.clientId; }
  async configure(signal: AbortSignal) {
    const configured = await (this.provider.configure?.(signal) ?? Promise.resolve(false));
    if (configured && !signal.aborted) this.acceptedWarning = undefined;
    return configured;
  }
  get warning() { return this.acceptedWarning ?? this.provider.warning; }
  token() {
    return Date.now() < this.expires ? this.access : "";
  }
  disconnect(expected = this.generation, forget = true) {
    if (expected !== this.generation) return;
    this.lifetime.abort();
    this.lifetime = new AbortController();
    this.access = "";
    this.expires = 0;
    this.acceptedWarning = undefined;
    this.generation++;
    if (forget) this.provider.disconnect?.();
  }
  prepare() {
    return this.provider.prepare();
  }
  // Call this directly from a click after prepare(), retaining browser popup permission.
  authorize(selectAccount = false, interactive = true, expectedAccount?: string): Promise<DriveAccount> {
    this.disconnect(this.generation, false);
    const generation = ++this.generation;
    const signal = this.signal;
    // Invoke the provider synchronously to retain browser popup permission.
    return this.provider.authorize(selectAccount, signal, interactive).then(async r => {
      if (signal.aborted || generation !== this.generation) throw superseded();
      if (!r.access_token || !String(r.scope ?? "").split(" ").includes(c.scope) ||
          !Number.isFinite(Number(r.expires_in)) || Number(r.expires_in) <= 30)
        throw new DriveError("auth", "Google-Anmeldung wurde nicht vollständig bestätigt.");
      const a = await new DriveApi(() => r.access_token, this.fetcher, signal).account();
      if (signal.aborted || generation !== this.generation) throw superseded();
      if (expectedAccount && a.permissionId !== expectedAccount) {
        try { await this.provider.discard?.(r); } catch { /* No credential is accepted. */ }
        throw new DriveError("auth", "Gespeichertes Google-Konto stimmt nicht überein. Bitte bewusst erneut anmelden.");
      }
      const warning = await this.provider.accept?.(r, a);
      if (signal.aborted || generation !== this.generation) throw superseded();
      this.acceptedWarning = warning;
      this.access = r.access_token;
      this.expires = Date.now() + (Number(r.expires_in) - 30) * 1000;
      return a;
    }).catch(error => {
      // A late A failure must never disconnect an already verified B session.
      this.disconnect(generation, false);
      throw error;
    });
  }
}
