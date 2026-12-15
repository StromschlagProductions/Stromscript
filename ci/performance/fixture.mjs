import { readFileSync, writeFileSync } from "node:fs";
const base = JSON.parse(
  readFileSync(
    new URL("../../shared/fixtures/pages-061.json", import.meta.url),
  ),
);
let id = 0;
const blocks = Array.from(
  { length: Number(process.argv[3] ?? 12) },
  (_, copy) =>
    base.blocks.map((b) => ({
      ...structuredClone(b),
      id: `63000000-0000-4000-8000-${String(++id).padStart(12, "0")}`,
      ...(b.kind === 0
        ? { runs: [[`${b.runs[0][0]} – ABSCHNITT ${copy + 1}`, false, false]] }
        : {}),
    })),
).flat();
writeFileSync(
  process.argv[2],
  JSON.stringify({
    ...base,
    blocks,
    sourceImport: {
      format: "synthetic-import",
      xml: "<synthetic>" + "x".repeat(1024 * 1024) + "</synthetic>",
    },
  }),
);
