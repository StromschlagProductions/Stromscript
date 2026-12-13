# STROMSCRIPT Web · 0.1 DEV

Eigenständiger Browsereditor in TypeScript auf Tiptap / ProseMirror. Native Quellen bleiben unverändert. Node 24, `cd web`, `npm ci`, `npm run dev`. Route: `/Stromscript/`. `npm run build` erzeugt eine statische Site in `dist/` einschließlich Offline-Cache und aller vier Courier-Prime-Schnitte samt OFL. Nach erstem vollständigem Laden ist ein Offline-Neustart möglich; HTTPS oder localhost erforderlich.

## Bedienung

Szenentitel schreiben, Enter, Handlung schreiben, Enter, Rolle, Enter, Dialog. Tab wechselt das Element. In einer Rollenzeile übernimmt Tab den angezeigten Namen, Pfeile wählen, Escape verwirft. Enter bestätigt getippte Präfixe unverändert. Strg+1 bis Strg+0 wählen Elemente. Strg+B/I formatieren, Strg+Z und Strg+Umschalt+Z widerrufen bzw. wiederholen. F6 schaltet Szenen, F11 den Fokusmodus. Browser können Funktionstasten abfangen; die Menüs bieten dieselben Befehle. Zwischenablage über Browser-Kurzbefehle. Datei → Exportieren sichert eine unabhängige `.stromscript`-Datei, Datei → Öffnen importiert sie. IndexedDB speichert automatisch. Keine Synchronisation; Browserdaten löschen entfernt lokale Sicherungen.

## Tests

`CHROMIUM_PATH=/usr/bin/chromium npm test -- --project chromium` nutzt den Cloud-Browser. Alternativ `npx playwright install --with-deps chromium webkit`, anschließend `npm test`. Vier Szenarien je Browser: Schreibfluss/Wiederherstellung, Präfix/Typ/Fokus, Datei-Rundlauf mit Umlauten und Formatierung, 1.200 Absätze/Szenennavigation. Produktions-Offlinecheck zusätzlich manuell automatisiert mit Playwright: Service Worker bereit, Netzwerk aus, Reload, schreiben, lokal sichern, erneut laden.

## Format und Grenzen

Desktop-Vertrag `docs/FILE_FORMAT.md`, Version 1, ist implementiert. Ein synthetischer JSON-Rundlauf mit IDs, Fett, Kursiv und weichem Umbruch wird geprüft. Ein direkter Austausch mit dem Windows-Binary ist noch nicht geprüft. Unbekannte Zusatzfelder werden verworfen. Import maximal 20 MB / 100.000 Absätze. Vorhandene private Dateien nur lokal öffnen.

A4-Breite und Druckformat; im Editor derzeit eine durchgehende Papierfläche ohne dynamische Seitentrennung oder Seitenzahlen. Keine Zoomsteuerung im Editor (Browserzoom verfügbar). Große Skripte werden vollständig gerendert, nicht virtualisiert. Keine reale iPad-/Safari-Geräteprüfung bislang. Autocomplete ist eine lokale A/B-Heuristik, keine Sprecherabsichtserkennung. Bei gleichzeitigen Tabs gewinnt die zuletzt geschriebene lokale Sicherung: nur einen Tab pro Skript verwenden. Offline-Updates greifen nach dem Schließen alter Tabs. Keine Cloud-Konten, Telemetrie, KI oder externe Skriptübertragung.

## GitHub Pages

Der separate Workflow `.github/workflows/web-pages.yml` baut und prüft beide Browser vor Deployment von `web/dist`. In Repository Settings → Pages muss Source **GitHub Actions** gewählt sein. Falls GitHub das Environment `github-pages` auf bestimmte Branches beschränkt, `dev/web-0.1` dort zulassen. Keine Änderung anderer Repositorys oder Homepage. Zieladresse: https://stromschlagproductions.github.io/Stromscript/ . Ein vorhandener Link allein bestätigt kein erfolgreiches Deployment.

![Synthetische Schreibansicht](docs/schreibansicht.png)

Cloud-Befund: Das Aktivieren von Pages per API wurde mit HTTP 403 „Resource not accessible by integration“ abgewiesen. Ein Repository-Administrator muss Pages wie oben aktivieren. Der Connector darf Git lesen, diese Pages-Operation ist dennoch nicht freigeschaltet.

Reproduzierbarer Produktions-Offlinecheck: Vorschau auf Port 5174 starten (`npx vite preview --port 5174`), dann `CHROMIUM_PATH=/usr/bin/chromium node scripts/check-offline.mjs`. Er erzeugt die synthetische Aufnahme oben neu.
