import { test, expect } from "@playwright/test";

test("free idea and notes survive reload without Ollama", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("stromscript-workshop-open", "true"));
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.locator("#workshop-section-6").click();
  const room = page.locator(".guided-development");
  await expect(room.getByText("Lokale KI nur in der Desktop-App")).toBeVisible();
  const message = room.getByRole("textbox", { name: "Nachricht" });
  await expect(room.getByRole("button", { name: "GEORGE auswählen" })).toHaveAttribute("aria-pressed", "true");
  await message.fill("Eine Funkerin hört ihre eigene Stimme aus der Zukunft.");
  await expect(room.getByText("Entwurf lokal gesichert")).toBeVisible();
  await page.reload();
  await page.locator("#workshop-section-6").click();
  await expect(page.getByRole("textbox", { name: "Nachricht" })).toHaveValue("Eine Funkerin hört ihre eigene Stimme aus der Zukunft.");
  await page.getByRole("textbox", { name: "Nachricht" }).press("Enter");
  await expect(page.getByText("Nachricht lokal gesichert · keine Modellantwort angefordert")).toBeVisible();
  await expect(page.locator(".guided-dialogue")).toContainText("Eine Funkerin hört ihre eigene Stimme aus der Zukunft.");
  await page.getByRole("button", { name: "STEVEN auswählen" }).click();
  await expect(page.getByRole("button", { name: "STEVEN auswählen" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("textbox", { name: "Nachricht" }).fill("Eine zweite Zeile");
  await page.getByRole("textbox", { name: "Nachricht" }).press("Shift+Enter");
  await expect(page.getByRole("textbox", { name: "Nachricht" })).toHaveValue("Eine zweite Zeile\n");
  await room.getByRole("textbox", { name: "Eigene Arbeitsnotizen" }).fill("Das Ende ist bereits bekannt.");
  await room.getByRole("textbox", { name: "Eigene Arbeitsnotizen" }).blur();
  await room.getByRole("combobox", { name: "Leitfaden" }).selectOption("hero");
  await room.getByRole("textbox", { name: "Nachricht" }).fill("Reicht für heute.");
  await room.getByRole("button", { name: "Senden" }).click();
  await expect(room.getByText(/Runde beendet/)).toBeVisible();
  await page.reload();
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.locator("#workshop-section-6").click();
  await expect(page.locator(".guided-dialogue")).toContainText("Eine Funkerin hört ihre eigene Stimme aus der Zukunft.");
  await expect(page.getByText(/Runde beendet/)).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Eigene Arbeitsnotizen" })).toHaveValue("Das Ende ist bereits bekannt.");
  await expect(page.getByRole("combobox", { name: "Leitfaden" })).toHaveValue("hero");
});

test("author correction marks a sourced suggestion for review and keeps retraction", async ({ page }) => {
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  const project = { format: "stromscript", version: 1, blocks: [{ id: "00000000-0000-4000-8000-000000000101", kind: 0, runs: [] }], project: { development: {
    guide: "save-cat", revision: 1, notes: "", messages: [
      { id: "00000000-0000-4000-8000-000000000102", role: "author", text: "Die Funkerin ist allein.", revision: 1 },
      { id: "00000000-0000-4000-8000-000000000103", role: "george", text: "Vorschlag: Sie hat Angst.", revision: 1 },
    ], derivedNotes: [{ id: "00000000-0000-4000-8000-000000000104", text: "Sie hat Angst.", sourceId: "00000000-0000-4000-8000-000000000103", sourceRevision: 1, version: 1, state: "candidate" }],
  } } };
  await page.locator("#file").setInputFiles({ name: "TEST.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)) });
  await page.locator("#workshop-section-6").click();
  const room = page.locator(".guided-development");
  await expect(room.locator('section[aria-label="Abgeleitete Arbeitsnotizen"]')).toContainText("Vorschlag: Sie hat Angst.");
  await room.getByRole("textbox", { name: "Nachricht" }).fill("Korrektur: Sie ist nicht allein.");
  await room.getByRole("button", { name: "Senden" }).click();
  await expect(room.getByText("Prüfbedürftig: Sie hat Angst.")).toBeVisible();
  await room.getByRole("button", { name: "Zurücknehmen" }).click();
  await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.locator("#workshop-section-6").click();
  await expect(page.getByText("Zurückgenommen: Sie hat Angst.")).toBeVisible();
});
