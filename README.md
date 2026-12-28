# STROMSCRIPT · Web-App

Audio Drama Writing Studio von Stromschlag Productions.

**Seit dem 20.12.2026 wird ausschließlich die Web-App weiterentwickelt und veröffentlicht.** Die über Chrome installierte App ist dieselbe Web-App. Die native Windows-App ist eingefroren; es gibt keine neuen Windows-Builds oder -Releases.

[Web-App öffnen](https://larseickstaedt.de/Stromscript/) · [Programmhilfe (Quelltexte)](docs/hilfe/) · [Arbeitsregeln](AGENTS.md) · [Produktkatalog](docs/BACKLOG.md) · [Web-/Archiventscheidung](docs/WEB_ONLY.md) · [Prüfablauf](docs/TESTING.md)

## Aktuelle Entwicklungsgrundlage

`feature/web-workplace-publication` enthält den veröffentlichten Stand **V1.8** ([Katalog](docs/BACKLOG.md), [Lieferbericht V1.8](docs/RESULT_V18_WEB.md)). Vor einer Aufgabe dessen aktuellen Remote-Head und Katalog lesen. `main` ist nur Startseite und Archiv eines älteren Programmstands; nicht daraus veröffentlichen und keine neueren Funktionen durch einen Rücksprung verlieren.

The Archives 1.0.0 ist als freiwillige eigenständige WASM-Erweiterung über **Werkzeuge → Erweiterungen …** installierbar. Welten, Einträge und Originalmaterialien bleiben unabhängig von Skripten lokal/offline verfügbar; optionaler privater Drive-Abgleich und vollständige Sicherung gehören dazu. [Bedienung](docs/hilfe/19-the-archives.md) · [API 1 und 2](docs/plugins/README.md).

Der Anwender hat Solo/Mute und die dunkle Chrome-App-Titelleiste praktisch bestätigt. Die Druckabnahme des Gelbtons bleibt offen. Bericht: [Rollen-Solo](docs/RESULT_20261220_ROLLEN_SOLO.md).

## Entwickeln

Node 24. Im Verzeichnis `web/`:

```sh
npm ci
npm run dev
npm run build
npx playwright install --with-deps chromium webkit
npm test
```

TypeScript, Tiptap/ProseMirror und Vite bilden die Anwendung. `shared/` enthält weiterhin die benötigten Fachmodule, Regeln und synthetischen Testdokumente. Offline-Arbeit, lokale Dokumente, optionale Drive-Anbindung, Schreibfluss und PDF-Ausgabe bleiben erhalten. Skripte und lokale Schriften gehören nicht in öffentliche Testartefakte.

Chromium und WebKit bleiben Prüfziele für PC und iPad. Die Web-Veröffentlichung benötigt keine Windows-Anwendung mehr. Details und Konfigurationsvoraussetzungen stehen in [TESTING.md](docs/TESTING.md).

## Eingefrorene Windows-App

Letztes Release: [v0.6.4-DEV-common-display-b5377f31](https://github.com/StromschlagProductions/Stromscript/releases/tag/v0.6.4-DEV-common-display-b5377f31). Quellstand `b5377f31beeb38cada3d0b2e85f36f325e242d92`. Bestehende ZIP, Prüfsummen, Tags und Quellcode bleiben als Archiv erhalten. Tauri-/Qt-Code wird nicht weiterentwickelt oder als Voraussetzung einer Web-Lieferung gebaut.

Die bisherigen einmaligen Prüf- und Windows-Veröffentlichungsabläufe liegen unverändert unter `ci/archive/windows-20261220/workflows/` außerhalb von GitHub Actions. Frühere Dokumentation bleibt unter `docs/archive/windows-20261220/` und in der Git-Historie erhalten. Historische Desktopbeschreibungen sind keine aktuellen Entwicklungsaufträge.

[Dokumentformat](docs/FILE_FORMAT.md) · [Schreibregeln](docs/EDITOR_BEHAVIOR.md) · [Architektur](docs/ARCHITECTURE.md) · [Planung](docs/ROADMAP.md)

Die Lizenzen enthaltener Komponenten und Schriften bleiben unverändert; eine allgemeine Projektlizenz wird damit nicht neu festgelegt.
