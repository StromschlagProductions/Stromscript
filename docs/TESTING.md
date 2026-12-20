# Entwicklung und Prüfung – ausschließlich Web, seit 20.12.2026

Die native Windows-App ist eingefroren. Qt-Test, Rust-/Tauri-Build, EXE-Start, native Taktprüfung und Windows-ZIP sind keine Abnahmeschritte für neue Web-Arbeit. Historischer Ablauf: [Archiv](archive/windows-20261220/docs_TESTING.md). Maßgeblich: [WEB_ONLY.md](WEB_ONLY.md).

## Während einer Änderung

1. Konkreten Auftrag und berührte Verträge lesen. Synthetische Daten verwenden.
2. Node 24, `cd web`, `npm ci`, `npm run build`.
3. Die betroffenen Playwright-Dateien gezielt in Chromium und WebKit ausführen, etwa `npx playwright test tests/role-solo.spec.ts --workers=1`. Neue fachliche Fehlerfälle sinnvoll absichern, keine bloßen Implementierungskopien testen.
4. Bei Speicher-, Update-, Offline-, Import-, PDF- oder Eingabeänderungen die jeweiligen bestehenden Integrations-/Leistungsprüfungen einbeziehen. Originale Messgrenzen nicht lockern. Visuelle Änderungen am tatsächlichen Web-/PWA-Ergebnis prüfen.

Für die vollständigen Webtests werden Chromium und WebKit (`npx playwright install --with-deps chromium webkit`) sowie für unabhängige PDF-Prüfungen Python mit PyMuPDF 1.26.6 benötigt. `ci/configure-drive.mjs` richtet die Build-Konfiguration ein; CI verwendet für reine Prüfungen den synthetischen Schlüssel. Niemals echte Zugangsdaten protokollieren oder in einen Commit schreiben. Weitere Abhängigkeiten siehe Web-Workflow.

## Vor Veröffentlichung

Die vollständige Web-Suite in beiden Engines, der gebaute Offline-Stand, Schreib-/Ressourcen-/PDF-Prüfungen und alle angebotenen Zoomstufen bleiben im bestehenden Web-Veröffentlichungsworkflow erhalten. Der vorherige öffentliche Stand wird vor dem Wechsel gesichert und ein kompatibler Rückweg geprüft. Nach Pages-Bereitstellung erfolgt die öffentliche Abnahme gegen die tatsächliche Programmidentität. Keine Änderungen an Prüfgrenzen oder Anwendungscode durch die Windows-Stilllegung.

Die Jobs für Windows-Paket, native Windows-Zoomprüfung, Windows-Bildnachweise und Windows-Release entfallen. Der Web-Deploy hängt ausschließlich an den erfolgreichen Web-Build-/Zoomprüfungen beziehungsweise dem geprüften Web-Rückweg. Die Sonderfortsetzungen alter Windows-Veröffentlichungen sind archiviert.

Die PR-Prüfung enthält nur die bestehenden Web- und Web-Schreiblatenzjobs. Sie ist keine Veröffentlichung. Während lokaler Entwicklung zuerst gezielt prüfen und nicht wiederholt vollständige Läufe ohne neue Änderung/Fehlerursache starten. Eine weitergehende Änderung der Browser-Prüfmatrix ist nicht Teil dieser Umstellung.

## Konfiguration und Grenzen

`python ci/check-web-only.py` prüft aktive Workflow-YAMLs und Abhängigkeiten, verbietet native Build-/Releasewege und kontrolliert die Trennung von älterem `main` und aktivem Produktbranch. PyYAML 6.0.3 ist dafür eine reine Prüfabhängigkeit. GitHub Actions führt diesen kurzen Schutz separat aus.

Die PWA am Windows-PC ist ein Browserziel. Ein echter iPad-/Safari-Test und die gestalterische Abnahme des Anwenders werden durch Playwright/WebKit nicht vollständig ersetzt. Druckfarben müssen auf einem echten Drucker beurteilt werden. Bekannte vorbestehende Unzuverlässigkeiten (insbesondere Story-Forge-Drag in WebKit, siehe Rollen-Solo-Bericht) getrennt ausweisen, nicht durch Windows-Wegfall als behoben darstellen.
