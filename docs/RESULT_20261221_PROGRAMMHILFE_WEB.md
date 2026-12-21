# Ergebnis 21.12.2026 – STROMSCRIPT-Hilfe (I38) · Web/PWA

**Auftrag:** „STROMSCRIPT – praktische Programmhilfe erstellen und integrieren“ vom 21.12.2026 (18:35), einschließlich Integration, Veröffentlichung und öffentlicher Nachprüfung. Keine Windows-Builds oder -Releases.
**Kennung:** I38 (neu). Berührt, aber nicht verändert: I36 (Fehler finden), I37 (Fade-In-Export) – beide in der Hilfe ausdrücklich nicht als vorhanden beschrieben.
**Ausgangsstand:** `feature/web-workplace-publication` bei `f3b76fd`; vor der Integration die parallelen Dokumentcommits `97096d5` und `4e9a74d` (Pflegeregel der Programmhilfe) übernommen.
**Arbeitsbranch:** `feature/program-help`, Vorqualifikation `.github/workflows/web-help.yml`.

## Lieferung

**Öffentliches Programm:** `1a8927b99f399848a8f209f5727914c648806c96` (Produktionsmodus, öffentlich in `build-info.json` bestätigt) · **Öffentlich:** https://larseickstaedt.de/Stromscript/ · **Veröffentlichungslauf:** `50887465700`, erfolgreich.

Die Hilfe selbst ist Commit `3262c7a`. Eine parallele Sitzung hat darauf I02 (Suchen und Ersetzen) und I36 (Fehler finden) integriert, die Hilfe dafür um Kapitel 14 „Suchen und Fehler finden“ sowie Anpassungen in Kapitel 02/06/10/11/13 und den Synonymen ergänzt und den gemeinsamen Stand `1a8927b` veröffentlicht. Um keine zweite Veröffentlichung derselben Änderung zu starten, wurde kein weiterer eigener Lauf angestoßen.

### Zugang und Bedienung

- **Hilfe → STROMSCRIPT-Hilfe** öffnet ein Hilfefenster rechts über der Arbeitsfläche; auf schmalen Bildschirmen (bis 760 px) füllt es das Fenster und zeigt das Inhaltsverzeichnis über „Inhalt“. **Hilfe → Über STROMSCRIPT** und das Startfenster sind unverändert.
- Das Fenster ist nicht modal: Man kann nebenher im Skript arbeiten. Es verändert weder Dokument, Auswahl, Speicherstand noch Dokumenttabs; `Strg+Tab`/`Strg+Alt+→` wechseln aus der Hilfe heraus kein Dokument. `Escape` oder × schließt es, der Cursor kehrt an die Schreibstelle zurück.
- Beim erneuten Öffnen stehen Kapitel, Lesestelle und Suchbegriff wieder da. „‹ Zurück“ führt nach einem Verweis zur vorherigen Stelle.
- Suche: Volltext über alle Abschnitte, unabhängig von Groß-/Kleinschreibung, Umlauten und ß („schrift groesser“ findet „Schrift größer“), mit gleichbedeutenden Wörtern aus `docs/hilfe/synonyme.md` (Figur/Rolle, Notiz/Hinweis/Skriptnotiz, Soundeffekt/SFX/Geräusch, Zoom/Skalierung/größer, Sicherung/Backup/Wiederherstellen …). Treffer zeigen Abschnitt, Kapitel und Textausschnitt; Fundstellen werden im Text markiert. `Enter` öffnet den ersten Treffer, `↓`/`↑` gehen durch die Liste.
- Lazy geladener Programmteil, Bestandteil des integritätsgeprüften Offlinepakets; keine externe Plattform, keine Anmeldung, keine KI.

### Kapitel

Willkommen (mit „Was möchte ich gerade machen?“ und „Was bedeutet diese Funktion?“), Schnellstart, Skript schreiben, Ansicht und Orientierung, Ideen und Story Forge (mit unverändert eingebundenem Story-Forge-Text aus `docs/TIMELINE_HILFE.md`), George und Steven, Überarbeiten und prüfen, Rollen, Besetzung und Unterlagen, Speichern, Sicherungen und Gerätewechsel, Import, Export und PDF, Funktionen und Menüs, Tastenkürzel, Begriffe, Häufige Fragen; seit `1a8927b` zusätzlich „Suchen und Fehler finden“ (von der I02/I36-Lieferung).

### Pflege

Eine Quelle: `docs/hilfe/*.md` (Format in `docs/hilfe/README.md`). Neue Regel in `AGENTS.md` im Abschnitt „Verbindliche Pflege der Programmhilfe“. `web/tests/program-help.spec.ts` prüft bei jeder Veröffentlichung, dass alle in der Hilfe genannten Menüpfade in der Oberfläche existieren und alle Verweise auflösen. Änderungen an `docs/hilfe/**` lösen den Veröffentlichungsablauf aus.

## Prüfnachweise

- Lokal (Chromium, Entwicklungsserver und gebautes Paket): `program-help.spec.ts` 9 bzw. 10 Fälle bestanden, `menu-intro.spec.ts` dev 6 / gebaut 7 bestanden, 54 weitere Menü-/Ansicht-/Rechtschreib-/Story-Forge-Fälle bestanden. Ein Fall in `file-menu.spec.ts` scheitert lokal nur am bekannten Umgebungsmerkmal (Blob-Download heißt „download“); in CI bestanden.
- Vorqualifikation `web-help.yml`, Lauf `50869316125` auf `3262c7a`: Hilfe dev 18 (beide Engines) bestanden, Menüs/Startfenster 12, Zwischenablage/Menüpfade/Solo-Mute/Übersicht/Rechtschreibung/Story Forge 58, Hilfe im gebauten Offlinepaket 20 bestanden. Erster Lauf `50867936847` scheiterte nur an fehlendem PyMuPDF für die vorhandene PDF-Auszugsprüfung; Workflow ergänzt, keine Prüfgrenze verändert.
- Eigener Veröffentlichungslauf `50870655814` auf `3262c7a`: zweimal gestoppt vor dem Deployment, jeweils allein durch `forge-planning.spec.ts:270` in WebKit („+n“ sammelt verdeckte Planungspunkte; Detailliste erschien nicht). Die Hilfe berührt diesen Bereich nicht; der Test war in früheren Läufen nicht gescheitert. Nichts wurde deployt, keine Prüfgrenze verändert. Die beigefügte fehlende Schreibmessung war Folge des Abbruchs.
- Gemeinsamer Veröffentlichungslauf `50887465700` auf `1a8927b` (enthält die Hilfe): vollständige Suite 973 Fälle bestanden, 157 planmäßig ausgelassen, einschließlich `forge-planning.spec.ts:270` in beiden Engines; gebaute Offline-Hilfe 20 Fälle bestanden; Deployment und alle Zoomstufen erfolgreich.
- Öffentliche Nachprüfung im selben Lauf: `program-help.spec.ts` direkt gegen https://larseickstaedt.de/Stromscript/ in Chromium und WebKit, 18 Fälle bestanden (2 nur für das gebaute Paket gedachte Offlinefälle planmäßig ausgelassen; Offline nach Installation ist im gebauten Paket belegt); alle übrigen öffentlichen Prüfungen erfolgreich.

Geprüft wird: Menüzugang, Inhaltsverzeichnis mit allen Kapiteln und Abschnitten, keine unaufgelösten Verweise oder Markdownreste, Alltagsbegriffe in der Suche, Tastaturbedienung (Suche, Enter, Verweis, Zurück, Escape mit Rückkehr an die Schreibstelle), Touch und 400-px-Ansicht ohne seitliches Scrollen, unveränderter Dokumentinhalt/Tabs/Speicherstatus nach Benutzung, erhaltene Lesestelle und Suche beim Wiederöffnen, alle Menüpfade, erhaltene Rechtschreib- und Story-Forge-Hilfe, Öffnen und Suchen offline nach Installation des Pakets.

## Grenzen und offene Punkte

- Echte Google-Drive-Abläufe mit zweitem Gerät und Konfliktfassungen sind aus Oberfläche und Code beschrieben, nicht mit echtem Konto durchgespielt.
- Echtes iPad nicht verfügbar; WebKit und Touch-Emulation in CI.
- Der bei der Bestandsaufnahme gefundene Widerspruch „Suchen · Strg+F“ ist durch die parallele I02-Lieferung behoben; die Hilfe beschreibt den neuen Stand.
- Die zunächst gemeldete Abweichung von `ci/check-web-only.py` hat die parallele Lieferung an die tatsächliche Web-Topologie angeglichen.
- `forge-planning.spec.ts:270` (WebKit) scheiterte in beiden Versuchen des eigenen Laufs und bestand im gemeinsamen Lauf. Die Ursache ist nicht nachgewiesen. Vermutet wird ein Zeitrennen: Beim Neuzeichnen der Zeitleiste werden die „+n“-Knöpfe ersetzt. Das sollte bei erneutem Auftreten gesondert untersucht werden.
- Bestandsaufnahme mit verwendeten Unterlagen, praktisch geprüften Funktionen und gefundenen Widersprüchen: [HILFE_BESTAND_20261221.md](HILFE_BESTAND_20261221.md).
