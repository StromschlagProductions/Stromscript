# STROMSCRIPT am Arbeitsplatz · Webstand

**Nachfolgende freigegebene Veröffentlichung:** Der Webstand wurde am 17.12.2026
als `3b1950a` öffentlich bereitgestellt und geprüft.
[Veröffentlichungsnachweis und echte öffentliche Aufnahmen](WEB_PUBLICATION_RESULT.md).
Der folgende Bericht dokumentiert die vorherige Modul-/Paketlieferung aus PR #18.

**Neuer extern geprüfter Browserlink: noch nicht verfügbar. Echter Google-Abgleich
Windows ↔ Browser: noch nicht nachgewiesen.** Die vorhandene öffentliche Adresse
liefert weiterhin den bisherigen Stand. Der vorhandene Cloud-Vorschauweg verlangt
eine Anmeldung am vorgeschalteten Gateway; dort wurde der neue Stand nicht extern
verifiziert. Für den öffentlichen Aufruf fehlt die gesondert freizugebende
Integration/Bereitstellung über die bestehende GitHub-Pages-Infrastruktur. Für eine
echte Drive-Abnahme fehlt eine bereits autorisierte reale Testsitzung; die hier
geprüften Google-Antworten sind ausdrücklich simuliert. Keine Zugangsdaten oder
manuellen Prüfaufträge an den Autor.

Verbindlicher [Auftrag auf 8620bfcc](https://github.com/StromschlagProductions/Stromscript/blob/8620bfcc591c4187231d45439191b58c206a2438/docs/WEB_WORKPLACE_AUFTRAG.md).
Eigener Checkout und Branch `feature/web-workplace`,
[PR #18](https://github.com/StromschlagProductions/Stromscript/pull/18) gegen
`feature/narrative-timeline-overlays`. Tatsächliche Grundlage ist
PR #17, Programmcode `398ced1cb6ac6942b9f54c4d1f3f05063de2069e`; dessen neueren
Berichts-/Bildcommit `3412eee9f755e72dadd37bde7fad97f3331718cf` kontrolliert übernommen.
Dieser Anschluss ändert den Programmcode nicht. PR #15 bleibt unabhängig.
**Programm-/Prüfcommit: `055bb9c84b34908dea32e0c0dccc9b8f1d9e5e1b`.**
Nachfolgend sind nur Berichts-/Bilddateien und begrenzte Wiederholungen im
lesenden Prüf-Download ergänzt; die gebauten Programmdateien bleiben dieser Stand.

## Änderungen gegenüber PR #17

- `web/scripts/offline.mjs`: vollständiges statisches Paket mit SHA-256 je Datei,
  Buildidentität und eigenem Cache je Fassung. Erst alle Dateien prüfen, dann
  installieren. Kein `skipWaiting()`: offene alte Skripte und laufende Uploads
  werden beim Update nicht durch eine neue Anwendung übernommen. Keine globale
  Suche nach Dateien anderer Programmfassungen. Ein aus dem eigenen Cache
  verschwundenes Asset wird nur mit passender Prüfsumme nachgeladen.
- `web/src/web-update.ts` und der kleine Aufruf in `main.ts`: passive
  Updateinformation, kein erzwungenes Neuladen und kein Löschen von Browserdaten.
  Installation/Registrierung bleiben browserbezogen; Tauri startet diesen
  Service Worker nicht. Die sichtbare Prüfkennzeichnung wird ausschließlich
  mit `VITE_WORKPLACE_PREVIEW=1` gebaut und reserviert ihren Platz, ohne die
  Speicher-/Synchronisationsanzeige zu überdecken.
- `ci/workplace/`: reine Paketprüfung, statischer Entwickler-Prüfserver,
  integritätsgeprüftes ZIP und lesender Abruf des tatsächlichen alten Webpakets.
  Das ZIP enthält eine statische Webwurzel, keinen Anwender-Server oder Installer.
  Der Prüfserver ist Entwicklungsinfrastruktur, keine Arbeitsplatzvoraussetzung.
- `web/src/workshop.css`: WebKit zeichnete die weichen Seitenschatten während
  jeder Breitenänderung teuer neu. Ausschließlich während der vorhandenen
  Browser-Navigationsbewegung werden diese Schatten pausiert; am vorhandenen
  Bewegungsende erscheinen sie wieder. Papier, Schriftgröße, Farben, Geometrie,
  Dauer und Bewegungskurve bleiben erhalten. Die native Oberfläche ist ausgenommen.
- Eigene gebaute Browserfälle und Messkonfiguration. Der bestehende Drive- und
  Projektkern, Dokumentformat, Runtimekern und Prognoseparameter bleiben erhalten.
  Die Google-Simulation im Testfenster berücksichtigt WebKits Routinggrenze bei
  aktiven Service Workern; sie landet nicht im Webpaket.
- `pr-checks.yml`: ausdrücklicher manueller Modus `workplace_only=true` mit
  synthetischer Browserkonfiguration, Chromium/WebKit und Paketartefakt. Keine
  Pages-Umgebung, Veröffentlichung, Repository-Secrets oder Windows-Neubauten in
  diesem Modus. Er führt auch die vollständige bestehende Browsersuite aus.
  Die Funktionsprüfungen laufen einzeln, damit die Animationsmessungen nicht mit
  einem zweiten Browserfall um CPU-Zeit konkurrieren. Alle Grenzen bleiben erhalten.
  In `web-pages.yml` wurde ausschließlich dieselbe Testparallelität gesetzt;
  Veröffentlichungsbedingungen, Rechte und Ziele bleiben erhalten. Dieser Workflow
  wurde nicht gestartet.

Keine Schrift-, Qt-, GDI-, Tauri-Hüllen- oder Story-Room-Neugestaltung. Kein Merge
nach main, Release oder Deployment. Berührte Katalogpunkte: B15, B16, I01, I08,
I19, I22. Die unkalibrierte Spielzeit bleibt eine Schätzung; keine neue Aussage
zur Prognosegüte oder zum Markus-/ACTORIST-Gleichstand.

## Eigene Prüfungen

Die Paketfälle verwenden `/Stromscript/`, getrennte echte Browserkontexte sowie
für die Updateprobe ein auf Datenträger gespeichertes Browserprofil. Ausschließlich
synthetische gemeinsame Fixtures; keine privaten Skripte oder Referenzdaten.

| Prüfung | Umfang |
| --- | --- |
| Paketstart/Offline | Ohne Anmeldung schreiben; beide Layoutprofile; gemeinsames `.stromscript` exportieren und in zweiter Sitzung verlustfrei wieder importieren; Offline-Neustart |
| PDF | Projektname statt generischem Namen, beide Profile, lesbares PDF und eingebettete Fontdatei; vorhandene PDF-/Zeilen-/Nummernreferenzen zusätzlich im Browserlauf |
| Story Room | Alle fünf Modelle, Modellbänder und vollständige Hilfe offline; Rückkehr zum Skript; keine Ollama-/Assistenten-/nativen Aufrufe erforderlich |
| B15, simulierter Google-Dienst | Neues/importiertes gemeinsames Projekt, gewöhnliches Speichern, Öffnen in zweitem Profil, stabile Identität, Offlineeingabe, Neustart, erneute Anmeldung, automatische Rückkehr zum ersten Profil, konkurrierende Fassungen ohne stilles Überschreiben |
| Tatsächliches altes Webpaket → Kandidat | Alter Editor bleibt bei wartendem Update geöffnet; zusätzlicher Text wird automatisch lokal gesichert; Upload bleibt beim Schließen ausstehend; nach echtem Profilneustart neuer Story Room, Text und Uploadabsicht erhalten, keine zweite aktuelle Projektdatei |
| Service Worker | Vollständigkeit; beschädigte/veraltete Serverdateien verhindern Installation; kein Übernehmen offener Fenster; kein Rückgriff auf ungeprüftes HTML einer anderen Fassung |

Die lokale Haltbarkeit der letzten Eingabe wird vor dem Schließen im aktiven
IndexedDB-Dokument geprüft. Das ist keine zusätzliche bewusste Dateispeicherung.
Nicht behauptet wird die Rettung von Eingaben, die vor jeder lokalen Sicherung
durch Prozessabbruch oder Stromausfall verschwinden. Die Prüfabfrage wartet auf
das tatsächliche Datenbankergebnis, unabhängig von der sichtbaren Speicherquittung.

Die öffentlichen Ausgangsdateien wurden nur gelesen. Herkunft, Abrufzeit und
Prüfsummen: [public-source.json](workplace-checks/public-source.json). Dieser Abruf
enthält ausschließlich Programmdateien. Er ist kein neues Deployment.

Zusätzlich wurden die bestehenden einschlägigen gemeinsamen Projekt-, Drive-,
Lebensdauer-, Dateinamen-, PDF-, Format- und Story-Room-Prüfungen ausgeführt.
Die konkreten Abschlussergebnisse und der Paketlauf stehen unten. Die gemeinsame
Windows-/GDI-Schriftintegration ist ein separater Auftrag; ein neuer Windows-Build
oder eine neu nachgewiesene Gleichheit mit dessen Rasterung wird hier nicht behauptet.

Die auf main `536bb41` genannte WebKit-Navigationsprüfung wurde ausdrücklich
aufgegriffen. Vergleichsmessungen grenzen den Engpass auf die Seitenschatten ein:
mit Schatten etwa sieben/acht, ohne deren Neuberechnung etwa 17 unterschiedliche
Positionen im selben Bewegungsverlauf. Die Korrektur pausiert die Schatten während der Bewegung. Sechs wiederholte dargestellte WebKit-Fälle
(125/150 %, jeweils dreimal) bestehen mit den unveränderten Geometrie-,
Bewegungs- und Datenzugriffsgrenzen. Der reguläre CI-Lauf prüft zusätzlich den
unveränderten Headless-Aufbau. [Lokaler Wiederholungsnachweis](workplace-checks/webkit-shadow-repeat-055bb9c.txt).

### Schreibfluss

Das vorhandene Messraster und `ci/performance/budgets.json` bleiben unverändert:
224 synthetische Seiten, Seiten-/fortlaufende Ansicht, Mitte/Ende, 125/150 %, aktive
Spielzeit-Anbindung. Der reguläre CI-Teil prüft zusätzlich einen gehaltenen
Drive-Upload. Der separate Paketlauf misst die tatsächlich gebaute Anwendung ohne
Devserver und ohne im Produkt freigeschaltete Debugschnittstelle.

Abschließende Paketmessungen auf `055bb9c`:
[125 %](workplace-checks/packaged-125-055bb9c.md),
[150 %](workplace-checks/packaged-150-055bb9c.md), mit Rohdaten daneben.
P95 der Zeichen **34/29 ms**, längstes Zeichen **36/33 ms**; alle unveränderten
Grenzen eingehalten. Das zusätzliche Raster mit gehaltenem simuliertem Upload
besteht ebenfalls: [125 %](workplace-checks/writing-125-055bb9c.md),
[150 %](workplace-checks/writing-150-055bb9c.md). Diese Messungen gelten für die
Prüfumgebung und sind keine Garantie für jedes Arbeitsgerät.

### Tatsächliche Browseraufnahmen

1600 × 1000, CALVARIA Classic, Skriptzoom 150 %, gemeinsames synthetisches
`studio-v1.json`. Das sind Aufnahmen der gebauten Anwendung, keine Mock-ups.
[Weitere Chromium-/WebKit-Aufnahmen](workplace-shots/).

![Skript im Browser](workplace-shots/Skript-chromium.png)

![Story Room im Browser](workplace-shots/Story-Room-webkit.png)

## Paket und reproduzierbare Entwickleraufrufe

Der reine Prüfweg auf dem eigenen Branch lautet:

```sh
gh workflow run pr-checks.yml --ref feature/web-workplace -f workplace_only=true --repo StromschlagProductions/Stromscript
```

Das Artefakt `STROMSCRIPT-Web-Workplace` enthält
`dist/STROMSCRIPT-Web-Workplace-<Commit>-qa.zip`, Paket-/Auditinformationen und echte
Aufnahmen. `build-info.json` im Paket nennt Quellcommit, Modus und gehashten Einstieg.
Die Prüfkonfiguration verwendet eine synthetische, nicht autorisierbare Web-Client-ID,
keine Desktop-Client-ID und keinen echten Google-Schlüssel. Nicht als Produktivpaket
mit funktionierender Google-Anmeldung ausgeben.

Lokale Wiederholung für Entwickler, ab Repositorywurzel; Node/npm werden nur beim
Entwickeln/Bauen benötigt:

```sh
node ci/workplace/prepare.mjs /tmp/stromscript-workplace-drive.json
cd web
npm ci
STROMSCRIPT_DRIVE_CONFIG=/tmp/stromscript-workplace-drive.json VITE_WORKPLACE_PREVIEW=1 npm run build
node ../ci/workplace/bundle.mjs
node ../ci/workplace/audit.mjs dist
node --test ../ci/workplace/sw.test.mjs
NODE_USE_ENV_PROXY=1 node ../ci/workplace/capture-public.mjs /tmp/stromscript-public-baseline
STROM_UPDATE_FROM=/tmp/stromscript-public-baseline npx playwright test -c playwright.workplace.config.ts
```

Die Aufnahme des alten öffentlichen Pakets setzt Netz voraus. Die übrigen
Paketprüfungen benötigen keine Google-Anmeldung. Playwright-Browser und deren
Systembibliotheken sind Voraussetzungen des Entwicklerprüfstands; im CI installiert.

## Konkreter Bereitstellungsweg nach gesonderter Freigabe

1. PR #17 nur einmal als gemeinsame Grundlage integrieren und danach den kleinen
   Web-Delta dieses PR übernehmen. Nicht PR #16/#17 nochmals cherry-picken. Das
   Schriftprojekt separat koordinieren. `main.ts` enthält hier nur den kleinen
   Browser-Update-Aufruf; ein Konflikt mit neueren Editoränderungen wird an dieser
   Stelle aufgelöst, nicht durch Ersetzen der fremden Datei.
2. Den freigegebenen integrierten Stand mit der vorhandenen produktiven
   Browserkonfiguration über `.github/workflows/web-pages.yml` bauen. Prüf-Badge und
   synthetische Arbeitsplatz-Client-ID dürfen dabei nicht gesetzt sein. Bestehende
   Web- und Desktop-OAuth-Clients getrennt lassen; keine Cloudberechtigungen ändern.
3. **Erst nach Freigabe:** Die Integration nach main löst den bestehenden Pages-Lauf
   automatisch aus. Ein manueller Lauf dieses Workflows mit Standardwerten kann
   ebenfalls veröffentlichen; deshalb hier nicht gestartet. Der konkrete manuelle
   Weg nach Freigabe ist `gh workflow run web-pages.yml --ref <freigegebener-Branch>
   -f qa_only=false -f publish_proof=false --repo StromschlagProductions/Stromscript`
   (als eine Zeile). Für einen reinen
   Arbeitsplatz-Prüflauf ausschließlich den obigen `pr-checks`-Modus verwenden.
4. Pages veröffentlicht die statische Webwurzel unter der bestehenden Adresse
   `https://larseickstaedt.de/Stromscript/`. Assets, Schriften, Worker und PDF laufen
   direkt im Browser; weder Node noch Ollama oder eine Desktopinstallation sind
   für den Anwender erforderlich. Ursprung und Unterpfad bleiben erhalten, damit
   Browserdaten erreichbar bleiben.
5. Betreiberprüfung nach der genehmigten Umschaltung: echte HTTPS-Adresse,
   `build-info.json` und Einstieg gegen den freigegebenen Commit prüfen, zwei Profile,
   Offline-Neustart und PDF wiederholen. Den echten Geräte-/Google-Abgleich nur mit
   einer bereits autorisierten Testsitzung bestätigen. Das sind verbleibende
   Betreiber-/Integrationsschritte, keine Testaufträge an den Autor.

### Sicherer Rückweg

Vor einer genehmigten Umschaltung das letzte geprüfte statische Paket und dessen
Quell-/Konfigurationsstand aufbewahren. Einen Rückweg auf eine frühere gemeinsame
Programmfassung mit **dem hier korrigierten wartenden Service Worker** bauen und
mit einer Kopie des synthetischen aktuellen Profils prüfen. Danach über denselben
Pages-Weg ausliefern; auch dieser Worker wartet auf das Schließen alter Tabs.
Browserablage, ausstehende Uploads und Projektdateien nicht löschen oder zurücksetzen.

Ein blindes Zurückkopieren der alten öffentlichen 0.6.4-Ausgabe ist kein sicherer
Rollback: sie enthält den alten sofort übernehmenden Worker und kennt die inzwischen
in PR #17 vorhandene geteilte Ablage nicht vollständig. Dieser PR selbst führt keine
weitere Dokument-/IndexedDB-Schemaänderung ein. Eine Rückmigration auf alte Schemas
ist hier nicht implementiert oder freigegeben. Bei unvollständiger Bereitstellung
wird der Kandidaten-Worker nicht installiert; das bereits installierte Paket bleibt
offline erhalten. Aufgehobene Programm-Caches sind keine Sicherung der Projekte.

## Abschlussnachweise

[Erfolgreicher vollständiger CI-Lauf](https://github.com/StromschlagProductions/Stromscript/actions/runs/50011664692),
Programm `055bb9c`, Browserjob im zweiten Versuch. Der erste Versuch scheiterte
beim lesenden öffentlichen Abruf mit HTTP 503; die anschließenden Abrufe liefern
HTTP 200. Der abschließende Prüf-Downloader wiederholt vorübergehende Netzwerk-/
HTTP-Fehler höchstens dreimal. Er wurde separat gegen alle 32 öffentlichen
Programmdateien geprüft; deren Hashes stimmen mit dem CI-Vergleichsstand überein.

| Abschlussprüfung | Ergebnis |
| --- | --- |
| Vollständige bestehende Chromium-/WebKit-Suite | **469 bestanden, 117 vorgesehene Plattform-/Opt-in-Fälle übersprungen, kein Fehler** |
| Einschlägige gemeinsame Projekt-/Drive-/PDF-/Story-Room-Fälle | 42 bestanden, zwei opt-in PDF-Aufnahmeroutinen übersprungen |
| Gebautes Arbeitsplatzpaket, beide Browser | **6 bestanden**, einschließlich echter Profilneustarts mit simuliertem Google-Dienst |
| Vorhandene kalte Offline-Worker-/PDF-/Timeline-Fälle | 2 bestanden |
| Unveränderte WebKit-Navigations-/Kaltmessgrenzen | 4 bestanden; zusätzlich im vollständigen Lauf bestanden |
| Bestehender Runtimekern und Deklarationen | 54 Tests und TypeScript-Prüfung bestanden |
| Integritäts-/Updateprüfungen des erzeugten Workers | 3 bestanden |
| Drei große Dokumente, wiederholte Sitzungen, Workerfreigabe | bestanden |
| Schreiben/Undo während großer PDF-Ausgabe | bestanden |
| 224 Seiten, 125/150 %, bestehendes und gebautes Messraster | alle Grenzen eingehalten |
| Produktionscodepfad ohne Prüfkennzeichnung | separat gebaut, alle statischen Hashes geprüft, zwei gebaute Browserfälle bestanden; weiterhin synthetische Google-Konfiguration, nicht ausgeliefert |
| Windows-Neubau / öffentliche Umschaltung | nicht durchgeführt; Windowsjob ausdrücklich übersprungen |

Der zusätzliche lokale Gesamtlauf im provisorischen Cloud-WebKit (nachgeladene
Bibliotheken, deaktivierte Host-Voraussetzungsprüfung) ergibt 466 bestandene,
117 übersprungene und drei fehlgeschlagene zeitgebundene Animationsprüfungen.
Dies waren zwei Bewegungsabtastungen und eine Umkehrabtastung; keine Speicher-,
Daten- oder PDF-Prüfung scheiterte. Diese lokale Einschränkung bleibt offen
benannt. Die vollständig eingerichtete Ubuntu-24.04-CI besteht dieselben
unveränderten Prüfer. Experimentelle Änderungen der Abtastung sind nicht Teil
der Lieferung; keine Grenzen oder vorhandenen Fälle wurden entfernt.

[Geprüftes Paket samt echten Aufnahmen](https://github.com/StromschlagProductions/Stromscript/actions/runs/50011664692/artifacts/17095403986):
`dist/STROMSCRIPT-Web-Workplace-055bb9c84b34-qa.zip`, **33 Dateien**.
Das CI-ZIP wurde erneut heruntergeladen, CRC-geprüft, entpackt und gegen sämtliche
Manifest-Hashes geprüft. SHA-256:

```text
86084ee9120935eed7a556e6e06196f6faf76a27f6cdd6b01c08b2d826bad6f8
```

[Maschinenlesbarer Nachweis](workplace-checks/validation.json),
[Paketprüfung](workplace-checks/package-audit.json),
[Viewport 125 %](workplace-checks/viewport-125-055bb9c.json),
[Viewport 150 %](workplace-checks/viewport-150-055bb9c.json),
[Lebensdauer](workplace-checks/resources.json),
[parallele PDF-Ausgabe](workplace-checks/output-concurrency.json).
PR #17 und #15 vor Übergabe erneut abgefragt: unverändert `3412eee` bzw. `acb741b`.

