# STROMSCRIPT – aktive Web-App

Seit 20.12.2026 einziges Entwicklungs- und Veröffentlichungsziel, einschließlich der über Chrome installierten PWA. Aktueller Produktbranch: `feature/web-workplace-publication`; `main` ist noch älter. Vor neuen Aufgaben [Arbeitsregeln](../AGENTS.md) und [Produktkatalog](../docs/BACKLOG.md) lesen.

Node 24, im Verzeichnis `web/`:

```sh
npm ci
npm run dev
npm run build
npx playwright install --with-deps chromium webkit
npm test
```

Die Route bleibt `/Stromscript/`. Der bestehende Pages-Ablauf veröffentlicht `web/dist`, sichert den vorherigen Stand und prüft das öffentliche Ergebnis. Hosting und Domain bleiben erhalten. Kein Windows-/Qt-/Tauri-Build ist beteiligt.

Seitenansicht und PDF verwenden den vorhandenen A4-Umbruchplan. Schrift, Geometrie, Spielzeitberechnung und Dokumentformat werden durch die Plattformumstellung nicht verändert.

Lokale IndexedDB-Daten hängen an Browser und Ursprung. Browserdaten löschen entfernt lokale Sicherungen, Einstellungen und Schriften. Unabhängige `.stromscript`-Sicherungen behalten. Offline-Neustart per Service Worker benötigt HTTPS oder localhost. Vorhandene optionale Drive-Funktionen bleiben erhalten.

Nur synthetische Daten für Tests; keine privaten Skripte oder Schriften in öffentliche Artefakte. Details: [Web-Prüfablauf](../docs/TESTING.md), [Windows-Archiv](../docs/WEB_ONLY.md).


Seitenübersicht: Vierseiten-Raster neben dem Skriptzoom. Ansicht → Seitenübersicht → Klein/Groß hält die gewünschte Größe als Geräteeinstellung; die Werkzeugleiste enthält dafür nur das Raster-Symbol. Die Checkboxen im rechten Rollenreiter steuern nur die Hervorhebung im vollständigen Skript. Seiten anklicken führt über stabile Blockanker zum Schreiben zurück. Rollen & Besetzung und Unterlagen & Berichte sind einheitliche Hauptarbeitsbereiche; die bestehenden Daten-/Ausgabefunktionen bleiben erhalten. [Bedienung und Nachweise](../docs/SEITENUEBERSICHT.md).
