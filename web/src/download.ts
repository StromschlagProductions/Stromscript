/** Hand a finished file to the browser (or the archived desktop shell). */
import { isNative, nativeExport } from "./native-bridge";

export function download(data: BlobPart, name: string, type: string) {
  if (isNative) {
    return nativeExport(data, name).catch((e) =>
      alert(`Speichern fehlgeschlagen: ${(e as Error).message ?? e}`),
    );
  }
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
