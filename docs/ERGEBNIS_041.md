# STROMSCRIPT 0.4.1 DEV – Editor Refinement

## Tatsächlich umgesetzt

- Kühle neutrale Arbeitsfläche #E8EAEC, weiße Skriptseite, Seitenleiste #F2F4F3 und dezente Werkzeug-/Menüleiste #F5F7F6. Petrol/Grün bleiben aktive Akzente. Der bewusst leicht neutralere Arbeitsflächenwert vermeidet den sichtbaren Grünstich des bisherigen #E7ECEB.
- Klassische kompakte Web-Menüs: genau ein Hauptmenü, Hoverwechsel, Escape, Außenklick ohne Verlust der ursprünglichen Klickfunktion und Schließen nach Auswahl. Windows verwendet die nativen Qt-Menüs.
- Datei → Importieren mit Fade In, Fountain, Final Draft und Klartext in beiden Anwendungen. Fade In liest ZIP/document.xml und wertet die dateieigene Stiltabelle aus. Eigene Projektidentitäten verhindern native UUID-Kollisionen. Unbekannte Stile und originale Quelldaten bleiben erhalten.
- Intelligentes Einfügen mit nativen STROMSCRIPT-Elementen, HTML-Formatierung, Fountain und gewöhnlichen Hörspielzeilen. Strg+Alt+V ist die bewusste Alternative im aktuellen Absatzformat. Der komplette Vorgang ist rückgängig zu machen. Interne Kopien behalten die Semantik auch zwischen Dokumenten und übertragen keine privaten Projekt-/Castingdaten.
- Fountain-Untermenü und Strg+Umschalt+C/V. Der Web-Clipboard-API-Zugriff besitzt bei verweigerter Berechtigung einen manuellen Textfeldweg. Normales Strg+V verwendet das direkte Browserereignis.
- Eigenes Web- und Windows-Kontextmenü mit Ausschneiden/Kopieren/Einfügen, aktuellem Format, Fountain und den acht Skriptformaten. Keine funktionslosen Erweiterungsplatzhalter.
- Kompakte Szenen- und Rollenvorschläge am Cursor; Tab, Pfeile, Escape und Weiterfiltern. Die bisherige Gesprächspartner-Vorauswahl bleibt erhalten.
- B/I/U, Tastenkürzel und Speicherung von Unterstreichen einschließlich Import und Skript-PDF. Alte dreiteilige Textläufe bleiben lesbar.
- Abgeleiteter Besetzungskasten direkt unter der Szene, dünner rechteckiger Rahmen, integriertes blaues „BESETZUNG“, linksbündige große Rollennamen in Courier Prime 12 pt. Umbruch, Ein-/Ausblenden und Höhenreservierung in Editor und PDF. Kein Skriptabsatz, kein Take.
- Kompakter Szenennavigator mit vollständigen fetten Überschriften. Der obere Werkzeugbereich ist vollständig einklappbar; Größe und Einklappzustand bleiben im Web gespeichert. Die native Seitenleiste behält ihre gespeicherten Trennlinien und Einklappung.

Die Dokumentregister, Wiederherstellung, Casting-/Koordinationsdaten, Titelblattgestaltung, Berichte und bisherigen Exporte aus 0.4 bleiben erhalten. Frühere Releases bleiben bestehen.

## Importbelege und ehrliche Grenzen

Die bereitgestellten privaten Forschungsnotizen wurden ausschließlich außerhalb des Repositorys gelesen. Sie sind kein implementierter Importer und ersetzen keine Prüfung der Originaldateien. Im Repository liegen ausschließlich eigens erzeugte synthetische Fade-In-ZIPs/XMLs für Versionsmarken 41, 42 und 50. Sie belegen insbesondere die unterschiedlich belegten Indizes 6/7, umgeordnete Stiltabellen, kollidierende native UUIDs, Fett/Kursiv/Unterstreichen, Titelblatttext, unbekannte Stile und beschädigte Container. Eine synthetische FDX-Datei ergänzt dieselben Kernprüfungen.

**Die drei privaten Originalskripte lagen nicht vor und wurden nicht importiert oder abschließend validiert.** Die echte Kompatibilität ihrer besonderen XML-Varianten bleibt daher offen. Es wird keine vollständige Fade-In-5-Konvertierungskompatibilität behauptet.

Der Editor übernimmt Skriptsemantik und Textauszeichnungen. Originale Fontgrößen, Einzüge, komplexe Titelblattgestaltung und eingebettete Medien werden nicht vollständig in editierbare STROMSCRIPT-Gestaltung rekonstruiert. Titelblatttext wird in Standard-Textfelder übertragen; sehr lange Titellisten werden im letzten Feld zusammengefasst. Das gesamte ursprüngliche Fade-In-Archiv bleibt zusätzlich privat im Projekt erhalten; unbekannte XML-Metadaten bleiben im Original-XML erhalten. Eine aufbewahrte Quelle ist kein zugesicherter verlustfreier Rückexport. Kontrollhinweise nennen unzugeordnete Stile.

Strukturerkennung ist regelbasiert. Mehrdeutige unmarkierte Prosa wird nicht als sichere Drehbuchsemantik ausgegeben. HTML und Klartext werden unterstützt; RTF-spezifische Formatierungen können Browser nicht allgemein bereitstellen. Exakte externe HTML-Layoutgeometrie wird nicht rekonstruiert. Clipboard-API-Berechtigungen und vom Browser reservierte Kürzel bleiben Plattformgrenzen; die Menü-/Textfeldalternativen stehen bereit.

Die Originalschrift Bohemian Typewriter fehlt weiterhin für einen positiven KADAITCHA-Test. Ohne echte Schrift bleibt dieses Profil gesperrt. Der Besetzungskasten selbst benötigt Courier Prime und verwendet in beiden Profilen dieselbe Gestaltung. Vollständige komplexe Browser-/PDF-Umbruchgleichheit, reale Druckertests und die vollständige Windows-DPI-Matrix bleiben gesonderte Praxistests.

„Als Fountain bearbeiten“ wurde als optionale Funktion nicht aufgenommen. Rechtschreibvorschläge, Synonyme, Casting-Beispiele und Kommentare sind keine funktionslosen Menüpunkte. Google Drive, Casting-Aufruf-Generator, Sprachwerkzeuge und Live-Timeline bleiben Roadmap. Die übrigen offenen Punkte des [Berichts 0.4](ERGEBNIS_04.md) gelten weiter.

## Qualitätsprüfung und Bereitstellung

Veröffentlicht ist **STROMSCRIPT 0.4.1 DEV**, Quellstand [f6383e8](https://github.com/StromschlagProductions/Stromscript/commit/f6383e8ba66cbe367dc4230a31fc437aaa83f73d). Dokumentation und Nachweise folgen in einem getrennten Commit ohne Änderung des veröffentlichten Programmcodes. Frühere Releases bleiben erhalten.

- [Öffentliche Web-Version](https://larseickstaedt.de/Stromscript/)
- [Windows-x64-Download](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.4.1-DEV/STROMSCRIPT-v0.4.1-DEV-Windows-x64.zip) – vollständig entpacken und Stromscript.exe starten.
- [Release mit Prüfsumme, PDF und Aufnahmen](https://github.com/StromschlagProductions/Stromscript/releases/tag/v0.4.1-DEV)
- [Web-Lauf 49288860148](https://github.com/StromschlagProductions/Stromscript/actions/runs/49288860148)
- [Windows-Lauf 49289641864](https://github.com/StromschlagProductions/Stromscript/actions/runs/49289641864)

| Prüfung | Ergebnis |
| --- | --- |
| TypeScript/Vite-Produktionsbuild | Erfolgreich |
| Chromium und WebKit | Je 34 Fälle bestanden, insgesamt 68 |
| Qt unter Linux und Windows | 21 Prüfungen bestanden, einschließlich Import, Zwischenablage, Rollenidentität und Vorschlägen |
| Lokaler Browser-Abschluss | 12 gezielte neue Fälle bestanden; zuvor vollständiger Lauf mit 33 Fällen vor der letzten Rollenidentitätskorrektur |
| Produktions-Offlinecheck | Neustart, Schreiben, Wiederherstellung und PDF-Ausgabe erfolgreich |
| Öffentliche Web-Seite | HTTP 200, Titel 0.4.1 DEV, ausgelieferte JavaScript-Datei entspricht exakt dem Build |
| Tatsächliches Web-Layout | Arbeitsfläche #E8EAEC, Seitenleiste #F2F4F3, Werkzeugleiste 42 px, zwei Besetzungskästen, Unterstreichen und Menüwechsel nachgewiesen |
| Windows-Paket | Entpackter Start mit bereinigtem PATH erfolgreich; nach Download SHA256 und CRC sämtlicher 36 ZIP-Einträge geprüft |
| Windows-PDF | Courier Prime Regular/Bold/Italic eingebettet, Unicode-Zuordnung und Textextraktion geprüft; Besetzungskasten visuell kontrolliert |

Der Live-Nachweis entstand am **14.12.2026 um 12:46:38 UTC** direkt unter der öffentlichen Adresse. Er enthält keine JavaScript-Seitenfehler und bestätigt `/Stromscript/assets/index-BQbkDEaf.js`. Die öffentliche Prüfung lief auf dem GitHub-Runner; dessen heruntergeladene Live-Aufnahme wurde visuell geprüft. Erst danach wurde der Windows-Workflow gestartet. Die native Windows-Aufnahme wurde separat kontrolliert. Alle öffentlichen Aufnahmen und Testdateien sind synthetisch.

[Web-Live-Aufnahme](bilder041/Web-Live.png) · [Maschinenlesbarer Live-Nachweis](bilder041/Web-Live.json) · [Tatsächliche Windows-Aufnahme](bilder041/Desktop-Windows.png)

Zwei vorbereitende Web-Läufe wurden vor der Veröffentlichung abgebrochen, um die ausdrücklich synthetischen Importcontainer in Git aufzunehmen beziehungsweise die letzte Rollenidentitätskorrektur einzuschließen. Die genannten erfolgreichen Abschlussläufe beziehen sich auf denselben finalen Quellstand.

SHA256 des veröffentlichten ZIP:

```text
1041c3e7fc43fe2b8f2b55322087a7523d362fdc40b95b1074cd3bff0c640ea5
```

Die oben benannten offenen Originaldatei-, Schrift-, Drucker- und DPI-Prüfungen bleiben ausdrücklich offen. Automatisierte Tests und Sichtkontrollen ersetzen keine gestalterische Freigabe durch den Hauptanwender.
