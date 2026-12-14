# Deutsche Sprach- und Schreibwerkzeuge

Isolierte lokale Grundlage `language-tools/1` für STROMSCRIPT, ohne produktive Editor- oder Speicheränderung. Keine automatische Korrektur und keine Verbindung zu Drive oder KI-Diensten.

Vom Repository-Wurzelverzeichnis:

```sh
npm ci --prefix shared/language-tools --ignore-scripts
npm run prepare:data --prefix shared/language-tools
npm test --prefix shared/language-tools
npm run typecheck --prefix shared/language-tools
npm run benchmark --prefix shared/language-tools
```

Die Paketinstallation benötigt einmalig Internet oder einen vorgefüllten npm-Cache. **Sämtliche Laufzeitfunktionen und die Datenaufbereitung arbeiten danach offline.** `prepare:data` verifiziert feste SHA-256-Werte und kopiert Daten/Engine/Lizenzen in das ignorierte Verzeichnis `generated/`. Keine Downloads beim Schreiben eines Skripts.

```js
import {DictionaryStore, SpellChecker, findAll, planReplacement, applyReplacementPlan} from './index.js';
import {createHunspellEngine} from './hunspell.js';
// aff/dic: lokale UTF-8-Daten, z. B. aus generated/de.aff und generated/de.dic.
const engine = await createHunspellEngine({aff, dic});
const dictionaries = new DictionaryStore();
dictionaries.create({id: 'ith-series', scope: 'series', label: 'ITH-Saga'});
dictionaries.addWord('ith-series', 'Ythral');
const checker = new SpellChecker({engine, dictionaries, dictionaryIds: ['ith-series']});
const result = checker.checkDocument(document, {documentId: 'local-id', revision: 'snapshot-17'});
// result.issues sind mögliche Fehler mit Absatz-ID und UTF-16-Offsets.
const matches = findAll(document, 'Nebel', {kinds: [3], roleIds: ['rollen-uuid']});
const plan = planReplacement(document, 'Nebel', 'Dunst', {kinds: [3]});
// Erst nach ausdrücklichem Ersetzungsbefehl des Anwenders:
const changedDocument = applyReplacementPlan(document, plan);
engine.dispose();
```

[API](API.md), [Architektur und Integration](INTEGRATION.md), [Daten und Lizenzen](DATA_LICENSES.md), [Entwicklungsbericht](../../docs/LANGUAGE_TOOLS.md).

Der optionale [Worker](worker.js) verarbeitet Anfragen im Hintergrund. Browserprüfung, nach Aufbereitung der Daten:

```sh
# Vorhandenes Chromium unter Linux:
CHROMIUM_PATH=/usr/lib/chromium/chromium npm run test:browser --prefix shared/language-tools
# Oder einmalig einen separaten Testbrowser installieren:
cd shared/language-tools
npx playwright-core install chromium
npm run test:browser
```

Der Test startet ausschließlich einen kurzlebigen Loopback-Server und einen Headless-Browser mit neuem Profil. Er prüft Worker-Ausführung und sperrt nach dem Laden alle HTTP-Anfragen. Kein Web-Deployment.
