import { GoogleSession, DriveError } from "./drive-client";
import { pickFolder } from "./drive-picker";
const args = new URLSearchParams(location.hash.slice(1));
history.replaceState(null, "", location.pathname);
const message = document.querySelector<HTMLElement>("#message")!;
const connect = document.querySelector<HTMLButtonElement>("#connect")!;
const select = document.querySelector<HTMLButtonElement>("#select")!;
const cancel = document.querySelector<HTMLButtonElement>("#cancel")!;
const session = new GoogleSession();
let callback: URL,
  state = args.get("state") || "",
  account = "";
function report(e: unknown) {
  message.textContent =
    e instanceof Error ? e.message : "Ordnerauswahl fehlgeschlagen.";
}
function finish(folder?: string) {
  const result = new URL(callback);
  result.searchParams.set("state", state);
  result.searchParams.set("account", account);
  if (folder) result.searchParams.set("folder", folder);
  else result.searchParams.set("cancel", "1");
  session.disconnect();
  location.assign(result.href);
}
try {
  try {
    callback = new URL(args.get("callback") || "");
  } catch {
    throw new DriveError(
      "invalid",
      "Ungültige oder abgelaufene Auswahl-Anfrage. Bitte in STROMSCRIPT erneut öffnen.",
    );
  }
  if (
    callback.protocol !== "http:" ||
    callback.hostname !== "127.0.0.1" ||
    !callback.port ||
    callback.pathname !== "/drive-folder/callback" ||
    callback.username ||
    callback.password ||
    callback.search ||
    callback.hash ||
    !/^[A-Za-z0-9_-]{40,100}$/.test(state)
  )
    throw new DriveError(
      "invalid",
      "Ungültige oder abgelaufene Auswahl-Anfrage. Bitte in STROMSCRIPT erneut öffnen.",
    );
  cancel.onclick = () => finish();
  void session
    .prepare()
    .then(() => {
      connect.disabled = false;
      message.textContent = "Die Anmeldung beginnt erst nach deinem Klick.";
    })
    .catch(report);
  connect.onclick = () => {
    connect.disabled = true;
    void session
      .authorize()
      .then((a) => {
        if (a.permissionId !== args.get("account")) {
          session.disconnect();
          throw new DriveError(
            "permission",
            "Bitte dasselbe Google-Konto wie in STROMSCRIPT verwenden.",
          );
        }
        account = a.permissionId;
        select.hidden = false;
        message.textContent = `Verbunden: ${a.displayName}. Jetzt den Zielordner auswählen.`;
      })
      .catch(report)
      .finally(() => {
        connect.disabled = false;
      });
  };
  select.onclick = () => {
    select.disabled = true;
    void pickFolder(session.token(), args.get("key") || undefined)
      .then(async (id) => {
        if (!id) {
          message.textContent =
            "Auswahl abgebrochen. Du kannst einen anderen Ordner auswählen.";
          return;
        }
        await session.api.checkFolder(id);
        finish(id);
      })
      .catch(report)
      .finally(() => {
        select.disabled = false;
      });
  };
} catch (e) {
  report(e);
  connect.disabled = true;
  cancel.disabled = true;
}
