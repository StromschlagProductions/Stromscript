import { test, expect } from "@playwright/test";
import { workshopFixture } from "./helpers/workshop-fixture";
import { formatCastingCall } from "../src/casting-text-format";
import { ready } from "./helpers/drive";

test("public casting formats escape user markup and do not emit unrelated private project fields", () => {
  const call = { name: "SYNTH <script> [img]", genre: "Fantastik", coverUrl: "https://example.invalid/cover.png", roles: [{ name: "MARA", assigned: false, takes: 7, description: "Eine <starke> Rolle", samples: ["Ein vollständiger Probetext."] }], privateNotes: "NICHT WEITERGEBEN" };
  const html = formatCastingCall(call, "html"), bbcode = formatCastingCall(call, "bbcode"), plain = formatCastingCall(call, "text");
  expect(html).toContain("&lt;script&gt;"); expect(html).not.toContain("<script>");
  expect(bbcode).toContain("&#91;img&#93;"); expect(bbcode).toContain("[img]https://example.invalid/cover.png[/img]");
  for (const text of [html, bbcode, plain]) { expect(text).toContain("7 Takes"); expect(text).toContain("Ein vollständiger Probetext."); expect(text).not.toContain("NICHT WEITERGEBEN"); }
  expect(() => formatCastingCall({ ...call, coverUrl: "file:///private/cover.png" }, "html")).toThrow("HTTPS");
});

test("selected roles and samples produce an editable, persistent casting call with real text export", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 }); await ready(page);
  const fixture = workshopFixture(); fixture.project.applications[0].notes = "PRIVATE BEWERBERNOTIZ";
  await page.locator("#file").setInputFiles({ name: "Leuchtturmprobe.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.locator("#workshop-section-4").click();
  await page.getByLabel("Ausgabeformat", { exact: true }).selectOption("html");
  await page.getByLabel("Ausgabeformat", { exact: true }).selectOption("bbcode");
  expect(await page.evaluate(async () => (await import("/Stromscript/src/main.ts" as string)).editor.state.doc.attrs.native.project.castingText)).toBeUndefined();
  await expect(page.getByRole("checkbox", { name: "Castingrolle: JONAS", exact: true })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Castingrolle: MARA", exact: true })).not.toBeChecked();
  await page.getByText("Angaben zum Casting-Aufruf (optional)", { exact: true }).click();
  await page.getByLabel("Genre", { exact: true }).fill("Fantastik");
  await page.getByText("Probetakes für JONAS", { exact: true }).click();
  await page.getByRole("checkbox", { name: /Take 2/ }).check();
  await page.getByRole("button", { name: "Castingtext erzeugen", exact: true }).click();
  const output = page.getByLabel("Bearbeitbarer Castingtext", { exact: true });
  const generated = await output.inputValue();
  expect(generated).toContain("JONAS"); expect(generated).toContain("Die Glocke."); expect(generated).toContain("Fantastik");
  expect(generated).not.toContain("MARA"); expect(generated).not.toContain("PRIVATE BEWERBERNOTIZ");
  const edited = generated + "\nEIGENER ABSCHLUSS"; await output.fill(edited);
  await page.getByLabel("Ausgabeformat", { exact: true }).selectOption("html");
  await page.getByRole("button", { name: "Castingtext erzeugen", exact: true }).click();
  await expect(output).toHaveValue(/<!doctype html>/);
  await page.getByLabel("Ausgabeformat", { exact: true }).selectOption("bbcode"); await expect(output).toHaveValue(edited);
  await page.locator("#workshop-section-0").click(); await page.locator("#workshop-section-4").click(); await expect(output).toHaveValue(edited);
  const download = page.waitForEvent("download"); await page.getByRole("button", { name: "Exportieren …", exact: true }).click();
  const file = await download; expect(file.suggestedFilename()).toBe("Leuchtturmprobe – Casting BBCode.txt");
  const stream = await file.createReadStream(), chunks = []; for await (const chunk of stream!) chunks.push(chunk);
  expect(Buffer.concat(chunks).toString("utf8")).toBe(edited);
  await page.getByRole("button", { name: "Castingtext erzeugen", exact: true }).evaluate(el => (window as any).retiredCastingGenerate = el);
  await page.locator("#file").setInputFiles({ name: "ANDERES PROJEKT.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(workshopFixture())) });
  await expect(page.getByRole("tab", {selected: true})).toHaveText(/^ANDERES PROJEKT(?: •)?$/);
  await page.evaluate(() => (window as any).retiredCastingGenerate.click());
  const foreign = await page.evaluate(async () => (await import("/Stromscript/src/main.ts" as string)).editor.state.doc.attrs.native.project.castingText);
  expect(foreign).toBeUndefined();
});
