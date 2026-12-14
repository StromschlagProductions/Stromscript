# Fassungen und Anmerkungen

Isolierte lokale Grundlage für STROMSCRIPT, Schema 1. Keine produktive Editor-, Datei-, Drive-, PDF- oder Deploymentänderung. Keine Laufzeitpakete erforderlich: ES-Module, Web Crypto SHA-256 und strukturierbare JSON-Daten.

```sh
npm ci --prefix shared/revisions-annotations --ignore-scripts
npm test --prefix shared/revisions-annotations
npm run typecheck --prefix shared/revisions-annotations
npm run benchmark --prefix shared/revisions-annotations
```

Node 22/24; im Browser ES-Module, Web Crypto, `structuredClone`, IndexedDB und `String.isWellFormed`. Paketinstallation einmalig online oder aus Cache, sämtliche Kernfunktionen danach offline. Playwright/TypeScript sind reine Entwicklungswerkzeuge.

```js
import {createState, RevisionProject, createAnchor, planRestore, applyRestorePlan,
  productionProjection} from './index.js';
const project = new RevisionProject(createState(document, {
  projectId: document.documentId, // bei alten Dateien ausdrücklich lokale Projekt-ID übergeben
  layoutProfile: actualLocalLayoutProfile
}));
await project.captureVersion({id:'before-review', label:'Vor dem Lektorat'});
const source = project.getVersion('before-review');
const anchor = await createAnchor(source, {blockId:'dialogue-uuid', from:0, to:10});
await project.addReview('before-review', {
  id:'comment-uuid', category:'editorial', text:'Synthetische Anmerkung', anchor
});
// Erst nach ausdrücklichem Wiederherstellungsbefehl:
const plan = await planRestore(project.getWorkingState(), source, {
  selection:{type:'takes', ids:['role-paragraph-uuid']}
});
project.setWorkingState(await applyRestorePlan(project.getWorkingState(), plan));
const active = productionProjection(project.getWorkingState());
// Nur active.document an spätere Produktions-/Spielzeitanalysen weitergeben.
```

[API](API.md), [Speichermodell](STORAGE.md), [PDF-Anmerkungen](PDF_IMPORT.md), [Integration Web/Qt](INTEGRATION.md), [Entwicklungsbericht](../../docs/REVISIONS_ANNOTATIONS.md).

`fixtures/synthetic.json` enthält ein erfundenes Hörspielprojekt mit allen wesentlichen Textarten und Run-Formatierungen. `fixtures/native-v2.json` ist die daraus reproduzierbar erzeugte, mit dem vorhandenen Web-Dokumentvalidator geprüfte native UUID-Variante (`scripts/create-native-fixture.js`). Der Benchmark erzeugt zusätzlich ein gültiges synthetisches PNG im Speicher; keine Originalskripte/-grafiken.

Optionale Browserprüfung:

```sh
CHROMIUM_PATH=/usr/lib/chromium/chromium npm run test:browser --prefix shared/revisions-annotations
# alternativ im Modulverzeichnis: npx playwright-core install chromium
```

Der Headless-Test läuft nur auf Loopback, blockiert nach dem Laden alle HTTP-Anfragen und prüft IndexedDB-Transaktionen, Projektrennung und Wiederherstellung. Es wird keine Anwendung veröffentlicht.
