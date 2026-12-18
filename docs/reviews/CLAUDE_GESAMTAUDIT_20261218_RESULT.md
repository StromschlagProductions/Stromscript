# Unabhängige Gesamtprüfung STROMSCRIPT · Ergebnis vom 18.12.2026

Prüfer: Claude. Auftrag: [CLAUDE_GESAMTAUDIT_20261218.md](../CLAUDE_GESAMTAUDIT_20261218.md) (main `fa5883b`).
Reviewbranch `review/claude-audit-20261218`. Keine Produktdatei, Testgrenze, Veröffentlichung oder Nutzerablage verändert. Nur synthetische Daten.
Berührte Kennungen: B08, B17, B20, B21, B23, I21; Hinweise zu B01/B02/I13, B24, I11.

## Kurzfassung

**Bestätigt (reproduziert):**

1. **K1 · Windows-EXE: Schärfe wechselt mit Klicks, die meisten Absätze grau geglättet (B08-Mechanismus wieder aktiv).** An der unveränderten ausgelieferten `STROMSCRIPT.exe` (Hash geprüft) nachgewiesen. Ursache im Code eindeutig: die frühere nur native Regel gegen die `will-change`-Ebene wurde mit `322a21d` entfernt. Die Qualifikation prüft dieses Kriterium nicht mehr.
2. **K2 · Stille Rollenzusammenlegung beim Bearbeiten.** Haben zwei Rollen-UUIDs denselben sichtbaren Namen (z. B. „Groß“/„Gross“ nach B21 → beide „GROSS“), genügt Tippen und Löschen eines Zeichens im Rollenabsatz, und der Take wechselt still zur anderen UUID. Sprecher-/Castingzuordnung des Takes geht dabei verloren.
3. **K3 · Importkorrektur läuft bei jedem Öffnen erneut.** Nach dem Import selbst geschriebene Szenen-/Rollenzeilen werden beim nächsten Öffnen umgeschrieben und das Dokument als geändert markiert. Die Originale dieser späteren Zeilen werden nicht mehr festgehalten.

**Ungetestet:** echte Windows-Grafikkarte, Live-Google-Konto und zwei Geräte, Hardwaredruck, macOS, Langzeitbetrieb über Stunden. Die eigenen Reproduktionen liefen in Chromium/Linux, die EXE-Prüfung auf einem GitHub-Windows-Rechner ohne GPU.

**Vorrang für den Haupt-Codex:** K1 (Tauri-only CSS-Regel zurück, neu messen), K2 (keine Namenszuordnung bei mehrdeutigen Namen), K3 (Importkorrektur nur einmal). Alles Übrige kann warten oder ist ausreichend abgesichert.

## 1. Prüfstand

| Gegenstand | Festgestellt |
| --- | --- |
| Veröffentlichte Quelle | `b995f90f18c0501fddbfafcbd14516e8a39841d2` |
| Web | `https://larseickstaedt.de/Stromscript/build-info.json` meldet `sourceCommit b995f90f…`, `mode production`, Einstieg `/Stromscript/assets/main-BgUwjgd-.js` (am 18.12. gelesen) |
| Windows-Release | `v0.6.4-DEV-common-display-b995f90f`: ZIP 6.735.315 Bytes, SHA-256 `4c12175d…413410`; `STROMSCRIPT-build.json` nennt EXE `4a5df803…6cddf`. ZIP und EXE im Auditlauf anonym geladen und beide Hashes bestätigt |
| PR #32 | offen gegen `integration/browser-display-current`; Programm-/Prüfstand `772aa258`, Dokukopf `feebf053`. `git diff b995f90f feebf053` ohne `docs/`, `web/tests/`, `ci/`, `.github/`: **keine Produktdatei geändert**. Produktgleichheit damit selbst belegt |
| PR #31 | offen (`af7db361` → `release/story-room-menu`); gegenüber b995 nur Prüf-, Publikations- und Dokumentdateien |
| main | `144901d`, nur Anforderungen und Auftrag, nicht der Tauri-Produktstand |
| Eingefrorener Prüfcommit | **b995f90f** (Produkt), Tests aus demselben Baum |

**Lieferkette (Hinweis, kein Produktfehler).** `STROMSCRIPT-build.json` nennt `producerRun 50156811482` (web-pages.yml). Dieser Lauf ist **rot**: `windows-publication` und `browser-all-zooms` fehlgeschlagen, deploy und release übersprungen. Die Veröffentlichung erfolgte danach über Folgeläufe mit einem Dateiabgleich (50162116167, 50163836878, 50164649515, 50166688595). Das ist im Ergebnisbericht offengelegt. Wer nur das Manifest liest, sieht aber einen fehlgeschlagenen Erzeugerlauf. Empfehlung: das Manifest um den tatsächlichen Qualifikationslauf ergänzen.

## 2. Bestätigte Befunde

### K1 · Hoch · Windows-Desktop: graue, klickabhängig wechselnde Textglättung (B08)

- **Stelle:** `web/src/style.css:230-233` (`#paper { transform: scale(var(--view-zoom)); will-change: transform; }`) gilt jetzt auch in WebView2. Die vorher nur native Regel `body.native-shell #paper { will-change: auto; }` (eingeführt in `48d058d`) wurde mit `322a21d` „Use one original-font browser display“ entfernt.
- **Auslöser:** normales Öffnen, dann Klick in einen Absatz.
- **Beobachtung:** [Lauf 50237752384](https://github.com/StromschlagProductions/Stromscript/actions/runs/50237752384), unveränderte ausgelieferte EXE, Skala 1 und 1,25, neu geschriebenes und importiertes Dokument. Gemessen mit der bestehenden Probe `tests/tauri-sharpness.spec.ts`, Farbsaum als Maß für ClearType/LCD (≥ 3 = LCD).
  - **Ausgangslage (`wc=transform`):** Fast alle Absätze haben Farbsaum 0,00 (Graustufen).
  - **Nach Klick in Absatz 4:** Dieser Absatz springt auf 11–12 (LCD), die anderen bleiben grau. Absatz 2 wechselt bei Skala 1 nach der ersten Interaktion auf 5,3–5,5.
  - **Variante ohne Transform (`zoom-statt-transform`):** Alle Absätze sind von Anfang an LCD (7–20) und bleiben stabil.
  - **Zusicherungsschritt:** schlägt mit dem bisherigen Kriterium fehl, 2 von 6 Fällen.
- **Einordnung:** Das ist der ursprüngliche Tauri-B08-Befund (Schärfe hängt von Cursor/Klick ab). Er ist auf dem Windows-Rechner ohne GPU sicher reproduzierbar. Auf einem Rechner mit GPU war in der B17-Untersuchung vom 16.12. jeder per `transform` skalierte Text grau, in Chrome wie in WebView2. Der Unterschied „grau gegen LCD“ ist damit auf beiden Hardwarearten durch die Transformebene bedingt.
- **Lücke in der Qualifikation:** `activation-sharpness.spec.ts` prüft ausdrücklich nur das Messprotokoll, nicht die Glättung (Kommentar Zeile 11). `tauri-prototype.yml` mit `STROM_SHARP_ASSERT` lief auf b995f90f nicht.
- **Kleinste Reparaturrichtung:** nur für `body.native-shell` wieder eine Regel ohne Kompositionsebene. Kandidaten sind die früher gemessenen `will-change: auto` (Tauri-Typing in Grenzen, 85 ms längstes Zeichen bei 1920×1080) und `transform: none; zoom: var(--view-zoom)` (B17-Lauf 49871613960: Geometrie ≤ 0,2 px gleich, P95 31 ms). Danach dieselben Windows-Schreib-, PDF- und Zoomankerprüfungen erneut ausführen. Die Web-Regel bleibt unverändert, weil ohne Ebene im Edge-Browser die Grenzen verletzt wurden (358–393 ms). Den bestehenden Test mit `STROM_SHARP_ASSERT` in die Windows-Qualifikation aufnehmen.

### K2 · Mittel–hoch · Rollen-UUID wechselt still bei gleichlautenden Rollen

- **Stelle:** `web/src/session.ts:118-127` (Zuordnungstabelle Name → UUID aus `old.doc` und `project.roles`, letzte bzw. erste gewinnt) mit `web/src/roles.ts:61-79` (`assignRole`: Name bzw. Grundname entscheidet). Widerspricht der eigenen Regel in `web/src/model.ts:70-71` „Different existing UUIDs may intentionally share a visible label … Never merge by name.“
- **Auslöser:** Ein Dokument enthält zwei Rollen-UUIDs mit gleichem normalisierten Namen. Belegt entsteht das durch die B21-Großschreibung ß→SS („Groß“, „Gross“ → beide „GROSS“) und bei Altbeständen mit UUID-Aliassen. Der Autor bearbeitet den Rollenabsatz der zweiten Rolle.
- **Beobachtung** (`repro/a1-role-collision.spec.ts`, Chromium):
  - **A1:** In „GROSS (TELEFON)“ (UUID …021) ein Zeichen tippen und wieder löschen, danach steht der Absatz unter UUID …020.
  - **A1b:** „ (TELEFON)“ löschen, ebenfalls …020.
  - **Keine Rückmeldung:** Es gibt keinen Hinweis an den Autor. Die Sprecherzuordnung „Stimme B“ (…021) gilt für diesen Take nicht mehr, Besetzung und Casting zählen ihn bei der anderen Rolle.
- **Ursache:** Während des Tippens erhält der Absatz kurz eine neue UUID. Beim Zurückkehren zum bekannten Namen löst die Zuordnungstabelle den Namen eindeutig zu einer der beiden UUIDs auf. Für ein Dokument ohne Namensgleichheit ist das korrekt, mit Namensgleichheit ist es eine stille Zusammenlegung.
- **Kleinste Reparaturrichtung:** In `identityPlugin` die vorhandene `attrs.role` behalten, wenn der neue Grundname dem Registernamen dieser UUID entspricht. Mehrdeutige Namen (mehrere UUIDs) beim Aufbau der Tabelle nicht eintragen, für sie keine automatische Zuordnung vornehmen. Eine echte Mehrdeutigkeit nur bei einer neu geschriebenen Rolle sichtbar machen, nicht still entscheiden. A1/A1b als Regressionstest übernehmen.

### K3 · Mittel · Importkorrektur wird bei jedem Öffnen erneut angewendet

- **Stelle:** `web/src/workspace.ts:401` (`activate`, bei jeder Erstaktivierung je Sitzung), `:727`, `:848` mit `web/src/import-normalization.ts:11-38`. `normalizeImportedDocument` schreibt alle Szenen- und Rollenabsätze eines Dokuments mit `sourceImport` groß. Die Originale werden nur beim ersten Mal gespeichert (`Object.hasOwn(source, "stromscriptUppercaseV1")`).
- **Auslöser:** Ein importiertes Dokument öffnen, eine neue Szene „INT. Küche - Abend“ schreiben, speichern, neu laden.
- **Beobachtung** (`repro/a2-reimport-normalize.spec.ts`): Nach dem Neuladen steht im Text „INT. KÜCHE - ABEND“, `changed` ist wahr.
  - **Wiederholung:** Das wiederholt sich bei jedem Öffnen für alles, was der Autor seither geschrieben hat.
  - **Folgen:** zusätzlicher Undo-Schritt, Schließen-Rückfrage, bei Drive/Datei erneute Übertragung.
  - **ß-Verlust:** Ein „ß“ in einer später geschriebenen Rolle wird zu „SS“. Das kann K2 erst auslösen.
  - **Kein Rückweg:** Die Originale dieser späteren Zeilen werden nicht festgehalten.
- **Einordnung:** Der Katalog spricht von „einem einzelnen rückgängig machbaren Korrekturschritt“ für ältere Importe. Das ist nicht einmalig umgesetzt.
- **Kleinste Reparaturrichtung:** Die Korrektur nur ausführen, wenn noch kein `stromscriptUppercaseV1` vorhanden ist (bzw. eine Kennung „korrigiert“ gesetzt wird). Alternativ nur die bei der Korrektur bekannten Absatz-IDs umschreiben. Normale spätere Autorentexte nicht mehr verändern.

### K4 · Niedrig · Testschnittstelle im Auslieferungsprogramm aktiv

- **Stelle:** `desktop-tauri/src-tauri/src/lib.rs:18-45`, `:401-417`. Die Umgebungsvariable `STROMSCRIPT_TEST_DIALOGS` ersetzt alle Datei- und OAuth-Dialoge durch eine JSON-Warteschlange und verlegt die Dateiberechtigungs- und Token-Ablage neben diese Datei.
- **Folge:** Für einen Angreifer mit Prozessumgebung kein Gewinn, aber ein unerwarteter Betriebsmodus der ausgelieferten EXE (z. B. durch eine vererbte Umgebungsvariable).
- **Reparaturrichtung:** Bewusst abwägen. Die Qualifikation prüft gerade die echte EXE über diese Schnittstelle. Mindestens eine sichtbare Kennzeichnung (Fenstertitel/Status) bei aktivem Testmodus, oder ein Build-Feature nur für Testpakete mit getrennter Prüfung der Auslieferung.

## 3. Begründete Verdachtsfälle (nicht bewiesen)

| Kennung | Verdacht | Fehlender Nachweis | Nächste geeignete Prüfung |
| --- | --- | --- | --- |
| V1 · B08 Web | Die vom Anwender gemeldete kurz weichere Einzelzeile beim Tabwechsel im Browser hat denselben Mechanismus wie K1: Teilneurasterung der `will-change`-Ebene mit wechselnder Glättungsart, keine Glyphen- oder Positionsänderung. | Im Browser auf GPU-Hardware nicht reproduziert. Linux-Headless hat keine LCD-Glättung. | Auf einem Windows-Chrome mit GPU je Absatz den Farbsaum vor/nach Tabwechsel messen (vorhandene `web-sharpness.spec.ts`, Kriterium Farbsaum statt nur Box/Edge). |
| V2 · Browserablage | „✓ Lokal gesichert“ meldet eine bestätigte Sicherung, obwohl die Browserablage nur „best effort“ ist. Es wird kein `navigator.storage.persist()` angefordert (im gesamten `web/src` kein Aufruf). | Ob ein Browser die Daten tatsächlich räumt, hängt von Browser und Speicherdruck ab und wurde nicht getestet. | `persist()` anfragen und Ergebnis anzeigen. Bei nicht dauerhafter Ablage zusätzlich zur Downloadkopie raten. Mit Chrome-Speicherdruck und Safari-Profil prüfen. |
| V3 · Kaltstart Windows | Die eigene Qualifikation nennt bis 45,1 s bis zur OCR-Erkennung (frühere 7,7 s). | Keine interne Zeitmessung, OCR ist eine obere Schranke. | `performance.mark` für Fontladung, Ablage lesen, erste Aktivierung und erste Pagination in eine lokale Diagnosedatei. Keine OCR. |
| V4 · Speicherwachstum | Privater Rendererspeicher 183 → 294 MB nach 18 Dokumenten bei fallendem JS-Heap (eigene Messung der Qualifikation). | Kein Langzeitlauf. | Wiederholtes Öffnen/Schließen über 30–60 min mit Speicherkurve. |

## 4. Durchgeführte Prüfungen und Ergebnisse

| Prüfung | Ergebnis |
| --- | --- |
| Quellstände, Produktgleichheit b995 ↔ PR #32, Webkennung, Releasehashes | bestätigt (Abschnitt 1) |
| B08-Kriterium an der ausgelieferten EXE, Lauf 50237752384 | **rot**, siehe K1. Vergleichsvariante ohne Transform stabil LCD |
| Bestehende Suiten lokal (Chromium/Linux): `zoom-anchor` | 14/14 bestanden |
| `drive05`, `drive062`, `drive-lifetime`, `storage06`, `architecture-persistence`, `close-lifetime`, `undo063`, `writing-flow063`, `dialogue-commands`, `workspace-store063`, `shared-projects`, `recent-projects` | 58/59 bestanden. Der eine Fehlschlag (`drive05:225`) fordert einen synthetischen Picker-Schlüssel, der lokal nicht konfiguriert war. Das ist eine Umgebungsfrage, kein Produktbefund |
| Rust `filestore` unter Linux | 22/22 bestanden. Windows-Umbenennungssemantik damit nicht abgedeckt |
| **Bildschirm ↔ tatsächliches PDF** (eigene Probe A3, poppler statt Generatordaten), CALVARIA Classic und KADAITCHA Compact, 125 und 150 % | bestanden. 975 bzw. 693 Bildschirmzeilen in gleicher Reihenfolge auf derselben PDF-Seite, Seitenzahl 19 bzw. 14 gleich. Eingebettete Untergruppen Courier Prime Regular/Bold/Italic, Textgröße 12 pt, Compact-Szenenkopf 14 pt, A4 595,3 × 841,9 pt. Text-Layout bei 125 und 150 % identisch (Zoom wirkt nicht auf das PDF) |
| Zoomanker gegen programmatischen Sprung (Suche über Werkzeugleiste, A4) | Verdacht **widerlegt**. Jede Auswahländerung beendet den Anker (`refinement.ts:519-522`), der Treffer bleibt sichtbar |
| Dokumentwechsel zwischen zwei 224-Seiten-Skripten (A5, Chromium/Linux, 2 Kerne) | warm 92–176 ms bis „Pagination bereit“, keine Long Tasks. Erstaktivierung nach Neuladen 1,1 s, längste Blockade 106 ms. Kein Budget für Tabwechsel definiert, daher nur Messwert |
| Einfügen fremder Rollenabsätze | Absätze erhalten beim Einfügen neue IDs und `role:null` (`interaction.ts:40`, `:83`); keine Übernahme fremder UUIDs |
| Speichern/Quittung lokal und Datei | Quittung nur für die tatsächlich geschriebene Fassung: `prepareCommit` mit Revisionsvergleich (`workspace.ts:271-290`, Revisionsvergleich Zeile 281), Dateispeichern mit Commit-ID, Version und Hash (`native-files.ts:93-117`). Kein Fehler gefunden |
| Drive-Status | „Auf Drive gespeichert“ erst bei bestätigtem Signaturabgleich und Prüfung (`drive-workspace.ts:69-102`), ETag-`If-Match` (`drive-client.ts:627-676`). Nur mit Simulation geprüft, kein Live-Konto |
| Desktopgrenze | Nur eigene Befehle, kein Shell-/FS-/Opener-Plugin (`capabilities/default.json`). CSP restriktiv (`tauri.conf.json`). Dateizugriff nur über ausgestellte Berechtigungen mit Versionsprüfung (`filestore/src/grants.rs:228-277`). Refresh-Token per DPAPI, Web-Token nicht in Ablagen (`drive-client.ts:781`). Paketprüfung verbietet Qt-/GDI-/OAuth-Dateien (`ci/current-display/package.ps1`) |
| GDI-Rückbau | In `web/src` und `desktop-tauri/src-tauri/src` keine GDI-Verweise. `desktop-tauri/qt-surface` liegt weiter im Repository und wird noch von `b17-native-surface.yml` und `integrated-current.yml` gebaut, gehört aber nicht zur Auslieferung. Aufräumen ist Pflege, kein Fehler |
| PR #32 Teständerungen | Der alte DOM-Scroll wird durch echtes Mausrad ersetzt (`helpers/author-scroll.ts`). Das Ziel wird jetzt zusätzlich mit Fokus- und Absatz-ID-Prüfung belegt (`controls064-long.spec.ts:73-79` auf 772aa25). Damit wird nur die Ansteuerung korrigiert, die Anforderung ist erhalten und eher verschärft. Hinweis: Ein programmatischer Scroll ohne Auswahländerung löst den Zoomanker absichtlich nicht |

## 5. Prioritäten für den Haupt-Codex

**Vor dem nächsten regulären Einsatz beheben:**

1. **K1:** Native Regel ohne Kompositionsebene zurück (nur `body.native-shell`), neu messen und das Farbsaumkriterium als Pflichtschritt der Windows-Qualifikation.
2. **K2:** Keine Namenszuordnung bei mehrdeutigen Namen. Eine bestehende Rollen-UUID bleibt beim Bearbeiten erhalten. A1/A1b als Test.
3. **K3:** Importkorrektur nur einmal je Dokument, A2 als Test.

**Kann warten:**
- **K4:** Testmodus kennzeichnen oder trennen.
- **V2:** dauerhafte Browserablage anfragen und anzeigen.
- **V3/V4:** interne Startzeiten, Speicher-Langlauf.
- **Pflege:** Manifest-Erzeugerlauf (Abschnitt 1) ergänzen, `qt-surface`-Workflows aufräumen.

**Ausreichend abgesichert** (in diesem Audit unabhängig bestätigt):
- Konsistenz von Bildschirm und PDF in Chromium.
- Zoomanker gegen Auswahlsprünge.
- Lokale und Datei-Quittungen.
- Desktopberechtigungen und CSP.
- GDI-Freiheit der Auslieferung.

## 6. Bekannte spätere Punkte (keine Regressionen dieser Lieferung)

- **B23:** Szenensprung oben ausrichten. `jumpToScene` beendet den Zoomanker korrekt (`script-navigation.ts:12`), die obere Ausrichtung fehlt weiter.
- **B24:** rechter Klapppfeil.
- **I11:** Dual Dialog.
- **B01/B02/I13:** A4-/Millimeter-Feinabstimmung.
- **Assistenten:** echte Ollama-Anbindung für GEORGE/STEVEN. Die Porträts sind nur visuell.
- **B08 Web:** siehe V1.

Produkt- und Architekturempfehlungen beschränken sich auf K1–K4. Kein Anlass für eine neue Engine, eine Frameworkmigration oder einen Neuaufbau. Die frühere Architekturprüfung (PR #8) trifft für die geprüften Bereiche weitgehend nicht mehr zu: Identitäts-, Revisions- und Ablagegrenzen sind inzwischen ausdrücklich modelliert. Offen ist im Wesentlichen K2.

Reproduktionen: [audit-20261218/repro](audit-20261218/repro/README.md).
