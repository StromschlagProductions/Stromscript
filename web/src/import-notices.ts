import { modal, el } from "./dialog";
import type { ImportNotice } from "./import-notice-data";
const valid = (value: unknown): value is ImportNotice => !!value && typeof value === "object" &&
  typeof (value as ImportNotice).text === "string" &&
  ((value as ImportNotice).places === undefined || Array.isArray((value as ImportNotice).places));

export function showImportNotices(source: unknown, name: string) {
  const data = source as { notices?: unknown; warnings?: unknown } | undefined;
  const items: ImportNotice[] = Array.isArray(data?.notices) ? data.notices.filter(valid)
    : Array.isArray(data?.warnings) ? data.warnings.filter(w => typeof w === "string").map(text => ({ text })) : [];
  if (!items.length) return;
  const dialog = modal("Hinweise zum Import");
  dialog.id = "import-notices";
  el("p", dialog, `„${name}“ ist geöffnet. Das solltest du dazu wissen:`);
  for (const item of items) {
    const section = el("section", dialog);
    el("p", section, item.text);
    if (item.places?.length) {
      const list = el("ul", section);
      for (const place of item.places) el("li", list, String(place));
      if (item.more) el("li", list, `und ${item.more} weitere`);
    }
  }
}
