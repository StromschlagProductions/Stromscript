import { test, expect } from "./helpers/platform-test";
import { prepareActivationWorkspace, compareInitialActivation } from "./helpers/activation-sharpness";

test("B08/B09 captures initial post-reload activation before any tab change", async ({ page, browserName }, testInfo) => {
  test.skip(browserName !== "chromium", "The raster diagnostic records CDP layers and GPU information; cross-engine functional tests are separate");
  test.setTimeout(120000);
  await prepareActivationWorkspace(page);
  const result = await compareInitialActivation(page, testInfo.outputPath("activation"));
  expect(result.order).toEqual(["Unbenannt", "CALVARIA · SYNTHETISCH", "Unbenannt"]);
  // This guards the diagnostic protocol, not the user's GPU-dependent sharpness.
  expect(result.samples.some(s => s.label === "01-first-ready-before-cursor")).toBe(true);
  expect(result.samples.some(s => s.label === "06-reactivated-ready")).toBe(true);
  await testInfo.attach("activation-provenance", { path: testInfo.outputPath("activation", "activation.json"), contentType: "application/json" });
});
