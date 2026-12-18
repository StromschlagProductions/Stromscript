import { test, expect } from "@playwright/test";

test("free idea and notes survive reload without Ollama", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("stromscript-workshop-open", "true"));
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.locator("#workshop-section-6").click();
  const room = page.locator(".guided-development");
  await expect(room.getByText("Lokale KI nur in der Desktop-App")).toBeVisible();
  await room.getByRole("textbox", { name: "Idee oder Antwort" }).fill("Eine Funkerin hört ihre eigene Stimme aus der Zukunft.");
  await room.getByRole("button", { name: "GEORGE antworten lassen" }).click();
  console.log("GUIDED_ROOM_AFTER_CLICK", await room.innerText());
  await expect(room.getByText("Lokale KI ist hier nicht verfügbar")).toBeVisible();
  await room.getByRole("textbox", { name: "Eigene Arbeitsnotizen" }).fill("Das Ende ist bereits bekannt.");
  await room.getByRole("textbox", { name: "Eigene Arbeitsnotizen" }).blur();
  await page.reload();
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.locator("#workshop-section-6").click();
  await expect(page.locator(".guided-dialogue")).toContainText("Eine Funkerin hört ihre eigene Stimme aus der Zukunft.");
  await expect(page.getByRole("textbox", { name: "Eigene Arbeitsnotizen" })).toHaveValue("Das Ende ist bereits bekannt.");
});
