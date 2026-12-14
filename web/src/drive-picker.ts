import { DriveError } from "./drive-client";
import { driveContract as c } from "./sync-protocol";
let loading: Promise<void> | undefined;
export const pickerKey = () =>
  c.pickerApiKey || localStorage.getItem("stromscript-picker-api-key") || "";
export function preparePicker() {
  return (loading ??= new Promise<void>((resolve, reject) => {
    const ready = () => {
      const g = (window as any).gapi;
      if (!g?.load) return fail();
      g.load("picker", {
        callback: resolve,
        onerror: fail,
        timeout: 20000,
        ontimeout: fail,
      });
    };
    const fail = () => {
      loading = undefined;
      reject(
        new DriveError(
          "network",
          "Google Picker konnte nicht geladen werden. Die lokale Arbeit bleibt erhalten.",
        ),
      );
    };
    if ((window as any).google?.picker) return resolve();
    if ((window as any).gapi?.load) return ready();
    const script = document.createElement("script");
    script.src = "https://apis.google.com/js/api.js";
    script.async = true;
    script.onload = ready;
    script.onerror = () => {
      script.remove();
      fail();
    };
    document.head.append(script);
  }));
}
export async function pickFolder(
  token: string,
  key = pickerKey(),
): Promise<string | undefined> {
  if (!key)
    throw new DriveError(
      "invalid",
      "Für die Google-Ordnerauswahl fehlt der eingeschränkte Browser-API-Schlüssel. Die Einrichtung ist unter Google Drive → Picker-Konfiguration beschrieben.",
    );
  if (!token) throw new DriveError("auth", "Google-Anmeldung erforderlich.");
  await preparePicker();
  return new Promise((resolve, reject) => {
    const p = (window as any).google.picker;
    let picker: any,
      finished = false;
    const complete = (id?: string) => {
      if (finished) return;
      finished = true;
      picker?.dispose();
      resolve(id);
    };
    try {
      const view = new p.DocsView(p.ViewId.FOLDERS)
        .setIncludeFolders(true)
        .setSelectFolderEnabled(true)
        .setMimeTypes("application/vnd.google-apps.folder");
      picker = new p.PickerBuilder()
        .setAppId(c.pickerAppId)
        .setDeveloperKey(key)
        .setOAuthToken(token)
        .setOrigin(location.origin)
        .setLocale("de")
        .setTitle("STROMSCRIPT-Speicherordner auswählen")
        .addView(view)
        .setCallback((data: any) => {
          if (data.action === p.Action.CANCEL) complete();
          if (data.action === p.Action.PICKED) {
            const docs = data.docs,
              id = docs?.[0]?.id;
            if (
              docs?.length !== 1 ||
              typeof id !== "string" ||
              !/^[a-zA-Z0-9_-]+$/.test(id)
            ) {
              picker?.dispose();
              finished = true;
              reject(
                new DriveError(
                  "invalid",
                  "Google hat keinen eindeutigen Ordner zurückgegeben.",
                ),
              );
            } else complete(id);
          }
        })
        .build();
      picker.setVisible(true);
    } catch {
      reject(
        new DriveError(
          "network",
          "Die Google-Ordnerauswahl konnte nicht geöffnet werden. Picker API und Browser-Schlüssel prüfen.",
        ),
      );
    }
  });
}
