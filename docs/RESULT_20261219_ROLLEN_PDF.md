# Ergebnis 19.12.2026 – Rollen-PDFs Teil A: Textmarker und Sammelausgabe

**Auftrag:** Teil A aus „Rollen-PDFs und Rollen-Solo – bestätigter Auftrag vom 19.12.2026“ in `docs/BACKLOG.md`, bis zur gemeinsamen Veröffentlichung für Web und Windows.
**Kennungen:** B27, I25 (Bezug I06). Teil B (I26, Rollen-Solo/-Mute) ist nicht Teil dieser Lieferung.
**Ausgangsstand:** `eb85e20` auf `feature/web-workplace-publication` (veröffentlichtes Programm `d90c1603`).
**Arbeitsbranch:** `feature/role-pdfs`, Vorqualifikation `.github/workflows/role-pdfs-20261219.yml`.
**Ausgeschlossen:** PR #40/Ollama, Merge nach `main`, Installer, Qt-Rückfallversion.

## B27 – Textmarker statt Fett

- Die Schrift der gewählten Rolle bleibt in Stärke, Größe und Art unverändert. Die bisherige Fett-Hervorhebung (`boldRole`) ist entfernt; sie hatte zudem Handlungszeilen nach dem Take mit fett gesetzt.
- Ein Take ist die Rollenzeile mit unmittelbar folgendem Dialog und Spielanweisungen. Jedes andere Element (Handlung, Atmo, SFX, Musik, Szene) beendet ihn und bleibt weiß.
- Hinter dem ganzen Take liegt ein gleichmäßiger Streifen in Neon-Textmarker-Gelb (`#FFF700`, relative Helligkeit 0,91; schwarze Schrift bleibt kontrastreich): Take-Nummer, Rollenname, Spielanweisung und alle Dialogzeilen. Zunächst war ein sanftes `#FFF3A6` umgesetzt; der Hauptanwender wünschte um 21:58 „etwas neon gelber – textmarker mäßig“. Der darauf schon gestartete Veröffentlichungslauf 50538577472 wurde vor jeder Bereitstellung abgebrochen.
  - CALVARIA Classic: von der linken bis zur rechten Take-Nummer.
  - KADAITCHA Compact: von der linken Take-Nummer bis zum rechten Satzspiegel.
- Über Zeilenumbrüche läuft der Streifen ohne Lücke. Bei einem Seitenwechsel mitten im Take endet er auf der ersten Seite mit der letzten Zeile und beginnt auf der Folgeseite mit der Zeile „DARIUS (FORTS.)“.
- Die Flächen werden vor dem Text gezeichnet; der Text liegt darüber.
- **Normales PDF:** Ohne Auswahl entsteht keine Fläche. Gegen den Ausgangsstand verglichen: identische Seiteninhalte (Content-Streams) und Schriften in beiden Profilen. Die Rohbytes eines PDFs unterscheiden sich schon bisher bei jedem Export (Zeitstempel, Kompression); ein bytegenauer Vergleich ist daher nicht möglich und wird von keiner bestehenden Prüfung festgehalten.
- Mit Markierung bleiben alle Textplatzierungen (Schrift, Größe, Position, Seitenzahl) identisch zum normalen PDF.

## I25 – Sammelausgabe

Ort: **Unterlagen und Berichte → Bericht „Rollen“ bzw. „Sprecher“** (auch über die Werkzeugleiste „Berichte“). Über der Tabelle steht der Bereich „Sammelausgabe“.

- **Auswahl:** alle Rollen bzw. Sprecher mit mindestens einem Take, je mit Take-Zahl, voreingestellt alle; „Alle“ und „Keine“.
- **Je Rolle:** ein PDF des vollständigen Skripts je Rolle, deren Takes markiert sind.
- **Je Sprecher:** laut Besetzung ein PDF je Sprecher, in dem alle seine Rollen markiert sind; die Liste zeigt „· 2 Rollen“.
- **Dateinamen:** automatisch aus Projektname und Rolle bzw. Sprecher, z. B. „KADAITCHA – DARIUS.pdf“. Dafür wird die bestehende Namensbildung verwendet: Umlaute bleiben, unter Windows unzulässige Zeichen werden ersetzt. Gleiche Namen in einer Sammlung bekommen „ (2)“.
- **Browser:** eine ZIP-Datei „KADAITCHA – Rollen-PDFs.zip“ bzw. „… – Sprecher-PDFs.zip“, keine Einzel-Downloads. Die PDFs liegen unkomprimiert in der ZIP (sie sind selbst schon komprimiert), Dateinamen als UTF-8.
- **Windows-App:** Ein Klick öffnet einmal den Ordnerdialog. Gibt es dort schon gleichnamige Dateien, fragt STROMSCRIPT:
  - „Zusätzlich mit neuem Namen ablegen“ (z. B. „… (2).pdf“; die vorhandenen Dateien bleiben unberührt),
  - „Vorhandene ersetzen“ (nur ausdrücklich),
  - oder „Abbrechen“.
- **Fortschritt und Abbrechen:** Fortschrittsbalken und „PDF 3 von 20: DARIUS“. „Abbrechen“ beendet nach dem gerade laufenden PDF.
  - Im Browser entsteht dann keine ZIP-Datei.
  - In der Windows-App ist dann nichts geschrieben: Die PDFs werden erst nach vollständiger Erzeugung in den Ordner geschrieben, jede Datei vollständig über eine temporäre Datei im selben Ordner.
  - Schließen des Berichts bricht ebenfalls ab.
- **Einzelausgabe:** Die bisherigen Knöpfe „Rollenskript PDF“ und „Sprecherskript PDF“ je Zeile bleiben erhalten und tragen jetzt ebenfalls den Textmarker.

### Windows-Plattformdienst
Neue begrenzte Befehle der Tauri-Hülle: `native_choose_folder`, `native_folder_existing`, `native_folder_write` (`desktop-tauri/src-tauri/filestore/src/folders.rs`).
- Ein Ordner wird nur über den nativen Dialog freigegeben, die Freigabe gilt für die laufende Sitzung.
- Der Renderer nennt danach nur die Freigabe und einen reinen PDF-Dateinamen. Pfadteile, reservierte Gerätenamen und unzulässige Zeichen werden abgelehnt.
- Ohne ausdrückliches Ersetzen schreibt der Dienst nie über eine vorhandene Datei (`AlreadyExists`).
- Es gibt kein allgemeines Dateisystem-Plugin.

## Prüfungen
- **`web/tests/role-pdfs.spec.ts`** (synthetische Daten), mit dem unabhängigen Prüfer `ci/role-pdfs/check-marker.py` (PyMuPDF), der die echten PDFs liest:
  - **B27 direkt am Modul, beide Profile:** gelb hinterlegte gegenüber weißen Textstellen, keine fette Dialogschrift, 12 pt, Take über zwei Seiten samt „(FORTS.)“, normales PDF ohne Fläche und mit identischem Textlayout, Streifenbreite.
  - **Einzelausgabe über die echte Bedienung:** „Rollenskript PDF“.
  - **Sammelausgabe je Rolle und je Sprecher:** Auswahl, Dateinamen, ZIP-Inhalt bzw. Zielordner. In der Windows-App zusätzlich ein zweiter Lauf in denselben Ordner mit „neuem Namen“ (vorhandene Dateien bytegleich und unverändert), Abbrechen an der Rückfrage (nichts geschrieben), ausdrückliches Ersetzen, keine temporären Reste.
  - **Viele Rollen (30, Browser):** sichtbarer Fortschritt, Abbrechen ohne ZIP, danach vollständige ZIP mit 30 PDFs.
- **Rust:** drei neue Tests für den Ordnerdienst (Neuanlage, kein stilles Überschreiben, ausdrückliches Ersetzen, unzulässige Namen, Datei statt Ordner). Im Veröffentlichungslauf laufen sie unter Windows.
- **Angepasste Bestandsprüfung:** `ci/audit33/check-pdf.py` erwartete die Hervorhebung bisher als Fettdruck. Sie prüft jetzt dieselbe Aussage („nur der zugewiesene Sprecher ist hervorgehoben“) am Textmarker; zusätzlich ist dort jetzt die Dialogschrift nicht fett. Keine Grenze gelockert, kein Test abgeschaltet.
- **Öffentliche Abnahmeskripte:** `web/scripts/check-public.mjs` und die öffentlichen Playwright-Konfigurationen (`menu-public`, `paper-public`) gegen die Änderungen durchgesehen. Sie nutzen „Berichte“ nicht und exportieren nur das normale PDF, dessen Inhalt unverändert ist; daher keine Anpassung nötig.
- **Einbindung:** neue Prüfung in die vollständige Browser-Suite (Chromium, WebKit) und in den Windows-Schritt des Veröffentlichungslaufs aufgenommen; Aufnahmen unter `previews/role-pdfs` bzw. `evidence/role-pdfs`.

## Grenzen
- Der Gelbton ist auf Bildschirmaufnahmen und PDF-Seitenbildern geprüft, nicht auf einem echten Drucker. Die persönliche Abnahme im Ausdruck bleibt offen.
- Abbrechen wirkt nach dem gerade laufenden PDF (bei großen Skripten etwa eine bis zwei Sekunden).
- Rollen ohne Take erscheinen nicht in der Sammelauswahl, weil ihr PDF nichts markieren würde. Sprecher ohne Besetzungseintrag erscheinen nicht unter „je Sprecher“.
- Die Ordnerfreigabe gilt nur für die laufende Sitzung; beim nächsten Mal fragt der Ordnerdialog erneut.
- Eine erfolgreiche CI ersetzt keine gestalterische Freigabe durch den Hauptanwender.

## Qualifikation und Veröffentlichung

### Vorqualifikation, Lauf 50535046621 (Programm `93145f5f`, Branch `feature/role-pdfs`)
- **Chromium und WebKit:** `role-pdfs.spec.ts` vollständig bestanden, ebenso die betroffenen Bestandsprüfungen (Audit-33-Sprecher-PDF K2, Berichte/Rollenskript, Werkstatt, Ausgabewarteschlange, Fountain-Rollen, Seitenumbruch, Casting-Text mit echten Dateinamen).
- **Echte Windows-Anwendung (Tauri/WebView2):**
  - `cargo test --workspace` mit den drei neuen Ordnertests bestanden.
  - Einzelausgabe, Sammelausgabe in den Zielordner und die drei Wege der Rückfrage (neuer Name, Abbrechen, Ersetzen) bestanden, ebenso je Sprecher und `integrated-production`.
  - Die Fälle mit direktem Modulaufruf bzw. Browser-ZIP sind dort bewusst übersprungen.
  - `audit33-native` brach nach 10 Sekunden beim Neustart der App mit Zeitüberschreitung ab, bevor er Berichte oder PDFs erreicht. Dieser Fall läuft sonst ausschließlich mit dem gepackten portablen Programm (so auch im Veröffentlichungslauf), in der Vorqualifikation dagegen mit dem ungepackten Build. Seine Sprecher-PDF-Aussage ist im Browser (K2) mit der angepassten Prüfung grün.
- **Gesamtsuite (818 Fälle, ein Worker):** 678 bestanden, 139 übersprungen, 1 Ausfall. Der Ausfall war `projection-scopes` (Chromium; Cursorbewegung erzeugte DOM-Änderungen), in WebKit bestanden. Lokal besteht der Fall mit diesem Stand 5 von 5 Mal; er berührt weder PDF noch Berichte.
- **Aufnahmen:** Branch `evidence/role-pdfs-50535046621`, selbst angesehen:
  - Browser- und Windows-Bedienbereich,
  - Fortschritt bei 30 Rollen,
  - PDF-Seitenbilder beider Profile mit Seitenwechsel,
  - in Windows erzeugte Rollen- und Sprecher-PDFs.

### Veröffentlichung, Lauf 50539134976 (Programm `b2d1be92`)
- Der erste Veröffentlichungslauf 50538577472 (`86a0cba1`) wurde nach dem Farbwunsch nach wenigen Minuten und vor jeder Bereitstellung abgebrochen.
- **Lauf 50539134976, alle Jobs grün:**
  - Windows-Paket mit `cargo test --workspace`. In der gepackten portablen Anwendung bestanden `role-pdfs.spec.ts` und `audit33-native`.
  - Alle Zoomstufen in Windows und im Browser.
  - Vollständige Browser-Suite in Chromium und WebKit, Offline-Paket.
  - Web-Bereitstellung und öffentliche Abnahme unter https://larseickstaedt.de/Stromscript/ (Programm `b2d1be92e4ab84f0b70ebe19e09eefe26c8cfe39`).
- **Windows-Release:** `v0.6.4-DEV-common-display-b2d1be92`, Tag automatisch gesetzt (PR #48), ZIP-SHA256 `3969d455fd4128c9d667425149ba046f24ef0dd79d5428b7631a95171b0b4473`, EXE-SHA256 `07148bd507d64f737f346d2d952441229d46cf78d153752ede1740ab63499567`.
  - Im ersten Versuch des Freigabe-Jobs lieferte GitHub die gerade hochgeladene ZIP beim anonymen Prüfdownload noch mit 404 aus. Release und Tag waren da schon korrekt angelegt.
  - Die Wiederholung nur dieses Jobs (Versuch 2) hat Tag und Release unverändert geprüft und den anonymen Download samt frischer Entpackung verifiziert. Nichts wurde neu gebaut.
- Kein Merge nach `main`, kein Installer, PR #40 nicht enthalten.
