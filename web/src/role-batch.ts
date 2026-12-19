/** I25: Sammelausgabe personalisierter Sprecher-/Rollen-PDFs.
 *
 * Ein Befehl erzeugt je ausgewählter Rolle (oder je Sprecher laut Besetzung)
 * ein PDF des vollständigen Skripts, in dem die zugehörigen Takes mit dem
 * Textmarker aus B27 hinterlegt sind. Im Browser entsteht daraus genau eine
 * ZIP-Datei, in der Windows-Anwendung werden die PDFs in einen einmal gewählten
 * Ordner geschrieben. Abbrechen hinterlässt keine halbfertige ZIP und schreibt
 * in der Windows-Anwendung nichts, solange noch PDFs erzeugt werden. */
import { zipSync } from "fflate";
import { outputFilename } from "./output-filename";
import { roleNames, type Document } from "./model";
import { analyze } from "./production";

export type BatchMode = "roles" | "speakers";
export interface BatchItem {
  /** Stabile Auswahlkennung: Rollen-ID bzw. Sprecheralias. */
  key: string;
  /** Angezeigter Name: Rollenname bzw. Sprecheralias. */
  label: string;
  /** Rollen-IDs, deren Takes markiert werden. */
  ids: string[];
  takes: number;
  /** Automatischer, in der Sammlung eindeutiger Dateiname. */
  filename: string;
}

/** Zusätzliche Nummer vor der Endung, etwa „KADAITCHA – DARIUS (2).pdf“. */
export function numberedFilename(name: string, n: number) {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? `${name.slice(0, dot)} (${n})${name.slice(dot)}` : `${name} (${n})`;
}

/** Eindeutig auch für Windows, das Groß-/Kleinschreibung nicht unterscheidet. */
export function uniqueFilenames(names: string[], taken: Iterable<string> = []) {
  const used = new Set([...taken].map((n) => n.toLocaleLowerCase("de")));
  return names.map((name) => {
    let candidate = name;
    for (let n = 2; used.has(candidate.toLocaleLowerCase("de")); n++) candidate = numberedFilename(name, n);
    used.add(candidate.toLocaleLowerCase("de"));
    return candidate;
  });
}

/** Auswahlliste in Skriptreihenfolge. Rollen ohne Take erzeugen kein PDF. */
export function batchItems(doc: Document, mode: BatchMode, projectName: string | undefined): BatchItem[] {
  const takes = analyze(doc).takes;
  const count = (ids: string[]) => takes.filter((t) => ids.includes(t.id)).length;
  const names = roleNames(doc, doc.project?.roleExtensions ?? []);
  let items: Omit<BatchItem, "filename">[];
  if (mode === "roles") {
    items = [...names].map(([id, label]) => ({ key: id, label, ids: [id], takes: count([id]) }));
  } else {
    const groups = new Map<string, string[]>();
    for (const id of names.keys()) {
      const alias = doc.speakers?.[id]?.trim();
      if (!alias) continue;
      if (!groups.has(alias)) groups.set(alias, []);
      groups.get(alias)!.push(id);
    }
    items = [...groups].map(([alias, ids]) => ({ key: alias, label: alias, ids, takes: count(ids) }));
  }
  items = items.filter((item) => item.takes > 0);
  const filenames = uniqueFilenames(items.map((item) => outputFilename(projectName, "pdf", item.label)));
  return items.map((item, i) => ({ ...item, filename: filenames[i] }));
}

export interface BatchFile { name: string; bytes: Uint8Array }
export class BatchCancelled extends Error {
  constructor() { super("Sammelausgabe abgebrochen."); }
}

/** Erzeugt nacheinander alle PDFs. Erst wenn alle vorliegen, wird geliefert. */
export async function produceBatch(
  items: BatchItem[],
  produce: (ids: string[]) => Promise<Uint8Array>,
  progress: (done: number, total: number, current?: BatchItem) => void,
  cancelled: () => boolean,
): Promise<BatchFile[]> {
  const files: BatchFile[] = [];
  for (const [i, item] of items.entries()) {
    if (cancelled()) throw new BatchCancelled();
    progress(i, items.length, item);
    const bytes = await produce(item.ids);
    if (cancelled()) throw new BatchCancelled();
    files.push({ name: item.filename, bytes });
  }
  progress(items.length, items.length);
  return files;
}

/** Eine ZIP-Datei; PDFs sind bereits komprimiert und werden nur gespeichert. */
export function batchZip(files: BatchFile[]) {
  return zipSync(Object.fromEntries(files.map((f) => [f.name, [f.bytes, { level: 0 }]])) as Parameters<typeof zipSync>[0]);
}
