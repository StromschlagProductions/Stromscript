/// Kleine, klar getrennte Schnittstelle zur Tauri-Hülle (nur im Windows-Prototyp).
/// Im Browser ist `isNative` falsch und nichts hiervon wird verwendet.
import { operationWork } from "./operation-work";
interface TauriGlobal {
  core: {
    invoke(
      command: string,
      args?: unknown,
      options?: { headers: Record<string, string> },
    ): Promise<any>;
  };
  window: { getCurrentWindow(): any };
}
const tauri = (globalThis as { __TAURI__?: TauriGlobal }).__TAURI__;
export const isNative = !!tauri?.core?.invoke;
export interface NativeBackup {
  id: string;
  bytes: number;
  atMs: number;
}
const call = (command: string, args?: unknown) =>
  tauri!.core.invoke(command, args);
export interface NativeTarget { path: string; grant: string; version: string; warning?: string | null }
const raw = (command: string, target: NativeTarget, bytes: Uint8Array, commit: string) =>
  tauri!.core.invoke(command, bytes, {
    headers: { "x-grant": encodeURIComponent(target.grant), "x-expected": encodeURIComponent(target.version), "x-commit": commit },
  });
export const nativeInfo = (): Promise<{
  version: string;
  keepBackups: number;
  scriptedDialogs: boolean;
}> => call("native_info");
export const nativeOpen = (): Promise<(NativeTarget & { text: string }) | null> =>
  call("native_open");
export const nativeChooseSave = (
  suggested: string,
  kind: "project" | "copy" | "pdf" | "fountain" | "csv" | "other",
): Promise<NativeTarget | null> => call("native_choose_save", { suggested, kind });
export const nativeWrite = (
  target: NativeTarget,
  text: string,
  commit: string,
): Promise<{ path: string; bytes: number; backup: string | null; version: string; commit: string; warning?: string | null }> =>
  raw("native_write", target, new TextEncoder().encode(text), commit);
export const nativeBackups = (grant: string): Promise<NativeBackup[]> =>
  call("native_backups", { grant });
export const nativeReadBackup = (grant: string, id: string): Promise<string> =>
  call("native_read_backup", { grant, id });
/** I25: Zielordner der Sammelausgabe (nur über den nativen Ordnerdialog). */
export interface NativeFolder { grant: string; path: string }
export const nativeChooseFolder = (title: string): Promise<NativeFolder | null> =>
  call("native_choose_folder", { title });
export const nativeFolderExisting = (folder: NativeFolder, names: string[]): Promise<string[]> =>
  call("native_folder_existing", { grant: folder.grant, names });
/** Schreibt eine vollständige Datei; ohne `replace` nie über eine vorhandene. */
export const nativeFolderWrite = (folder: NativeFolder, name: string, bytes: Uint8Array, replace: boolean): Promise<string> =>
  tauri!.core.invoke("native_folder_write", bytes, {
    headers: { "x-grant": encodeURIComponent(folder.grant), "x-name": encodeURIComponent(name), "x-replace": replace ? "1" : "0" },
  });
const exportOwner = {};
export function nativeExport(data: BlobPart, name: string): Promise<string | null> {
  return operationWork.track(exportOwner, performNativeExport(data, name));
}
async function performNativeExport(
  data: BlobPart,
  name: string,
): Promise<string | null> {
  const bytes = new Uint8Array(await new Blob([data]).arrayBuffer());
  const ext = name.split(".").at(-1)?.toLowerCase();
  const kind =
    ext === "pdf"
      ? "pdf"
      : ext === "fountain"
        ? "fountain"
        : ext === "csv"
          ? "csv"
          : ext === "stromscript"
            ? "copy"
            : "other";
  const target = await nativeChooseSave(name, kind);
  if (!target) return null;
  await raw("native_write_export", target, bytes, crypto.randomUUID());
  return target.path;
}
export const currentWindow = () => tauri!.window.getCurrentWindow();
export const nativeDriveAuthorize = (requestId: string, selectAccount: boolean, silent = false): Promise<{
  authorizationId: string; access_token: string; expires_in: number; scope: string;
}> => call("native_drive_authorize", { requestId, selectAccount, silent });
export const nativeDriveCancel = (requestId: string): Promise<void> => call("native_drive_cancel", { requestId });
export const nativeDriveAccept = (authorizationId: string, accountId: string): Promise<{ warning?: string | null }> =>
  call("native_drive_accept", { authorizationId, accountId });
export const nativeDriveDisconnect = (): Promise<void> => call("native_drive_disconnect");
export const nativeDrivePickFolder = (requestId: string, accountId: string): Promise<string | null> =>
  call("native_drive_pick_folder", { requestId, accountId });

export interface NativeDriveConfiguration { configured: boolean; clientId: string; warning?: string | null; }
export const nativeDriveConfiguration = (): Promise<NativeDriveConfiguration> => call("native_drive_configuration");
export const nativeDriveConfigure = (requestId: string): Promise<NativeDriveConfiguration | null> => call("native_drive_configure", { requestId });
