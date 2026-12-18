# B25 / I22 – Flache Dokumenttabs und zugehöriger Goldakzent

Auftrag: [Audit-33-Reparatur, B25](https://github.com/StromschlagProductions/Stromscript/blob/a51e0f0a26dad428555683f7ac370630bd7ee217/docs/AUDIT33_REPARATUR_20261218.md). Eigenständiges B-Delta, keine Veröffentlichung und keine Änderung der Skriptschriftregeln.

## Quelle und Übernahme

- Ausgangspunkt: aktueller gemeinsamer Integrationsstand `af7db361cd4d3c64fb5ecd571ba2469e1d2c62f1`.
- Gemäß Auftrag vollständigen geprüften Teststand aus PR #32 / `feebf053f416b92cd19e14f905963f4fac77c62b` als Vorbereitung übernommen. Der Haupt-Codex integriert #32 regulär vor diesem Delta. Der Audit-PR #33 wurde nicht übernommen.
- **Fachcommit:** `af26a305fb216d23485cb7ed186ce1970f84e85c`, vier eng begrenzte Quelldateien.
- **Prüfcommit:** `d5ea85e504207637fc65562dd64c74da0ce7540c`, zwei B25-Szenarien in der bestehenden plattformübergreifenden Datei-/Menüprüfung.
- `6293d2cc889c3816db8e691be875bdd8703d1b7a`: Aufnahmefreigabe nach dem tatsächlichen Ende der schmalen Navigationsbewegung; keine Produktänderung.
- [PR #34](https://github.com/StromschlagProductions/Stromscript/pull/34), Branch `fix/document-tab-accent`, Ziel `integration/browser-display-current`. Im Vergleich sind bis zur Übernahme von #32 dessen unveränderte vorbereitende Test-/Dokumentationsdeltas sichtbar; sie sind kein neues B25-Fachdelta. Der Fachcommit lässt sich unabhängig übernehmen.

## Umsetzung

`web/src/shell-theme.css`: Die Dokumenttab-Buttons haben dieselbe transparente, flache Fläche auf dem vorhandenen dunklen Tabband – auch bei Hover und gedrückter Maustaste. Der aktive Titel bleibt durch die bestehende Regel fett. Titel und eigenes Schließen-X erhalten gemeinsam über ihre vorhandene `.document-tab`-Gruppe und deren ausgewählten `role="tab"` den vorhandenen Statusfarbwert **`--shell-gold: #e0aa5a`**. Inaktive Titel und X bleiben `--shell-secondary: #aab4be`. Kein neuer geschätzter Farbton, kein zusätzlich gespeicherter Aktivzustand. Die vorhandene neutrale Unterstreichung, Trennlinien, Maße und Fokusregeln bleiben erhalten. Andere Navigations-/Menü-/Dialogauswahlen behalten ihre bisherigen Regeln.

Die Bedienprüfung zeigte außerdem: `performCloseDocument()` aktivierte bisher den zu schließenden Tab bedingungslos. Beim Schließen eines Hintergrundtabs wechselte dadurch auch die aktive Farbzuordnung kurz zu diesem Dokument. Diese Aktivierung wurde entfernt. Der vorhandene Close-Speicherhandler reicht einen eng begrenzten `preserveActive`-Parameter durch `file-workflow.ts` und `native-files.ts`; bei bewusst gewähltem Speichern wird weiterhin das eigene `Entry` des Hintergrunddokuments gesichert. Andere direkte Speicheraufrufe behalten mit dem Standardwert `false` ihren bisherigen Ablauf. Schließschutz, Sicherung vor Verwerfen, Revisionskontrollen und Commit-Rollback bleiben bestehen.

Keine Skript-CSS-, Font-, Zoom-, Import-/Rollen- oder PDF-Geometrie geändert. Kein neues Projektfeld oder Dateiformat. Keine KI-, Drive-Font- oder B23/B24-Erweiterung.

## Gezielte Prüfung

| Prüfung | Ergebnis |
| --- | --- |
| Frischer Web-Produktionsbuild und tatsächlicher Windows-Release-Build | bestanden |
| Chromium und WebKit: B25, bestehende Datei-/Menü-, Schließ-/Rollback- und Leerzustandsfälle | **18 bestanden**, [Lauf 50244154392](https://github.com/StromschlagProductions/Stromscript/actions/runs/50244154392) |
| Tatsächlich gebaute Windows-App / WebView2: beide B25-Fälle, native Datei-, Speicher-, PDF- und Schließverträge | **13 bestanden**, derselbe Lauf |
| Zusätzliche bestehende Shell-/Dokumentdialog-Verträge lokal in Chromium | **10 bestanden**, einschließlich unveränderter tatsächlicher Skriptpixel, Maße, Druckstile und unverändertem Undo-/Dialogverhalten |
| Nur schmale Browseraufnahmen nach tatsächlich beendeter Seitenleistenbewegung | **4 bestanden**, [Lauf 50245294064](https://github.com/StromschlagProductions/Stromscript/actions/runs/50245294064), ohne erneuten Windows-Build |

B25 umfasst drei Dokumente, tatsächlichen Maus-Hover und gedrückte Maustaste, Tastaturwechsel, echtes Drag-Umordnen, Schließen eines inaktiven Tabs mit Abbrechen/Verwerfen/Speichern, erhaltene aktive Dokumentidentität und Auswahl, Neuladen sowie Schließen des aktiven Tabs mit korrekter anschließender Akzentzuordnung. Breite Ansicht: 1600 × 1000; schmale Ansicht: 600 × 760; synthetische gemeinsame `studio-v1.json`, CALVARIA, 150 % Skriptzoom. Gold `rgb(224, 170, 90)`, neutrale Schrift `rgb(170, 180, 190)`, alle Dokumenttab-Buttonflächen transparent ohne Hintergrundbild; sichtbarer Tastaturfokus bleibt erhalten.

Die Windows-Aufnahmen stammen aus der tatsächlich kompilierten `stromscript-desktop.exe` in Windows/WebView2, über die bestehende echte Plattform-Fixture. Sie sind WebView-Inhaltsaufnahmen, keine HTML-Nachbauten oder Browser-Ersatzschicht. Datei-Zielpfade werden in dieser bestehenden Suite durch den Testdialogmodus vorgegeben; eine manuelle Bedienung normaler Systemdateidialoge wird damit nicht behauptet. Der B25-Build wird nicht als EXE-Download oder portable Lieferung veröffentlicht.

Echte Originalaufnahmen wurden visuell geprüft: breite Ansicht mit aktiven und inaktiven Gruppen, schmale Ansicht mit zwei Tabs und Fokus auf dem aktiven X. Die erste schmale WebKit-Aufnahme traf noch die zuklappende Seitenleiste; ausschließlich die Aufnahmefreigabe wurde auf deren tatsächliches geometrisches Ende gelegt. [Sechs bytegleiche Original-PNGs und Herkunftsmanifest](tab-accent-media/README.md). Die Artefakte sind 30 Tage bei GitHub verfügbar; die ausgewählten Bilder und ihre SHA-256 liegen dauerhaft im Repository.

Die Gegenprobe vor der Korrektur scheiterte am bestehenden neutralgrauen aktiven Titel statt des verlangten Goldtons. Mit ausschließlich korrigierter Farbe wurde zusätzlich der tatsächliche Aktivierungswechsel beim Schließen des Hintergrundtabs reproduziert. Der endgültige Patch prüft deshalb nicht nur Farben, sondern die aktive Dokumentidentität während Abbrechen, Verwerfen und Speichern, unveränderte Auswahl/Autorendaten des Vordergrunddokuments sowie die tatsächliche Identität der unter Windows geschriebenen Hintergrunddatei.

Die Prüfinfrastruktur wird wiederverwendet: vorhandene Playwright-Konfigurationen, gemeinsame echte Browser-/Tauri-Fixture, vorhandene Schließ-/Wiederherstellungs- und native Dateiprüfungen. Kein neues Testframework. Der nur lesende Nachweisworkflow liegt ausschließlich auf `verify/document-tab-accent`, ursprünglicher Windows-/Browser-Prüfkopf `d07038ef535df22b734dd0c62ced4d5dcb70e617`. Gegenüber `d5ea85e` ergänzt dieser Kopf allein den Nachweisworkflow; die Produkt- und Prüfdateien sind identisch. Der spätere reine Browser-Fotonachweis verwendet `886c76c2d73663bcfbbc6e1565d1ccf1df89b2f9` mit der Aufnahmefreigabe aus `6293d2c`. Der Windows-Build wird für diese reine Messänderung nicht wiederholt. Keine Veröffentlichung und kein EXE-Download in diesen Workflows.

## Hinweise an den Haupt-Codex

Den gesamten Fachcommit übernehmen: Theme-Regeln allein würden den reproduzierten Zwischenwechsel beim Schließen nicht beheben. Die vier Dateien sind `shell-theme.css`, `workspace.ts`, `file-workflow.ts` und `native-files.ts`; die letzten drei enthalten ausschließlich die begrenzte Hintergrundtab-Schließ-/Speicheranbindung. Reguläre Speicheraufrufe benötigen keine Anpassung. Den Prüfcommit mitnehmen; der vorhandene Tauri-Testfilter umfasst `file-menu.spec.ts` bereits.

K1/K2/K3/K4 und die gemeinsame Windows-/Web-Auslieferung bleiben beim Haupt-Codex beziehungsweise Codex A. Diese B25-Prüfung ist kein Nachweis der Windows-Schriftglättungsreparatur oder der gesamten Reparaturrunde. Der gemeinsame BACKLOG wurde nicht vorzeitig auf „integriert“ gesetzt; seinen tatsächlichen Integrationsabschluss pflegt der Haupt-Codex. Keine manuellen Prüfaufträge an den Anwender.
