# Story Room · Anschluss an PR #17

Verbindliche Grundlage: [TIMELINE_HILFE.md auf c84df83](https://github.com/StromschlagProductions/Stromscript/blob/c84df8359da0ad440e3c60418ade65d6a77a8b27/docs/TIMELINE_HILFE.md).
Umsetzung auf dem bestehenden integrierten Branch `feature/narrative-timeline-overlays`,
[PR #17](https://github.com/StromschlagProductions/Stromscript/pull/17).
**Programmstand: `398ced1cb6ac6942b9f54c4d1f3f05063de2069e`.**
Die späteren Berichts-/Bildcommits ändern diesen Programmcode nicht.

## Bedienung

- **Story Room direkt unter Skript** öffnet sofort die vorhandene Timeline. Die
  sichtbare Reihenfolge und die Tastaturreihenfolge lauten Skript, Story Room,
  Rollen und Besetzung, Casting und Bewerber, Sprecherkoordination, Castingtexte,
  Unterlagen und Berichte. IDs bleiben 0/6/1/2/3/4/5; die bisherigen fachlichen
  Zuordnungen bleiben bestehen.
- **01, 02, …, 09, 10, …, 100** in Balken, Tabelle, Kurzinfos, zugänglichen Namen und
  ausgewählten Szenendetails. Ein Vorspann erhält keine Nummer und verschiebt die
  erste echte Szene nicht. Unbenannte Szenen heißen „01. Szene ohne Titel“ usw.
  Absatz-/Szenen-IDs und gespeicherter Manuskriptinhalt bleiben unverändert.
- **Geschätzte Spielzeit · 3 Min. 07 Sek.** ist das Format, kein Festwert. Die
  Kopfzeile verwendet den aktuellen Schätzwert; die Tabelle zeigt Minuten:Sekunden.
  Null Sekunden bleiben null. Fehlende Daten erscheinen als nicht verfügbar/—.
  Offene oder begrenzte Rechenwerte stehen nur unter „Details zur Spielzeit“ bzw.
  „Berechnungsdetails zur Szene“. Beginn/Ende werden dort als Positionen, nicht als
  Szenendauer bezeichnet. Keine Modellspanne oder offene Obergrenze in jeder Zelle.
- **? Hilfe** ist ein kleiner Tastaturbutton mit `aria-expanded` und `aria-controls`.
  Er öffnet/schließt die Hilfe innerhalb der Ansicht. Der vollständige bereitgestellte
  Oberflächentext stammt direkt aus der versionierten Auftragsdatei; Auftrag und
  Fertigstellungsanweisungen erscheinen nicht im Produkt. Kein Laufzeit-Webabruf.
  Bei jeder neuen Öffnung bleibt die Hilfe zugeklappt.
- **Ruhige Übersicht:** keine zweite Szenenzählung, kein dauerhafter Statistikabsatz,
  keine große Modell-Erklärungskarte. Ohne Modell ist nur die Modellwahl sichtbar.
  Mit Modell ist die Zeitbasis knapp sichtbar; das Zielzeitfeld erscheint nur bei
  Zielspielzeit. Weitere Optionen, Erklärungen, Quellen und eigene Schemata sind
  auf Wunsch aufklappbar. Modellbänder sind gegenüber den Szenen zurückhaltender
  gefärbt und mit „Orientierung“ benannt.

Alle fünf Modelle, eigene Schemata, Sichtbarkeit, Ziel/Ist/keine Zeitbasis, gemeinsame
Achse, Szenenwahl, Rechenspannen und bestehende Produktionsbereiche bleiben erhalten.
Ansichtspräferenzen verwenden weiter `Entry.view.narrativeTimeline`; Hilfe und
Aufklappzustände erzeugen keine Manuskript-/Undo-Änderung. Zeitkern, Workerbedarf,
Unsicherheitsmodell, Projektformat, Speicherwege, PDF, Papier, Skriptfont, GDI und
Navigationsanimation wurden nicht umgebaut. Im Runtime-Host wurde ausschließlich
der nummernfreie Ersatzname unbenannter Szenen korrigiert.

## Eigenständig geprüft

Ausschließlich synthetische Daten, einschließlich `shared/fixtures/studio-v1.json`.
Keine manuellen Prüfaufträge an den Anwender.

| Prüfung | Ergebnis |
| --- | --- |
| TypeScript/Vite/Offline-Bundle | lokal bestanden; bekannte Hinweise zu Font-URLs/JSON-Importattributen/Chunkgröße bleiben separat |
| Vollständige lokale Chromium-Suite | 238 bestanden, 52 vorgesehene Plattform-/Diagnosefälle übersprungen; synthetische CI-Drive-Konfiguration. [Testausgabe](story-room-checks/chromium-398ced1.txt) |
| Gezielte gemeinsame Chromiumfälle: Story Room, Modelle, Timeline, Runtimehost, Werkstatt | 35 bestanden, zwei historische opt-in Aufnahmeroutinen übersprungen; neue Aufnahmen tatsächlich ausgeführt |
| Hilfetext und Zeilenenden | Unix LF, Windows CRLF und CR, vollständiger Hilfebereich und Ausschluss von Entwicklerauftrag geprüft |
| Gebautes Offline-Paket | 2/2 bestanden auf 398ced1; Erstnutzung der lokalen Hilfe/Modelle bei getrenntem Netzwerk, Schreiben, Neuladen, Undo und PDF |
| Vollständige Browser-/Bestands-CI | [49993893812](https://github.com/StromschlagProductions/Stromscript/actions/runs/49993893812), WebKit-Navigationsvorprüfung in beiden Versuchen fehlgeschlagen; vollständige Browsersuite dadurch nicht gestartet. Beide Web-Schreibmatrizen und Qt-Prüfung bestanden |
| Gebaute Windows-/WebView2-App und PDF-Vergleich | [49993889316](https://github.com/StromschlagProductions/Stromscript/actions/runs/49993889316), vollständig bestanden |

Die gezielten Fälle bedienen die Oberfläche: direkte Öffnung mit Pfeiltasten/Enter,
korrekte Reihenfolge bei stabilen IDs, Hilfe an/aus per Enter/Leertaste, vollständiger
Hilfetext, Ausgangszustand nach Wiedereintritt, Options-/Zielzeit-Sichtbarkeit,
gespeicherte Wahl nach Neuladen, alle Modelle und eigene Schemata, tatsächlich
markierter Skripttext, Undo/Redo, Schriftmaßstab und vertikaler Scrollzustand.
Die Nummerierungsprobe vergleicht Timeline und echten Skriptnavigator jeweils mit
und ohne Vorspann bis Szene 100. Berechnungswerte bleiben unverändert.

Bei der Prüfung des unter Windows gebauten Zwischenstands fiel die CRLF-Umwandlung
der Markdown-Datei auf. Die erste Abschnittserkennung erwartete LF. Die endgültige
Fassung normalisiert Zeilenenden vor dem Lesen, ohne den gelieferten Text zu ändern.
Eine beschädigte Hilferessource blockiert außerdem nicht den Editor; sie meldet den
Fehler nur in der Hilfe. Der konkrete Fehler wurde vor der Lieferung behoben und
mit Variantenprüfung abgesichert. Vorläufige CI-Läufe wurden durch den korrigierten
Stand ersetzt; ihre Builds werden nicht als aktuelle Downloads angeboten.


Der Windows-Lauf prüfte 46 Rustfälle, 10 native Datei-/Anmelde-Konfigurationsfälle,
fünf gemeinsame Story-Room-/Modellfälle, die Navigationsoberfläche, drei
bestehende Schärfe-/Geometrieproben, gleichzeitige PDF-Ausgabe mit Eingabe/Undo und
sechs Sitzungsrunden mit 18 großen Dokumenten einschließlich erneutem Öffnen. Die
Oberflächenfälle liefen gegen die gebaute EXE über WebView2, nicht im Web-Ersatz;
zwei der fünf Fälle prüfen Hilfetext und Zeit-/Nummernformatierung ohne Oberfläche.
Der unabhängige PDF-Vergleich bestätigt 19/19 Seiten, 2167/2167 Wörter, identische
Text-/Seitenzuordnung, eingebettete Schriften und maximal **0,000 pt** Wortverschiebung.
[PDF-Nachweis](https://github.com/StromschlagProductions/Stromscript/actions/runs/49993889316/artifacts/17088193395).

Die unveränderten Schreiblatenzgrenzen bestehen in der vollständigen Windows-Folge:

| Zoom | P95 Zeichen bis Bild, ms | Ergebnis |
| --- | ---: | --- |
| 150 % (32 Zeichen, vier Fälle) | 40 | bestanden |
| 125 % | 60 | bestanden |
| 100 % | 54 | bestanden |
| 200 % | 46 | bestanden |
| 50 % | 119 | bestanden |
| 75 % | 52 | bestanden |

Die Zusatzzoomfälle verwenden jeweils acht Zeichen, 224 Seiten, Seitenansicht,
1920 × 1080 und die mittlere Textstelle. Alle weiteren Grenzen einschließlich
Eingabestau, Blockaden und Undo/Redo bestehen ebenfalls. Insbesondere 119 ms bei
50 % liegt knapp unter 120 ms; dieser Lauf ist kein Beleg für eine allgemeine
Behebung früherer Ausreißer. Es wurden weder Grenzen noch Animation/Schrift geändert.
[Dauerhaft mitgeführte Originalmesswerte](story-room-checks/windows-398ced1.json).
[Ungekürzte Windows-Diagnose und Messdateien](https://github.com/StromschlagProductions/Stromscript/actions/runs/49993889316/artifacts/17089810766).


**Grenze des allgemeinen Browsernachweises:** Der unveränderte Test
`brand-navigation.spec.ts:79` verlangt mehr als acht unterschiedliche während der
Navigationsanimation erfasste RAF-Positionen. WebKit erfasste im ersten Versuch bei
125/150 % nur 0/7, im zweiten 1/8. Die Vorprüfung meldet deshalb zwei Fehler und
blockiert im vorhandenen Workflow den anschließenden gesamten Chromium-/WebKit-Lauf.
Kalter Dokumentwechsel, schmale Menüs, gebautes Offlinepaket, Ressourcenlauf und
PDF-Eingabeprüfung bestanden in beiden CI-Versuchen. Animation, Testschwelle und
Produkt-Schriftcode sind gegenüber der Menügrundlage unverändert. Ein vollständiger
aktueller WebKit-Funktionserfolg wird nicht behauptet. Der Vergleichslauf derselben
unveränderten Prüfung auf der Menügrundlage `1dd4741`,
[49996322654](https://github.com/StromschlagProductions/Stromscript/actions/runs/49996322654),
scheitert an denselben beiden Stellen mit **0/7** Positionen. Damit ist dieser
konkrete CI-Befund auch ohne Timeline-/Story-Room-Änderungen reproduziert.
Die Ergebnisse werden als technische Grenze dokumentiert; daraus entsteht kein
zusätzlicher Prüfauftrag an den Anwender.

## Echte Aufnahmen

Gleicher synthetischer Fixture-Stand, CALVARIA Classic, 150 % Skriptzoom. Breite
Ansichten 1600 × 1000, schmale Inhaltsansichten 420 × 800. Diagramm und Tabelle
scrollen im engen Fenster lokal, nicht als zusätzliche Liste in der Navigation.

| Ansicht | Browser | Windows/WebView2 |
| --- | --- | --- |
| Ohne Modell, breit | [Bild](story-room-shots/Story-Room-Ohne-Modell-Breit-chromium.png) | [Bild](story-room-shots/Story-Room-Ohne-Modell-Breit-Windows.png) |
| Mit Modell, breit | [Bild](story-room-shots/Story-Room-Mit-Modell-Breit-chromium.png) | [Bild](story-room-shots/Story-Room-Mit-Modell-Breit-Windows.png) |
| Ohne Modell, schmal | [Bild](story-room-shots/Story-Room-Ohne-Modell-Schmal-chromium.png) | [Bild](story-room-shots/Story-Room-Ohne-Modell-Schmal-Windows.png) |
| Mit Modell, schmal | [Bild](story-room-shots/Story-Room-Mit-Modell-Schmal-chromium.png) | [Bild](story-room-shots/Story-Room-Mit-Modell-Schmal-Windows.png) |
| Hilfe geöffnet | [Bild](story-room-shots/Story-Room-Hilfe-chromium.png) | [Bild](story-room-shots/Story-Room-Hilfe-Windows.png) |

Die Browser- und Windowsaufnahmen wurden geöffnet und visuell kontrolliert. Die
Windowsaufnahmen stammen aus der tatsächlich gebauten Anwendung, nicht aus einem
Ersatztransport oder Mock-up. Plattformabhängige Schriftglättung bleibt eine eigene
Frage des laufenden Schriftauftrags und wird hier nicht als korrigiert ausgegeben.

## Lieferung und Abgrenzung

[Windows-Paket herunterladen](https://github.com/StromschlagProductions/Stromscript/actions/runs/49993889316/artifacts/17089006588)
(Artefakt `STROMSCRIPT-Tauri-Testversion-Windows`, Aufbewahrung 14 Tage).
EXE: **STROMSCRIPT-Desktop-Prototyp.exe**. VERSION.txt nennt für Build und Workflow
übereinstimmend `398ced1cb6ac6942b9f54c4d1f3f05063de2069e`.
Das heruntergeladene ZIP wurde vollständig gelesen, die CRC-Prüfung bestand. Die
EXE-Prüfsumme stimmt mit SHA256.txt überein:

```text
8ea0ff796f3fb92778f3dab42fee67baf582c1b23cd4e201ccd8f93c473873df
```

[Originale Windows-Aufnahmen als ZIP](https://github.com/StromschlagProductions/Stromscript/actions/runs/49993889316/artifacts/17089150594).

Das Windows-Paket enthält den aktualisierten Story-Room-Feature-Stand von PR #17 auf der vereinbarten Menügrundlage; der laufende
B17-/GDI-Schriftumbau ist nicht enthalten. Kein Merge, Release oder Deployment.

Frühere Windows-Schreiblatenzausreißer und die dazu ausgeführten Kontrollmessungen
bleiben im [ursprünglichen Integrationsbericht](NARRATIVE_TIMELINE_RESULT.md) erhalten.

Katalogbezug **I01 / I08 / I19**, gezielt aktualisiert. Der ältere Integrationsbericht
bleibt als Nachweis seines damaligen Programmstands erhalten; dieser Bericht
beschreibt den neuen Bedienstand.
