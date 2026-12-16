import { test } from "@playwright/test";
import { captureComparison } from "./helpers/ui-comparison";
test("real shared web UI: studio fixture, recent submenu and management dialog", async ({ page }) => {
  test.skip(!process.env.STROM_UI_SHOTS, "Explicit real-app screenshot delivery only");
  await captureComparison(page);
});
