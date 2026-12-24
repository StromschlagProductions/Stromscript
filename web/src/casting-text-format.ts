export type CastingFormat = "bbcode" | "html" | "text";
export interface CastingRoleText { name: string; assigned: boolean; takes: number; age?: string; voice?: string; description?: string; samples: string[] }
export interface CastingCall {
  name: string; intro?: string; genre?: string; duration?: string; production?: string; editing?: string;
  conditions?: string; contact?: string; deadline?: string; coverUrl?: string; roles: CastingRoleText[];
}
/** Only this public projection is accepted. Applicant notes, legal names,
 * contact registries and import sources never enter the formatting function. */
export function formatCastingCall(call: CastingCall, format: CastingFormat) {
  const escape = (text: string) => format === "html" ? text.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!))
    : format === "bbcode" ? text.replace(/\[/g, "&#91;").replace(/\]/g, "&#93;") : text;
  const heading = (text: string, top = false) => format === "html" ? `<h${top ? 1 : 2}>${escape(text)}</h${top ? 1 : 2}>`
    : format === "bbcode" ? `[b]${escape(text)}[/b]` : text;
  const body = (text: string) => format === "html" ? `<p>${escape(text).replace(/\n/g, "<br>\n")}</p>` : escape(text);
  const sections = [heading(`Casting: ${call.name}`, true), body(call.intro?.trim() || `Für „${call.name}“ suchen wir Stimmen. Wir freuen uns auf eure Bewerbungen.`)];
  if (call.coverUrl?.trim()) {
    const url = new URL(call.coverUrl.trim());
    if (url.protocol !== "https:") throw Error("Für das Titelbild bitte eine vollständige HTTPS-Bildadresse verwenden.");
    const src = url.href.replace(/\[/g, "%5B").replace(/\]/g, "%5D");
    sections.push(format === "html" ? `<p><img src="${escape(src)}" alt="Titelbild"></p>` : format === "bbcode" ? `[img]${src}[/img]` : `Titelbild: ${src}`);
  }
  const information = [["Genre", call.genre], ["Geplante Laufzeit", call.duration], ["Produktion", call.production], ["Lektorat", call.editing]]
    .filter(([, value]) => value?.trim()).map(([label, value]) => `${label}: ${value!.trim()}`);
  if (information.length) sections.push(heading("Das Projekt"), body(information.join("\n")));
  sections.push(heading("Rollen"));
  for (const role of call.roles) {
    sections.push(heading(`${role.name} · ${role.assigned ? "besetzt" : "offen"}`));
    sections.push(body([`${role.takes} ${role.takes === 1 ? "Take" : "Takes"}`, role.age ? `Spielalter: ${role.age}` : "", role.voice ? `Stimmprofil: ${role.voice}` : "", role.description ?? ""].filter(Boolean).join("\n")));
    if (role.samples.length) sections.push(body("Probetext:\n" + role.samples.join("\n\n")));
  }
  sections.push(heading("Aufnahme und Bewerbung"), body(call.conditions?.trim() || "Bitte nennt euren Forumsalias und verlinkt eine passende Hörprobe. Die Aufnahmebedingungen stimmen wir mit der Besetzung ab."));
  if (call.deadline?.trim()) sections.push(body("Bewerbungsfrist: " + call.deadline.trim()));
  if (call.contact?.trim()) sections.push(body("Bewerbung und Rückfragen: " + call.contact.trim()));
  sections.push(body("Vielen Dank für euer Interesse und eure Proben!"));
  const result = sections.join(format === "html" ? "\n" : "\n\n");
  return format === "html" ? `<!doctype html>\n<html lang="de"><meta charset="utf-8"><title>${escape(call.name)} · Casting</title><body>\n${result}\n</body></html>` : result;
}
