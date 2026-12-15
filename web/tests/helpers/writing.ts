import { readFileSync } from "node:fs";
const base = JSON.parse(
  readFileSync("../shared/fixtures/pages-061.json", "utf8"),
);
const uuid = (n: number) =>
  `63000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
export function writingFixture(copies: number) {
  let id = 0;
  const blocks = Array.from({ length: copies }, (_, copy) =>
    base.blocks.map((b: any) => ({
      ...structuredClone(b),
      id: uuid(++id),
      ...(b.kind === 0
        ? { runs: [[`${b.runs[0][0]} – ABSCHNITT ${copy + 1}`, false, false]] }
        : {}),
    })),
  ).flat();
  if (copies === 0)
    blocks.push(
      ...base.blocks
        .slice(0, 5)
        .map((b: any) => ({ ...structuredClone(b), id: uuid(++id) })),
    );
  return {
    ...structuredClone(base),
    blocks,
    sourceImport: {
      format: "synthetic-import",
      xml: "<synthetic>" + "x".repeat(1024 * 1024) + "</synthetic>",
    },
  };
}
