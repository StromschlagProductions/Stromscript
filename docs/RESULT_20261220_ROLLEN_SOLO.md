# Ergebnis 20.12.2026 – Rollen-PDFs Teil B: Rollen-Solo und -Mute

**Auftrag:** Teil B aus „Rollen-PDFs und Rollen-Solo – bestätigter Auftrag vom 19.12.2026“ in `docs/BACKLOG.md`, bis zur gemeinsamen Veröffentlichung für Web und Windows. In dieselbe Veröffentlichung gehören B28 (dunkle Titelleiste der installierten Web-App, `feature/web-theme-color`) und der Wunsch vom 20.12.2026, das Textmarker-Gelb ein kleines bisschen heller zu machen (B27).
**Kennungen:** I26, B27, B28 (Bezug I06).
**Ausgangsstand:** `b3f856f` auf `feature/web-workplace-publication` (veröffentlichtes Programm `b2d1be92`), dazu B28 `2981351` übernommen.
**Arbeitsbranch:** `feature/role-solo`, Vorqualifikation `.github/workflows/role-solo-20261220.yml`.
**Ausgeschlossen:** PR #40/Ollama, Merge nach `main`, Installer, Qt-Rückfallversion, Auswahl in der Story-Forge-Zeitleiste (laut Auftrag später).

## Katalog wiederhergestellt
Der Doku-Commit `b3f856f` (Veröffentlichungsnachtrag zu Teil A) hatte `docs/BACKLOG.md` versehentlich von 1085 auf 149 Zeilen gekürzt; der gesamte Abschnitt „Erhaltene Funktionsideen“ samt I26-Auftrag fehlte. Wiederhergestellt aus `b2d1be9`, mit den beiden Änderungen aus `b3f856f` (B27-Veröffentlichungsstand, neue Zeile B28). Keine weiteren inhaltlichen Änderungen.

## I26 – Rollen-Solo und -Mute

**Ort und Bedienung**
- Rechts neben dem Skript gibt es jetzt drei Reiter: **Szenen | Ideenpool | Rollen**, auf Höhe der Dokumenttabs.
- „Rollen“ ist eine Kanalliste. Jede Rolle hat einen Farbpunkt (eine in der Besetzung hinterlegte Rollenfarbe, sonst eine feste Reihenfolge) und zwei Knöpfe **S** und **M**. Darunter dieselben Knöpfe für **ATMO, SFX, MUSIK** (Farbpunkt in der jeweiligen Formatfarbe).
- Kennzahlen je Rolle: geschätzte Sprechzeit (Dialogwörter der Rolle bei 122 Wörtern je Minute nach `hoerspieltempo/1`, als „≈ 0:25“ und im Tooltip ausdrücklich als Schätzung), Zahl der Takes, Zahl der Szenen. Bei Atmo/SFX/Musik: Einträge und Szenen.
- Das **Figur-Symbol** der Werkzeugleiste öffnet diesen Reiter (bei eingeklappter Leiste klappt es sie auf, aus einem anderen Arbeitsbereich kehrt es zum Skript zurück). Die Besetzung selbst ist unverändert: über „Rollen & Casting …“ unten im Reiter, über die linke Navigation und über „Werkzeuge → Rollen und Casting …“.
- Kein Mischpult: keine Regler, keine Farbwahl, keine gespeicherten Mischungen.

**Regeln wie im Mischpult**
- Ist ein Solo gedrückt, zeigt das Skript nur die Solo-Kanäle; Mute wirkt dann nicht.
- Ohne Solo zeigt es alles außer den stummgeschalteten Kanälen.
- Mehrere Solos und Mutes gleichzeitig sind möglich.
- Ein Take (Rolle, Spielanweisungen, Dialog) gehört zum Kanal seiner Rolle (Rollen-UUID; Rollen ohne UUID nach Namen). Handlung, Übergang, Notiz und Regiehinweis haben keinen eigenen Kanal: bei Solo ausgeblendet, sonst sichtbar.

**Wirkung auf der Skriptseite**
- Gefiltert wird direkt auf der normalen Seite, in Originalschrift und Zoomstufe. Kein eigenes Fenster, keine Kopie: Dieselben Absätze desselben Editors werden nur ausgeblendet.
- Szenenüberschriften mit sichtbarem Inhalt bleiben als schmale, blasse Trennzeile (ohne Besetzungszeile). Szenen ohne sichtbaren Inhalt fallen weg.
- Die Seitenaufteilung folgt dem sichtbaren Inhalt (ausgeblendete Absätze belegen keinen Platz). Take- und Szenennummern bleiben die originalen.
- Sätze sind direkt bearbeitbar; Rückgängig/Wiederholen wie immer. Im gefilterten Zustand sind neue, zusammengeführte oder umformatierte Absätze gesperrt (Enter, Tab-Wechsel, Rücktaste am Zeilenanfang, Formatwechsel). Ein kurzer Hinweis „Gefiltert nur vorhandene Zeilen bearbeiten“ erscheint dann.
- Solange etwas ausgeblendet ist, steht rechts in der Leiste der Dokumenttabs, direkt über der Seite: „**Solo:** DARIUS, MARA“ bzw. „**Ausgeblendet:** ERZÄHLER, SFX“ mit „Alle zeigen“. Der Hinweis liegt nie über dem Skripttext.
- „Alle zeigen“ (dort oder im Reiter) kehrt an dieselbe Bildschirmstelle im vollständigen Skript zurück; der Cursor bleibt im zuletzt bearbeiteten Satz. Gleiches gilt beim Einschalten eines Filters. Lag der Cursor in einem nun ausgeblendeten Absatz, springt er in den nächsten sichtbaren.
- Optional **„mit Stichwort“** (unten im Reiter): vor jedem sichtbaren Take stehen blass die Rolle und die letzte Dialogzeile des vorigen, ausgeblendeten Takes derselben Szene. Voreinstellung aus, je Gerät gemerkt.
- Der Solo-/Mute-Zustand gilt nur für die laufende Sitzung des Dokuments: nicht in der Projektdatei, nach Neuladen oder Dokumentwechsel wieder alles sichtbar.

**PDF mit Filter**
- Ohne aktiven Filter bleibt der normale PDF-Export unverändert (keine Rückfrage).
- Mit aktivem Filter fragt der Export: „Komplettes Skript“ (voreingestellt, fokussiert), „Nur die gefilterte Ansicht“ oder „Abbrechen“.
- Der Auszug trägt oben auf jeder Seite fett „Auszug: nur DARIUS, MARA“ bzw. „Auszug: ohne ATMO, SFX, MUSIK“; Dateiname „Projekt – Auszug.pdf“. Szenen- und Take-Nummern sind die originalen. Szenenüberschriften stehen normal im Auszug, die Besetzungszeile entfällt. Ist „mit Stichwort“ an, stehen die Stichwortzeilen grau im PDF.
- Damit entstehen auch die Geräusch-/Musikliste (Solo auf Atmo, SFX, Musik) und das reine Dialogskript (Mute auf alle drei).

## B27 – Textmarker ein kleines bisschen heller
`markerColor` von `#FFF700` auf `#FFF933` (etwa ein Fünftel in Richtung Weiß; relative Helligkeit 0,93 statt 0,91). Weiterhin kräftiges Neon-Gelb. Die beiden unabhängigen Prüfer (`ci/role-pdfs/check-marker.py`, `ci/audit33/check-pdf.py`) erkennen die Markierung am neuen Farbwert; sonst keine Änderung an Prüfgrenzen.

## B28 – dunkle Titelleiste der installierten Web-App
Unverändert aus `feature/web-theme-color` (`2981351`) übernommen: `theme-color`/`theme_color` `#2b323a` in Seite und Manifest, Prüfung `web/tests/web-theme-color.spec.ts`.

## Geänderte Dateien
- Neu: `web/src/role-solo.ts` (Kanäle, Regeln, Sichtbarkeit, Editor-Erweiterung mit Bearbeitungssperre), `web/src/role-solo-panel.ts` (Reiter, Hinweis, Stelle halten), `web/src/role-solo.css`.
- `web/src/side-plan.ts` (dritter Reiter), `web/src/main.ts` (Erweiterung registriert), `web/src/pagination.ts` (Seitenplan überspringt Ausgeblendetes, eigene Maße für Trennzeilen), `web/src/output.ts` (Option `excerpt`, Vermerk, Gelb), `web/src/refinement.ts` (Figur-Symbol, Rückfrage beim PDF), `web/src/toolbar-menus.ts` (Menüeintrag öffnet weiter die Besetzung).
- Bestandsprüfungen, die die Besetzung über das Figur-Symbol öffneten, gehen jetzt über „Rollen & Casting …“ im Reiter (`appearance043`, `dark-shell`, `document-dialog`, `fountain062`, `refinement`, `workflow04`, `workflow042`, `helpers/ui-comparison`); `forge-integration` erwartet drei Reiter. Keine Prüfung abgeschwächt oder abgeschaltet.

## Prüfungen
- **`web/tests/role-solo.spec.ts`** (synthetische Daten, Chromium, WebKit und echte Windows-Anwendung), PDFs gelesen vom unabhängigen Prüfer `ci/role-solo/check-excerpt.py` (PyMuPDF):
  - Reiter, Reihenfolge der Reiter, Kennzahlen (Sprechzeit, Takes, Szenen), nur S/M, Figur-Symbol, Besetzung erreichbar.
  - Solo zweier Rollen, Mute während Solo wirkungslos, Trennzeilen, entfallende Szene, Mute ohne Solo, Hinweistexte, originale Take-Nummern, Seitenplan, gleiche Bildschirmstelle beim Ein- und Ausschalten, Cursor im bearbeiteten Satz.
  - Bearbeitungssperre (Enter, Rücktaste am Zeilenanfang, Formatwechsel), Rückgängig/Wiederholen, nur Sitzung (Neuladen), danach normales Schreiben.
  - „mit Stichwort“: blasse Antwortzeile, Voreinstellung aus, nach Neuladen gemerkt.
  - PDF: normal ohne Rückfrage; Rückfrage mit Voreinstellung; komplettes Skript gleich lang wie normal; Auszug mit Vermerk auf jeder Seite, ohne ausgeblendete Inhalte und Besetzungszeile, mit originalen Take-Nummern; Geräusch-/Musikliste; reines Dialogskript.
- Eingebunden in die Vorqualifikation, in die vollständige Browser-Suite und in den Windows-Schritt des Veröffentlichungslaufs (`playwright.tauri.config.ts`, `web-pages.yml`).
- **Öffentliche Abnahmeskripte** (`web/scripts/check-public.mjs`, `menu-public`, `paper-public`) durchgesehen: Sie exportieren das PDF ohne Filter (keine Rückfrage) und nutzen weiter `#side-tab-plan`; keine Anpassung nötig.

## Grenzen
- Die Sprechzeit je Rolle ist eine Schätzung: `hoerspieltempo/1` ist ein Gesamttempo einschließlich Pausen und Atmo, hier nur auf die Dialogwörter der Rolle angewandt.
- Kann der kürzere gefilterte Inhalt nicht weit genug scrollen (Stelle nahe Anfang oder Ende), steht sie nach dem Umschalten so nah wie möglich an der alten Lage.
- Rückgängig kann im gefilterten Zustand auch eine frühere Änderung an einem gerade ausgeblendeten Absatz zurücknehmen; das ist sichtbar, sobald „Alle zeigen“ gewählt wird.
- Der Gelbton ist auf Seitenbildern geprüft, nicht auf einem echten Drucker; persönliche Abnahme offen.
- Eine erfolgreiche CI ersetzt keine gestalterische Freigabe durch den Hauptanwender.

## Qualifikation und Veröffentlichung

### Vorqualifikation, Lauf 50586732619 (Programm `18bca5ac`, Branch `feature/role-solo`)
- **Chromium und WebKit:** `role-solo.spec.ts`, `role-pdfs.spec.ts`, `web-theme-color.spec.ts` (20 bestanden) und 167 betroffene Bestandsprüfungen bestanden.
- **Echte Windows-Anwendung (Tauri/WebView2):** `role-solo.spec.ts` (alle fünf Fälle), `role-pdfs.spec.ts`, `integrated-production.spec.ts` bestanden.
- **Gesamtsuite (ein Worker):** 691 bestanden, 0 Ausfälle.
- **Aufnahmen:** Branch `evidence/role-solo-50586732619`, selbst angesehen (Rollen-Reiter, Solo, Mute, Stichwort, PDF-Auszug, Geräuschliste, Dialogskript, Textmarker im neuen Gelb).
- Vorher in WebKit gefunden und behoben: Bei schnell aufeinanderfolgenden Wechseln galt die zuerst gemessene Bildschirmlage nicht durchgehend; die Prüfung wählt außerdem eine Ausgangslage, die auch der kürzere gefilterte Inhalt erreichen kann. Der Menüeintrag „Werkzeuge → Rollen und Casting …“ öffnet wieder direkt die Besetzung (nur das Figur-Symbol öffnet den Reiter).

### Veröffentlichung, Lauf 50591786702 (Programm `b5377f31`)
- Der erste Veröffentlichungslauf 50589825624 (`c66803b5`) scheiterte im Windows-Schritt an der Taktprüfung der Eingabesteuerung von `b17-paced-input` (Takt-Abweichung 32 ms statt unter 30 ms); nichts wurde bereitgestellt, der Lauf wurde danach abgebrochen. Als Vorsorge erneuert die Rollenliste sich seitdem nur bei sichtbarem Reiter oder aktivem Filter und erst nach einer Schreibpause, damit sie beim Schreiben keine Rechenzeit kostet.
- **Lauf 50591786702, alle Jobs grün:** Windows-Paket mit `cargo test --workspace`, gepackte Anwendung mit `role-solo.spec.ts`, `role-pdfs.spec.ts` und den übrigen Funktionsprüfungen, Taktprüfung, Ressourcenprüfung, alle Zoomstufen in Windows und im Browser, vollständige Browser-Suite in Chromium und WebKit, Offline-Paket, Web-Bereitstellung und öffentliche Abnahme unter https://larseickstaedt.de/Stromscript/ (Programm `b5377f31beeb38cada3d0b2e85f36f325e242d92`).
- **Windows-Release:** `v0.6.4-DEV-common-display-b5377f31`, Tag automatisch gesetzt (PR #48), ZIP `STROMSCRIPT-DEV-Windows-x64-b5377f31.zip`, ZIP-SHA256 `250fb9a79cdd2f9ad32f33cd85e31b92397541a0350e2234d749266b67cc959a`, EXE-SHA256 `fa8d03c1679a941cc686f6c129c8fc0b5412cfcfcdbebc88cbf74698a4f96944`; anonymer Download, frische Entpackung und alle Manifestdateien geprüft.
- Kein Merge nach `main`, kein Installer, PR #40 nicht enthalten.
- **Nebenprüfung „PR-Prüfungen“ (Lauf 50591792249):** Qt-Build und Schreiblatenz grün; in den Browserprüfungen scheiterte zweimal (auch in der Wiederholung) nur `forge-planning.spec.ts:104` in WebKit beim Ziehen eines Gedankens auf die Story-Forge-Zeitleiste (689/690 übrigen bestanden). Derselbe Fall scheiterte dort schon am 19.12.2026 vor dieser Arbeit (Lauf 50509918946, Programm `d90c1603`) und bestand in der Vorqualifikation und im Veröffentlichungslauf dieses Programmstands. Er berührt weder Rollen-Solo noch PDF; als bestehende Unzuverlässigkeit dieses Falls unter Trace-Aufzeichnung offen, nicht in dieser Lieferung behoben.
