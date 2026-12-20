# I02 – Rechtschreib-Kontextmenü und Tastenkürzel

Der Folgeauftrag umfasst die Korrektur des Kontextmenüs und der Tastenkürzel bis zur Produktintegration, Web-Veröffentlichung und tatsächlichen öffentlichen Abnahme. Keine Windows-Builds/-Releases, keine neue Engine und keine Änderungen an Skriptschrift, PDF-Geometrie, Spielzeit oder Wörterbuch-/Speicher-/Synchronisierungslogik.

## Grundlage und Umsetzung

Aktueller Produkt-Ausgangsstand: `59c4f57afbdddd1fc848b089e27c14387038fbb1`, `feature/web-workplace-publication`. Die neu integrierte Seitenübersicht und einheitliche Produktionsnavigation bleiben erhalten. Ihre laufende Veröffentlichung `50620218269` wird nicht abgebrochen. Eigener Worktree `/workspace/Stromscript-spelling-menu`, Branch `fix/spelling-context-menu`; vorhandene andere Worktrees unverändert.

Während der Umsetzung stoppte dieser vorangehende Veröffentlichungslauf vor dem Deployment: zwei Darstellungstests verwendeten frühere Verwaltungsreiternamen. Produktkorrektur `8843a8a957565479a8ff1e8e25b84046cef831de` wurde gelesen und regulär in den Arbeitszweig übernommen (nur Selektornamen und fremder Lieferbericht). Keine Prüfung übersprungen oder Grenze geändert. Der doppelt gestartete manuelle Rechtschreiblauf `50623649059` wurde zugunsten des regulären PR-Laufs abgebrochen; er wird nicht als abgeschlossener Nachweis gezählt.

Die bisher angehängte Rechtschreibgruppe steht jetzt vorn. Echte Vorschläge werden in dieser ersten Gruppe nachgeladen, ohne Überschrift und ohne Untermenü. Die sichtbaren Gruppen sind: Vorschläge → Linie → Wort lernen · Alt+L → Einmal ignorieren → Linie → bisheriges Kontextmenü. Ohne Vorschläge gibt es keine leere Gruppe oder führende Linie. Bei korrekten Wörtern bleibt das normale Menü erhalten. Veraltete Antworten prüfen weiterhin Dokument/Revisions-/Wortbezug; Änderungen und Schließen entfernen das Menü. Die Begrenzung auf das Fenster und vorhandene Tastatur-/Untermenüwege bleiben bedienbar.

Alt+L lernt ausschließlich eine aktuelle Fundstelle im fokussierten, bearbeitbaren Skripteditor. Zusätzliche Modifikatoren, AltGraph/Strg+Alt, Composition/IME und Repeat werden abgewiesen. Die alten Funktionstastenbelegungen sind entfernt. Strg+M ist im bestehenden App-Code und in den verwendeten Editor-Keymaps frei; die native Chrome-/PWA-Prüfung entscheidet über seine endgültige Freigabe. Menü, Touch und Hilfe bleiben erreichbar.

## Prüfnachweise und Lieferstand

- Lokale gezielte Chromium-Prüfung: 20 Fälle bestanden, einschließlich sieben neuer Kontextmenü-/Shortcutfälle sowie der bisherigen Korrektur-/Undo-/Stil-/ID-, Wörterbuch-, Touch-, Stale- und simulierten Drive-Protokollfälle.
- DOM-Reihenfolge, echte Linien mit sichtbarer Farbe und 1-px-Rand, engeres Fenster, Tastatur-/Fokuswege, tatsächlicher Rechtsklick auf ein anderes Wort, leere/fehlgeschlagene Vorschläge, absichtlich verzögerte echte Workeranfragen und Schließen/Text-/Dokumentwechsel geprüft.
- Die zusätzliche native Prüfung startet echtes Google Chrome mit isoliertem Profil und X11-Tastatureingabe, installiert und startet die PWA über Chromes PWA-Schnittstelle und prüft `display-mode: standalone`. Kein `--app`-Fenster wird als Installation ausgegeben. Alle Texte und Wörter sind synthetisch.
- Erster regulärer PR-Rechtschreiblauf `50624168234`: acht Bestandsregressionen, 40 Funktions-/Protokollfälle, zwei gebaute Offline-Neustarts, 34 gebaute öffentliche Abnahmefälle und Ausgabe-/6.000-Fundstellen-Prüfung bestanden. Der native Browserteil absolvierte Alt+L, Strg+M, Modifier-/Repeat-Prüfung und unveränderte Dokumentdaten. Anschließend wies Chrome die PWA-Installation zurück, weil der Testtreiber am browserglobalen Target statt an einer Webseite hing. Der Treiber verwendet jetzt die zugehörige App-Seite. Dieser Lauf wird insgesamt nicht als grün und die PWA darin nicht als installiert ausgegeben; Nachlauf folgt.
- Chromium/WebKit, gebaute/offline und tatsächliche öffentliche Abnahme einschließlich Bildschirmaufnahmen, Produktmerge und tatsächliche Programmidentität werden nach Abschluss hier eingetragen. Noch kein Abschluss dieser Folgelieferung behauptet.
