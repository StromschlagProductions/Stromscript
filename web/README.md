# STROMSCRIPT Web · 0.2 DEV

Eigenständiger Offline-Hörspieleditor mit TypeScript / Tiptap / ProseMirror. Native Quellen bleiben unverändert. Weiterentwicklung auf dem bereits für Pages freigegebenen Branch `dev/web-0.1`. Node 24, `cd web`, `npm ci`, `npm run dev`. Route `/Stromscript/`. `npm run build` erzeugt die statische Site mit Offline-Cache in `dist/`.

## Schreiben

Szene → Enter → Handlung → Enter → Rolle → Enter → Dialog. Tab wechselt das Element; bei Rollenvorschlägen übernimmt Tab den angezeigten Namen. Pfeile wählen, Escape verwirft. Enter bestätigt getippte Präfixe unverändert. Strg+1 bis Strg+8 wählen Elemente. Strg+B/I formatieren, Strg+Z und Strg+Umschalt+Z widerrufen bzw. wiederholen. F6 schaltet Szenen, F11 den Fokusmodus. Browser können Funktionstasten abfangen; die Menüs bieten dieselben Befehle. Zwischenablage über Browser-Kurzbefehle. Übergang und Notiz aus Altdateien bleiben erhalten, sind aber nicht regulär auswählbar.

Datei → Exportieren sichert eine unabhängige `.stromscript`-Datei. Datei → Öffnen importiert sie. IndexedDB speichert automatisch. Keine Synchronisation: Browserdaten löschen entfernt lokale Sicherungen, Schriftimporte und Ansichtseinstellungen. Nur einen Tab pro Skript verwenden, da die letzte Sicherung gewinnt. Kein privates Schrift- oder Skriptmaterial veröffentlichen.

## Layout und Ausgabe

CALVARIA Classic ist Standard: A4, Ränder 24,8 / 22,6 / 29,9 / 29,9 mm, Courier Prime 12 pt / 12 pt, feste Rollen- und Dialogeinzüge gemäß Auftrag. Elementabstände folgen der vorläufigen Desktop-Interpretation (Grundzeile × 1,15). KADAITCHA Compact setzt Rollen links und Dialoge auf 20 mm. Hybrid verwendet eine alternative Überschriftenschrift. Es gibt keinen erzwungenen Szenenseitenwechsel. Damit folgt die Webausgabe der ausdrücklichen Webanforderung; Desktop Compact erzwingt derzeit noch Szenenseitenwechsel.

Zoom 50–300 %, Standard 150 %, direktes Prozentfeld, Plus/Minus und Strg+Mausrad. Einstellungen bleiben lokal erhalten. Zoom ist reine Ansichtsvergrößerung und verändert keine Ausgabegeometrie oder gespeicherten Texte.

Die Schreibfläche ist durchgehend; **Seitenansicht** zeigt die tatsächlich berechneten A4-Seiten mit Nummern oben rechts. **PDF ↓** erzeugt ein durchsuchbares PDF mit eingebetteten Courier-Prime-Schnitten, Szenen- und Take-Nummern, Besetzung und Absatzformatierung. Der Menüpunkt Drucken / PDF erzeugt ebenfalls diese Datei; anschließend im PDF-Betrachter drucken. Browserkopf- und Fußzeilen werden nicht erzeugt. Seitenansicht und PDF verwenden denselben Umbruchplan. Rollen-/Regieketten werden mit mindestens der ersten folgenden Textzeile zusammengehalten. Sehr lange Dialoge laufen über mehrere Seiten weiter, ohne Fortsetzungsbezeichnung. Sehr lange Szenenbesetzungen werden umbrochen.

**Schrift laden …** importiert TTF/OTF ausschließlich ins lokale IndexedDB und in den Browser. Hybrid kann die Schrift verwenden und bei PDF-Erzeugung lokal einbetten. Keine Schrift wird hochgeladen oder in die Site übernommen. Persönliche Weitergabe- und Einbettungsrechte selbst beachten. Bohemian Typewriter wird nicht öffentlich ausgeliefert. Nicht von der gewählten Schrift unterstützte Zeichen können in der Ausgabe fehlen; exotische Glyphen müssen vor Weitergabe visuell geprüft werden. Der Standard-Hybrid verwendet Helvetica; dessen metrischer PDF-Standardfont kann vom lokalen Helvetica/Arial-Ersatz der Vorschau geringfügig abweichen. Für identische Glyphenformen eine lokale TTF/OTF wählen.

## Produktion und Spielzeit

Szenennummern ab 1, dokumentweite Takes gemäß bestätigter Rolle plus nachfolgendem Dialog. Mehrere Dialogabsätze bleiben ein Take. Szene oder neue Rolle beendet den Take; Effekte dazwischen nicht. Szenenbesetzung entsteht aus diesen Takes. Zahlen sind Ableitungen, keine Textänderungen.

**Rollen & Berichte** zeigt Takes, Wörter und Szenen pro Rolle, optionale Sprecherzuordnung, hervorgehobene Rollenskripte als PDF, Takeliste als Text und einzelne Szenen als `.stromscript`-Datei. Szenenexporte sind eigenständige Dokumente und beginnen ihre Nummerierung neu. Ein Rollenskript enthält das Gesamtskript mit hervorgehobenen Dialogen der gewählten Rolle. Noch keine Sammelausgabe aller Sprecher oder Produktionsblätter.

Die Live-Spielzeit ist eine Portierung des vorhandenen Desktop-Modellvertrags 1, keine unabhängige Formel. [Vertrag](docs/contracts/LIVE_TIMELINE.md) und [gemeinsame Regeln](docs/contracts/SHARED_CONTRACTS.md) stammen aus Desktop-Commit `19032e5` (zur Implementierung gelesener main-Stand). Der feste Vektor ergibt 4,25 s Sprechzeit und 6,15 s Gesamtzeit; Cursorpräfixe und Szenenwerte sind abgedeckt. Das Modell ist nicht empirisch kalibriert. Inszenierungspausen und Effekte können die tatsächliche Dauer stark erhöhen. Keine Genauigkeitsgarantie. Kalibrierungsoberfläche und Zielprogress sind noch nicht enthalten.

## Kompatibilität und Erweiterungen

Format v1 mit optionalem `speakers`-Objekt wie Desktop 0.2. IDs, Textläufe, Umlaute, Fett/Kursiv, weiche Umbrüche und alte Typen bleiben beim Import/Export erhalten. Großschreibung von Szene/Rolle ist reine Darstellung. Profile und Schriften sind lokale Einstellungen, keine neuen Dateifelder. Alte 0.1-Programme verwerfen Sprecherzuordnungen. Ein direkter Austausch mit einem laufenden Windows-Binary wurde hier nicht geprüft; Vertrags- und synthetische Rundlauftests sind vorhanden. Unicode-Wortzählung nutzt Buchstaben/Zahlen wie der Desktop. Seltene Unicode-Fallfaltungsfälle außerhalb der geprüften deutschen Namen müssen gemeinsam erweitert werden.

Zukünftige Module sollen die Grenze zwischen Dokument (`model.ts`), Speicheradapter (derzeit IndexedDB), Ableitungen (`production.ts`), Ansicht (`refinement.ts`) und Ausgabe (`output.ts`) nutzen. Sync/Drive/GitHub-Backup benötigen Versionskennungen, Konflikterkennung und explizite Verbindung; sie dürfen lokale Sicherung nicht ersetzen. Titelblatt, Assistent und Fade-In-Import benötigen eigene verlustgeprüfte Adapter. Rechtschreibung nutzt vorerst die lokale Browserfunktion; persönliche Wörterbücher und Kalibrierdaten bleiben lokal. Keine Konten, KI, Telemetrie oder externen Skriptübertragungen.

## Prüfung und Veröffentlichung

`CHROMIUM_PATH=/usr/bin/chromium npm test -- --project chromium` nutzt den Cloud-Browser. Alternativ `npx playwright install --with-deps chromium webkit`, anschließend `npm test`. Acht Szenarien je Browser prüfen Schreibfluss, Sonderzeichen, Wiederherstellung, Import/Export, 1.200 Absätze, Produktionsvektor, Profile/Zoom/Sprecher, PDF/Altbestände und mehrseitige Ausgabe mit lokalem Schriftimport. Reale Windows-Browser und echte iPads wurden hier nicht manuell geprüft; WebKit in CI ersetzt keinen iPad-Gerätetest.

Produktions-Offlinecheck: `npm run build`, Vorschau auf Port 5174 starten (`npx vite preview --port 5174`), dann `CHROMIUM_PATH=/usr/bin/chromium node scripts/check-offline.mjs`. Service Worker benötigt HTTPS oder localhost. Nach Updates alle alten App-Tabs schließen und neu öffnen. HTTP-Ursprünge unterstützen keinen Offline-Neustart per Service Worker. Die erste vollständige Offline-Installation lädt auch das PDF-Modul und die Schriften.

Der separate Workflow `.github/workflows/web-pages.yml` baut, testet Chromium/WebKit und veröffentlicht ausschließlich `web/dist`. GitHub Pages verwendet die bestehende Domain-Konfiguration des Kontos; diese Webentwicklung ändert weder Homepage noch andere Repositorys.
