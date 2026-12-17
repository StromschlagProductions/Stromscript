# Modellkandidat in Web/Tauri integrieren

Grundlage ist der gemeinsame PR-18-Stand `ef4f9d9`, auch die Basis der parallelen
Story-Room- und Windows-Integration. `main` enthielt beim Einstieg die aktuellen
Vorgaben bis `e7eee79`, aber noch nicht diese gemeinsame Anwendung. Keine fremden
Arbeitsbranches wurden verändert oder ungeprüft übernommen.

## Bereits tatsächlich implementiert

Im gemeinsamen Editor steht **Werkzeuge → Spielzeitmodelle vergleichen …**.
Ein nicht modales Vergleichsfenster zeigt Wortzeit, Bestandsmodell und Kandidat für
Gesamt-/Szenendauer und kumulierte Enden. Separate, deutlich unvalidierte
Modellquantile bleiben von harten Grenzen getrennt. Bestehende einfache Story-Room-
Spielzeitanzeige, Fußzeile, Ereignis-/Cursorverträge und Prognoseparameter bleiben aktiv.
Der Kandidat ersetzt sie nicht.

Einziger Anschluss in einer bestehenden Produktdatei: fünf Zeilen in
`web/src/refinement.ts`, die den neuen Menübefehl anlegen und die Vergleichsansicht
**erst beim Aufruf dynamisch importieren**. Keine Änderungen an `runtime-host.ts`,
`timeline/*`, `workshop.ts`, `main.ts`, Drive oder Tauri/Rust. Damit bleiben die
berührten Dateien von Codex B und der große Windows-/GDI-Anschluss unabhängig.

Neue Produktdateien: `web/src/runtime-comparison.ts`, `runtime-comparison.css` und
`runtime-comparison-worker.ts`. ES-Module unter `shared/runtime-analysis/probabilistic/`;
keine neue Produktionsabhängigkeit und keine Node-/KI-Voraussetzung.

## Worker und Schreibpfad

`RuntimeComparisonClient` verwendet den vorhandenen `RuntimeWorkerClient`, dessen
Entprellung, Dokument-/Revisionsidentität, Überholungsverwerfung und Fehlerversiegelung.
Die getrennte Workerinstanz verhindert, dass eine angeforderte Vergleichsrechnung
eine normale Laufzeitanfrage verdrängt. Der Browser und Tauri verwenden denselben
Modul-Worker und dieselben ES-Module; kein C++-/Qt-Port und keine synchronen Ersatzläufe.

- Kein Kandidatenworker bei normalem Schreiben oder normalem Story Room.
- Aufruf nur nach ausdrücklichem Vergleichsbefehl/„Neu vergleichen“, 180 ms Entprellung.
- Skriptprojektion nur bei diesem Auftrag; Rollen-/Absatz-IDs und Run-Auszeichnungen
  bleiben erhalten, Projekt-/Import-/Titelbilddaten werden nicht als Analyseinput gepostet.
- Jede Inhaltsänderung invalidiert das Ergebnis sofort und beendet den Kandidatenworker.
  Es gibt keine automatische Vollsimulation pro Tastendruck. Neuvergleich nur auf Anforderung.
- Dokumentwechsel/Schließen invalidiert ebenfalls. Antwortübernahme verlangt passende
  Anfrage, Dokument-ID, lokale Revision und unveränderte Editorinhalt-Identität.
- Das Vergleichsfenster verändert keine Autoren-Transaktion, kein Undo und kein Speicherziel.
  Lokale Dateien sind optionale Referenz-/Profilinputs, keine Felder im Skript.
- UI-Ergebnis enthält unveränderte `timeline`/`summary` von v1 plus `comparison`,
  `parameters` und optional `fit`. Ein exportierter Vergleich ist direkt wieder
  als Parameterprofil im Browser/Tauri oder im privaten CLI ladbar.

```js
import {RuntimeComparisonClient} from './shared/runtime-analysis/probabilistic/client.js';
const client = new RuntimeComparisonClient({
  workerFactory: () => new Worker(new URL('./runtime-comparison-worker.ts', import.meta.url), {type:'module'})
});
const outcome = await client.analyze({
  documentId, contentRevision, document: immutableScriptSnapshot,
  options: {candidate: {samples:512, seed:20261217}}
});
if (outcome.status === 'ready') {
  // Vor tatsächlichem Eintragen weiterhin aktive Identität/Revision prüfen.
  const comparison = outcome.result.comparison;
}
// Beim Schließen oder Weiterschreiben: client.dispose();
```

Für andere Aufrufer den Workerpfad an die aufrufende Datei anpassen. Fehler bleiben
neutrale Nichtverfügbarkeit; der normale Kern arbeitet weiter. Beispielantwort:

```js
{type:'runtime/result', requestId, documentId, contentRevision,
 result:{timeline: unchangedV1, summary: unchangedV1Summary,
   parameters: candidateParameters,
   comparison:{activeModel:'runtime-analysis/1', existing:unchangedV1,
     wordBaseline:{totalSeconds, scenes}, candidate:forecast}}}
```

`candidate.scenes[].endDistribution` enthält echte kumulierte Modellquantile.
`candidate.total.high === null` bleibt unbekannt, niemals `?? 0` verwenden.
`distribution.p95` ist keine harte Obergrenze und kein empirisch validierter 95-%-Wert.
Der bisherige Cursor wird weiter mit dem bisherigen Modell berechnet; er darf bei
einer späteren Umschaltung nicht mit neuen Gesamtdauern vermischt werden.

## Entwickleraufrufe und vorhandene Infrastruktur

```sh
npm ci --prefix web
npm --prefix web run dev
```

Dann die reguläre lokale `/Stromscript/`-Route und den genannten Werkzeuge-Befehl
verwenden. Anwender benötigen diese Entwicklerinstallation nicht: Browser und
Tauri führen ausschließlich das gebaute gemeinsame Paket aus.

```sh
node --test shared/runtime-analysis/test/*.test.js
web/node_modules/.bin/tsc -p shared/runtime-analysis/test/tsconfig.json
cd web
npx playwright test -c playwright.probabilistic.config.ts
RUNTIME_CANDIDATE_BUILT=1 npx playwright test -c playwright.probabilistic.config.ts
```

Der letzte Aufruf verlangt vorher `npm run build` und eine ausdrückliche synthetische
Prüfkonfiguration. Der vorhandene nicht veröffentlichende Weg erledigt Konfiguration,
Build, Chromium/WebKit, Paket-/Offlineprüfung und Schreibmessungen:

```sh
gh workflow run pr-checks.yml --ref feature/runtime-probabilistic -f workplace_only=true --repo StromschlagProductions/Stromscript
```

Dieser Modus hat nur Leserechte, verwendet keine produktiven Secrets/Pages-Umgebung,
überspringt den Windowsjob und veröffentlicht nichts. Er wurde für den Kandidaten
um dessen gebaute Prüfungen und rein synthetische Methodenkontrollen ergänzt.
Die übrigen Prüfgrenzen bleiben erhalten. Nicht den Pages-Workflow starten.

## Empfehlung an die Hauptentwicklung

1. Modell- und Adaptercommits getrennt prüfen/übernehmen. Den aktuellen gemeinsamen
   Integrationsbranch weiterverwenden; nicht die Vorgänger-PRs nochmals integrieren.
   Die neue Datei-/Menühookgruppe übernehmen, keine fremde `refinement.ts` ersetzen.
2. `index.js`, `calibration.js`, `editor.js`, normaler Worker und alle goldenen
   Ergebnisdigests als gesperrte Vergleichsbasis behalten. Die TypeScript-Verträge
   des normalen `RuntimeSource` werden durch diesen Kandidaten nicht erweitert.
3. Codex B kann weiter unveränderte v1-Szenenwerte verwenden. Ein späterer
   auswählbarer Produktionskandidat braucht eine eigene geprüfte Projektion von
   Kandidatenereignissen und Cursorgewichtung; der alte Wortcursor ist dafür kein
   stiller Ersatz. Diese Lieferung schaltet keinen Normalbetrieb um.
4. In der gemeinsamen Tauri-Bündelung neue Vite-Workerassets vollständig mitnehmen.
   Vorhandene CSP `worker-src 'self'` und derselbe Worker-Einstiegspfad sind dafür
   vorgesehen; keine Lockerung von CSP/Capabilities nötig. Den kombinierten
   Windows-/WebView2-Build mit der neuen GDI-Schrift separat auf Datei-/Profilinputs,
   Sichtbarkeit des Vergleichsdialogs über der nativen Schriftausgabe und Rückkehr
   zum Editor prüfen. Ein solcher neuer nativer Paketnachweis wird hier nicht behauptet.
5. Reale Kalibrierung privat nach `LOCAL_CALIBRATION.md`, danach unveränderte
   unabhängige Produktionen/Schnitte für Qualität, Intervallabdeckung und ACTORIST-
   Vergleich. Erst eine gesondert begründete Übernahme darf den Standard ändern.

Berührter Katalogpunkt **I01**. Zentrales `docs/BACKLOG.md` wegen paralleler Pflege
nicht verändert; aktuelle Klarstellungen gelesen. Keine Veröffentlichung, kein Merge.
