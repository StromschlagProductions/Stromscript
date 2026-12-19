# PR46 – technischer Prüfabschluss

Maßgeblicher unveränderter Programmstand: `7af744ffa6c6e71c1293b42eb61a71a686d8c1f5`, PR #46, ursprünglicher Veröffentlichungslauf `50474920590`. Die vom Autor mit Claude überprüften Laufzeiten und Schnittpunkte sind verbindlich und unverändert. Punkt3 des früheren Abschlussauftrags ist ausdrücklich entfallen; keine erneute Laufzeitprüfung, Neukalibrierung oder Änderung der Berechnungsgrundlage. Oberfläche und Spielzeitdelta aus [Claudes Bericht](RESULT_20261219_UI_SPIELZEIT.md) bleiben vollständig erhalten.

## Bestätigter Browser-Prüffehler

Originaljob155744067938, `dark-shell.spec.ts:35`: genau eine fehlgeschlagene Chromium-Prüfung. Die strikte Snapshot-Assertion an Zeile45 meldet27 geänderte X-Koordinaten, ausnahmslos **−55px**, ohne abweichende Y-Koordinaten, Breiten, Höhen, CSS-Werte oder Dokumentdaten. WebKit lief durch. Der ursprüngliche Vergleichsartefakt-Schritt wurde nach dem Fehler übersprungen; eine nicht übergebene Originalaufnahme wird nicht erfunden. Die unveränderten Original-Logwerte stehen in `docs/pr46-closeout-evidence/original-failure.json`.

Ursache unabhängig von bloßen Wiederholungen am originalen Programm kontrolliert erfasst:1600×1000, dieselbe synthetische Fixture, Zoom125→150, dunkles Stylesheet **durchgehend aktiviert**. Unmittelbar nach dem Zoomwechsel meldet die Pagination bereits `ready`; Arbeitsfläche1082px breit, Scrollinhalt1191px, Blattbreite1190,546875px, `scrollLeft=0`, Blatt-X252. Erst die nachfolgende tatsächliche ResizeObserver-Zustellung der bestehenden Zentrierung in `workshop.ts` setzt `scrollLeft=55`, Blatt-X197. Unveränderte Blattgröße, derselbe fertige Seitenplan und weiterhin aktiviertes dunkles Stylesheet. Das entspricht exakt allen27 Verschiebungen des fehlgeschlagenen Originals. [Lesendes Callback-Protokoll](pr46-closeout-evidence/centering.json).

Der Prüfer nahm seine numerische Referenz vor dieser Layoutzustellung auf; der anschließende Screenshot/Stylesheetvergleich lag dahinter. Begrenzte reine Testkorrektur: nach Zoom/Fokus vor der Referenz dieselbe vorhandene doppelte requestAnimationFrame-Grenze wie bereits für Theme-/Printvergleich verwenden. Kein Sleep, kein höheres Timeout, keine Toleranz, keine entfernten Koordinaten und keine veränderte Screenshotregion. Alle ursprünglichen exakten Snapshot-/Pixel-/Formatfarben-/Dokument-/Druck-/Kontrastassertions bleiben unverändert. Beide lokalen Chromium-Fälle mit korrigierter Referenzaufnahme erfolgreich; Wiederholungserfolg allein wird nicht als Ursache ausgegeben. Kein Produktfehler und keine Produktänderung aus diesem Befund abgeleitet.

## Fehlende Schreibmessdatei

Originalschritt „Record actual long-document keyboard and mouse writing“ ist ausdrücklich **skipped**. Danach führte der mit `always()` konfigurierte Auswerter seine unveränderte Prüfung aus und scheiterte mit `ENOENT` auf `writing-proof/measurements.json`. Das kleine Artefakt `Web-064-writing` ist deshalb kein bestandener Schreibnachweis. Der Browser-Schreibstatus des ursprünglichen Veröffentlichungslaufs ist **nicht gemessen**, nicht bestanden. Die erfolgreiche Windows-Sechs-Zoom-Messung ersetzt diese fehlende Webmessung nicht.

Pflichtabschluss: ursprüngliches vollständiges54-Fälle-/432-Zeichen-Webraster neu tatsächlich ausführen und mit dem unveränderten zentralen Budgetauswerter bewerten; zusätzlich die bestehenden sechs gebauten Browserzooms mit aktivierter Spielzeit und50 sichtbaren Gedanken, bei125/150 mit laufendem simuliertem Drive-Upload. Keine Messdaten oder Budgets ersetzen/ergänzen, um fehlende Ergebnisse zu übergehen.

## Unveränderte Pakete, erfolgreiche Windowsnachweise und Veröffentlichungsgates

Originale Artefakte des fest gebundenen Laufs lokal mit ihren GitHub-Artefakt-SHA-256 und CRC verifiziert. Webquelle7af744ff,55 Service-Worker-Dateien/Originalfonts und sichere Update-Regeln geprüft. Windows-ZIP vollständig neu entpackt: sämtliche Manifestdateien, Quellkennung und EXE-SHA stimmen. ZIP `9c3e708f6433763d197a89d4a2c9c713cc2fbf27b4e9c2b5e1a4c88e1dffddf2`, EXE `8e3d37d1d9f71ea92e6f77936f2e2ad360c0ca9ed0e0e2f34ca7ce9e3e169331`.

Originale Windowsjobs `windows-publication`, `windows-all-zooms` und `audit33-visual-evidence` sind erfolgreich. Normaler portabler Start ohne Entwicklerwerkzeuge, drei tatsächliche Zwischenablage/Kopf/Neustartfälle, sieben K1/K4-Fälle, vier Schrift-/Geometriefälle mit zwölf unabhängigen PDF-Vergleichen (maximal0,01523pt X/0,10295pt Grundlinie, ursprüngliche0,4pt-Grenze),71 weitere Funktionsfälle mit vier bedingten Ausnahmen, feste Eingabe/PDF/Dauerlöschen und Ressourcen bestanden. Alle sechs nativen Zoomstufen mit unveränderten Grenzen bestanden. Diese Nachweise werden ausschließlich für die identische, nicht neu gebaute ZIP übernommen.

Die begrenzte Abschluss-CI kontrolliert vor jeder Wiederverwendung Quellcommit, Herkunftslauf, Erfolgszustände und eine enge Datei-Erlaubnisliste. Jede Programm-, Spielzeit-/Kalibrierungs-, Font-, Budget- oder Schreibmessinstrumentänderung würde die Wiederverwendung blockieren. Vollständige Browsermatrix, tatsächliche Offlinepakete, kompatibler Rückfall und die bislang fehlenden Web-Schreibmessungen sind neue Pflichtgates. Erst danach Webumschaltung, tatsächliche öffentliche HTTPS-Gegenprobe und Windowsveröffentlichung mit anonymem Neudownload/SHA/CRC/Manifest/frischer Extraktion.

Release-Tag ausschließlich `v0.6.4-DEV-common-display-7af744ff` → exakter40-stelliger Programmcommit, niemals ein beweglicher Branchkopf. Der Workflow erstellt/verifiziert ihn erst nach erfolgreichen Gates und öffnet vorher kein leeres Release. Test-/CI-/Dokumentationscommits sind keine neue Produktversion. Kein Main-Merge, kein Installer und kein Ollama-Ausbau. Echte Google-Konto-/Zweitgeräteprüfung sowie persönliche Gestaltungsabnahme bleiben getrennt offen.

## Abschlussstatus

Die neuen Browser-/Schreib-/Offline-/Veröffentlichungsgates sind zum Zeitpunkt dieses technischen Startberichts noch offen. Erst tatsächliche vollständige positive Nachweise und endgültige öffentliche Zugänge schließen diesen Abschnitt.
