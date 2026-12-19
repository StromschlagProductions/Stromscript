# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: narrative-timeline.spec.ts >> model views preserve manuscript, actual selection, scroll, undo and project preferences
- Location: tests/narrative-timeline.spec.ts:90:1

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

  Object {
    "doc": true,
    "scroll": true,
-   "selection": true,
+   "selection": false,
  }
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - banner [ref=e3]:
      - navigation "Menü" [ref=e4]:
        - group [ref=e5]:
          - generic "Datei" [ref=e6] [cursor=pointer]
          - text: › › › ›
        - group [ref=e7]:
          - generic "Bearbeiten" [ref=e8] [cursor=pointer]
          - text: ›
        - group [ref=e9]:
          - generic "Ansicht" [ref=e10] [cursor=pointer]
        - group [ref=e11]:
          - generic "Werkzeuge" [ref=e12] [cursor=pointer]
    - generic [ref=e14]:
      - generic [ref=e15]:
        - button "Neu · Strg+N" [ref=e16] [cursor=pointer]
        - button "Öffnen" [ref=e19] [cursor=pointer]
        - button "Speichern · Strg+S" [ref=e22] [cursor=pointer]
        - button "PDF exportieren" [ref=e25] [cursor=pointer]
      - generic [ref=e28]:
        - button "Rückgängig · Strg+Z" [ref=e29] [cursor=pointer]
        - button "Wiederholen · Strg+Umschalt+Z" [ref=e32] [cursor=pointer]
        - button "Suchen · Strg+F" [ref=e35] [cursor=pointer]
      - generic [ref=e38]:
        - combobox "Skriptformat" [ref=e40] [cursor=pointer]:
          - option "Szene"
          - option "Atmo"
          - option "SFX"
          - option "Musik"
          - option "Regiehinweis"
          - option "Rolle"
          - option "Spielanweisung"
          - option "Dialog" [selected]
        - button "Fett · Strg+B" [ref=e41] [cursor=pointer]
        - button "Kursiv · Strg+I" [ref=e44] [cursor=pointer]
        - button "Unterstreichen · Strg+U" [ref=e47] [cursor=pointer]
        - button "Linksbündig" [ref=e50] [cursor=pointer]
        - button "Zentriert" [ref=e53] [cursor=pointer]
        - button "Rechtsbündig" [ref=e56] [cursor=pointer]
        - button "Blocksatz" [ref=e59] [cursor=pointer]
        - button "Profilausrichtung wiederherstellen" [pressed] [ref=e62] [cursor=pointer]
      - generic [ref=e65]:
        - button "Titelblatt" [ref=e66] [cursor=pointer]
        - button "Rollen & Casting" [ref=e69] [cursor=pointer]
        - button "Berichte" [ref=e72] [cursor=pointer]
      - generic [ref=e75]:
        - combobox "Layoutprofil" [ref=e76] [cursor=pointer]:
          - option "CALVARIA Classic" [selected]
          - option "KADAITCHA Compact"
        - button "Seitenansicht" [pressed] [ref=e77] [cursor=pointer]
        - combobox "Skriptzoom" [ref=e81] [cursor=pointer]:
          - option "50 %"
          - option "75 %"
          - option "100 %"
          - option "125 %"
          - option "150 %" [selected]
          - option "200 %"
        - button "Fokusmodus · F11" [ref=e82] [cursor=pointer]
    - tablist [ref=e85]:
      - generic [ref=e86]:
        - tab "MODELL-PROBE •" [selected] [ref=e87] [cursor=pointer]
        - button "MODELL-PROBE schließen" [ref=e88] [cursor=pointer]: ×
    - main "Skriptarbeitsfläche" [ref=e89]:
      - region "Drehbuch" [ref=e91]:
        - textbox "Skript schreiben" [active] [ref=e92]:
          - paragraph [ref=e93]: 1 SYNTHETISCH · HAFEN
          - generic "Szenenbesetzung" [ref=e94]:
            - strong [ref=e95]: "BESETZUNG:"
            - text: MARA
          - paragraph [ref=e96]: 1 MARA 1
          - paragraph [ref=e97]: Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. MODELLTESTEs führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser.
          - paragraph [ref=e98]: "SFX: Wasser [parallel] [Dauer: 60 s]"
          - paragraph [ref=e99]: "Musik: Musik klingt aus"
          - paragraph [ref=e100]: 2 SYNTHETISCH · SIGNAL
          - generic "Szenenbesetzung" [ref=e101]:
            - strong [ref=e102]: "BESETZUNG:"
            - text: MARA
          - paragraph [ref=e103]: 2 MARA 2
          - paragraph [ref=e104]: Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser.
          - paragraph [ref=e105]: "SFX: Wasser [parallel] [Dauer: 75 s]"
          - paragraph [ref=e106]: "Musik: Musik klingt aus"
          - paragraph [ref=e107]: 3 SYNTHETISCH · AUFBRUCH
          - generic "Szenenbesetzung" [ref=e108]:
            - strong [ref=e109]: "BESETZUNG:"
            - text: MARA
          - paragraph [ref=e110]: 3 MARA 3
          - paragraph [ref=e111]: Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser.
          - paragraph [ref=e112]: "SFX: Wasser [parallel] [Dauer: 90 s]"
          - paragraph [ref=e113]: "Musik: Musik klingt aus"
          - paragraph [ref=e114]: 4 SYNTHETISCH · STURM
          - generic "Szenenbesetzung" [ref=e115]:
            - strong [ref=e116]: "BESETZUNG:"
            - text: MARA
          - paragraph [ref=e117]: 4 MARA 4
          - paragraph [ref=e118]: Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser.
          - paragraph [ref=e119]: "SFX: Wasser [parallel] [Dauer: 105 s]"
          - paragraph [ref=e120]: "Musik: Musik klingt aus"
          - paragraph [ref=e121]: 5 SYNTHETISCH · SPUREN
          - generic "Szenenbesetzung" [ref=e122]:
            - strong [ref=e123]: "BESETZUNG:"
            - text: MARA
          - paragraph [ref=e124]: 5 MARA 5
          - paragraph [ref=e125]: Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser.
          - paragraph [ref=e126]: "SFX: Wasser [parallel] [Dauer: 120 s]"
          - paragraph [ref=e127]: "Musik: Musik klingt aus"
          - paragraph [ref=e128]: 6 SYNTHETISCH · HEIMKEHR
          - generic "Szenenbesetzung" [ref=e129]:
            - strong [ref=e130]: "BESETZUNG:"
            - text: MARA
          - paragraph [ref=e131]: 6 MARA 6
          - paragraph [ref=e132]: Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser. Wir hören das Signal. Es führt uns über das Wasser.
          - paragraph [ref=e133]: "SFX: Wasser [parallel] [Dauer: 135 s]"
          - paragraph [ref=e134]: "Musik: Musik klingt aus"
        - generic: "1."
        - generic: "2."
        - generic: "3."
        - generic [aria-hidden]: (MEHR)
        - generic [aria-hidden]:
          - generic: MARA (FORTS.)
        - generic [aria-hidden]: (MEHR)
        - generic [aria-hidden]:
          - generic: MARA (FORTS.)
    - complementary [ref=e135]:
      - group "Seitenleiste umschalten" [ref=e136]:
        - button "Szenen" [pressed] [ref=e137] [cursor=pointer]
        - button "Ideenpool" [ref=e138] [cursor=pointer]
      - generic [ref=e139]:
        - button "01 SYNTHETISCH · HAFEN Seite 1 · 1 Seite" [ref=e140] [cursor=pointer]
        - button "02 SYNTHETISCH · SIGNAL Seite 1 · 1 Seite" [ref=e141] [cursor=pointer]
        - button "03 SYNTHETISCH · AUFBRUCH Seite 1–2 · 2 Seiten" [ref=e142] [cursor=pointer]
        - button "04 SYNTHETISCH · STURM Seite 2 · 1 Seite" [ref=e143] [cursor=pointer]
        - button "05 SYNTHETISCH · SPUREN Seite 2–3 · 2 Seiten" [ref=e144] [cursor=pointer]
        - button "06 SYNTHETISCH · HEIMKEHR Seite 3 · 1 Seite" [ref=e145] [cursor=pointer]
      - text: ⋮⋮
      - region "Speicherstatus und Infos" [ref=e146]:
        - generic [ref=e147]:
          - generic [ref=e148]: ○ Nicht verbunden
          - group [ref=e149]:
            - generic "Infos" [ref=e150] [cursor=pointer]
        - button "Google-Drive-Synchronisationsstatus" [ref=e152] [cursor=pointer]: ○ Noch nicht gespeichert
        - generic "MODELL-PROBE · Speicherziel noch nicht gewählt" [ref=e153]
  - button "Projektbereiche einklappen" [expanded] [ref=e155] [cursor=pointer]: ‹
  - region "Projektbereiche" [ref=e156]:
    - generic [ref=e157]:
      - img "STROMSCRIPT-Emblem" [ref=e158]
      - strong [ref=e159]: STROMSCRIPT
    - navigation "Projektbereich auswählen" [ref=e160]:
      - button "Skript" [ref=e161] [cursor=pointer]
      - button "Story Forge" [ref=e162] [cursor=pointer]
      - button "Rollen und Besetzung" [ref=e163] [cursor=pointer]
      - button "Casting und Bewerber" [ref=e164] [cursor=pointer]
      - button "Sprecherkoordination" [ref=e165] [cursor=pointer]
      - button "Castingtexte" [ref=e166] [cursor=pointer]
      - button "Unterlagen und Berichte" [ref=e167] [cursor=pointer]
  - button "Szenenleiste einklappen" [expanded] [ref=e168] [cursor=pointer]: ›
  - separator "Breite des Szenennavigators" [ref=e169]
```

# Test source

```ts
  3   | import { analyze } from "../../shared/runtime-analysis/index.js";
  4   | import { timelineContext } from "../src/timeline/axis";
  5   | import { models, mystery } from "../src/narrative-timeline/models";
  6   | import { readPreferences, validateCustom } from "../src/narrative-timeline/preferences";
  7   | import { projectModel } from "../src/narrative-timeline/projection";
  8   | const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
  9   | function fixture(prefix = "SYNTHETISCH") {
  10  |   return { format: "stromscript", version: 2, blocks: Array.from({ length: 6 }, (_, i) => [
  11  |     { id: uuid(5 * i + 1), kind: 0, runs: [[`${prefix} · ${["HAFEN", "SIGNAL", "AUFBRUCH", "STURM", "SPUREN", "HEIMKEHR"][i]}`, false, false]] },
  12  |     { id: uuid(5 * i + 2), kind: 2, role: uuid(100), runs: [["MARA", false, false]] },
  13  |     { id: uuid(5 * i + 3), kind: 3, runs: [["Wir hören das Signal. Es führt uns über das Wasser. ".repeat(8 + i), false, false]] },
  14  |     { id: uuid(5 * i + 4), kind: 6, runs: [[`Wasser [parallel] [Dauer: ${60 + i * 15} s]`, false, false]] },
  15  |     { id: uuid(5 * i + 5), kind: 7, runs: [["Musik klingt aus", false, false]] },
  16  |   ]).flat() } as any;
  17  | }
  18  | async function load(page: Page, name = "MODELL-PROBE", doc = fixture()) {
  19  |   await page.locator("#file").setInputFiles({ name: `${name}.stromscript`, mimeType: "application/json", buffer: Buffer.from(JSON.stringify(doc)) });
  20  |   await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  21  | }
  22  | async function start(page: Page) {
  23  |   await page.setViewportSize({ width: 1600, height: 1000 });
  24  |   await page.addInitScript(() => { localStorage.setItem("stromscript-workshop-open", "true"); localStorage.setItem("stromscript-status-display", "[]"); });
  25  |   await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit"); await load(page);
  26  | }
  27  | const section = (page: Page, i: number) => page.locator(`#workshop-section-${i}`).click();
  28  | async function open(page: Page) { await section(page, 6); await expect(page.locator(".scene-timeline")).toHaveAttribute("data-state", "ready"); }
  29  | 
  30  | test("catalog and shared coordinates distinguish target, estimate, no basis and open bounds", () => {
  31  |   const analysis = analyze(fixture()); analysis.total.high = null;
  32  |   const runtime = { status: "ready", documentId: "synthetic", contentRevision: 3, analysis, sceneNames: {} } as const;
  33  |   for (const m of models) {
  34  |     expect(m.source.length).toBeGreaterThan(20); let end = 0;
  35  |     for (const p of m.phases) { expect(p.start).toBeGreaterThanOrEqual(end); expect(p.end).toBeGreaterThan(p.start); expect(p.end).toBeLessThanOrEqual(1); end = p.end; }
  36  |     for (const p of m.landmarks) { expect(p.at).toBeGreaterThanOrEqual(0); expect(p.at).toBeLessThanOrEqual(1); }
  37  |     for (const basis of [{ kind: "estimate" }, { kind: "target", seconds: 120 }, { kind: "target", seconds: analysis.total.estimate * 2 }] as const) {
  38  |       const c = timelineContext(runtime, basis), result = projectModel(m, c);
  39  |       for (const [i, p] of result.phases.entries()) {
  40  |         expect(p.start).toBeCloseTo(m.phases[i].start * c.timeBasis.seconds! / c.axis.endSeconds! * 100, 10);
  41  |         expect(p.width).toBeCloseTo((m.phases[i].end - m.phases[i].start) * c.timeBasis.seconds! / c.axis.endSeconds! * 100, 10);
  42  |       }
  43  |       expect(c.axis.endSeconds).toBeGreaterThanOrEqual(Math.max(analysis.total.estimate, c.timeBasis.seconds!));
  44  |     }
  45  |     expect(projectModel(m, timelineContext(runtime, { kind: "none" }))).toEqual({ phases: [], landmarks: [] });
  46  |     expect(projectModel(m, timelineContext({ status: "empty", documentId: null, contentRevision: null }, { kind: "estimate" }))).toEqual({ phases: [], landmarks: [] });
  47  |   }
  48  |   expect(analysis.total.high).toBeNull();
  49  |   const target = projectModel(models.find(m => m.id === "three-act")!, timelineContext(runtime, { kind: "target", seconds: 120 }));
  50  |   expect(target.landmarks.map(p => p.seconds)).toEqual([30, 60, 90]);
  51  | });
  52  | 
  53  | test("untrusted preferences and own ranges preserve gaps and reject overlaps or missing values", () => {
  54  |   expect(readPreferences({ modelId: "fake", basis: { kind: "target", seconds: -1 }, custom: {} }).modelId).toBe("none");
  55  |   expect(readPreferences({ basis: { kind: "target", seconds: Infinity } }).basis).toEqual({ kind: "estimate" });
  56  |   const custom = { ...mystery, phases: [{ ...mystery.phases[0], start: .2, end: .4 }], landmarks: [] };
  57  |   expect(validateCustom(custom).phases[0].start).toBe(.2);
  58  |   for (const start of [-.1, 1, NaN, undefined]) expect(() => validateCustom({ ...custom, phases: [{ ...custom.phases[0], start }] })).toThrow();
  59  |   expect(() => validateCustom({ ...custom, phases: [custom.phases[0], custom.phases[0]] })).toThrow(/überlappen/);
  60  |   expect(() => validateCustom({ ...custom, phases: [], landmarks: [] })).toThrow();
  61  | });
  62  | 
  63  | test("real model choice, visibility, target overflow and qualitative reference without LLM", async ({ page, context }) => {
  64  |   const remote: string[] = [];
  65  |   await context.route(/https?:\/\/(?!127\.0\.0\.1|localhost)/, route => { remote.push(route.request().url()); return route.abort(); });
  66  |   await start(page); await open(page); const before = await page.locator(".timeline-bars").innerHTML();
  67  |   await expect(page.getByLabel("Erzählmodell", { exact: true })).toHaveValue("none");
  68  |   for (const model of models) {
  69  |     await page.getByLabel("Erzählmodell", { exact: true }).selectOption(model.id);
  70  |     await expect(page.locator(".narrative-phase")).toHaveCount(model.phases.length);
  71  |     await expect(page.locator(".narrative-marker")).toHaveCount(model.landmarks.length);
  72  |     await expect(page.locator(".narrative-info")).toContainText(model.variant);
  73  |   }
  74  |   await page.getByLabel("Erzählmodell", { exact: true }).selectOption("three-act");
  75  |   await page.getByLabel("Modell-Zeitbasis", { exact: true }).selectOption("target"); await expect(page.locator(".narrative-bands")).toBeHidden();
  76  |   await page.getByLabel("Zielspielzeit in Minuten").fill("2"); await page.getByLabel("Zielspielzeit in Minuten").press("Tab");
  77  |   await expect(page.locator(".narrative-basis")).toContainText("über das Ziel hinaus");
  78  |   const positions = await page.locator(".narrative-phase").evaluateAll(els => els.map(el => ({ left: (el as HTMLElement).style.left, width: (el as HTMLElement).style.width })));
  79  |   const axis = Number(await page.locator(".timeline-plot").getAttribute("data-axis-end"));
  80  |   expect(parseFloat(positions[0].width)).toBeCloseTo(30 / axis * 100, 4); expect(parseFloat(positions[2].left)).toBeCloseTo(90 / axis * 100, 4);
  81  |   await page.getByText("Modelloptionen und Details", { exact: true }).click();
  82  |   await page.getByLabel("Schema einblenden").uncheck(); await expect(page.locator(".narrative-bands")).toBeHidden();
  83  |   await page.getByLabel("Schema einblenden").check(); await expect(page.locator(".narrative-bands")).toBeVisible();
  84  |   await page.getByLabel("Modell-Zeitbasis", { exact: true }).selectOption("none"); await expect(page.locator(".narrative-bands")).toBeHidden();
  85  |   await page.getByText("Phasen, Orientierungspunkte und Herkunft", { exact: true }).click();
  86  |   await expect(page.locator(".narrative-controls")).toContainText("Akt I · Einrichtung · 0 %–25 %");
  87  |   expect(await page.locator(".timeline-bars").innerHTML()).toBe(before); expect(remote.filter(url => /ollama|11434/.test(url))).toEqual([]);
  88  | });
  89  | 
  90  | test("model views preserve manuscript, actual selection, scroll, undo and project preferences", async ({ page }) => {
  91  |   await start(page); await page.locator(".tiptap p[data-kind='3']").first().click(); await page.keyboard.press("End"); await page.keyboard.type(" MODELLTEST");
  92  |   await page.keyboard.press("Shift+ArrowLeft"); await page.keyboard.press("Shift+ArrowLeft");
  93  |   await page.evaluate(async () => {
  94  |     const { editor } = await import("/Stromscript/src/main.ts" as string);
  95  |     (window as any).narrativeBefore = { doc: editor.state.doc.toJSON(), selection: editor.state.selection.toJSON(), top: document.querySelector("main")!.scrollTop };
  96  |   });
  97  |   await open(page); await page.getByLabel("Erzählmodell", { exact: true }).selectOption("hero");
  98  |   await page.getByLabel("Modell-Zeitbasis", { exact: true }).selectOption("target"); await page.getByLabel("Zielspielzeit in Minuten").fill("60"); await page.getByLabel("Zielspielzeit in Minuten").press("Tab");
  99  |   await section(page, 0);
  100 |   expect(await page.evaluate(async () => {
  101 |     const { editor } = await import("/Stromscript/src/main.ts" as string); const b = (window as any).narrativeBefore;
  102 |     return { doc: JSON.stringify(editor.state.doc.toJSON()) === JSON.stringify(b.doc), selection: JSON.stringify(editor.state.selection.toJSON()) === JSON.stringify(b.selection), scroll: document.querySelector("main")!.scrollTop === b.top };
> 103 |   })).toEqual({ doc: true, selection: true, scroll: true });
      |       ^ Error: expect(received).toEqual(expected) // deep equality
  104 |   await page.keyboard.press("Control+z"); await expect(page.locator(".tiptap")).not.toContainText("MODELLTEST");
  105 |   await page.keyboard.press("Control+y"); await expect(page.locator(".tiptap")).toContainText("MODELLTEST");
  106 |   await load(page, "ZWEITES-MODELL", fixture("ANDERES")); await open(page); await expect(page.getByLabel("Erzählmodell", { exact: true })).toHaveValue("none");
  107 |   await page.getByLabel("Erzählmodell", { exact: true }).selectOption("circle");
  108 |   await page.getByRole("tab", { name: /MODELL-PROBE/ }).click();
  109 |   await expect(page.getByLabel("Erzählmodell", { exact: true })).toHaveValue("hero"); await expect(page.getByLabel("Zielspielzeit in Minuten")).toHaveValue("60");
  110 |   await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit"); await open(page); await expect(page.getByLabel("Erzählmodell", { exact: true })).toHaveValue("hero");
  111 | });
  112 | 
  113 | test("custom Mystery editor validates, renders text safely and persists only in view", async ({ page }) => {
  114 |   await start(page); await open(page); await page.getByLabel("Erzählmodell", { exact: true }).selectOption("custom"); await page.getByText("Modelloptionen und Details", { exact: true }).click(); await page.locator(".narrative-custom summary").click();
  115 |   await page.getByLabel("Schemaname").fill("MEINE SPURENFOLGE"); const first = page.locator(".narrative-custom fieldset").first();
  116 |   await first.getByLabel("Ende %").fill("90"); await page.getByRole("button", { name: "Schema übernehmen", exact: true }).click();
  117 |   await expect(page.locator(".narrative-custom [role=alert]")).toContainText("überlappen");
  118 |   await first.getByLabel("Ende %").fill("20"); await first.getByLabel("Name", { exact: true }).fill("<img src=x>");
  119 |   await page.getByRole("button", { name: "Schema übernehmen", exact: true }).click(); await expect(page.locator(".narrative-info")).toContainText("MEINE SPURENFOLGE");
  120 |   await expect(page.locator(".narrative-bands img")).toHaveCount(0); await section(page, 0); await open(page); await expect(page.locator(".narrative-info")).toContainText("MEINE SPURENFOLGE");
  121 |   const stored = await page.evaluate(async () => {
  122 |     const { currentView, activeEntry } = await import("/Stromscript/src/workspace.ts" as string); const { editor } = await import("/Stromscript/src/main.ts" as string);
  123 |     return { preference: currentView().narrativeTimeline.custom.name, native: JSON.stringify(editor.state.doc.attrs.native), file: JSON.stringify(activeEntry().document) };
  124 |   });
  125 |   expect(stored.preference).toBe("MEINE SPURENFOLGE"); expect(stored.native).not.toContain("MEINE SPURENFOLGE"); expect(stored.file).not.toContain("MEINE SPURENFOLGE");
  126 | });
  127 | 
  128 | test("injected lifecycle handles no data, pending, error and inert disposed controls", async ({ page }) => {
  129 |   await start(page);
  130 |   expect(await page.evaluate(async () => {
  131 |     const { createNarrativeComponent } = await import("/Stromscript/src/narrative-timeline/view.ts" as string); const { timelineContext } = await import("/Stromscript/src/timeline/axis.ts" as string);
  132 |     const controlsHost = document.createElement("div"), bandsHost = document.createElement("div"); document.body.append(controlsHost, bandsHost); let saved = 0;
  133 |     const component = createNarrativeComponent({ controlsHost, bandsHost, preferences: { modelId: "circle" }, setTimeBasis() {}, savePreferences() { saved++; } });
  134 |     const empty = timelineContext({ status: "empty", documentId: null, contentRevision: null }, { kind: "none" }); component.update(empty); const qualitative = controlsHost.textContent!.includes("Keine Zeitbasis");
  135 |     for (const status of ["analyzing", "error"] as const) component.update(timelineContext({ status, documentId: "other", contentRevision: 3 }, { kind: "estimate" }));
  136 |     const noPositions = bandsHost.querySelectorAll("button").length, old = controlsHost.querySelector<HTMLSelectElement>("select")!;
  137 |     component.dispose(); component.dispose(); old.value = "hero"; old.dispatchEvent(new Event("change")); component.update(empty);
  138 |     const remaining = controlsHost.children.length + bandsHost.children.length; controlsHost.remove(); bandsHost.remove(); return { qualitative, noPositions, remaining, saved };
  139 |   })).toEqual({ qualitative: true, noPositions: 0, remaining: 0, saved: 0 });
  140 | });
  141 | 
  142 | test("an injected component mounts onto a shared axis after construction and releases its width on disposal", async ({ page }) => {
  143 |   await start(page);
  144 |   const runtime = { status: "ready", documentId: "late-mount", contentRevision: 1, analysis: analyze(fixture()), sceneNames: {} } as const;
  145 |   const result = await page.evaluate(async runtime => {
  146 |     const { createNarrativeComponent } = await import("/Stromscript/src/narrative-timeline/view.ts" as string);
  147 |     const { timelineContext } = await import("/Stromscript/src/timeline/axis.ts" as string);
  148 |     const context = timelineContext(runtime, { kind: "estimate" });
  149 |     const controlsHost = document.createElement("div"), bandsHost = document.createElement("div"), plot = document.createElement("div");
  150 |     const component = createNarrativeComponent({ controlsHost, bandsHost, preferences: { modelId: "hero" }, setTimeBasis() {}, savePreferences() { throw Error("Mounting must not save preferences"); } });
  151 |     plot.className = "timeline-plot"; plot.append(bandsHost); document.body.append(controlsHost, plot);
  152 |     component.update(context);
  153 |     const phases = bandsHost.querySelector<HTMLElement>(".narrative-phases")!;
  154 |     const shared = plot.style.minWidth, local = phases.style.minWidth, count = phases.children.length;
  155 |     component.dispose(); component.dispose();
  156 |     document.fonts.dispatchEvent(new Event("loadingdone"));
  157 |     await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  158 |     const released = plot.style.minWidth, remaining = controlsHost.children.length + bandsHost.children.length;
  159 |     controlsHost.remove(); plot.remove(); return { shared, local, count, released, remaining };
  160 |   }, runtime);
  161 |   expect(result.shared).toBe(""); expect(result.local).toBe(""); expect(result.count).toBe(12);
  162 |   expect(result.released).toBe(""); expect(result.remaining).toBe(0);
  163 | });
  164 | 
  165 | test("keyboard explanations and narrow layout remain usable with real app captures", async ({ page }) => {
  166 |   await start(page); await open(page); await page.getByLabel("Erzählmodell", { exact: true }).selectOption("three-act");
  167 |   await page.locator(".narrative-phase").first().focus(); await page.keyboard.press("Enter"); await expect(page.locator(".narrative-detail")).toContainText("Einrichtung");
  168 |   if (process.env.STROM_NARRATIVE_SHOTS) { mkdirSync(process.env.STROM_NARRATIVE_SHOTS, { recursive: true }); await page.screenshot({ path: `${process.env.STROM_NARRATIVE_SHOTS}/Modelle-Web.png` }); }
  169 |   await page.setViewportSize({ width: 420, height: 800 }); await page.waitForTimeout(700);
  170 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); await expect(page.getByLabel("Erzählmodell", { exact: true })).toBeVisible();
  171 |   await page.getByLabel("Erzählmodell", { exact: true }).selectOption("circle");
  172 |   await page.locator(".timeline-chart-scroll").scrollIntoViewIfNeeded();
  173 |   if (process.env.STROM_NARRATIVE_SHOTS) await page.screenshot({ path: `${process.env.STROM_NARRATIVE_SHOTS}/Modelle-Schmal.png` });
  174 |   await page.getByLabel("Erzählmodell", { exact: true }).selectOption("none"); await expect(page.locator(".narrative-bands")).toBeHidden();
  175 | });
  176 | 
```