# Entwicklung und Prüfung – ausschließlich Web, seit 20.12.2026

## I39 · Fenster und Arbeitsansichten

`cd web && npx playwright test -c playwright.windows.config.ts` prüft die tatsächlichen Fensterwege, sichere Entscheidungen, Maus/Touch und fokussierte Tastaturgeometrie, Viewport/200-%-Oberfläche, Hilfe-Maximierung/Textgröße, Zwei-Projekt-Verwaltung mit 65 synthetischen Rollen in allen drei Unterreitern, äußeren Scrollbereich, Klangflächen/Solo sowie Blau/Orange, Neustart und Datei-/Druckgrenze. Eigener Server auf 5221, keine Wiederverwendung fremder Server. `STROM_WINDOWS_BUILT=1` prüft das gebaute Paket, `STROM_WINDOWS_PUBLIC=<URL> STROM_EXPECTED_COMMIT=<SHA>` die öffentliche Fassung. `STROM_WINDOWS_SHOTS=<Pfad>` sichert die tatsächlich anzusehenden Aufnahmen. Die unveränderten fachlichen Dialog-/Wörterbuch-/Beratungsprüfungen bleiben zusätzlich bestehen.

Der reine PR-Workflow `web-windows.yml` prüft beide Engines im Entwicklungs-/Produktionsstand und die tatsächlich installierte Chrome-PWA. Der bestehende serielle Web-Ablauf enthält dieselbe gebaute und öffentliche Fensterabnahme zusätzlich zu allen bisherigen Pflichtprüfungen/Budgets. `ci/consultation/native-pwa.mjs` prüft den realen Fensterrahmen, Mausbewegung und die gespeicherte Fehlerfarbe nach echtem Offline-Neuladen in der installierten App. Keine separate Veröffentlichung.

Die native Windows-App ist eingefroren. Qt-Test, Rust-/Tauri-Build, EXE-Start, native Taktprüfung und Windows-ZIP sind keine Abnahmeschritte für neue Web-Arbeit. Historischer Ablauf: [Archiv](archive/windows-20261220/docs_TESTING.md). Maßgeblich: [WEB_ONLY.md](WEB_ONLY.md).

## Während einer Änderung

1. Konkreten Auftrag und berührte Verträge lesen. Synthetische Daten verwenden.
2. Node 24, `cd web`, `npm ci`, `npm run build`.
3. Die betroffenen Playwright-Dateien gezielt in Chromium und WebKit ausführen, etwa `npx playwright test tests/role-solo.spec.ts --workers=1`. Neue fachliche Fehlerfälle sinnvoll absichern, keine bloßen Implementierungskopien testen.
4. Bei Speicher-, Update-, Offline-, Import-, PDF- oder Eingabeänderungen die jeweiligen bestehenden Integrations-/Leistungsprüfungen einbeziehen. Originale Messgrenzen nicht lockern. Visuelle Änderungen am tatsächlichen Web-/PWA-Ergebnis prüfen.

Für die vollständigen Webtests werden Chromium und WebKit (`npx playwright install --with-deps chromium webkit`) sowie für unabhängige PDF-Prüfungen Python mit PyMuPDF 1.26.6 benötigt. `ci/configure-drive.mjs` richtet die Build-Konfiguration ein; CI verwendet für reine Prüfungen den synthetischen Schlüssel. Niemals echte Zugangsdaten protokollieren oder in einen Commit schreiben. Weitere Abhängigkeiten siehe Web-Workflow.

## Vor Veröffentlichung

Die vollständige Web-Suite in beiden Engines, der gebaute Offline-Stand, Schreib-/Ressourcen-/PDF-Prüfungen und alle angebotenen Zoomstufen bleiben im bestehenden Web-Veröffentlichungsworkflow erhalten. Der vorherige öffentliche Stand wird vor dem Wechsel gesichert und ein kompatibler Rückweg geprüft. Nach Pages-Bereitstellung erfolgt die öffentliche Abnahme gegen die tatsächliche Programmidentität. Keine Änderungen an Prüfgrenzen oder Anwendungscode durch die Windows-Stilllegung.

Die Jobs für Windows-Paket, native Windows-Zoomprüfung, Windows-Bildnachweise und Windows-Release entfallen. Der Web-Deploy hängt ausschließlich an den erfolgreichen Web-Build-/Zoomprüfungen beziehungsweise dem geprüften Web-Rückweg. Die Sonderfortsetzungen alter Windows-Veröffentlichungen sind archiviert.

Die PR-Prüfung enthält nur die bestehenden Web- und Web-Schreiblatenzjobs. Sie ist keine Veröffentlichung. Während lokaler Entwicklung zuerst gezielt prüfen und nicht wiederholt vollständige Läufe ohne neue Änderung/Fehlerursache starten. Eine weitergehende Änderung der Browser-Prüfmatrix ist nicht Teil dieser Umstellung.

## Konfiguration und Grenzen

`python ci/check-web-only.py` prüft aktive Workflow-YAMLs und Abhängigkeiten, verbietet native Build-/Releasewege und kontrolliert die Trennung von älterem `main` und aktivem Produktbranch. PyYAML 6.0.3 ist dafür eine reine Prüfabhängigkeit. GitHub Actions führt diesen kurzen Schutz separat aus.

Die PWA am Windows-PC ist ein Browserziel. Ein echter iPad-/Safari-Test und die gestalterische Abnahme des Anwenders werden durch Playwright/WebKit nicht vollständig ersetzt. Druckfarben müssen auf einem echten Drucker beurteilt werden. Bekannte vorbestehende Unzuverlässigkeiten (insbesondere Story-Forge-Drag in WebKit, siehe Rollen-Solo-Bericht) getrennt ausweisen, nicht durch Windows-Wegfall als behoben darstellen.


## I02 · gezielte Rechtschreibprüfung

Nach `npm ci` / `npm run build` in `web/`:

- `npx playwright test tests/spelling.spec.ts tests/spelling-context.spec.ts tests/dictionary-protocol.spec.ts --workers=1` prüft echte Wortaktionen, Vorschlags-/Aktionsreihenfolge und sichtbare Linien, Wortbezug beim Rechtsklick, Fenstergrenzen/Fokus, Alt+L/Strg+M mit Modifier-/IME-/Repeat-Grenzen, Undo/Redo, Ignore-Zuordnung, persönliche Ablage/Import/Export, zwei Tabs, Touch, Rollen, Stale-Grenzen und simulierten Drive-Transport.
- `node ../ci/spelling/core-check.mjs` prüft echte deutsche Hunspell-Vektoren und Absatzcache an 12.001 synthetischen Absätzen.
- `node ../ci/preview/package.mjs`, danach `STROM_PACKAGED=1 npx playwright test -c playwright.spelling-packaged.config.ts` prüft gebaute Offline-Neustarts in Chromium und WebKit.
- `STROM_SPELL_STRESS=1 node ../ci/spelling/output-check.mjs` prüft tatsächliche Projekt-/Fountain-/PDF-Downloads und Eingabe mit 6.000 Fundstellen. PyMuPDF liest die PDF unabhängig; für Eingabe wird die bestehende 200-ms-Einzelzeichengrenze übernommen. Die zusätzliche Acht-Zeichen-Messung ersetzt nicht die vollständige bestehende 64-Zeichen-/224-Seiten-Matrix und deren 120-ms-P95-Grenze. Nicht gleichzeitig mit anderen Lasttests messen.

`.github/workflows/web-spelling.yml` führt diese fokussierten Prüfungen ohne Deployment/Windows aus. Der bestehende vollständige Web-Prüfworkflow und alle ursprünglichen Budgets bleiben erhalten. Simulierter Drive-Transport, echte Konto-/Zweitgeräteprüfung und persönliche iPad-Abnahme bleiben getrennte Nachweise.

`ci/spelling/native-shortcuts.mjs` prüft echtes headed Google Chrome und eine über Chrome tatsächlich installierte und gestartete PWA. Die Ubuntu-CI verwendet Xvfb, `xdotool` und X11-Auto-Repeat: Alt+L, freies Strg+M im ungebundenen Vergleichsbereich, einmalige Auslösung beim Gedrückthalten, AltGr-Abgrenzung und unveränderte Dokumentdaten. `STROM_EXPECTED_COMMIT` ist der vollständige erwartete Programmcommit; `STROM_PUBLIC_URL` wählt die tatsächliche öffentliche HTTPS-Fassung statt des lokalen Produktionspakets. Der öffentliche Veröffentlichungsjob prüft zusätzlich dieselben 34 Fachfälle in Chromium/WebKit. Bildschirmaufnahmen müssen tatsächlich angesehen werden; DOM-Sichtbarkeit allein ersetzt keine sichtbaren Trennlinien.

Nach einem beobachteten WebKit-Auswahlvergleich prüft der Veröffentlichungsablauf den vorhandenen Erzählmodell-/Auswahlerhaltungsfall zehnmal je Engine vor der weiterhin vollständigen Matrix. Die Ausgangsauswahl muss sichtbar und im Editor genau dieselben zwei Zeichen enthalten; nach der Rückkehr bleiben Dokument, Auswahl und Scrollposition strikt gleich. Keine automatischen Wiederholungen fehlgeschlagener Fälle und keine gelockerten Grenzen.

Der öffentliche Basischeck verlangt weiterhin aktive Service-Worker-Registrierung und tatsächliche Steuerung der Seite. Das frühere unbegrenzte Warten ist auf 60 Sekunden begrenzt; ein Fehler nennt Registrierungs-/Workerzustand und Seitenfehler. Ein Abbruch zählt als fehlgeschlagene Abnahme. Keine automatische Neuladung, kein erzwungenes Aktivieren und kein Löschen von Browserdaten. Diese reine Prüfkorrektur wurde gegen die tatsächliche öffentliche Fassung geprüft; sie verändert weder Anwendung noch Offline-/Speicherlogik.

## I03 / I23 / I24 · Ideenberatung (Web/PWA)

Nur synthetische Ideen und `shared/fixtures/feedback-v1.json`. Aus `web/`: `npx playwright test -c playwright.consultation-contract.config.ts` prüft acht Daten-/Prompt-/Atomizitätsverträge. `npx playwright test -c playwright.consultation.config.ts` prüft neun Abläufe pro Engine, einschließlich Tastatur/Touch, Quellen/Duplikaten, Konflikten, Undo/Redo, Projektwechsel, Dateien und unabhängiger PDF-Text-/Geometrieprüfung mit PyMuPDF 1.26.6. `STROM_CONSULTATION_BUILT=1` verwendet das vorher gebaute Produktionspaket und prüft zusätzlich echten Offline-Neustart. `STROM_CONSULTATION_PUBLIC=https://larseickstaedt.de/Stromscript/ STROM_EXPECTED_COMMIT=…` führt dieselben Abläufe unmittelbar gegen das öffentliche HTTPS-Programm aus. Aufnahmen groß/schmal/Touch tatsächlich ansehen; Formularfunktion allein belegt keine brauchbare Darstellung.

Ein mit `ci/workplace/capture-public.mjs` schreibgeschützt gesichertes altes öffentliches Paket dient als `STROM_UPDATE_FROM` für `playwright.consultation-update.config.ts`: alte Ideen/IDs/Metadaten, wartender Worker ohne Übernahme, geschlossener Prozess, neues Programm sowie neue Beratung/Übernahmestände nach erneutem Offline-Prozessstart in beiden Engines. Ohne Baseline wird nur diese gesonderte Prüfung übersprungen; die Lieferworkflows setzen die Baseline ausdrücklich.

`xvfb-run -a node ci/consultation/native-pwa.mjs` (Repositorywurzel) installiert und startet wirklich Chrome als eigenständige PWA, liest den echten Clipboard-Inhalt zurück, führt Antwort/Übernahme aus und prüft Offline-Neuladen. `STROM_EXPECTED_COMMIT` ist verpflichtend; `STROM_CONSULTATION_PUBLIC` wechselt vom lokalen Produktionspaket auf die tatsächliche öffentliche URL. Die Belege enthalten Programmidentität, synthetische Screenshots mit Prüfsummen und JSON-Nachweis. `web-consultation.yml` qualifiziert Paket/Update/PWA vor Integration ohne Deployment. Der bestehende Web-Veröffentlichungsablauf behält alle bisherigen Prüfgrenzen und prüft zusätzlich Paket, Bestandsupdate und nach Veröffentlichung beide Engines sowie installierte PWA direkt öffentlich. Keine Windows-Builds.


## I30 / I32 / B31 · Namen, Sammelrollen und Klangabstände

`playwright.roles.config.ts` verwendet eine getrennte Instanz auf 5190 ohne Wiederverwendung anderer Arbeitskopien. `tests/role-names.spec.ts` und `tests/sound-spacing.spec.ts` prüfen Unicode-/Wort-/Run-Grenzen, unveränderten Austausch, Dictionary/Rollen-Trennung, begrenzte Aktualisierungsarbeit, IME, sichere UUID-Sammelaktionen, Undo/Redo, Dokumentwechsel, tatsächliche PDF-Fonts/-Farben/-Basislinien, alle Klangtypfolgen, Leerabsätze, Monochrom, Solo/Mute/Stichwort/Auszüge und Seitenübersicht. PyMuPDF 1.26.6 liest die tatsächlichen PDF-Downloads.

`STROM_ROLES_BUILT=1 STROM_EXPECTED_COMMIT=… npx playwright test -c playwright.roles-delivery.config.ts` prüft die erste Nutzung nach Offline-Neustart, Rollenübernahme/Rückweg, erhaltene UUIDs/Autorenschreibweise, PDF, Klangabstände und Übersicht in beiden Engines. `STROM_ROLES_PUBLIC=https://larseickstaedt.de/Stromscript/` verwendet stattdessen die tatsächliche öffentliche Fassung. `.github/workflows/web-role-names.yml` qualifiziert ohne Deployment; der bestehende vollständige Web-Ablauf behält sämtliche bisherigen Gates und ergänzt Paket-/öffentliche Fälle.

Der Bereitschaftscheck darf keine asynchrone Predicate an `waitForFunction` geben: Ein Promise ist selbst dann wahr, wenn es später `false` liefert. Tatsächlich aktivierten Controller synchron abwarten, danach aktivierte Registrierung prüfen. Die bestehende 60-s-Grenze bleibt erhalten; keine erzwungene Aktivierung oder Cachebereinigung.

## I31 / I33 / B32

`playwright.script-notes-contract.config.ts` prüft eigenständige Positionen, beide/alle Nachbarlöschungen, exakte Undo-/Redo-Offsets, differenzielle Metadatenhistorie, unbekannte/zukünftige Formate und ungültige Daten. `playwright.script-notes.config.ts` prüft in Chromium und WebKit den tatsächlichen Rechtsklickort, gemeinsames Schreiben, Bereichslöschung, Wiederöffnen, reine ausgeblendete Geometrie, beide Profile, lange Felder, Skriptzoom/UI-Skalierung, Done-Filter, echte Griffgesten, Touch-/Tastaturwege, Rollenübernahme und Mehrdeutigkeit, alte Projektaktionen, strukturierte Zwischenablage und verweigertes Ausschneiden. Die PDF-Gegenprobe vergleicht vollständigen unabhängigen PyMuPDF-Text-/Geometriedatenbaum, zusätzlich Fountain und native unbekannte Felder. 100 Notizen müssen dieselben DOM-Elemente behalten; Ideenbearbeitung darf keine neue semantische Laufzeitanalyse auslösen.

`STROM_NOTES_BUILT=1` verwendet den Produktionsbuild; `STROM_NOTES_PUBLIC=<HTTPS-URL>` denselben Ablauf am tatsächlich ausgelieferten Programm, `STROM_EXPECTED_COMMIT` prüft dessen Identität. Der bestehende Waiting-PWA-Update-Test umfasst neue Skriptnotizen nach dem echten Versionswechsel und einen Offline-Prozessneustart. Die real installierte Chrome-PWA prüft zusätzlich strukturierte Ideen-Zwischenablage, gemeinsame Notizbearbeitung, globales Aus-/Einblenden und Offlinewiederkehr. Aufnahmen ausschließlich synthetischer Daten werden tatsächlich angesehen.

`STROM_PERF_SCRIPT_NOTES=100` ergänzt das vorhandene Schreibmessraster um 100 platzierte Ideen. Die bestehenden 224-Seiten-, Laufzeit-, Mitte/Ende-, Drive-, Ansichts- und Zoomfälle sowie sämtliche gemeinsamen Budgets bleiben bestehen; Standardfälle ohne gesetzte Variable bleiben unverändert. PR- und gebaute Zoomprüfungen verwenden diese zusätzliche Last. Der eng begrenzte Wurzelmetadatenpatch ist byte-/versionsgebunden wie der bestehende Dekorationspatch und wird durch die reale DOM-Gegenprobe abgesichert. Keine Lockerung von Testzeitgrenzen, Wiederholungen oder Leistungsgrenzen.

## I29 / I35 · Menüs und Start-/Über-Fenster

`playwright.menu-intro.config.ts` verwendet eine getrennte Instanz auf 5217, ohne fremde Server wiederzuverwenden. Neue Tests beginnen mit leerer Geräteablage und prüfen Titel/Bild/Logo, sofortiges Schließen, Version, Originalressourcen, Startwahl, Fokus, Korrektur des tatsächlich vorher gewählten Wortes, schmale Touch-/iPad-Größen und reduzierte Bewegung. `STROM_INTRO_BUILT=1` ergänzt tatsächlichen ersten Offline-Neustart und native Daten-/UUID-Gegenprobe; `STROM_INTRO_PUBLIC=<HTTPS-URL> STROM_EXPECTED_COMMIT=…` prüft dieselben Abläufe unmittelbar öffentlich. `ci/menu-intro/native-pwa.mjs` installiert/öffnet Chrome wirklich als PWA, prüft Startwahl, tatsächliche Originalgrafik und Projektbestand nach Offline-Neuladen.

Die Bestandsregression verwendet in `writing-device.ts` die bewusste Gerätewahl „Beim Start anzeigen: aus“; eigenständige öffentliche/native Clients schließen das tatsächliche Fenster über die regulären Bedienelemente. Neue Intro-/PWA-Prüfungen prüfen ausdrücklich den aktivierten Standard. Angepasste Profil-/Reiter-/Bereichszugänge ändern keine fachlichen Assertions oder Messgrenzen. `.github/workflows/web-menu-intro.yml` qualifiziert ohne Veröffentlichung; der bestehende serielle Web-Ablauf enthält neue gebaute und öffentliche Abnahmen zusätzlich zu sämtlichen bisherigen Pflichtprüfungen.


## B33 · Folgeüberarbeitung Story Forge / Skriptnotizen

Die bestehende Abnahme `audit33-import-once.spec.ts` prüft zusätzlich Undo des älteren Import-Textschritts nach der B33-Bestandskorrektur: gemischte Originaltexte werden tatsächlich wiederhergestellt, der neue Abschlussbeleg bleibt erhalten, und Speichern, Tabwechsel sowie zwei Neustarts führen die Korrektur nicht erneut aus. Anschließend wirklich als Szene und Rolle angelegte neue Absätze werden groß gespeichert; Original-XML, fremde Felder, alte Absatz- und Rollen-IDs bleiben erhalten.

`npx playwright test -c playwright.forge-refinement.config.ts --grep B33 --workers=1` prüft tatsächliche native Downloads nach Bestandskorrektur, getrennte gleichnamige UUIDs, Unicode-/Run-/Besetzungs-/Originalbelege, fremd belegte Metadatenfelder, Undo/Redo ohne erneute Migration, reale Skripteingabe mit nativer und Modell-Cursorgleichheit, manuelle Anlage/Umbenennung/Liste, Ideenübernahme, Fremdimport und IME-Abschluss. Der Server auf 5193 gehört ausschließlich dieser Arbeitskopie. `STROM_REFINE_BUILT=1` verwendet das vorher gebaute Paket, `STROM_REFINE_PUBLIC=<URL>` die tatsächliche öffentliche Fassung mit `STROM_EXPECTED_COMMIT`. Diese gezielten Fälle ersetzen weder die bestehende Gesamtmatrix noch Leistungs-/Ausgabe-/Offline-/Updateprüfungen. Ältere Namens-Sollwerte müssen ausschließlich entsprechend der ausdrücklich neuen gespeicherten Großschrift angepasst werden; Identitäts-/Geometrie-/Historienprüfungen bleiben erhalten.


B34: `npx playwright test -c playwright.forge-refinement.config.ts --grep B34` prüft die exakte verbliebene Berichtsliste und tatsächliche CSV-Inhalte jedes Einzelberichts ohne Skriptänderung. Der zusätzliche alte interne Berichtseinstieg mit `Sounddesign` wird im Entwicklungsmodus über die reale Berichtsfunktion und sichtbare Szenentabelle geprüft; gebaute/öffentliche Proben verwenden die tatsächlichen sichtbaren Auswahl-/Ausgabewege und greifen nicht auf Entwicklungsquellmodule zu.


Die Folgeoberfläche wird in `forge-refinement-ui.spec.ts` gegen echte gespeicherte Dateien geprüft: unveränderte Fokus-Höhe, alle drei persistenten Projektionen, Filter/Entfernen, alle vier echten Übernahmearten einschließlich ausdrücklicher Dialogwahl/Abbruch und gemeinsamem Undo/Redo. Der leere Rollenabsatz reproduziert die frühere fachfremde Auswahl beim Platzieren; aktives Platzieren unterdrückt sie, Escape stellt normale Vorschläge wieder her. Der Forge-Test prüft denselben DOM-Editor in beiden Hosts, vollständige Hauptauswahl, direkten Tastatur-Planungsweg und den gemeinsamen Beratungseinstieg.

`forge-refinement-spelling.spec.ts` prüft tatsächliche Hunspell-Vorschläge, gemeinsame Korrektur mit Undo, genau einmal ignorieren, Lernen/Strg+M/Alt+L, einen einzigen Worker und Schutz vor Projektwechsel im gemeinsamen Skript-/Pool-/Notizweg. Ältere Abnahmen verwenden die beauftragten neuen Menüpfade und gespeicherten Großnamen; ihre UUID-, Historien-, Metadaten-, Speicher-, PDF-, Geometrie- und Budgetaussagen bleiben erhalten. Der neue PR-Workflow prüft Entwicklungs- und Produktionsstand in beiden Engines. Der bestehende kanonische Web-Lauf prüft das Paket vor Veröffentlichung und dieselben neuen Wege anschließend gegen die tatsächliche öffentliche Commitkennung. Die wirklich installierte Chrome-PWA prüft zusätzlich echte Übernahme/Undo, reine Notizansicht, gemeinsame Rechtschreibkorrektur und den gemeinsamen Forge-Bereich; bestehende Clipboard-/Beratungs-/Offlineprüfungen bleiben erhalten.


## I02 / I36 · Suchen/Ersetzen und Fehler finden

`cd web && npx playwright test -c playwright.script-tools.config.ts` prüft beide Browserengines auf eigenem Port 5194 (kein Wiederverwenden fremder Server). Produktionsprüfung nach `npm run build`: `STROM_TOOLS_BUILT=1 STROM_EXPECTED_COMMIT=<Programmcommit> npx playwright test -c playwright.script-tools.config.ts`. `STROM_TOOLS_PUBLIC=https://larseickstaedt.de/Stromscript/` verwendet stattdessen die tatsächliche öffentliche URL und prüft deren Buildidentität. Kein Testserver in diesem Modus.

Synthetische Fälle decken Unicode/NFC/ß, Wortgrenzen, Formatläufe, alle angebotenen Elementfilter, gesicherte Auswahl einschließlich vollständiger Löschung und Undo/Redo, endliche Ersetzung mit eigenem Suchwort, geschützte Rollenzeilen, B33-Szenenschreibweise, versteckte Treffer, Ideen-/Skripthistorie, Notizansicht, echte Leerabsätze/Weichumbrüche/NBSP, direkte Korrektur, Projektaustausch und lange abbrechbare Prüfungen ab. Heruntergeladene native Dateien werden strukturell exakt verglichen; unabhängiges PyMuPDF vergleicht PDF-Text und -Geometrie mit aktiver Suche und aktiver Prüfung. Schmale Touchaufnahme und sichtbare nicht modale Fenster gehören zum Nachweis. Der ausschließlich im gebauten/öffentlichen Paket aktive Offlinefall erzwingt echte Workersteuerung, Offline-Neustart und erste Werkzeugnutzung ohne Netz.

`.github/workflows/web-script-tools.yml` ergänzt Entwicklungs-/Produktionsabnahme in Chromium/WebKit und den tatsächlich installierten Chrome-PWA-Pfad `ci/consultation/native-pwa.mjs`. Derselbe bestehende PWA-Pfad prüft zusätzlich Strg+H, Textaustausch, Undo/Redo bei unverändertem Ideenpool sowie manuelle Korrektur im geöffneten Prüffenster und speichert Belegfelder/Aufnahmen. Der serielle bestehende `web-pages.yml` führt zusätzlich beide gebauten und beide öffentlichen Werkzeugabnahmen aus. Bestehende Vollmatrix, Schreibbudgets, native Rechtschreibkürzel und Speicher-/Update-/Fallbackprüfungen bleiben verpflichtend und unverändert. Kein Windowslauf.

## I40 · Szenenfokus

`cd web && npx playwright test -c playwright.scene-focus.config.ts` nutzt eine eigene Instanz auf 5231, ohne fremde Server wiederzuverwenden. Beide Engines prüfen erste/mittlere/letzte Szene, stabile IDs und Szenenverschiebung, Randlöschung/Strg+A/Ausschneiden/Ersetzen, Enter/Tab/Formatierung, Überschriften/Paste/Undo/Redo, Dokumentwechsel, Notizen und deren Grenzzuordnung, Solo/Mute und unveränderte explizite Auszüge, globale Fundstellen, beide Profile/alle Zoomstufen, F11, schmale Fenster, Touch, vollständige native Speicherung/Fountain und unabhängig gelesene PDF-Geometrie. Simulierter Drive-Transport und globale Rollenumbenennung sichern auch verborgene Szenen.

Nach dem Build: `STROM_SCENE_FOCUS_BUILT=1 STROM_EXPECTED_COMMIT=<Commit> npx playwright test -c playwright.scene-focus.config.ts`. Zusätzlich echte Offline-Neustarts mit vollständigem gespeicherten Skript und erster Fokusbearbeitung/Hilfe. `STROM_SCENE_FOCUS_PUBLIC=https://larseickstaedt.de/Stromscript/` bindet die gleiche Abnahme an die wirkliche öffentliche Buildidentität. `ci/consultation/native-pwa.mjs` prüft zusätzlich in der tatsächlich installierten Chrome-PWA echte Betriebssystemtasten, Strg+A/Ausschneiden mit Clipboard-Rücklesen, verborgene Originalabsätze, gemeinsames Undo, Szenenwechsel, Randlöschung und vollständigen Offline-Wiederanlauf.

Die vorhandene Schreibmessung erhält ausschließlich opt-in `STROM_PERF_SCENE_FOCUS=1`: Sie schaltet die Szene am Messabsatz über den realen Schalter ein und verwendet unveränderte Messung/Budgets. `playwright.scene-focus-perf.config.ts` lädt das vollständige synthetische 224-Seiten-Skript; die sichtbaren Seiten sind nur die gewählte Szene. Gebaute Abnahme: 12 Kopien, Anfang/Mitte/Ende, Seiten/fortlaufend, 150 %, gemeinsam ausgewertet durch `ci/performance/budget.mjs`. Bestehende vollständige Matrix und alle Zoom-/Drive-Prüfungen bleiben zusätzlich erhalten. Kein Windows-Build, keine parallele Veröffentlichung.
