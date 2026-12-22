import { presentDialog } from "./window-frame";
import { get, set, del } from "idb-keyval";
import { DriveApi, type DriveAccount } from "./drive-client";
import { pickFolder } from "./drive-picker";
import { el, button } from "./dialog";
export interface StorageLocation {
  id: string;
  name: string;
}
type Plan = { mode: string; parent: string; ids: string[] };
export async function configureDriveStorage(
  api: DriveApi,
  token: string,
  account: DriveAccount,
  current?: StorageLocation,
): Promise<StorageLocation | undefined> {
  api.check();
  const d = el("dialog", document.body);
  d.className = "project-dialog drive-storage";
  d.setAttribute("aria-label", "Google-Drive-Speicherort");
  el("h2", d, "Google-Drive-Speicherort");
  el(
    "p",
    d,
    current
      ? `Aktuell: ${current.name}. Eine Änderung gilt für neue Projekte. Bestehende Projekte und ihre Versionen bleiben am bisherigen Ort.`
      : "Wähle den Speicherbereich für STROMSCRIPT. Lokale Dokumente werden dadurch noch nicht übertragen.",
  );
  const mode = el("select", el("label", d, "Speicherort"));
  mode.setAttribute("aria-label", "Speicherort");
  for (const [v, t] of [
    ["auto", "STROMSCRIPT-Ordner automatisch erstellen / wiederverwenden"],
    ["existing", "Vorhandenen Google-Drive-Ordner auswählen"],
    ["child", "STROMSCRIPT-Unterordner im ausgewählten Ordner"],
  ])
    mode.add(new Option(t, v));
  let parent = "",
    selectedMode = "";
  const chosen = el("p", d, "Noch kein Ordner ausgewählt.");
  const error = el("p", d);
  error.setAttribute("role", "status");
  const choose = button(d, "Ordner mit Google Picker auswählen", () => {
    choose.disabled = true;
    d.close();
    void pickFolder(token, undefined, api.signal, account.permissionId)
      .then(async (id) => {
        api.check();
        if (!id) return;
        const folder = await api.checkFolder(id);
        api.check();
        parent = id;
        selectedMode = mode.value;
        chosen.textContent = `Ausgewählt: ${folder.name}`;
      })
      .catch((e) => {
        error.textContent = e.message;
      })
      .finally(() => {
        choose.disabled = false;
        if (d.isConnected && !api.signal?.aborted) presentDialog(d);
      });
  });
  choose.hidden = true;
  mode.onchange = () => {
    choose.hidden = mode.value === "auto";
    parent = "";
    chosen.textContent = "Noch kein Ordner ausgewählt.";
  };
  const pendingKey = `stromscript-storage-plan-05:${account.permissionId}`;
  let remembered: Plan | undefined;
  try { remembered = await get<Plan>(pendingKey); api.check(); }
  catch (error) { d.remove(); throw error; }
  if (remembered) {
    mode.value = remembered.mode;
    parent = remembered.parent;
    selectedMode = remembered.mode;
    choose.hidden = mode.value === "auto";
    chosen.textContent =
      "Eine unterbrochene Einrichtung kann mit Speichern fortgesetzt werden.";
  }
  return new Promise((resolve) => {
    let saving = false,
      finished = false;
    const finish = (value?: StorageLocation) => {
      if (finished) return;
      finished = true;
      api.signal?.removeEventListener("abort", cancelJob);
      d.close();
      d.remove();
      resolve(value);
    };
    const cancelJob = () => finish();
    api.signal?.addEventListener("abort", cancelJob, { once: true });
    const save = button(d, "Speicherort speichern", () => {
      if (saving) return;
      if (mode.value !== "auto" && (!parent || selectedMode !== mode.value)) {
        error.textContent =
          "Bitte zuerst einen Ordner mit Google Picker auswählen.";
        return;
      }
      saving = true;
      save.disabled = true;
      cancel.disabled = true;
      choose.disabled = true;
      mode.disabled = true;
      void (async () => {
        let plan = await get<Plan>(pendingKey);
        api.check();
        if (!plan || plan.mode !== mode.value || plan.parent !== parent) {
          plan = {
            mode: mode.value,
            parent,
            ids: [await api.generateId(), await api.generateId()],
          };
          await set(pendingKey, plan);
          api.check();
        }
        const location = await api.configureStorage(plan);
        api.check();
        await set(`stromscript-storage-05:${account.permissionId}`, location);
        api.check();
        await del(pendingKey);
        finish(location);
      })()
        .catch((e) => {
          if (!finished) error.textContent = e.message;
        })
        .finally(() => {
          saving = false;
          save.disabled = false;
          cancel.disabled = false;
          choose.disabled = false;
          mode.disabled = false;
        });
    });
    const cancel = button(d, "Abbrechen", () => {
      if (!saving) finish();
    });
    d.addEventListener("cancel", (e) => {
      e.preventDefault();
      if (!saving) finish();
    });
    presentDialog(d);
  });
}
