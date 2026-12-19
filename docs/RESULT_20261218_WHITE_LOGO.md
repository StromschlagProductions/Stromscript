# Gemeinsamer Folgebuild: weißes Logo und geschlossene Speicherhinweise

Programmstand **64d7f8ba36de3fd6c852a083cf053870a6cfcbb9**, [Auslieferlauf 50278352957](https://github.com/StromschlagProductions/Stromscript/actions/runs/50278352957). **Gemeinsame Qualifikation und Veröffentlichung erfolgreich abgeschlossen am 18.12.2026 um 11:11 UTC.**

Basis ist die bereits veröffentlichte und öffentlich nachgeprüfte Audit33-Reparatur b0d322cc, Integrationskopf e4a2f28. Eigener Folgebranch `feature/white-logo-audit33`, [PR #37](https://github.com/StromschlagProductions/Stromscript/pull/37). K1–K4, A/PR #35 und B25/PR #34 bleiben erhalten. Kein Merge nach main oder PR #33. Die neue B23/B24-Runde von B bleibt unabhängig.

## Logo: tatsächlicher Umfang

Originalauftrag auf main 02885993 vollständig eingelesen. Originalpaket-SHA256 **7f35cf803eead003644b7c46ea45cb936d95542ab027ddc5f6aa1034951502e9** geprüft. Die übernommenen PNG-/ICO-Dateien sind bytegleich zum Paket; alle sichtbaren Quellpixel sind reinweiß (255,255,255), der Hintergrund bleibt transparent. Historische Originaldateien bleiben erhalten.

- Doppelring-Emblem im vorhandenen linken Markenkopf, passende 256/512-px-Quellen. STROMSCRIPT bleibt ein echter Schriftzug in der bisherigen Selawik-Markenschrift, jetzt reinweiß. Keine ausgeschnittene Platzhalterschrift oder Neuzeichnung.
- Geschlossen verschwinden Navigation und Markenkopf vollständig wie zuvor. Kein Ersatzbranding oder neue Restspalte. Abstände, Maße und kontinuierliche Bewegung bleiben erhalten.
- Vereinfachtes App-Symbol als echte PE-/EXE-Ressource und ausdrückliche Zuweisung an das vorhandene Windows-Hauptfenster. Die 256×256-PNG ist dafür verlustfrei als identische RGBA-Pixel eingebettet; keine neue Bibliothek oder Berechtigung.
- Favicon, Apple- und Manifestgrößen konsistent in einem neuen Verzeichnis. Neue URLs unterscheiden die ausgelieferten Bytes von zuvor gecachten Symbolen. HTML-Quellpfade werden von Vite genau einmal mit `/Stromscript/` präfixiert.
- Courier Prime, echte 12 pt, Skriptfarben, Papier/PDF, Dokument-/Rollenidentität und Speicherprotokoll bleiben unverändert. Keine Markenbilder auf Skriptseiten oder Titelblättern. Kein GDI-/Qt-Zeichendienst.

[Frühe echte Webaufnahmen, festes Beweiscommit 8a0e284](https://github.com/StromschlagProductions/Stromscript/tree/8a0e284/docs/logo-20261218/web-d97f9878): ausgeklappt, eingeklappt, Rollenbereich, tatsächliche Fontdaten und Datei-SHA256. Aufnahme am D97-Webcode; die nachfolgenden Änderungen werden unten getrennt beschrieben. Keine Designattrappe oder behauptete persönliche Gestaltungsabnahme.

## Während der Qualifikation zusätzlich bestätigte Speicherhinweise

### Neue Eingabe ist keine fehlgeschlagene ältere Speicherung

Lauf 50270050751 bestand die komplette Browsermatrix; die anschließende 54-Fall-Schreibprüfung scheiterte bei 224 Seiten, Drive verbunden, Mitte. Die originale Bildschirmaufnahme zeigt einen **nachträglichen modalen Speicherhinweis mitten in der Eingabe**. Danach fehlen Zeichen und der Fokus liegt auf „Schließen“. Die Latenzen waren dabei innerhalb der Grenzen; kein Logo-/Schriftfehler.

Eine gezielte Gegenprobe am unveränderten B788-Code benutzt einen echten manuellen Save mit gehaltenem synthetischem Upload, fortgesetzte echte Tastatureingabe und um 100 ms verzögerte lokale Workerbestätigungen. Zwei Originalgegenproben verlieren Text/Fokus. Ein rein lesender Messpunkt beim tatsächlichen showModal-Aufruf meldet:

```
localPending: true
sharedSaveDeferred: false
sharedSaveDeferred bei allein herausgerechneter Pending-Bedingung: true
```

Konkreter Pfad: saveSharedProject → saveToDrive liefert bei neueren unbestätigten Änderungen korrekt false → file-workflow prüft sharedSaveDeferred → das zusätzliche !localPending deutet laufende neue Sicherung als Fehler → showModal stiehlt den Fokus.

Patch **7262b912** entfernt ausschließlich diese Pending-Bedingung aus der **Anzeigeentscheidung**. Quittungen, Ergebnisboolean, Dirty-/Schließschutz, Konflikte, Berechtigungsfehler und Kontozuordnung werden nicht geändert. Echte Fehler sperren die Deferral-Bedingung weiterhin; keine grüne Speicherung vorwegnehmen.

Die Gegenprobe verlangt exakten vollständigen Dokumentzustand, erhaltenen Fokus, keinen falschen modalen Hinweis und anschließend die vollständige tatsächliche Drive-Revision. **Drei Wiederholungen bestanden.** Während der untersuchten Eingabe wird nicht bis „Save busy=false“ gewartet.

### Absichtlicher Abbruch ist kein neuer Speicherfehler

Benutzer trennt Drive während eines manuellen gehaltenen Uploads. Der alte Auftrag endet korrekt mit DriveError(superseded), file-workflow meldete diesen absichtlichen Abbruch jedoch als neuen modalen Speicherfehler über den laufenden Verbindungskontrollen. Die Gegenprobe ist vor dem Patch rot und danach grün.

Patch **fe624349** lässt ausschließlich diesen bereits abgebrochenen Auftrag ohne neuen Dialog false zurückliefern. Echte Speicherfehler bleiben unverändert. Zwei vorhandene echte Berechtigungs-/Namenskonflikttests bestanden weiterhin. Lokaler Text bleibt erhalten, die abgemeldete Verbindung täuscht keine bestätigte Speicherung vor.

### Verfügbarkeit eines neuen Speicherbefehls

Die lokale vollständige Matrix deckte außerdem auf: „Speichern unter“ blieb während eines laufenden manuellen Saves anklickbar, obwohl der Handler jede zweite Speicheraktion absichtlich ablehnt. Patch **64d7f8ba** markiert beide Speicherbefehle und ihre Werkzeugleistenkopien konsistent als beschäftigt/deaktiviert.

Der Prüfaufbau wartet vor einem **neuen Speicherbefehl** auf dessen tatsächliche Verfügbarkeit. Die Eingabe selbst überlappt weiterhin einen Upload, mit unverändertem Takt und sämtlichen exakten Text-/Cursor-/Undo-/Leistungsassertions. Keine Schreibwartezeit in der Anwendung ergänzt, keine Fälle entfernt, keine Grenzen gelockert. Die komplette lokale **54-Fall-Matrix** bestand danach, ebenso die unveränderte Budgetauswertung. Dies ist ein Entwicklungstest am anschließend eingefrorenen Arbeitsbaum; das ursprüngliche lokale Messfeld nennt den damaligen Basiskopf fe624349. Es wird nicht nachträglich umgeschrieben oder als fertiger Paketnachweis ausgegeben.

## Tatsächliche Symbolprüfung und Prüfgrenzen

PE-Ressourcen sind unabhängig mit dem Original-ICO verglichen. Der erste Iconprüfer fragte nur BIG/Klassenicon ab und erhielt 0. Das war kein gültiger Nachweis eines fehlenden Symbols: das echte Fenster stellt SMALL/SMALL2 bereit. Ein zusätzlicher DWM-Titelbalkenversuch meldete Erfolg, blieb auf dem hellen Serverdesktop tatsächlich weiß; dessen Farbprobe wird nicht als Programmfehler ausgegeben.

Der korrigierte Prüfer liest die **wirklich bereitgestellte Window-Icon-Bitmap** in deren ursprünglicher Auflösung aus. Alpha-/Formpixel stimmen exakt mit der Original-PNG überein; sichtbare Pixel haben keinen Farbstich. Tatsächliche OS-Aufnahmen zeigen außerdem das weiße Symbol in der Taskleiste. Die normale Bedienprüfung verwendet weder Entwickleranschluss noch JS-Injektion noch Testdialogvariable. Bestehende angeheftete Nutzerverknüpfungen und deren alte Symbolcaches wurden dadurch nicht geprüft.

Am sauber gekennzeichneten Zwischenprodukt B788/50272260494 bestanden normaler Windows-Paketstart, live Iconpixel, sechs verpflichtende Schärfekombinationen/K4, unabhängige PDF-Geometrie, 55 Fachfälle, feste Kadenz, Dauerlöschen, Ressourcen und alle sechs Zoomstufen. **Keine gemeinsame Veröffentlichung**, weil die Browser-Schreibprüfung die oben geschlossenen Fokusfälle aufdeckte. Die nachfolgende vollständige Paketabnahme von 64d7f8ba ist unten eigenständig nachgewiesen.

## Gemeinsame Schlussqualifikation und Lieferung

Die **vollständige Windows-Qualifikation am aktuellen tatsächlich entpackten Paket 64d7f8ba** und die nachfolgende Prüfung aller angebotenen Zoomstufen sind erfolgreich, nicht von einem älteren Produkt übernommen. Erzeuger/Qualifikation 50278352957; alle Prüfzeuge und das Produkt haben denselben Quellenstand.

| Tatsächliches Pflichtgate | Ergebnis |
| --- | --- |
| Rust-Arbeitsbereich | 48 Tests bestanden |
| Vollständige Browsermatrix / kaltes Offlinepaket | 606 bestanden, 136 unveränderte bedingte Ausnahmen; danach sechs gebaute Offlinefälle in Chromium/WebKit bestanden |
| Vollständige 54-Fall-Schreibmatrix / kompatibler Dateirückweg | sämtliche exakten Text-/Cursor-/Undo-Fälle und ursprünglichen Budgets bestanden, P95 28 ms über 432 Zeichen; drei echte Rückwegfälle bestanden |
| Regulärer vollständig entpackter OS-Start, native Dateidialoge, Eingabe/Zwischenablage/Undo/Neustart | bestanden; kein Entwickleranschluss oder Testdialogmodus in dieser Probe |
| Originales PE-/EXE-Symbol und tatsächliche Window-SMALL/SMALL2-Bitmap | Originalform/Alpha exakt, ohne Farbstich; OS-Taskleiste tatsächlich angesehen |
| K1 vor erstem Klick, nach Absatz-/Projekt-/Fokuswechseln; 125/150 % × Windows-Skalierung 100/125/150 % und K4 | sieben Fälle bestanden, ursprüngliches STROM_SHARP_ASSERT aktiv, keine CSS-Injektion |
| Originale Fontfaces und unabhängige PDF-Geometrie | vier bestanden, eine bestehende plattformspezifische Ausnahme |
| Gemeinsame Fachfunktionen einschließlich A/B, Story Room, Modelle, Dateien und OAuth-Konfiguration | 55 bestanden, zwei bestehende bedingte Ausnahmen |
| Feste Eingabekadenz, unabhängiges Dauerlöschen/PDF-Nebenläufigkeit, echte Vordergrund-Löschprobe | drei Fälle bestanden |
| Wiederholte große Projektsitzungen / Ressourcenfreigabe | bestanden |
| Windows: alle sechs angebotenen Zoomstufen / ursprüngliche Schreibgrenzen | alle bestanden |
| Gebautes Offline-Webpaket: alle sechs Zoomstufen / ursprüngliche Schreibgrenzen | alle bestanden, keine Übernahme älterer Messungen |

Windows-P95 je Zoom am synthetischen **224-Seiten**-Dokument: **125 % 49 ms, 150 % 54 ms, 100 % 45 ms, 200 % 58 ms, 50 % 48 ms, 75 % 52 ms**. Je vier Seiten-/Endlos- und Mitte-/Ende-Fälle, 24 Fälle/192 Zeichen plus Befehle. Grenzen unverändert: P95 ≤120 ms, einzelnes Zeichen ≤200 ms, Eingabestau ≤600 ms, Wartezeit ≤100 ms, Main-Thread-Blockade ≤250 ms, Befehl ≤300 ms. Keine Stufe entfernt. Die separate längere Eingabe mit fester Kadenz liegt bei P95 **46,4/33,7 ms** (125/150 %); Text und Auswahl wurden exakt wiederhergestellt. Die zusätzliche echte Vordergrund-Löschprobe mit jeweils 320 Tasten liegt bei maximal **89,8/89,7 ms**, bei unveränderter 300-ms-Grenze.

Produktions-Web-P95 je Zoom: **125 % 30 ms, 150 % 29 ms, 100 % 33 ms, 200 % 30 ms, 50 % 35 ms, 75 % 35 ms**. Die Hauptstufen enthalten zusätzlich die tatsächliche Navigation während des Schreibens (je 64 Zeichen), die weiteren je 32 Zeichen. Sämtliche Originalbudgets eingehalten.

Unabhängige PDFs: Classic 19/Compact 14 Seiten bei 125/150 %, maximaler Start-X-Fehler **0,01523 pt**, Grundlinienfehler **0,10295 pt**, beide unter unveränderten 0,4 pt; Original Courier Prime, 12 pt und Seitenzahlen erhalten. Die unabhängige Browsermatrix prüft zusätzlich sämtliche Formate und Titelblätter in beiden Engines: maximaler Start-X-Fehler 0,01727 pt und Grundlinienfehler 0,37536 pt, ebenfalls unter den ursprünglichen 0,4 pt; dies wird nicht mit den engeren gemessenen Windowswerten verwechselt.

[Echte finale Windows-Aufnahmen, festes Beweiscommit 399d44d735475081f83fd9b91c7c25d4fd4144ca](https://github.com/StromschlagProductions/Stromscript/tree/399d44d735475081f83fd9b91c7c25d4fd4144ca/docs/audit33-media/package-50278352957): geöffnet, geschlossen, regulärer OS-Dateistart, tatsächliche Icon-Bitmaps, 125/150 % vor erstem Klick und nach Absatz-/Tabwechsel. Alle 28 exportierten Originaldateien anhand ihrer SHA256 geprüft; sechs Ursprungsbelege nennen die tatsächlich geprüfte EXE, denselben Programmstand, aktive Originalassertion und keine nachträgliche CSS-Injektion. Die betreffenden Originalbilder wurden tatsächlich angesehen, nicht nur auf Dateivorhandensein geprüft.

- ZIP-SHA256: `0d9ae99223e3baeb3aea6b595fd81ad2bf06587e1a5d66b72e49dc728d6aa890`
- EXE-SHA256: `3f15a8543eddfbde13194eaee5bdb4ad951f119059d787bc5df173b733c14af9`

**Gemeinsamer Abschlusslauf 50278352957 vollständig erfolgreich.** Tatsächliches HTTPS liefert exakt 64d7f8ba/production mit Entry `main-CenIEr4H.js`; alle 54 ausgelieferten Dateien hashgeprüft, normales und Offline-Schreiben/Speichern/Neuladen, fünf Story-Room-Modelle/Hilfe, Classic-/Compact-PDFs mit eingebetteten Fonts und stabile Blockidentität bestanden. Zwei Erstlade-Papierfälle bei 125/150 % und acht Menü-/Exportfälle in Chromium/WebKit zusätzlich bestanden. Der anschließende Windows-Publikationsjob lädt die unveränderte ZIP anonym erneut herunter, prüft CRC, sämtliche Manifestdateien und EXE-SHA256 und entpackt vollständig in einen frischen Ordner: alles erfolgreich.

- [Aktuelle portable Windows-DEV-ZIP 64d7f8ba](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.6.4-DEV-common-display-64d7f8ba/STROMSCRIPT-DEV-Windows-x64-64d7f8ba.zip)
- [Gemeinsame öffentliche Webfassung](https://larseickstaedt.de/Stromscript/)
- [Eindeutige unveränderliche Downloadkennung](https://github.com/StromschlagProductions/Stromscript/releases/tag/v0.6.4-DEV-common-display-64d7f8ba)
- [Tatsächliche finale Webaufnahmen offen/geschlossen, exakt gebaute Auslieferbytes](https://github.com/StromschlagProductions/Stromscript/tree/5ca0362392ae1d5514c2bdc2156b0df7147120d9/docs/logo-20261218/web-64d7f8ba)
- [Tatsächliche öffentliche HTTPS-Aufnahmen, Menü offen/schmal geschlossen, Story Room mit Originalporträts offline](https://github.com/StromschlagProductions/Stromscript/tree/5ca0362392ae1d5514c2bdc2156b0df7147120d9/docs/logo-20261218/public-64d7f8ba)
- [Originale positive Langskript-/Drive-Aufnahme und vollständige 54-Fall-Messdatei](https://github.com/StromschlagProductions/Stromscript/tree/5ca0362392ae1d5514c2bdc2156b0df7147120d9/docs/audit33-media/save-focus-50278352957)

Die ergänzende direkte HTTPS-Aufnahme im Arbeitscontainer scheiterte **vor dem ersten Seitenabruf an DNS EAI_AGAIN**. Das ist kein App-Fehler und keine erfolgreiche HTTPS-Probe. Die dort zusätzlich aufgenommenen Webbilder stammen ausdrücklich vom unveränderten gebauten Produktionsartefakt 17218064534, dessen SHA256 `83f6444d095853fd8afdc7351a93d14d0a2b8c856d6f9592483cce1f9e2f5c83` mit GitHub übereinstimmt; isolierter Loopback, 54 Originaldateien geprüft, kein eigener Neubuild oder CSS-Injektion. Die **wirkliche öffentliche** Qualifikation und deren Bilder stammen unabhängig aus Job 155092893815, Artefakt 17219073753, SHA256 `ce8225865bb09c9f9739cdd8dffbbcf3dee61f28464e36f877a4418c6cb162ed`.

Die frühe allgemeine öffentliche Skriptaufnahme zeigt noch einen leeren linken Navigationsbereich und wird deshalb **nicht** als fertiges Marken-Abnahmebild benutzt oder retuschiert. Dauer und Ursache dieses einzelnen frühen Bildzustands sind daraus nicht gemessen. Spätere echte öffentliche Menü-/Story-Room-Bilder und die gezielten, gesetzten Produktionspaketbilder zeigen Kopf und Navigation korrekt; beide Bildgruppen samt ursprünglichem frühen Frame bleiben mit Herkunft erhalten. Keine behauptete universelle Abnahme eines jeden Erstladeframes. Die native Teilqualifikation allein ist keine gemeinsame Veröffentlichung. Ein Windows-ZIP mit STROMSCRIPT.exe, kein Installer. Die vollständige originale 54-Fall-Messdatei wurde zusätzlich separat heruntergeladen, ihre Quellenkennung/54 Vollständigkeitsfälle geprüft und nochmals mit dem unveränderten Budgetprüfer ausgewertet: alle Grenzen eingehalten. Zwei tatsächliche Frames der zuvor fehlerhaften 224-Seiten-/Drive-/Mitte-Aufnahme zeigen jetzt fortgesetzte Eingabe ohne Fokusdialog, passend zu den exakten Text-/Cursor-/Undo-Belegen.

Die bestehende Audit33-Reparaturlieferung b0d322cc wurde unabhängig davon bereits veröffentlicht; [deren Bericht](RESULT_20261218_AUDIT33_GESAMT.md) bleibt ein eigener historischer Nachweis.

## Betriebliche Nachweise und Grenzen

- Kein Programmcode aus main zurückgeschrieben. main f4d6796 vor Abschluss erneut geholt und gelesen: B24/B23 ist als unabhängige Folgerunde an B vergeben und blockiert diese Lieferung nicht.
- Ein eigener CI-Zwischenkopf fe624349 hatte einen Einrichtungsschritt vor checkout im noch fehlenden Unterverzeichnis; kein Programmfehler. Dieser Schritt wurde entfernt. Der reguläre globale Serialisierungsschlüssel bleibt erhalten.
- Nur zwei exakt anhand Lauf/Kopf/Zweig/Pfad/Repository geprüfte eigene überholte Kandidaten wurden über einen begrenzten Job im bestehenden Diagnoseworkflow beendet. Keine fremden Läufe abgebrochen; PR-Code behält seine bestehenden Leserechte. Der einmalige begrenzte Abbruchjob ist im abschließenden reinen Dokumentations-/CI-Commit wieder entfernt.
- Der lokale gh-API-Zugriff meldete zwischenzeitlich HTTP 401. Bestehendes HTTPS-Git-Schreiben und Provider-Schreibrecht blieben bestätigt; Status/PR-Zugriffe nutzen den GitHub-Connector. Keine Zugangsdaten ausgegeben oder ins Projekt/ZIP aufgenommen.
- **V1–V4 bleiben offen:** spezifische Web-/GPU-Unschärfe, Persistenz unter Speicherdruck, kontrollierter Kaltstartbenchmark, mehrtägiger Ressourcenverlauf. Keine empirische Kalibrierung des optionalen Spielzeitmodells, echte Google-Kontoanmeldung oder Hardwaredruckprüfung. Historisch falsche Rollenbindungen werden nicht geraten; unmarkierte Altimporte bleiben wie im Audit33-Bericht begrenzt.

Der abschließende Bericht-/CI-Kopf ändert keine Programmquellen oder Ressourcen gegenüber 64d7f8ba. Die ausgelieferte Kennung bleibt deshalb 64d7f8ba. PR #33 bleibt offen/ungemergt; auch die Integrations-PRs #36/#37 werden nicht eigenmächtig gemergt.

**Nachfolgender gemeinsamer Gesamtstand:** PR #38/B23/B24 einschließlich Bootstrap-Papierkorrektur vollständig in 94ec5eb0 integriert, qualifiziert und am 18.12.2026 veröffentlicht. [Aktueller gemeinsamer Bericht, Bilder und beide Zugänge](RESULT_20261218_NAVIGATION_GESAMT.md). Die obigen 64d7f8ba-Belege bleiben unveränderte historische Nachweise.
