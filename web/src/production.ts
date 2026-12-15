import { type Document, normalize } from "./model";
import { splitRole } from "./roles";
export const text = (b: Document["blocks"][number]) =>
  b.runs.map((r) => r[0]).join("");
export const words = (s: string) => (s.match(/[\p{L}\p{N}]+/gu) ?? []).length;
export const speechTime = (s: string) =>
  (words(s) * 60) / 150 +
  (s.match(/[.!?…]+/g) ?? []).length * 0.35 +
  (s.match(/[,;:]/g) ?? []).length * 0.15;
export const clock = (s: number) => {
  const n = Math.max(0, Math.floor(s + 0.5));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
};
export function analyze(d: Document) {
  let scene = 0,
    head = -1,
    active = -1,
    last = "",
    total = 0,
    speech = 0;
  const start: number[] = [],
    duration: number[] = [],
    sceneNumber: number[] = [],
    takeNumber: number[] = [],
    cast: string[][] = d.blocks.map(() => []),
    castIds: string[][] = d.blocks.map(() => []);
  const extensions = d.project?.roleExtensions ?? [];
  const takes: {
    block: number;
    scene: number;
    number: number;
    role: string;
    id: string;
    words: number;
    speech: number;
  }[] = [];
  for (let i = 0; i < d.blocks.length; i++) {
    const b = d.blocks[i],
      s = text(b);
    start[i] = total;
    duration[i] = 0;
    takeNumber[i] = 0;
    if (b.kind === 0) {
      scene++;
      head = i;
      active = -1;
      last = "";
      duration[i] = scene > 1 ? 1.5 : 0;
    }
    sceneNumber[i] = scene;
    if (b.kind === 2) {
      active = -1;
      if (normalize(s)) {
        const role = s.trim().replace(/\s+/g, " ").toLocaleUpperCase("de");
        takes.push({
          block: i,
          scene,
          number: takes.length + 1,
          role,
          id: b.role!,
          words: 0,
          speech: 0,
        });
        active = takes.length - 1;
        takeNumber[i] = takes.length;
        // Besetzung und Sprecherwechsel folgen der Rollenidentität; ein
        // Sprechzusatz wie (TELEFON) erzeugt keinen weiteren Eintrag.
        const identity = b.role ?? normalize(splitRole(role, extensions).base);
        if (head >= 0 && !castIds[head].includes(identity)) {
          castIds[head].push(identity);
          cast[head].push(splitRole(role, extensions).base);
        }
        if (last && last !== identity) duration[i] = 0.4;
        last = identity;
      }
    } else if (b.kind === 3 && active >= 0) {
      const seconds = speechTime(s);
      speech += seconds;
      duration[i] += seconds;
      takes[active].words += words(s);
      takes[active].speech += seconds;
    }
    total += duration[i];
  }
  const scenes = d.blocks.flatMap((b, i) =>
    b.kind === 0
      ? [
          {
            index: i,
            number: sceneNumber[i],
            title: text(b),
            start: start[i],
            duration:
              (start[d.blocks.findIndex((v, j) => j > i && v.kind === 0)] ??
                total) - start[i],
            cast: cast[i],
          },
        ]
      : [],
  );
  return {
    start,
    duration,
    sceneNumber,
    takeNumber,
    cast,
    takes,
    scenes,
    total,
    speech,
    at: (block: number, offset: number) =>
      (start[block] ?? 0) +
      (d.blocks[block]?.kind === 3 && duration[block] > 0
        ? Math.min(
            duration[block],
            speechTime(text(d.blocks[block]).slice(0, offset)),
          )
        : 0),
  };
}
