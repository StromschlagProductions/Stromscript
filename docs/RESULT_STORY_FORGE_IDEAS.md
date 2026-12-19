# Ergebnis · Story Forge Ideenliste und „Mein Plan“ (I23)

Branch `feature/story-forge-ideas`, Grundlage `e9401eb` (= Kopf von PR #43 `fix/story-room-fit-exact-axis`, Nachfolger von `765e73d`/`d137b010`). Der PR richtet sich gegen `fix/story-room-fit-exact-axis`, damit das Delta nur diese Arbeit enthält. Kein Merge, keine Veröffentlichung; Übernahme durch den Haupt-Codex. PR #40 (Ollama) ist weder vorausgesetzt noch enthalten. Bs Zeitgrafik-/Porträtarbeit ist unverändert.

## Commits

| Commit | Inhalt |
|---|---|
| `075fbca` | Datenmodell `project.ideas`, Validierung, Metadatenentwürfe ohne ältere Ideenkopie, Speicherhaken für sekundäre Editoren; `docs/FILE_FORMAT.md` |
| `0fcc7b1` | Ideen-Editor, Kurzansicht, „Mein Plan“ rechts, Umbenennung „Story Room“ → „Story Forge“ mit Wechsel Ideen/Zeitleiste |
| `ee894e8` | Neue Abnahme `web/tests/story-forge-ideas.spec.ts`; bestehende Tests/Windows-Nachweis auf den neuen Menünamen |
| `7e9f959` | Workflow `story-forge-ideas.yml` (Chromium, WebKit, Offlinepaket, Windows-Tauri) |
| `27b0353` | Umschalter in der Kopfzeile (keine Mehrhöhe), flachere Seitenleiste, deterministischer Cursor im Test |
| `6680542`, folgende | Aufnahmen, dieser Bericht, Katalog I23; synthetische Drive-Konfiguration im Workflow |


## Implementiert

- **Ideenliste** (`web/src/ideas.ts`): ein kleiner ProseMirror-Editor (dieselbe Technik wie das Skript, kein neuer allgemeiner Editor). Absatz = Eintrag mit unsichtbarer UUID. Enter teilt am Cursor, Umschalt+Enter (auch Strg+Enter) bricht innerhalb des Eintrags um, Rückschritt am Anfang/Entf am Ende verbinden, Alt+↑/↓ verschiebt den Eintrag (bzw. alle ausgewählten), dezente Griffe erlauben Ziehen mit der Maus. Durchgehende Auswahl über Einträge. Ganze Einträge (auch der vollständige Text eines einzelnen Eintrags) werden als Einträge kopiert/ausgeschnitten und neben dem Zieleintrag eingefügt; Verschieben (Ausschneiden/Einfügen, Ziehen, Alt+Pfeile) erhält die Kennung, Kopien erhalten neue. Teilauswahlen und Text aus anderen Anwendungen werden als normaler Text eingefügt (mehrzeiliger Klartext → ein Eintrag je Zeile). Am Ende „Nächsten Gedanken schreiben …“. Keine Titel, Status, Farben oder Zusatzfelder.
- **Kurzansicht**: ein Schalter pro Ansicht (Gerätevorgabe, nicht im Projekt). Erste Textzeile mit Auslassungspunkten; nur der Eintrag mit dem Cursor ist vollständig. Kein gespeicherter Klappzustand pro Eintrag, keine Zusammenfassung. In der Kurzansicht führen ↑/↓ (mit Umschalt: Auswahl erweitern) am Eintragsrand in den Nachbareintrag, damit eingeklappte Zeilen die Tastaturbedienung nicht verschlucken.
- **Story Forge**: Menüpunkt „Story Room“ heißt „Story Forge“ (gleiche Bereichs-ID `workshop-section-6`, gleiche Position). Direkter Wechsel „Ideen | Zeitleiste“ in der Kopfzeile, zuletzt gewählte Ansicht wird auf dem Gerät gemerkt; Standard bleibt die Zeitleiste. Zeitleiste, Erzählmodelle, Porträts und Hilfe unverändert; nur die sichtbare Hilfeüberschrift nennt jetzt „Story Forge“.
- **Mein Plan** (`web/src/side-plan.ts`): In der vorhandenen rechten Leiste ersetzt „Szenen | Mein Plan“ die bisherige Überschrift. Dieselbe Liste (ein Editor, der zwischen den Ansichten umgehängt wird): lesen, bearbeiten, umsortieren, ergänzen; Kurzansicht dort zunächst aktiv; „In Story Forge öffnen“ zeigt denselben Eintrag. Verstellbare Breite, F6/Pfeil-Einklappen und Szenennavigation unverändert.
- **Speicherung**: `project.ideas` im Projektteil der `.stromscript`-Datei, eine Liste pro Skriptdokument (auch bei leerem Skript). Listenänderungen gelten als Dokumentänderung (Statusanzeige, automatische Sicherung nach den bestehenden Verträgen) und erzeugen keine Skriptänderung. „Gespeichert“ wird erst bestätigt, wenn auch der ausstehende Listenstand übernommen ist. Lokale Ablage, Datei, Drive, Wiederherstellung und Konfliktwege sind die vorhandenen, weil die Liste Teil des Dokuments ist. Ältere Dateien öffnen unverändert; leere Listen werden nicht geschrieben; unbekannte Projekt- und Eintragsfelder bleiben erhalten.
- **Rückgängig**: eigener Verlauf je Dokument. Strg+Z/Y und Bearbeiten › Rückgängig/Wiederholen wirken auf den zuletzt fokussierten Editor. Ein Skript-Undo, das ältere Projektmetadaten zurückschreibt (z. B. Profilwechsel), stellt die Ideen ausdrücklich nicht zurück (`ideasGuard`). Projektwechsel behält pro Dokument Liste und Verlauf; externe Dokumentersetzung (Drive-Übernahme, Wiederherstellung) übernimmt die neue Liste ohne alten Stand zurückzuschreiben.
- **Ausgaben**: PDF, Fountain, Sprecher-/Szenenberichte lesen `project.ideas` nicht; Fountain-Export enthält keine Planungsnotizen.

## Tatsächlich bestandene Prüfungen

- Lokal, Chromium (Linux, Dev-Server): neue Abnahme 8/8, dreifach wiederholt 21/21 ohne Ausreißer (vor Hinzufügen des Drive-Falls); betroffene Suiten (Story Room/Forge, Zeitgrafik, Erzählmodelle, Navigation, Zoom-Anker, workflow042) 71 bestanden.
- Lokal, vollständige Chromium-Suite (389 Tests, Zwischenstand vor `27b0353`): 318 bestanden, 64 übersprungen, 7 rot – Einordnung unten.
- CI-Lauf [50399883515](https://github.com/StromschlagProductions/Stromscript/actions/runs/50399883515) auf dem Programmstand dieses PR: Story-Forge-Abnahme Chromium + WebKit 16/16; tatsächliche Windows-Tauri/WebView2-Anwendung 7/7 der Story-Forge-Abnahme (Zwischenablage-, Dokumentreiter-, Drive- und Ausgabedateifälle dort bewusst übersprungen und browserseitig geprüft); betroffene Bestandssuiten (Story Room/Forge, Erzählmodelle, Navigation, Datei, Editor, Undo, Drive, Arbeitsbereich, Ausgaben) Chromium + WebKit 114 bestanden, 2 rot = der unten beschriebene vorbestehende `story-room.spec.ts`-Fall. Der Schritt „Gebautes Offlinepaket“ wurde in diesem Lauf wegen des vorangehenden roten Schritts nicht ausgeführt.
- Echte Browser-Aufnahmen beider Ansichten: `docs/story-forge-evidence/`. Windows-Aufnahmen als CI-Artefakt.

## Offen bzw. nicht als bestanden ausgewiesen

- **`story-room.spec.ts` (420-px-Fenster, Diagrammlage < 790 px)** ist rot, aber nicht durch diese Arbeit: auf der unveränderten Grundlage `e9401eb` lokal identischer Wert 818,75 px. Wahrscheinlich Folge der größeren Porträts aus PR #43; der PR-#43-Workflow führt diesen Test nicht aus. Nicht korrigiert, um Bs Porträtarbeit nicht zu überschneiden.
- **`drive05` Picker-Fall** braucht die synthetische Drive-Konfiguration (`ci/configure-drive.mjs` mit Platzhalterschlüssel); im Workflow gesetzt und dort grün, lokal ohne Konfiguration rot.
- **Lokal umgebungsbedingt rot, auf der Grundlage gleich**: `file-menu.spec.ts:22`, `casting-text.spec.ts:15` (Downloadname „download“ in dieser Sandbox), `scene-timeline.spec.ts:204` (innerer Diagrammscroll seit PR #43 entfernt).
- Kein echtes Google-Konto und kein echtes zweites Gerät; Drive nur über den vorhandenen synthetischen Drive-Vertrag (Übernahme und Abgleich einer reinen Listenänderung).
- Zwischenablage in Tests über synthetische Clipboard-Ereignisse, nicht über die Betriebssystem-Zwischenablage.
- Qt-Rückfallversion nicht erweitert (Vorgabe: keine neuen Produktfunktionen in Qt); ob sie `project.ideas` als unbekanntes Projektfeld erhält, ist hier nicht geprüft.
- Gestalterische Abnahme durch den Hauptanwender steht aus. Eine grüne CI ersetzt sie nicht.

## Hinweise für die Integration

- Vollständiges Delta gegen `fix/story-room-fit-exact-axis` übernehmen. Berührte Bestandsdateien: `main.ts`, `model.ts`, `workspace.ts`, `workshop.ts`, `reorder.ts` (optionaler Griff-Selektor), `timeline/help.ts` (aria-Label), `docs/TIMELINE_HILFE.md` (eine Überschrift), `ci/current-display/desktop-proof.py` (Menüname).
- Bestehende Tests, die „Story Room“ per Name ansprechen, sind umgestellt; Testtitel und Dateinamen bleiben.
- Für spätere Zeitleisten-Planungspunkte und Szenenbezüge stehen die stabilen Eintragskennungen bereit; nichts davon ist vorweggebaut.

Kennungen: I23 (neu), berührt I08, I03, I01 und B24 (Leiste unverändert).
