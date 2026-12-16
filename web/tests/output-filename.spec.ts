import { test, expect } from "@playwright/test";
import { outputFilename } from "../src/output-filename";
test("export suggestions preserve project labels, isolate paths and handle Windows reserved names", () => {
  expect(outputFilename("KADAITCHA", "pdf")).toBe("KADAITCHA.pdf");
  expect(outputFilename("CALVARIA.stromscript", "fountain")).toBe("CALVARIA.fountain");
  expect(outputFilename(" ../A:B? ", "pdf")).toBe(".._A_B_.pdf");
  expect(outputFilename("CON", "pdf")).toBe("_CON.pdf");
  expect(outputFilename("", "pdf")).toBe("Unbenannt.pdf");
  expect(outputFilename("SYNTH", "csv", "Sprecher")).toBe("SYNTH – Sprecher.csv");
});
