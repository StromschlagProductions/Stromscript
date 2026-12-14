# STROMSCRIPT · 0.4.4 DEV
Audio Drama Writing Studio von Stromschlag Productions

Ein gemeinsames Produkt mit zwei Implementierungen. Beide bieten eine klassische Schreibfläche, Tastatursteuerung, automatische Nummerierung und lokale Dokumentverarbeitung.

- Desktop für Windows x64 nutzt C++17, Qt 6 Widgets und CMake.
- Web nutzt TypeScript, Tiptap / ProseMirror und Vite. Es bleibt dieselbe Implementierung aus der bisherigen Webentwicklung.
- shared enthält gemeinsame Regeln, Layoutprofile, Symbole und synthetische Referenzdokumente.
- docs enthält Anforderungen, Roadmap, Architektur, Dateiformat und Prüfberichte.
- .github/workflows baut beide Anwendungen von main. Frühere Commits und Releases bleiben erhalten.

[Windows 0.4.4 DEV](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.4.4-DEV.3/STROMSCRIPT-v0.4.4-DEV.3-Windows-x64.zip) · [Web](https://larseickstaedt.de/Stromscript/) · [Startanleitung](START.txt) · [Web-Entwicklung](web/README.md)

## Schreiben und Gestaltung

0.4.4 setzt ein kontrolliertes helles Design, größere UI-Schriften und getrennte, dauerhaft gespeicherte Oberflächen- und Skriptskalierung um. Beide bieten Vorgaben, freie Prozentwerte und Schritte von fünf Prozentpunkten. Der visuelle Titelblatt-Editor bietet direkte Mausbearbeitung, proportionale Bildskalierung und benannte Vorlagen. Rollen erhalten sofort ihre Take-Nummer. Formatfarben sind kräftiger; mehrzeilige Fade-In-Effektabsätze werden semantisch aufgeteilt, ohne Text oder Auszeichnungen zu verlieren.


0.4.4 verwendet eine neutrale kühle Arbeitsfläche, eine helle graue Seitenleiste und dezente Petrol-Akzente. Standardzoom 150 %. Die acht regulären Elemente sind Szene, Atmo, SFX, Musik, Regiehinweis, Rolle, Spielanweisung und Dialog. Szene → Enter → Atmo → Enter → Rolle → Enter → Dialog. Ein leeres Atmo-Element wird mit Enter übersprungen. Tab nach geschriebenem Dialog erzeugt einen neuen Folgeabsatz. Frühere Handlung-, Übergang- und Notizabsätze bleiben erhalten.

CALVARIA setzt Take-Nummern links und rechts. KADAITCHA verwendet die linke Seite. Rollennamen erscheinen fett und schwarz. Die optionale Szenenbesetzung steht linksbündig, blau und ohne Rahmen in Courier Prime 12 pt unter der Szenenüberschrift. Der Navigator nutzt die volle Seitenleiste; Szenen lassen sich samt Inhalt mit einem Undo-Schritt verschieben. Rollen, Casting und Koordination besitzen kompakte Registerkarten. Ein Layoutwechsel ändert keine Skriptinhalte.

[Gemeinsame visuelle Referenz](docs/DESIGN.md) · [Vergleichsaufnahmen](docs/bilder044/) · [Ergebnisbericht](docs/ERGEBNIS_044.md)

## Entwickeln und prüfen

Qt 6.5 oder neuer mit Widgets, PrintSupport und Test, CMake ab 3.21.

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

0.4 priorisiert die Web-Version. Der [Ergebnisbericht](docs/ERGEBNIS_044.md) unterscheidet verfügbare Funktionen und noch offene Feinabstimmung.
