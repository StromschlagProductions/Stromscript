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
export interface OllamaSettings { mode: "off" | "onDemand" | "automatic"; endpoint: string; model: string; executable: string; machine: string }
export const ollamaSettings = (): Promise<OllamaSettings> => call("native_ollama_settings");
export const ollamaStatus = (): Promise<{ status: "off" | "ready" | "available" | "unreachable" | "missing"; error?: string | null }> => call("native_ollama_status");
export const configureOllama = (settings: OllamaSettings): Promise<void> => call("native_ollama_configure", { settings });
export const generateOllama = (prompt: string, requestId: string): Promise<string> => call("native_ollama_generate", { prompt, requestId });
export const cancelOllama = (requestId: string): Promise<void> => call("native_ollama_cancel", { requestId });
export const shutdownOllama = (): Promise<void> => call("native_ollama_shutdown");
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
