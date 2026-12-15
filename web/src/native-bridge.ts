/// Kleine, klar getrennte Schnittstelle zur Tauri-Hülle (nur im Windows-Prototyp).
/// Im Browser ist `isNative` falsch und nichts hiervon wird verwendet.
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
const raw = (command: string, path: string, bytes: Uint8Array) =>
  tauri!.core.invoke(command, bytes, {
    headers: { "x-path": encodeURIComponent(path) },
  });
export const nativeInfo = (): Promise<{
  version: string;
  keepBackups: number;
  scriptedDialogs: boolean;
}> => call("native_info");
export const nativeOpen = (): Promise<{ path: string; text: string } | null> =>
  call("native_open");
export const nativeChooseSave = (
  suggested: string,
  kind: "project" | "pdf" | "fountain" | "csv" | "other",
): Promise<string | null> => call("native_choose_save", { suggested, kind });
export const nativeWrite = (
  path: string,
  text: string,
): Promise<{ path: string; bytes: number; backup: string | null }> =>
  raw("native_write", path, new TextEncoder().encode(text));
export const nativeBackups = (path: string): Promise<NativeBackup[]> =>
  call("native_backups", { path });
export const nativeReadBackup = (path: string, id: string): Promise<string> =>
  call("native_read_backup", { path, id });
export async function nativeExport(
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
            ? "project"
            : "other";
  const path = await nativeChooseSave(name, kind);
  if (!path) return null;
  await raw("native_write_export", path, bytes);
  return path;
}
export const currentWindow = () => tauri!.window.getCurrentWindow();
