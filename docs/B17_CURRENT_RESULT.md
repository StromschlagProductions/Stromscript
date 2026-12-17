# B17 – aktueller benutzbarer Windows-Vergleichsstand

Programm **4d612336c4585d9aa48d8f89cb40dea87dd07b01**, Branch `feature/b17-native-surface`, [Draft-PR #15](https://github.com/StromschlagProductions/Stromscript/pull/15). Die aktuelle gemeinsame Oberfläche bleibt erhalten. Kein Merge, Release oder Austausch der öffentlichen Web-App. Die vorherige Arbeitsversion b826f34 bleibt erhalten.

**Ergebnis:** Der tatsächlich gebaute Windows-Stand besteht die gezielte technische B17-Qualifikation bei 125/150 %, einschließlich anhaltender Eingabe und paralleler PDF-Ausgabe. Persönliche Schriftbildabnahme und zusätzliche Zoomprüfung sind getrennt offen; keine vollständige Produktfreigabe.

[Startbares Windows-Paket 4d61233](https://github.com/StromschlagProductions/Stromscript/actions/runs/49984511894/artifacts/17084915629). ZIP entpacken und `STROMSCRIPT-B17-Experiment.exe` zusammen mit seinem unveränderten Unterordner `gdi` starten. Originalfonts und benötigte Qt-Bibliotheken sind enthalten; keine zusätzliche Courier-Installation oder Dateiauswahl. `VERSION.txt` nennt den vollständigen Programmcommit. ZIP SHA256 `78345f40d332c9877efab6b0688fa8d77096cbf8a7cb6e16097b3b412c04595e`.

## Was geändert wurde

Der gebündelte Qt-/GDI-Dienst ist ausschließlich ein Zeichenweg. Dokument, Auswahl, Textbearbeitung, Undo, Speicherung, Drive und Spielzeit bleiben in der gemeinsamen Anwendung. Es gibt keinen zweiten Qt-Produkteditor.

Sichtbare Zeilenlayouts und Raster werden begrenzt wiederverwendet. Änderungen kompilieren betroffene Bereiche; kein normales Vollbild-PNG/Base64 pro Taste. Ein nur lesbarer, anonymer WebView2-Puffer überträgt begrenzte verlustfreie Originalpixel. Native Fertigmeldungen sind an Auftrag und Fenstergeneration gebunden. Höchstens ein nativer Austausch gleichzeitig, keine Befehlswarteschlange pro Taste, Fehler-/Timeoutschutz bleibt erhalten.

Eine laufende Projektion behält ihre Autorenrevision und ihre Geometrie. Weitere Eingabe wird zusammengefasst, anschließend wird die neueste Revision kompiliert. Die bereits vorhandene eine Displayfläche bleibt bis zum nächsten vollständigen Stand erhalten; Pixel und Positionen unterschiedlicher Revisionen werden nicht vorzeitig vermischt. Reine Bewegung folgt dem Papier ohne Glyphenskalierung. Ein verfügbares Zeichenintervall benötigt keinen zusätzlichen Warteframe. Die Änderungen betreffen weder Dateiformat noch Undo-Gruppierung.

## Tatsächlicher Nachweis dieses Programms

[Windows-Lauf 49984511894](https://github.com/StromschlagProductions/Stromscript/actions/runs/49984511894), Windows 2022 / WebView2 131; synthetische Dokumente, unter anderem 224 Seiten. Alle vorhandenen Leistungsgrenzen unverändert.

| Prüfung | 125 % | 150 % | Unveränderte Grenze |
|---|---:|---:|---:|
| Lange Matrix, P95 je Zeichen, je 32 Zeichen | 84 ms | 119 ms | 120 ms |
| Feste längere Tippfolge, P95 | 60,4 ms | 46,9 ms | 120 ms |
| Feste Tippfolge, größtes Zeichen | 94,7 ms | 54,5 ms | 200 ms |
| Warme 20-ms-Löschwiederholung, größter Paint | 151,6 ms | 145,3 ms | 300 ms |
| Kalte 20-ms-Löschwiederholung vorhandenen Importtexts | 160,1 ms | 112,1 ms | 300 ms |

Die kontrollierte Folge sendet echte Tastaturereignisse auf festen Hostfristen und wartet nicht nach jeder Taste auf die Grafik. Controllerkadenz, tatsächlicher Text und Auswahl werden unabhängig geprüft. Jede Zoomfolge enthält 240 Ereignisse, davon 158 Wiederholungsereignisse. Quittiert wird die tatsächlich dargestellte Autorenrevision plus zwei Browserframes. Ein angehaltener Antwort-/Absatzwechseltest kontrolliert die Pixel nochmals nach tatsächlichen Browserframes; ein bloßes Eintreffen des Puffers genügt nicht.

Parallele große PDF-Ausgabe: größter Zeichenpaint **93,6 ms**, Stau **509 ms** unter 600 ms, Undo/Redo **90/79 ms**; richtiger ursprünglicher PDF-Snapshot, spätere Eingabe wird nicht versehentlich exportiert. Alle Eingabe-/Befehls-/Blockadegrenzen der langen Matrix bestehen ebenfalls.

Drei tatsächliche Schrift-/Bedienungs-/Dichte-/Startfälle bestehen: Schreiben, Cursor, Auswahl, Zwischenablage, Enter/Tab, Undo/Redo, Scrollen und Projektwechsel. Die vier unveränderten originalen Courier-Prime-Schnitte und echte 12 pt bleiben erhalten; Szenenunterstreichung, erzeugte Schrift und B18-Compact-Takeziffern werden mitgezeichnet. Physische Bitmap-/Framebuffervergleiche gegen die native Ausgabe melden **null abweichende Pixel**, einschließlich 125/150 % Geräteskalierung. Keine künstliche Verdickung, Ersatzschrift oder neue Papier-Compositing-Regel.

Zwölf unabhängige aktuelle Bildschirm-/PDF-Geometriefälle bestehen: gleicher Dokumentstand, Originalfonts und Schnitte, Einzüge, Grundlinien, Umbrüche, Farben, Nummern und Unterstreichung. PDF bleibt durchsuchbarer Text mit eingebetteten Originalfonts. Nachweise und echte App-Aufnahmen liegen im Evidence-Artefakt desselben Laufs; die 150-%-Formatansicht wurde auch im Chat gezeigt.

Alle **elf** nativen Datei-/OAuth-Konfigurations-/18-Projekt-Sitzungsfälle bestehen. Lokaler Produktionsbuild und **18** gezielte Kanal-/Versions-/Framebuffer-/Schreibschutzprüfungen bestehen. Bereichswechsel während angehaltener Antwort erhält Text, Auswahl, Scroll und Undo; native Schrift liegt nicht über der Rollenverwaltung.

Startzeit separat: frisches Profil **6.319 ms** bis zu gültiger nativer Ausgabe, davon UI nach 6.193 ms; Wiederanlauf mit 224 Seiten **4.500 ms** einschließlich funktionaler Eingabe/Undo. Diese Werte enthalten den CDP-Verbindungsaufwand. Der OS-Fontcache wurde nicht als kalt nachgewiesen.

## Offene Abnahmen und Prüfgrenzen

- Zusätzliche 100/200/50/75-%-Prüfung wird am exakt gleichen Paket ausgeführt; Ergebnis folgt separat, kein neuer Programmbau. Optionen und Grenzen bleiben erhalten.
- Persönlicher Vergleich am Arbeitsplatz des Anwenders bleibt offen. Der native technische Rastervergleich ersetzt keine Monitor-/Treiber-/ClearType-Abnahme und keine vollständige Produktfreigabe.
- Original-Bohemian-Datei fehlt weiterhin; sie wird nicht erfunden oder durch diesen Courier-Auftrag stillschweigend ersetzt. Die Courier-Korrektur benötigt sie nicht.
- Normales Web verwendet weiterhin seinen Browser-Zeichenweg; Windows-GDI ist der Plattformdienst derselben Anwendung. Die separaten Web-125/150-%-Schreibmatrizen und unveränderte Qt-Referenz bestehen. Die breite aktuelle Browserprüfung enthält einen Fehler im separaten WebKit-Navigationsschritt; vollständige Logauswertung steht noch aus. Keine Menüreparatur als Nebenarbeit und keine pauschale Behauptung einer vollständig grünen Produktprüfung.
- 224 synthetische Seiten und die vorhandenen Sitzungsfälle sind begrenzte Stichproben. Frühere Qt-284-Seiten-Werte qualifizieren diese Integration ausdrücklich nicht. Keine Zusicherung identischen Reaktionsgefühls auf jeder Hardware.
- B14, B15, B16, frühere Oberflächenabnahmen und übrige Backloganforderungen bleiben getrennt erhalten. Die echte Google-Anmeldung wurde hier nicht mit persönlichen Zugangsdaten erneut ausgeführt; geschützt konfigurierte native Abläufe sind Bestandteil der bestandenen Regressionstests.

Die vollständige Folge einschließlich fehlgeschlagener Ansätze, verworfener Diagnosevarianten und konkreter struktureller Ursachen steht in [B17_LINE_PIPELINE.md](B17_LINE_PIPELINE.md). Der historische Ganzbildversuch bleibt in [B17_INTEGRATION_RESULT.md](B17_INTEGRATION_RESULT.md) dokumentiert.
