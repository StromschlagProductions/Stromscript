# Gemeinsamer Windows-Stand – Integration in Prüfung

Verbindlich ist der [Integrationsauftrag auf main 4c47474](https://github.com/StromschlagProductions/Stromscript/blob/4c474744e9707c01e1a0b3834d9ce5eb55752241/docs/BACKLOG.md#L569). Eigene Arbeitskopie und Branch `integration/current-web-native`; weder main noch die beiden Quellbranches werden zusammengeführt oder ersetzt. Keine Webbereitstellung und kein Release.

## Tatsächlich zusammengeführte Quellen

- PR #15: `acb741b1d143f20670d1cdebfe8816412d93e96e`, geprüftes Programm `4d612336c4585d9aa48d8f89cb40dea87dd07b01`.
- PR #18: `ef4f9d977c8f08c05654942230946b4997a5aff8`, geprüftes Programm `055bb9c84b34908dea32e0c0dccc9b8f1d9e5e1b`; enthält #17 und #16.
- Gemeinsamer Vorfahr: `1dd4741981b15b76a0a05e6cae131104ac7ba65e`.
- Echte Zusammenführung der Historien in `30423ce`, danach aktuelle main-Vorgaben bis `4c47474` in `8c248d2`. Keine doppelte Übernahme der Timeline.

`main.ts` initialisiert den gemeinsamen Runtime-Dienst genau einmal und reicht ihn an die Werkstatt. Native GDI-Ausgabe bleibt erhalten. Service Worker und Webupdates sind auf den Browser beschränkt; der native Stage entfernt sw.js. Tauri-Prüfauswahl ist die Vereinigung beider Stände. Drive-Testoptionen behalten sowohl native Aufrufe ohne Browserrouting als auch die WebKit-/Worker-Simulation. Die Performance-Fassade behält den nativen GDI-Parameter sowie die gebaute Browservariante. Browserkorrektur der Seitenschatten bleibt ausdrücklich auf nicht-native Fenster begrenzt. Aktuelle Anforderungen und ältere Nachweise aus beiden Backlogs bleiben erhalten.

## Prüfungen am gemeinsamen Stand

- Typprüfung und Produktionsbuild bestanden.
- 21 gezielte lokale Chromium-Fälle bestanden: Story Room, fünf Modelle, vollständige Hilfe, Szene 01–100 mit Vorspann, Projektidentität, Auswahl/Undo, native Projekt-/Drive-Verträge, konkurrierende und unterbrochene Cloudantworten sowie GDI-/Framebuffer-/Versionsschutz.
- 54 Tests des Spielzeitkerns bestanden. Der Kern ist in beiden Quellständen und der Integration bytegleich (`e429bfe963f5a124b01b9c0e0c8d90dca5062cbe`).
- Gebaute Browserfassung: [Lauf 50026823598](https://github.com/StromschlagProductions/Stromscript/actions/runs/50026823598) erfolgreich, sechs Arbeitsplatzfälle in Chromium/WebKit einschließlich Updateübernahme. Paketprüfung bestätigt 33 Dateien, Integrität und wartende Updates. Keine Veröffentlichung. Unveränderte gebaute Schreibraster bei 125/150 %: P95 26/29 ms, je 32 Zeichen.
- Separates reguläres Browser-Schreibraster mit 224 Seiten, beiden Ansichten, Mitte/Ende und ohne/mit gehaltenem synthetischem Drive-Upload im [PR-Lauf 50026836606](https://github.com/StromschlagProductions/Stromscript/actions/runs/50026836606): 125/150 % P95 42/26 ms über je 64 Zeichen, alle unveränderten Grenzen bestanden. Das sind Browserwerte, keine Windows-GDI-Qualifikation.
- Erstes tatsächliches Windows-Paket `dce3b79`: native Schrift-/Bedienprüfungen, Story Room/alle Modelle/Hilfe einschließlich ausstehender nativer Projektwechsel und zwölf unabhängige Bildschirm-/PDF-Fälle bestanden. Schreibmatrix, Taktfolge und Eingabe während PDF verletzen Grenzen; keine Leistungsfreigabe. Messdaten werden ausgewertet, Sicherheitsprüfung läuft noch. Alte Leistungswerte qualifizieren diese Zusammenführung nicht.

Programmstand ist `dce3b79cb0f6bef1b6590b486ab01e0e297152c1`. Prüfstand `9fd193a23d6be2c549a882b840053da12a00c66b` verändert ausschließlich den neuen CI-Ablauf: Ausgabeordner der Browserprüfung anlegen und Browser-/Windows-Läufe unabhängig halten. Der erste Browserlauf scheiterte an diesem fehlenden Ordner; übersprungene Browserinstallation verursachte einen nachfolgenden Infrastrukturfehler. Der korrigierte Browserlauf besteht. Der ursprüngliche Windows-Bau läuft unabhängig weiter; kein Programmumbau zur Behebung dieses Prüffehlers.

Laufende Ergänzung nach Nutzerauftrag: ausschließlich Szenentitel in der rechten Übersicht von `16` auf `14.4px * var(--ui-scale)` reduziert. Gewicht 650, Nummern und Seitenangaben mit jeweils `14px * var(--ui-scale)` bleiben erhalten. Gemeinsames CSS für Web/Tauri, keine Änderung an Skript-/PDF-Schrift. Zusätzliche tatsächliche Windows-Produktionsprobe prüft Castingtextdatei, Sprecher-CSV/PDF und bestehende Verwaltung; die vorhandene App-Aufnahme liefert ausgeklappt/eingeklappt, Rollen und Casting. Das sind Prüfungen desselben Gesamtprodukts, keine weitere Produktlinie.

Der neue native Integrationstest verzögert ausschließlich das Absenden eines echten nativen Zeichenauftrags. Danach laufen echter GDI-Dienst, Originalfonts und echte Antwort; keine simulierte Glyphengrafik. Der Weg Schreiben → Story Room → Modell/Hilfe → Skript und ein schneller Projektwechsel werden bei ausstehendem Auftrag geprüft, einschließlich sichtbarer Fläche, Text, Auswahl, Scroll und Undo. Er zählt außerdem Runtime-Worker und native Service-Worker-Registrierungen. Bestehende native Schrift-/Dichte-/PDF-/Takt-/Datei-/18-Projekt-Prüfungen laufen am selben Paket. Sechs Zoomstufen mit unveränderten Grenzen, 125/150 % vorrangig.

Windows-Paket soll `STROMSCRIPT.exe` samt `gdi` und den mitgelieferten Qt-/MSVC-Bibliotheken enthalten. Der Testprozess erhält ausschließlich den Windows-Systempfad; installierte Qt-Werkzeuge dürfen fehlende Paketdateien nicht verdecken. Eine Wiederprüfung reiner Teständerungen kann das eindeutig gepinnte vorhandene Paket mit VERSION-/EXE-SHA256-Prüfung verwenden.

Die gebaute Browserprüfung erfolgt getrennt mit synthetischem Google-Dienst und bestehenden Prüfwegen, ohne Veröffentlichung. Öffentliches Altprogramm wird für die vorhandene Updateprobe ausschließlich gelesen. Reale private Google-Anmeldung oder persönlicher Gerätewechsel sind dadurch nicht nachgewiesen.

## Erhaltene Grenzen

Die auf main dokumentierte Meldung SetThreadDescription am Bürorechner bleibt erhalten. Qt 6.8 setzt Windows 10 ab 1809 beziehungsweise Windows 11 voraus; die konkrete betroffene Sitzung ist nicht bekannt. Die native Anwendung nutzt Microsoft WebView2. Kein automatischer Wechsel auf eine Ersatzschrift und keine neue Legacy-Windows-Forschung. Das ist laut Auftrag kein Hindernis für die Integration; am Arbeitsplatz ist die Webversion vorgesehen, deren Bereitstellung Codex A getrennt betreut.

Persönliche Schriftbildabnahme bleibt offen. Original-Bohemian fehlt weiterhin. Spielzeitkern bleibt unverändert und unkalibriert; Modelle sind optionale Orientierung, keine behauptete Erkennung von Dramaturgie. Frühere fachliche und gestalterische Abnahmen bleiben erhalten. Ausschließlich synthetische Daten für Nachweise und Bilder.


## Erster gemeinsamer Windows-Nachweis (Zwischenstand dce3b79)

[Lauf 50026203320](https://github.com/StromschlagProductions/Stromscript/actions/runs/50026203320), tatsächliche EXE-SHA256 `2E7C09121B9408DA86D938C0165EDEC3996ED433D32D0A6E5D128E9AF2E4A7F0`. Alle sechs Originalpixel-/Bedienstufen einschließlich DPR-Proben bestanden; unabhängige Compositor-Vergleiche melden null unterschiedliche Pixel. Sechs Story-Room-/Modell-/Hilfe-/Projektübergangsfälle bestanden. Maximal ein gleichzeitiger Runtime-Worker, keine Service-Worker-Registrierung oder Controller in Tauri.

Zwölf tatsächliche Bildschirm-/PDF-Fälle bestanden: Formatierung, Farben, Nummern, Unterstreichung, Titelblatt mit Original-Courier/Arial, Classic/Compact und 125/150 %. Maximaler Startabstand 0,01846 pt, Grundlinienabstand 0,10295 pt, beide unter unverändert 0,4 pt; Seitenzahlen einschließlich 19/14-seitiger Testdokumente stimmen überein. Alle elf Dateisicherheits-/DPAPI-OAuth-/Sitzungsfälle bestanden. Nach 18 großen Projekten: 684 DOM-Knoten gegenüber 654 nach dem ersten Dreierblock, unverändert 292 Listener und ein Worker; geschlossene Dokumente nicht inline im dauerhaften Manifest, Wiederöffnung und Inhalt bestätigt.

Start mit frischem Profil: UI nach 7.704 ms, gültige native Ausgabe nach 7.830 ms. Wiederstart mit 224 Seiten einschließlich funktionaler Eingabe/Undo 3.984 ms. CDP-Verbindung enthalten; kein als kalt nachgewiesener OS-Fontcache.

**Keine Leistungsfreigabe dieses Zwischenstands:** Gesamt-P95 der langen Matrix bei 125/150/100/200/50/75 %: 115/136/148/132/130/163 ms. Bei mehreren Stufen zusätzlich Befehle über 300 ms, bei 50/75 % Eingabestau über 600 ms. Beispiele bei 125 %: einzelnes Zeichen 244 ms, Befehl 304 ms. Feste Tippfolge P95 122,5/68,9 ms; warmes Löschen maximal 386,5/365,0 ms, kaltes Löschen 481,5/289,4 ms bei 125/150 %. Eingabe während 224-seitiger PDF funktional richtig einschließlich ursprünglichem Snapshot und Undo/Redo, aber Zeichenmaximum 134,1 ms und Stau 696 ms. Sämtliche negativen Befunde bleiben erhalten; keine Grenzänderung.

Zur gezielten Eingrenzung vergleicht [Prüfbranch integration/performance-control](https://github.com/StromschlagProductions/Stromscript/tree/integration/performance-control) unveränderte gepinnte EXEs von 4d61233 und dce3b79 auf demselben Runner. VERSION und EXE-SHA256 werden geprüft, Matrixreihenfolge wechselt bei 125/150 %, zusätzlich dieselbe feste Tipp-/Löschfolge und PDF-Eingabe. Eine getrennte instrumentierte Spur zählt nicht als Latenzquittung. Das ist eine Kontrolle der konkreten Integrationsabweichung, keine neue Produktlinie. [Lauf 50029667846](https://github.com/StromschlagProductions/Stromscript/actions/runs/50029667846).

Aktueller Programmstand nach der ausdrücklich nachgereichten Szenentitelkorrektur: `6c10e88f09bdd9fd9e9941e5a11de993c5d79a3a`. [Lauf 50029120343](https://github.com/StromschlagProductions/Stromscript/actions/runs/50029120343) baut/prueft diesen Gesamtstand. Die Produktionsänderung gegenüber dce3b79 ist ausschließlich die gemeinsame CSS-Schriftgröße der rechten Szenentitel; zusätzliche Nachweise betreffen echte Windows-Verwaltung und Dateiausgaben. Das vorherige Paket wird nicht als aktuelle Endlieferung ausgegeben.

## Konkrete Nachbesserung des nativen Zeichenkanals in Prüfung

Die Kontrolle auf demselben Runner verletzt Grenzen auch mit der unveränderten Referenz: lange 125/150-%-Matrix P95 89/127 ms gegenüber 103/122 ms in dce3b79; beide Programme verletzen Lösch-/PDF-Grenzen. Das belegt keine alleinige neue Story-Room-Ursache und widerlegt die älteren positiven Messungen nicht. Bei kaltem Löschen liegt das native Zeichnen im Mittel ungefähr bei einer Millisekunde, danach aber die Abholung fertig veröffentlichter Pixel bei beiden Programmen im Mittel rund 68–76 ms später. Die getrennte Spur zeigt keine einzelne neue dokumentweite Analyse als bewiesene Ursache.

Begrenzte Änderung: Derselbe vorhandene geprüfte Read-only-Leser erhält neben Fertigmeldung, Frame und Timer zusätzlich eine Gelegenheit an `keydown`, `keyup` und `beforeinput`. Er wartet niemals auf native Arbeit; er kopiert höchstens die bereits fertig veröffentlichte, identitäts-/sequenzgeprüfte begrenzte Antwort. Keine neue Analyse, Autorenänderung, Cacheaufweichung, Schriftänderung oder Grenzlockerung. Listener werden beim Seitenende entfernt. Eine deterministische Gegenprobe unterdrückt Timer, Frames und Fertigmeldungen, publiziert erst eine falsche und dann die richtige Auftrags-ID: alter Code nimmt die richtige Antwort nicht an (Timeout), neuer Code nimmt exakt die vier Testbytes am Eingabeereignis an und beobachtet die Befehlsquittung weiterhin getrennt. Beide lokalen Transportfälle und Typprüfung bestehen. Synthetischer Kanalbeleg, keine native Schrift-/Leistungsquittung; tatsächlicher neuer Windows-Lauf erforderlich.

Die Produktions-PDF-Probe normalisiert beim unabhängigen Textextrakt nur Zeilenumbrüche/Leerraum, damit ein korrekt umgebrochener Satz nicht als fehlender Inhalt gewertet wird. Die zwölf geometrischen PDF-Vergleiche bleiben davon unberührt.
