# STROMSCRIPT V1.7 · I59, I60 und B72

**V1.7 ist integriert, veröffentlicht und öffentlich nachgeprüft.** Die öffentliche Abnahme endete am 28.12.2026 um 16:39:28 UTC erfolgreich. Ausschließlich Web-App und installierte PWA wurden geliefert.

## Lieferung

- Öffentliche Zieladresse: <https://larseickstaedt.de/Stromscript/>
- Veröffentlichte Version: **V1.7** (`1.7.0`, Kanal `stable`), ohne DEV-Kennzeichnung.
- Produktzweig: `feature/web-workplace-publication`.
- Integration: [PR #78](https://github.com/StromschlagProductions/Stromscript/pull/78).
- Qualifizierter Kandidat: `c015d104bd1286464639c0a2cc589814d5d8c9a6`.
- Tatsächlich veröffentlichter Programmcommit: [`92db76747cd6a2ccc8427843c0505227dd7654c7`](https://github.com/StromschlagProductions/Stromscript/commit/92db76747cd6a2ccc8427843c0505227dd7654c7).
- Kanonischer Veröffentlichungslauf: [52320194533](https://github.com/StromschlagProductions/Stromscript/actions/runs/52320194533), **erfolgreich**. Ein Deployment am 28.12.2026 von 15:56:19 bis 15:56:29 UTC; die nachstehend dokumentierten Wiederholungen betrafen einzelne Prüfjobs desselben Laufs.
- Öffentliche Abnahme: [erfolgreicher Prüfjob](https://github.com/StromschlagProductions/Stromscript/actions/runs/52320194533/job/161863069656), abgeschlossen um 16:39:28 UTC.

Die Versionsangaben auf der [Startseite](https://larseickstaedt.de/#stromscript) und der [Produktseite](https://larseickstaedt.de/stromscript.html) sind ebenfalls auf „Version 1.7“ aktualisiert. Websitecommit: [35b00a8](https://github.com/StromschlagProductions/StromschlagProductions.github.io/commit/35b00a806ccf662e5a73d267cef8c46eef254696). Die bestehenden [Homepage-Prüfungen](https://github.com/StromschlagProductions/StromschlagProductions.github.io/actions/runs/52331562353) bestanden; GitHub Pages bestätigte den Bau genau dieses Commits als `built`. Beide Versionsstellen wurden im zugehörigen bereitgestellten Quellstand kontrolliert. Der eigentliche Web-App-Programmcommit bleibt `92db767`; die Websiteänderung enthält ausschließlich die beiden Versionsangaben.

## I59 · Erweiterungen wählen

Unter **Werkzeuge → Erweiterungen …** öffnet sich das gemeinsame verschiebbare und vergrößerbare Verwaltungsfenster. Idea Lab, Ideenpool, Story Forge und George & Steven besitzen vier unabhängige grüne Schalter. Neue Browserprofile beginnen mit ausgeschalteten Core-Plugins; bestehende Profile behalten ihre bisherigen Zugänge. Die Wahl gilt programmweit, bleibt über Neustarts erhalten und wird zwischen zwei geöffneten App-Fenstern abgestimmt.

Beim Ausschalten verschwinden die zugehörigen Hauptansichten, Seitenreiter, Menü- und Kontextzugänge. Eingaben in aktiven Forge-Gedanken und Lab-Notizen werden vor dem Wechsel übernommen. Lab-Synchronisierung und zugehörige Ereignisbehandlungen enden. Der Fokus kehrt zu einer verfügbaren Schreibansicht zurück. Intro und „Über STROMSCRIPT“ behalten George und Steven unabhängig vom Beratungsschalter.

Gemeinsame Gedanken, Planungen, Modellzuordnungen und platzierte Skriptnotizen bleiben Hostdaten. Skriptnotizen lassen sich auch mit ausgeschaltetem Ideenpool und ausgeschalteter Story Forge bearbeiten und über die Projektsuche finden. Ihre eigene Rückgängig-/Wiederholen-Historie funktioniert auch über das Bearbeiten-Menü. Diktieren, Schreibmaschinensound und die übrigen regulären Schreib-, Datei-, PDF- und Offline-Funktionen bleiben feste Programmbestandteile.

### Alle 16 Kombinationen

Die Bitfolge der automatisierten Fallnamen wird von rechts nach links als Idea Lab, Ideenpool, Story Forge und George & Steven gelesen. Jeder Fall prüft die tatsächlichen sichtbaren beziehungsweise entfernten Zugänge, bearbeitet eine platzierte Notiz, startet neu und vergleicht erhaltene Planungs-/Zuordnungsdaten. Im gebauten und öffentlichen Paket erfolgt der Neustart offline mit aktivem Service Worker.

| Idea Lab | Ideenpool | Story Forge | George & Steven | Endgültiges Ergebnis |
|---|---|---|---|---|
| aus | aus | aus | aus | Chromium/WebKit, offline und öffentlich bestanden |
| an | aus | aus | aus | Chromium/WebKit, offline und öffentlich bestanden |
| aus | an | aus | aus | Chromium/WebKit, offline und öffentlich bestanden |
| an | an | aus | aus | Chromium/WebKit, offline und öffentlich bestanden |
| aus | aus | an | aus | Chromium/WebKit, offline und öffentlich bestanden |
| an | aus | an | aus | Chromium/WebKit, offline und öffentlich bestanden |
| aus | an | an | aus | Chromium/WebKit, offline und öffentlich bestanden |
| an | an | an | aus | Chromium/WebKit, offline und öffentlich bestanden |
| aus | aus | aus | an | Chromium/WebKit, offline und öffentlich bestanden |
| an | aus | aus | an | Chromium/WebKit, offline und öffentlich bestanden |
| aus | an | aus | an | Chromium/WebKit, offline und öffentlich bestanden |
| an | an | aus | an | Chromium/WebKit, offline und öffentlich bestanden |
| aus | aus | an | an | Chromium/WebKit, offline und öffentlich bestanden |
| an | aus | an | an | Chromium/WebKit, offline und öffentlich bestanden |
| aus | an | an | an | Chromium/WebKit, offline und öffentlich bestanden |
| an | an | an | an | Chromium/WebKit, offline und öffentlich bestanden |

## Eigene Plugin-API 1

Ein `.stromplugin` ist ein begrenztes ZIP mit `manifest.json` und `plugin.wasm`. Das Manifest beschreibt Identität, eigenes Symbol, Plugin-/API-/Hostversion und Berechtigungen. Der Host akzeptiert ausschließlich Angebote aus dem festgelegten eigenen GitHub-Katalog und überprüft Paketadresse, Kompatibilität, SHA-256, Manifest und WASM-Importe vor der Aktivierung.

Heruntergeladener Code läuft als WebAssembly in einem vom Host bereitgestellten Worker. Es gibt keinen freien JavaScript-, DOM-, Netzwerk-, WASI- oder Anmeldedatenimport. Speicher, Tabellen, Nachrichten und Rechenzeit sind begrenzt. Die Oberfläche besteht aus deklarativen Hostelementen: Hauptnavigation, Seitenreiter, eingebettete Ansichten, Dialoge, Menü-/Kontextbefehle, reservierte Tastenkürzel, Einstellungen und Hilfe. Beim Ausschalten werden diese Beiträge gemeinsam entfernt.

Eigene Daten liegen getrennt von Programmressourcen in IndexedDB. Paket und migrierte eigene Daten werden erst nach erfolgreicher Bereitschafts- und Oberflächenprüfung atomar übernommen. Ein gescheitertes Update lässt den letzten gültigen Stand samt Daten bestehen. Deaktivierung und Deinstallation behalten Benutzerdaten; Neuinstallation kann sie wieder verwenden. Installierte Module starten offline aus lokalem Speicher.

Kontrollierte Projektschnittstellen liefern nur erlaubte Projektkennungen/-namen beziehungsweise Skriptabsätze. Speicherbindungen, Zugangsdaten und sonstige Hostmetadaten werden nicht ausgegeben. Einfügen in das Skript verlangt eine dokument-, revisions- und auswahlgebundene Vorschau mit ausdrücklicher Übernahme. Die Änderung nutzt die reguläre Undo-Historie.

Der eigene Katalog liegt auf dem separaten Infrastrukturzweig `extensions-catalog`. Dieser Zweig veröffentlicht keine zweite Web-App. Der Produktionskatalog ist derzeit absichtlich leer: keine leeren Angebotsrubriken, fiktiven Produkte oder internen Testeinträge.

### Eine zukünftige Erweiterung installieren

1. **Werkzeuge → Erweiterungen …** öffnen und den eigenen Katalog aktualisieren.
2. Sobald ein geprüftes Angebot vorhanden ist, unter **Weitere Plugins** Beschreibung, Berechtigungen und Kompatibilität ansehen und **Installieren** wählen.
3. Das installierte Modul unter **Installierte Plugins** einschalten. Dort stehen später auch Aktualisierung, Einstellungen, Hilfe und Deinstallation zur Verfügung.
4. Nach erfolgreicher Installation funktioniert das Modul auch offline. Ein nicht erreichbarer Katalog blockiert das Schreiben nicht.

Entwicklung und Veröffentlichung eigener Pakete sind vollständig in [docs/plugins/README.md](plugins/README.md) dokumentiert. Das vollständige minimale Beispiel unter [docs/plugins/example/](plugins/example/README.md) enthält Manifest, WASM-Quelltext und Bauanleitung. Es wird nicht als Produktangebot veröffentlicht.

### Internes Testmodul

Die Browserprüfung verwendet ein echtes erzeugtes ZIP-/WASM-Modul über dieselben produktiven Paket-, Hash-, Berechtigungs-, Worker-, Speicher- und Lebenszeitpfade. Nur Antworten für den synthetischen Testkatalog und das Testpaket werden an der Fetch-Grenze bereitgestellt. Der produktive Service Worker bleibt unverändert aktiv; tatsächliche Programmressourcen und Offline-Neustarts werden regulär geladen. Die separate öffentliche Katalogprüfung verwendet den echten GitHub-Katalog ohne diese Fixture.

In Entwicklung, Produktionspaket und an der tatsächlichen öffentlichen URL bestanden: Installation und Navigation/Seitenreiter, eigene Eingaben, Deaktivierung, Wiederaktivierung, Neustart und Offline-Neustart, Update, Hilfe/Einstellungen, Deinstallation und Neuinstallation mit Daten. Fehlerfälle umfassen Trap, ungültige Oberfläche, manipuliertes Paket, nicht antwortendes Modul, inkompatiblen Host, unterbrochenen Download und Katalogausfall. Berechtigungsfälle prüfen erlaubte und verweigerte Projektaufrufe sowie bestätigtes Einfügen mit normalem Undo.

## I60 · Projektlisten aufräumen

**Datei → Letzte Projekte → Liste leeren** leert ausschließlich den Verlauf. Der Befehl bleibt als fester Fuß auch bei langen Listen erreichbar. Startansicht und Untermenü verwenden denselben Verlauf. Offene Skripte bleiben offen; Autosave und Sitzungswiederherstellung nehmen alte Projekte nicht ungefragt wieder auf. Bewusstes Öffnen, Importieren und Neuanlegen ergänzt den Verlauf wieder.

**Datei → Öffnen …** bietet Mehrfachauswahl, **Aus Liste entfernen** sowie das Anzeigen und Wiedereinblenden ausgeblendeter Einträge. Die Zuordnung verwendet stabile lokale Projektkennungen beziehungsweise Konto-/Drive-Dokumentkennungen. Gleiche Dateinamen führen weder zum Zusammenführen noch zum Entfernen anderer Projekte.

Die Prüfungen vergleichen lokale ungesicherte Inhalte, Projektablage, Wiederherstellung und simulierte Drive-Dokumente vor und nach Bereinigung/Neustart. Die Picker-Gegenprobe enthält 61 lokale Projekte und gleichnamige Drive-Einträge; Löschanfragen bleiben bei null.

## B72 · Durchgehende Szenenunterstreichung

Nur `.scene-heading-text` erhält `text-decoration-skip-ink: none` und einen einheitlichen Abstand von `0.1em`. Die Pixelprüfung zeigte zusätzlich einen versetzten Unterstrich bei einem synthetischen Schriftwechsel im Wort; der explizite Abstand korrigiert auch diesen Fall. Szenennummern bleiben ohne Unterstreichung. Bohemian bleibt bei 14 pt in normaler Stärke; Einzüge und Seitengeometrie bleiben erhalten.

Die gerenderten Prüfungen umfassen Compact, Custom 1 und Custom 2 mit synthetischer Bohemian-Fixture sowie Classic als Gegenprobe, jeweils 100/125/150 %, neu getippte und importierte, ein- und mehrzeilige Szenentitel. Sie messen tatsächliche Editorpixel und unabhängig gelesene/gerenderte PDFs. Die private Originalschrift ist nicht verfügbar; ihre persönliche optische Abnahme wird nicht behauptet.

## Qualitätssicherung und Befunde

**Die erforderlichen Prüfungen und die öffentliche Abnahme sind abgeschlossen.** Die neue Suite umfasst 31 Fälle pro Engine. In Entwicklung und gebautem Paket ist genau ein Fall pro Engine bewusst übersprungen: die ausschließlich an der öffentlichen URL sinnvolle echte Katalogprüfung. Im öffentlichen Lauf wurden alle 31 Fälle pro Engine ausgeführt und bestanden.

| Prüfbereich | Tatsächlicher Nachweis |
|---|---|
| Neue V1.7-Suite in Entwicklung, Chromium und WebKit | 60 bestanden, 2 öffentliche Katalogfälle hier bewusst übersprungen |
| Neue V1.7-Suite im gebauten Offline-Produktpaket `92db767`, beide Engines | 60 bestanden, dieselben 2 öffentlichen Katalogfälle übersprungen |
| Vollständige Chromium-PR-Suite des identischen Dateistands | 772 bestanden, 76 bestehende bedingte Fälle übersprungen |
| Vollständige WebKit-Suite, sowohl PR als auch Produktprüfung in zwei Teilen | jeweils 741 bestanden, 107 bestehende bedingte Fälle übersprungen |
| Vollständige Chromium-Produktsuite | 772 bestanden, 76 bedingte Fälle übersprungen; Teil 2/2 nach einmaligem Ausfall vollständig unverändert erfolgreich wiederholt |
| Programmhilfe im Offline-Produktpaket, beide Engines | 22 bestanden |
| Bestehende unabhängige Skriptnotizsuite im Offline-Produktpaket | 34 bestanden |
| Tatsächliches wartendes PWA-Update von `6b67d17` nach `92db767`, beide Engines | 2 bestanden; bestehende Ideen/Unbekanntfelder, Notizen und Offline-Prozessneustart erhalten |
| Schreiben über alle angebotenen Zoomstufen | sechs Messraster bei 50/75/100/125/150/200 %, alle unveränderten Budgets bestanden |
| Installierte Chrome-PWA vor Veröffentlichung | tatsächliche native Eingaben, Zwischenablage-/Kontextmenüregression und Offline-Verhalten bestanden |
| Neue V1.7-Suite an der tatsächlichen öffentlichen URL | 62 bestanden, keine übersprungenen Fälle; echter eigener Katalog ohne Testangebote |
| Gesamte öffentliche Playwright-Abnahme | 507 bestanden, 15 bestehende bedingte Fälle übersprungen; keine Fehler im abschließenden Durchlauf |
| Öffentliche Identität und installierte Chrome-/PWA-Clients | HTTPS-Identität und vier zusätzliche native Chrome-/PWA-Prüfschritte bestanden, einschließlich tatsächlicher Zwischenablage, Rechtsklicks, eigener WASM-Daten und Offline-Neustarts |

Die 15 bedingten öffentlichen Ausnahmen verteilen sich auf zehn nur am Entwicklungsstand ausgeführte Modul-/Auditfälle, zwei interne Legacy-Verträge der Forge-Berichte, zwei separat im gebauten Offline-Paket geprüfte Hilfefälle und einen Chromium-spezifischen nativen IME-Protokollfall in WebKit. Die neue Erweiterungssuite hat öffentlich keinen übersprungenen Fall. Die nativen Chrome-/PWA-Prüfschritte liefen zusätzlich zu den 507 Playwright-Fällen.

Alle 16 begleitenden PR-Prüfabläufe auf dem identischen Dateistand sind erfolgreich abgeschlossen. Dazu gehören die fachlichen Browser-/Offline-Suiten, echte installierte Chrome-PWA, kalte Schrift-/Cursor-Wiederholungen, Programmhilfe und die unabhängigen Schreiblatenzprüfungen. Der kanonische Veröffentlichungslauf behält zusätzlich seine eigenen vollständigen Prüfungen und die abschließende öffentliche Abnahme.

Die bestehende Gesamtsuite enthält außerdem unveränderte bedingte Fälle: archivierte Windows-/Tauri-Prüfungen werden entsprechend der Web-Entscheidung nicht ausgeführt; CDP-/IME-, systemische Zwischenablage- und bestimmte Rasterdiagnosen sind Chromium-spezifisch. Reine Produktions-/Service-Worker-, explizite Mess- und Screenshotfälle laufen in den dafür vorgesehenen getrennten Abläufen. Die vorhandene WebKit-Diktiergrenze ohne Mikrofon/Grafikkarte bleibt ausgewiesen. Endgültige Mengen stammen aus den jeweiligen tatsächlichen Läufen, nicht aus der Anzahl aufgelisteter Tests.

Während der Umsetzung wurden folgende Befunde gezielt korrigiert:

- Standard-CSS übersteuerte `hidden`; deaktivierte Kreativzugänge werden deshalb tatsächlich aus ihrer Navigation entfernt.
- Die Projektsuche führt auch bei ausgeschalteten Gedankenansichten direkt zu platzierten Skriptnotizen. Menü-Undo/-Redo spricht ihre eigene Historie an.
- Der neue feste Verlauf-Fuß erforderte präzisere bestehende Tests: Einträge werden über ihre stabilen Entry-Kennungen geprüft; Ende erreicht den festen Löschbefehl, Pfeil hoch den letzten gescrollten Eintrag. Geometrie-, Namens- und Datenprüfungen bleiben erhalten.
- WebKit umging nach Service-Worker-Übernahme die ursprüngliche Playwright-Routenfixture für das synthetische Paket. Die Testdatenbereitstellung wurde auf eine eng begrenzte Fetch-Fixture umgestellt; der produktive Service Worker und sämtliche Runtime-/Paketprüfungen wurden dabei nicht verändert.

Ein früherer Kandidat zeigte einmal in WebKit einen nicht übernommenen Pfeiltastenschritt nach Strg+Pos1. Spätere unveränderte kalte Schrift-/Cursor-Wiederholungen bestanden. Der einmalige frühere Befund wird weder als ursächlich geklärt noch als persönlich auf dem Zweitrechner reproduziert ausgegeben.

Im ersten kanonischen Lauf scheiterte außerdem einmal der Chromium-Gesamtteil 2/2 im bestehenden Fall `workflow04`: Nach Ansichtswechsel und Strg+Ende fehlte die anschließend getippte Markierung im letzten Absatz. Zehn unveränderte lokale Wiederholungen und zehn weitere mit vierfach verlangsamter JavaScript-Ausführung samt Ereignisaufzeichnung bestanden. Die Aufzeichnung zeigt den zeitversetzten Abgleich nativer Browserauswahl und Editormodell, reproduziert aber den Ausfall nicht. Originaltest und Prüfgrenzen bleiben unverändert. Der vollständige betroffene CI-Teil 2/2 bestand im zweiten Versuch unverändert mit 373 bestandenen und 68 bedingten übersprungenen Fällen. Auch die unabhängige vollständige Chromium-PR-Suite bestand diesen Fall. Die Ursache des einmaligen ersten Ausfalls bleibt offen.

Die abschließende CI-Pflege ergänzt für die neue öffentliche V1.7-Suite dieselbe Build-/Paketfortsetzungsbedingung wie für die übrigen Funktionssuiten. So verlangt eine spätere reine Wiederherstellung einer älteren Programmfassung keine darin noch nicht vorhandene Erweiterungsverwaltung. YAML und die vier Ausführungszustände wurden geprüft: reguläre Veröffentlichung und Paketfortsetzung führen die Suite aus, alte Wiederherstellung und fehlgeschlagener Build nicht. Für die aktuelle Veröffentlichung ist die Bedingung erfüllt; sämtliche V1.7-Fälle bleiben Teil ihrer tatsächlichen öffentlichen Abnahme. Diese einzelne CI-Zeile und der abschließende Lieferbericht ändern den veröffentlichten Programmstand nicht. Der reine Dokumentations-/CI-Abschlusscommit ist mit `[skip ci]` gekennzeichnet und startet keine zweite App-Bereitstellung.

Im ersten öffentlichen Prüfdurchlauf wurden nach einem Offline-Neustart in einem Chromium-Klangfall fünf statt sieben erwartete Anschläge aufgezeichnet. Die übrigen 42 Fälle dieser Suite bestanden, ein bestehender WebKit-IME-Fall war bedingt übersprungen. Zehn unveränderte lokale Wiederholungen im Produktionspaket und eine zusätzliche Prüfung des tatsächlichen AudioContext-Freigabezustands bestanden. Damit ist die Ursache des einmaligen öffentlichen Ausfalls nicht nachgewiesen. Die zusätzliche lokale Diagnose wurde entfernt; Programmcode, ursprünglicher Klangtest und Grenzwerte bleiben unverändert. Die unveränderte vollständige Suite bestand im zweiten öffentlichen Durchlauf mit 43 bestandenen und einem bestehenden bedingt übersprungenen WebKit-IME-Fall. Dieser Durchlauf verwendet dieselbe veröffentlichte App ohne Neubau oder zweite Bereitstellung. Die Ursache des einmaligen ersten Klang-Ausfalls bleibt offen.

## Hilfe und Dokumentation

Neu: **18 – Erweiterungen wählen**. Aktualisiert: **04 – Ideen und Story Forge**, **05 – George & Steven**, **08 – Speichern und Projektlisten**, **10 – Funktionsreferenz**, **14 – Suchen und Fehler finden**, **15 – Idea Lab**, Suchsynonyme und die gemeinsame Änderungshistorie **Was ist neu?**. Die Hilfe erklärt das Wiederaktivieren auch bei ausgeschalteten Modulen. Technische Ergänzungen betreffen Plugin-Dokumentation und Minimalbeispiel, `AGENTS.md`, Dateiformat, Editorverhalten, Prüfablauf und Produktkatalog.

## Verbleibende Grenzen

- API 1 bietet deklarative Text-/Formularansichten. Künftige grafische Fachansichten benötigen zusätzliche Host-Primitive. Hostantworten sind auf 2 MiB begrenzt; diese Grenze ist dokumentiert.
- Eigener GitHub-Katalog, HTTPS und SHA-256 prüfen Herkunft und Integrität innerhalb dieser Vertrauensbasis. Es gibt keine unabhängige Paketsignatur gegen kompromittierte Repository-Schreibrechte und keinen Community-Marktplatz.
- Private Original-Bohemian, persönliche Skripte und echte Google-Konten standen nicht zur Verfügung. Ausschließlich synthetische Inhalte, synthetische Schriftfixtures und simulierte Drive-Antworten wurden verwendet.
- Chromium-Aufnahmen wurden visuell angesehen; WebKit-Darstellung wird durch tatsächliche Pixel-/PDF-Prüfungen in CI abgesichert. Der lokale WebKit-/Artefaktdownload war durch die Cloud-Netzfreigabe begrenzt. Keine persönliche Apple-/Safari-Hardwareabnahme oder erfolgreiche Abnahme auf dem unbekannten zweiten Rechner wird behauptet.
- Die installierte Chrome-PWA wurde unter Linux in CI mit nativen Eingaben geprüft. Keine Windows-Builds, Desktop-Pakete oder Installer wurden erstellt.
