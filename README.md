# Verbindlicher Stand ab 20.12.2026 – ausschließlich Web

**Windows-App eingefroren: keine weiteren Windows-Builds oder -Releases.** Aktuelle Web-/PWA-Entwicklung ausschließlich auf [`feature/web-workplace-publication`](https://github.com/StromschlagProductions/Stromscript/tree/feature/web-workplace-publication). Dieser `main` enthält einen älteren Programmstand und darf nicht veröffentlicht werden. Vor neuer Arbeit dort den aktuellen Katalog und `AGENTS.md` lesen. [Plattformentscheidung und Archivstand](docs/WEB_ONLY.md).

Die alten vier Actions-Workflows auf diesem Branch sind unverändert außerhalb des Actions-Verzeichnisses archiviert; aktiv ist hier nur der kurze Plattformschutz. Es werden von `main` weder alte Windows-Pakete noch ein veralteter Webstand veröffentlicht. Der aktuelle Produktbranch behält die Web-Prüf- und Veröffentlichungskette. Keine pauschale Zusammenführung der auseinanderlaufenden Programmstände.

Die folgenden Angaben sind historische Dokumentation; abweichende Windows-Lieferpflichten gelten nicht mehr.

---

# STROMSCRIPT · 0.6.4 DEV

**Entwicklung und neue Aufgaben:** [Produktkatalog / gesammelte Ideen](docs/BACKLOG.md) · [Arbeitsregeln](AGENTS.md) · [Neue Beobachtungen / Issue #6](https://github.com/StromschlagProductions/Stromscript/issues/6). Vor einer neuen Aufgabe den Katalog lesen; enthaltene Ideen sind keine pauschale Implementierungsfreigabe.

Audio Drama Writing Studio von Stromschlag Productions

Ein gemeinsames Produkt mit zwei Implementierungen. Beide bieten eine klassische Schreibfläche, Tastatursteuerung, automatische Nummerierung und lokale Dokumentverarbeitung.

- Desktop für Windows x64 nutzt C++17, Qt 6 Widgets und CMake.
- Web nutzt TypeScript, Tiptap / ProseMirror und Vite. Es bleibt dieselbe Implementierung aus der bisherigen Webentwicklung.
- shared enthält gemeinsame Regeln, Layoutprofile, Symbole und synthetische Referenzdokumente.
- docs enthält Anforderungen, Roadmap, Architektur, Dateiformat und Prüfberichte.
- .github/workflows baut beide Anwendungen von main. Frühere Commits und Releases bleiben erhalten.

[Windows 0.6.4 DEV](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.6.4-DEV/STROMSCRIPT-v0.6.4-DEV-Windows-x64.zip) · [Web](https://larseickstaedt.de/Stromscript/) · [Startanleitung](START.txt) · [Web-Entwicklung](web/README.md)

0.6.4 DEV vereinfacht den Skriptzoom auf ein Dropdown, verringert die Höhe des oberen Bedienbereichs und korrigiert Menüpfade und Szenenvorschläge. Schreibfluss, Cursorstabilität, Speicherung und PDF-Geometrie bleiben erhalten. [Entwicklungsbericht, Prüfungen und Grenzen](docs/ERGEBNIS_064.md). Die persönliche Schreib- und Google-Abnahme steht aus.

Grundlage: 0.6.3 DEV verbessert den Schreibfluss langer Dokumente, erhält die Schreibstelle bei Neupaginierung und verlagert lokale Datenbank-Commits in einen Worker mit atomarem Konfliktschutz. PR- und Releaseprüfungen verwenden gemeinsame unveränderte Latenzgrenzen. 188 Browserfälle,50 Qt-Prüfungen und die zusätzlichen vollständigen Runner-Raster bestanden. Ein lokaler 102-ms-Warteausreißer und die persönliche Schreib-/Google-Abnahme bleiben ausdrücklich dokumentiert. [Bericht und Downloadnachweise](docs/ERGEBNIS_063.md). Die Laufzeitintegration bleibt zurückgestellt.

## Google Drive und Schreibumgebung

Optionaler Drive-Abgleich steht unter Datei bereit. Web meldet über Google Identity Services an; Windows verwendet den Systembrowser mit PKCE und benutzergebunden verschlüsselte Zugangsdaten. Zugriff bleibt beim eingeschränkten `drive.file`-Scope für app-eigene oder ausdrücklich ausgewählte Dateien und Ordner. Seit 0.6 speichert der normale Ablauf direkt am gewählten Hauptziel; der Projekte-Ordner enthält lesbar benannte aktuelle `.stromscript`-Dateien, ältere Fassungen bleiben getrennt zugänglich. Downloads sind zusätzliche Kopien und ändern das Hauptziel nicht. Konto- und Speicherbestätigung werden getrennt angezeigt. Konflikte führen nicht zu einer ungeprüften Überschreibung; lokale Sicherung und Schreiben bleiben unabhängig möglich. Die persönliche Google-Abnahme ist gesondert erforderlich. [Speicherablauf](docs/AUFTRAG_06.md) · [Ergebnis und Grenzen](docs/ERGEBNIS_06.md) · [Bedingte Drive-Aktualisierung 0.6.2](docs/DRIVE_CONDITIONAL_062.md).

Bei der Drive-Ersteinrichtung lässt sich ein STROMSCRIPT-Ordner automatisch anlegen, ein vorhandener Ordner mit Google Picker auswählen oder ein STROMSCRIPT-Unterordner darin erstellen. Änderungen des Standardorts verschieben bestehende Projekte nicht. Die Picker-Konfiguration wird aus dem Actions-Secret beim Build integriert. Auch auf neuen Geräten ist keine manuelle Schlüssel- oder Client-ID-Eingabe nötig. [Technische Einrichtung](docs/GOOGLE_DRIVE_05.md).

Die gemeinsame Werkzeugleiste enthält jetzt auch den Skriptzoom. Der Navigator ist frei bis zur vollständigen Arbeitsfläche skalierbar; die frühere untere Statusleiste ist durch seine kompakte, konfigurierbare Anzeige ersetzt. KADAITCHA funktioniert sofort mit eingebetteter Courier Prime. Bohemian Typewriter ist optional. Absatzausrichtung wird unabhängig von den Profileinzügen gespeichert und gedruckt.

## Schreiben und Gestaltung

0.5 setzt ein kontrolliertes helles Design, größere UI-Schriften und getrennte, dauerhaft gespeicherte Oberflächen- und Skriptskalierung um. Ab 0.6.4 verwendet der Skriptzoom ein Dropdown mit 50/75/100/125/150/200 %. Die Oberflächenskalierung bietet weiterhin Vorgaben, freie Prozentwerte und Schritte von fünf Prozentpunkten. Der visuelle Titelblatt-Editor bietet direkte Mausbearbeitung, proportionale Bildskalierung und benannte Vorlagen. Rollen erhalten sofort ihre Take-Nummer. Formatfarben sind kräftiger; mehrzeilige Fade-In-Effektabsätze werden semantisch aufgeteilt, ohne Text oder Auszeichnungen zu verlieren.


0.5 verwendet eine neutrale kühle Arbeitsfläche, eine helle graue Seitenleiste und dezente Petrol-Akzente. Standardzoom 150 %. Die acht regulären Elemente sind Szene, Atmo, SFX, Musik, Regiehinweis, Rolle, Spielanweisung und Dialog. Szene → Enter → Atmo → Enter → Rolle → Enter → Dialog. Ein leeres Atmo-Element wird mit Enter übersprungen. Tab nach geschriebenem Dialog erzeugt einen neuen Folgeabsatz. Frühere Handlung-, Übergang- und Notizabsätze bleiben erhalten.

CALVARIA setzt Take-Nummern links und rechts. KADAITCHA verwendet die linke Seite. Rollennamen erscheinen fett und schwarz. Die optionale Szenenbesetzung steht linksbündig, blau und ohne Rahmen in Courier Prime 12 pt unter der Szenenüberschrift. Der Navigator nutzt die volle Seitenleiste; Szenen lassen sich samt Inhalt mit einem Undo-Schritt verschieben. Rollen, Casting und Koordination besitzen kompakte Registerkarten. Ein Layoutwechsel ändert keine Skriptinhalte.

[Gemeinsame visuelle Referenz](docs/DESIGN.md) · [Vergleichsaufnahmen](docs/bilder05/) · [Ergebnisbericht](docs/ERGEBNIS_051.md)

## Entwickeln und prüfen

Qt 6.5 oder neuer mit Widgets, PrintSupport, Xml, Network und Test, CMake ab 3.21.

```sh
cmake -S . -B build
cmake --build build --config Release
ctest --test-dir build -C Release --output-on-failure
cd web
npm ci
npm run build
npm test
```

Playwright benötigt Chromium und WebKit. Die Cloud-Befehle und die Prüfung beider Programme stehen in [TESTING.md](docs/TESTING.md).

[Anforderungen](docs/REQUIREMENTS.md) · [Roadmap](docs/ROADMAP.md) · [Architektur](docs/ARCHITECTURE.md) · [Dokumentformat](docs/FILE_FORMAT.md) · [Schreibregeln](docs/EDITOR_BEHAVIOR.md) · [Spielzeitmodell](docs/LIVE_TIMELINE.md)

Qt wird dynamisch unter LGPLv3 eingebunden. Die vier unveränderten Courier-Prime-Schnitte stehen unter SIL OFL 1.1. Die allgemeine Lizenzentscheidung für STROMSCRIPT bleibt dem Inhaber vorbehalten.

0.5 liefert Desktop und Web gemeinsam. Der [Ergebnisbericht](docs/ERGEBNIS_051.md) unterscheidet verfügbare Funktionen und noch offene Feinabstimmung.
