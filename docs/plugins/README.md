# STROMSCRIPT Plugin API 1 und 2 · V1.8

API 1 bleibt kompatibel. API 2 ergänzt den [kontrollierten Bibliotheksarbeitsbereich](LIBRARY_API2.md) mit eigener Blob-Ablage, privatem optionalem Drive-Abgleich, Kontextkopien und tatsächlichen Skriptfundstellen. Das erste produktive eigenständige Modul liegt unter [`plugins/the-archives/`](../../plugins/the-archives/); der Host enthält keine Freischaltung anhand seiner Plugin-ID. Die folgenden API-1-Verträge und Grenzen bleiben erhalten.

Der Host ist die Web-App/PWA. Zusätzliche Plugins sind eigene, geprüfte **WebAssembly-Module** mit deklarativer Oberfläche. Heruntergeladenes JavaScript, HTML, CSS, WASI, Netz- und Dateisystemimporte sind ausgeschlossen. Dies ist kein Community-Marktplatz. Die vier vorhandenen Core-Plugins bleiben integrierte TypeScript-Funktionen; ihre Lebenszeit steuert `web/src/extensions/core.ts`. Gemeinsame Projektideen und platzierte Skriptnotizen gehören weiterhin dem Host.

## Paket und Manifest

Ein `.stromplugin` ist eine ZIP-Datei mit exakt `manifest.json` und `plugin.wasm`. Ressourcen können als Daten im WASM enthalten sein; API 1 lädt keine externen Ressourcen nach. Höchstens 2 MiB komprimiert und pro Datei, Manifest höchstens 16 KiB. Ein vollständiges minimales Beispiel liegt in [example/](example/). Es ist ausschließlich eine Entwicklerprobe und kein öffentliches Angebot.

Manifestfelder: `format: "stromscript.plugin"`, `formatVersion: 1`, `apiVersion: 1`, eigene eindeutige `id: "de.stromscript.…"`, `name`, `description`, Unicode-`icon`, eigene numerische `version: "x.y.z"`, `host: {min, maxExclusive}`, `permissions`, `main: "plugin.wasm"`. Die Hostgrenzen sind inklusiv/exklusiv. Unbekannte API-Versionen und nicht unterstützte Paketressourcen werden abgewiesen. Keine Projektdaten im Manifest.

## WASM ABI und Lebenszeit

Das Modul importiert ausschließlich `stromscript.memory` (16 Seiten initial, maximal 256 Seiten/16 MiB) und `stromscript.emit(ptr, length)`. Es exportiert dieselbe `memory`, `allocate(length): ptr` und `handle(ptr, length)`. Nachrichten sind UTF-8-JSON. Der Host schreibt die Nachricht vor `handle` in den zugewiesenen Speicher. Das Modul darf diesen Bereich nach Rückkehr wiederverwenden. `emit` kopiert sofort bis zu 64 KiB; keine Zeiger aufbewahren. Speicherzugriffe, Importe und Nachrichten werden geprüft. Der statische Host-Worker hat keinen Google-Client und bietet dem Modul keine Browserobjekte an. Laden und rechnerische Befehlsausführung sind zeitlich begrenzt; ein nicht antwortendes Modul wird beendet.

Hostereignisse: `activate` (API-/Hostversion), `validate` (Bereitschaftsbarriere vor Übernahme), `command` mit registrierter `id`, `response` mit `requestId`, `ok` und `value` oder `error`, `deactivate`. `handle` arbeitet synchron; spätere Antworten kommen als neues Ereignis. Ein Modul muss bei unbekannten Ereignissen ruhig zurückkehren. Es darf bei `activate` und `validate` eigenen Speicher migrieren und Oberflächen anmelden; Projektdaten werden erst nach erfolgreicher Aktivierung freigegeben. Keine eigene Endlosschleife oder dauerhafte Hintergrundtimer.

Modulaufrufe über `emit`:

| op | Felder / Antwort | Berechtigung |
| --- | --- | --- |
| `register` | `entry` wie unten, maximal 32 Einträge | keine |
| `storage.get` | `key`; Antwort eigener JSON-Wert oder null | `storage` |
| `storage.set` | `key`, `value` | `storage` |
| `project.read` | aktuelles Skript: Dokumentkennung und Absätze (ID, Format, Runs) | `project.read` |
| `projects.list` | lokale Projektkennungen und Namen, keine Speicherbindungen | `projects.list` |
| `project.insert` | `text`; eigene Vorschau und Bestätigung des Autors, normale Undo-Transaktion | `project.insert` |

Optionales `requestId` wird in der Antwort unverändert zurückgegeben. Hostantworten sind auf 2 MiB UTF-8 begrenzt; eine zu große Antwort liefert einen kontrollierten Fehler. Fehler ohne `requestId` beenden das fehlerhafte Modul. Jede privilegierte Operation prüft die Berechtigung hostseitig. `project.read.documentId` ist die stabile Host-Projektkennung und entspricht `projects.list[].id`; eine importierte Ursprungskennung vereinigt keine getrennten Browserprojekte. `project.insert` prüft zusätzlich Dokumentinkarnation, Revision und Schreibauswahl nach der Bestätigung. Kein API-Zugriff auf Tokens, Drive-Pfade, Zugangsdaten, private Schriften, Browserablage anderer Plugins oder Projektlöschung. Keine automatische Übertragung; es gibt keinen Netzimport.

## Oberflächen

`register` erhält `{id, kind, label, view?, shortcut?, body?}`. IDs sind innerhalb des Plugins eindeutig und werden vom Host mit der Plugin-ID qualifiziert. `kind` ist `navigation`, `sidebar`, `dialog`, `menu`, `context`, `shortcut`, `settings` oder `help`. Navigation und Seitenreiter öffnen eingebettete Ansichten. Dialog-/Menü-/Kontextzugänge öffnen Standardfenster, wenn eine Ansicht vorhanden ist, und liefern `command`. Kontextbeiträge erscheinen ausschließlich in vorhandenen App-Menüs. Hilfe und Einstellungen sind beim installierten Plugin in der Verwaltung erreichbar. Beim Deaktivieren/Entfernen räumt der Host alle Beiträge, Fenster und Tastaturzugänge ab und wechselt zu einer verfügbaren Ansicht.

`view: {title, text?, fields?: [{key,label,kind}]}` verwendet ausschließlich sichere Textknoten. Feldarten sind `text`, `textarea`, `checkbox`; Eingaben werden sofort in den eigenen Speicher geschrieben. `body` ergänzt eine reine Texthilfeseite. Keine HTML-Ausführung. Tastaturbeiträge verwenden ausschließlich `Ctrl+Alt+Shift+[A-Z0-9]`, damit Hostkürzel erhalten bleiben. Bei doppelt registrierten Kürzeln gewinnt der erste aktive Beitrag; vor Veröffentlichung im Katalog auf Konflikte prüfen. API 1 ist bewusst deklarativ. Zusätzliche grafische Primitive oder weitere kontrollierte Fachoperationen erfordern eine dokumentierte API-Erweiterung; beliebiges DOM ist kein Rückfallweg.

## Daten, Migration, Update und Offline

Programmressourcen (`package:<id>`) und Benutzerdaten (`data:<id>`) liegen getrennt in IndexedDB `stromscript-extensions-v1`. Eigene Daten sind JSON mit stabilen Schlüsseln (1–80 Zeichen, Buchstaben/Ziffern/`_.-`, keine Prototypschlüssel), höchstens 1 MiB pro Wert und insgesamt 10 MiB. Datenmigrationen versioniert im eigenen Bereich speichern, niemals neue Plugin-IDs für ein normales Update verwenden. Der Speicher ist programmweit: mehrere Welten/Bestände und Projektverknüpfungen können unter eigenen stabilen IDs gehalten werden; eine World Bible o. Ä. wird hier nicht implementiert.

Updates prüfen Herkunft, SHA-256, Paket und Kompatibilität, bevor die alte Fassung pausiert wird. Die Kandidatin erhält eine Kopie der eigenen Daten. Erst nach Laden, gültigen Beiträgen und `validate` werden Programmdatei und Daten in **einer IndexedDB-Transaktion mit Revisionsvergleich** übernommen. Abbruch, Trap, ungültige Ansicht und Speicherfehler lassen das letzte gute Paar bestehen; die bisherige aktivierte Fassung wird wieder gestartet. Der Transaktionsabbruch ist auch an die Abbruchanforderung gebunden. Nach erfolgreicher Übernahme gilt die neue Fassung. Deaktivierung und Deinstallation behalten alle eigenen Daten; erneute Installation mit derselben ID nutzt sie wieder. Bei einem Laufzeitfehler verschwinden die Beiträge, der Fehler erscheint in der Verwaltung, der Host bleibt nutzbar.

Installierte Pakete benötigen den Katalog beim Neustart nicht. Der statische Worker ist Teil des bestehenden verifizierten PWA-Caches. Den Katalogausfall separat anzeigen, keine installierten Programme entfernen. Browserdatenlöschung und vom Browser erzwungene Speicherräumung können wie beim übrigen lokalen Projektbestand nicht rückgängig gemacht werden. Keine neue Telemetrie oder Synchronisierung durch diese API.

## Eigener Katalog und Veröffentlichung

Vertrauenswurzel ist ausschließlich `https://raw.githubusercontent.com/StromschlagProductions/Stromscript/extensions-catalog/`. `catalog.json` enthält `{format:"stromscript.catalog",version:1,plugins:[{manifest,url,sha256}]}`. Paket-URLs müssen unter `releases/` derselben Wurzel enden und `.stromplugin` verwenden. Keine Umleitungen, Fremdhosts, beliebigen Paket-Uploads oder Community-URLs. HTTPS/Repository-Zugriffsschutz sichern die Quelle; SHA-256 bindet die Paketbytes an das geprüfte Katalogangebot. Das ist keine zusätzliche unabhängige Signatur bei kompromittierter Repository-Schreibberechtigung. Schreibrechte und Reviews dieser Infrastruktur sorgfältig verwalten.

1. Im Ordner `web`: `npm ci`; Beispiel bauen: `node scripts/package-plugin.mjs ../docs/plugins/example /tmp/example.stromplugin`. Das Werkzeug schreibt Paket und ein `*.offer.json`.
2. Mit derselben Schnittstelle und synthetischen Testdaten in einem isolierten Katalog-Test prüfen. **Beispiel/Test-Plugin niemals in den Produktkatalog aufnehmen.**
3. Eigene geprüfte Releasepakete unter `releases/<id>/<version>.stromplugin` auf dem separaten Branch `extensions-catalog` ablegen. Veröffentlichte Paketpfade unveränderlich halten.
4. SHA-256/Manifest aus dem Werkzeug übernehmen, URL auf den tatsächlichen Pfad setzen. Katalogänderung nach Review zuletzt atomar committen/pushen. Neue Module brauchen keinen Host-Neubau, solange API und Hostbereich passen. Der Branch löst keine Web-Veröffentlichung aus.
5. In Werkzeuge → Erweiterungen → Nach Aktualisierungen suchen erscheinen wirkliche Angebote. Installieren zeigt benötigte Berechtigungen. Bestehende Plugins bieten Aktivierung, Hilfe/Einstellungen, Aktualisierung und Deinstallation. Ohne Angebote bleiben zusätzliche Rubriken aus.

## Prüfungen

`cd web && npx playwright test -c playwright.extensions.config.ts`. `STROM_EXTENSIONS_BUILT=1` verwendet den Produktionsbuild; `STROM_EXTENSIONS_PUBLIC=<URL> STROM_EXPECTED_COMMIT=<SHA>` bindet dieselbe Abnahme an die öffentliche Identität. Der interne WAT-Builder unter `tests/helpers/extension-plugin.ts` liefert echte ZIP-/WASM-Pakete über exakt die freigegebenen, im isolierten Browser abgefangenen Katalog-URLs. Er ist kein Host-Sonderzugang. Die Fixture fängt ausschließlich den synthetischen Katalog-/Pakettransport am Fetch-Aufruf ab, weil WebKit unter Service-Worker-Steuerung Browser-Routing umgeht. Der echte Produktions-Service-Worker bleibt unverändert aktiv; Programmressourcen und Offline-Neustarts werden wirklich geprüft. Der zusätzliche öffentliche Katalogfall verwendet diesen Mock nicht.

Prüfpflichten: alle 16 Core-Kombinationen; frische/bestehende Installation; aktive Entwürfe; Projektwechsel und Skriptnotizen; Neustart/offline; echtes Modul mit Navigation, eigenem Speicher, Einstellungen/Hilfe; Deaktivieren/Wiederaktivieren; Update; inkompatible, fehlerhafte, manipulierte und unterbrochene Pakete; Deinstallation/Neuinstallation mit erhaltenen Daten. B72 und I60 werden in derselben Suite mit gerenderten Bildern/PDF und echten Projektlisten geprüft. Bestehende vollständige Web-, Ausgabe-, Leistungs-, Drive- und PWA-Gates bleiben zusätzlich erhalten.
