# Oberflächenvergleich I22 / B13 – unveröffentlichter Folgebranch

Anwendungsbasis **326e556e714424e4b88a93d60a3e346b9e5abb94**, Branch `feature/dark-shell-recent-projects`, ab reinem Dokumentationsstand c5954c2. Folge zu PR #9, kein Merge/Release/öffentliche Webänderung. Frühaufnahmen stammen aus dem Arbeitsstand; endgültige CI-Aufnahmen nennen den vollständigen Build-Commit in capture.json und Windows VERSION.txt.

## Änderung und Abgrenzung

Gemeinsames screen-only Gehäuse in `web/src/shell-theme.css`, ohne Änderungen an der bisherigen Layoutdatei, Skriptgeometrie oder Schriften. Neutrale Anthrazitauswahl statt Gold/Braun, weiße Originalmarke, sichtbare Signalakzente. Grüne Speicherung wird aus demselben vorhandenen Quittungszustand abgeleitet wie der Text; ein verbundenes Konto bestätigt keine Speicherung. Fehler bleiben rot.

B13 verwendet die bestehende Top-Layer-Untermenütechnik und die vorhandenen ID-gebundenen Öffnungswege. Die Liste entsteht unmittelbar vor Öffnung und gibt ihre Einträge nach Schließen frei. Aktive Tabs werden aktiviert, nicht doppelt geöffnet; kein zusätzliches zentrales Auswahlfenster. Tastatur und reale Mausbewegung haben getrennten Vorrang, damit platzierungsbedingtes Hover ein gerade per Tastatur geöffnetes Untermenü nicht schließt.

## Nachweise / laufende Prüfungen

Neue Prüfungen: `dark-shell.spec.ts` vergleicht dieselben realen Skriptpixel, Farben und Metriken mit deaktiviertem/aktiviertem Theme bei 125/150 %, einschließlich Druckstilen; UI-Kontrast und echter Tastaturfokus. `recent-projects.spec.ts` prüft unabhängiges Undo, ungesicherte Änderungen, Wiederöffnung und Identität, lange Namen, Bildschirmränder bei UI 100/150/200, Listenfreigabe und Tastatur-/Pointerwechsel. `status-colors.spec.ts` prüft verbundene, ausstehende, bestätigte und fehlgeschlagene Speicherung getrennt über tatsächliche UI-Abläufe (Google-Dienst synthetisch).

Frühe Prüfungen entdeckten geerbte helle Seitenzahlen, einen Keyboard-/Hover-Konflikt am schmalen Fensterrand und die CSS-Spezifität des Speicherfehlers; diese Befunde wurden korrigiert, nicht durch gelockerte Erwartungen verdeckt. Technische Abnahmen und Messungen folgen mit festen Commitständen. Schreibbudgets bleiben unverändert.

Web und Windows werden mit derselben synthetischen Datei shared/fixtures/studio-v1.json, CALVARIA Classic, 1600 × 1000 Inhaltsviewport, 150 %, erster Szene und echten Speicherquittungen aufgenommen. Fensterrahmen gehören nicht zum Vergleich. Drei Aufnahmen: Gesamtansicht, Letzte Projekte, Rollen-/Castingdialog. Keine nachgebaute Designattrappe oder private Inhalte.

## Getrennt offene Abnahmen

Persönliche Gestaltungssicht und B08 unter realer GPU/DPI bleiben offen; pixelgleiche Softwareaufnahmen widerlegen keine Nutzerbeobachtung. Echte Google-Anmeldung braucht weiterhin die eigene sichere Desktop-Client-Einrichtung. Physischer Druck und Spielzeitkalibrierung bleiben wie in ARCHITECTURE_RESULT.md abgegrenzt. I19/I20 und weitere Produktfunktionen sind hier nicht gebaut. Kein Vorschau-Hosting gesucht oder öffentliche Anwendung verändert.
