# Bestandsaufnahme zur STROMSCRIPT-Hilfe · I38 · 21.12.2026

Interner Bericht zum Auftrag „STROMSCRIPT – praktische Programmhilfe erstellen und integrieren“. Er hält fest, worauf die Hilfetexte beruhen, was praktisch geprüft wurde, welche Widersprüche dabei auffielen und was offen bleibt. Die Hilfe selbst steht in `docs/hilfe/`.

## Ausgangsstand

`feature/web-workplace-publication` bei `f3b76fd9388dd3cd259e08e2b548d6b9e5015247` (nach der I29/I35-Lieferung `c0ded29`). Arbeitsbranch `feature/program-help`. Vor Beginn und vor der Integration wurde der Remote-Head des Produktbranchs geprüft.

## Verwendete Unterlagen

- Regeln und Katalog: `AGENTS.md`, `CLAUDE.md`, `docs/AUFTRAGSSTANDARD.md`, `docs/BACKLOG.md`.
- Verhaltens- und Formatverträge: `docs/EDITOR_BEHAVIOR.md`, `docs/FILE_FORMAT.md`, `shared/studio.json` (Enter-/Tab-Regeln, Elementnamen).
- Fachverträge: `docs/MENUES_STARTFENSTER.md`, `docs/SKRIPTNOTIZEN.md`, `docs/IDEAS_CONSULTATION.md`, `docs/RECHTSCHREIBUNG.md`, `docs/SEITENUEBERSICHT.md`, `docs/ROLLENNAMEN_ROLLENLISTE_KLANGABSTAENDE.md`, `docs/PLANMINUTEN_FORMATFARBEN.md`, `docs/WEB_PUBLICATION.md`, `docs/RESULT_20261220_ROLLEN_SOLO.md`.
- Vorhandene Oberflächenhilfen: `docs/TIMELINE_HILFE.md` (autorisierter Story-Forge-Text, wird unverändert in die Gesamthilfe eingebunden), Hilfeabsatz im Dialog „Rechtschreibung und persönliches Wörterbuch“ (bleibt als Kurzfassung im Programm).
- Quellcode der beschriebenen Abläufe, unter anderem `main.ts` (Tastatur), `workflow.ts` (Tab-Reihen), `interaction.ts` (Zwischenablage, Kontextmenü), `refinement.ts` (Suche, Ansicht), `file-workflow.ts`, `project-picker.ts`, `drive-workspace.ts`, `workspace.ts`, `web-update.ts`, `ideas.ts`, `script-notes/*`, `forge-plan.ts`, `management.ts`, `session.ts` (Umbenennen), `spelling.ts`, `output.ts`.

## Praktisch in der Oberfläche geprüft

Mit synthetischen Beispielen (DARIUS, MARA, JONAS, ERZÄHLER) im Entwicklungsserver und im gebauten Paket, Chromium:

- Alle Menüs und Untermenüs mit exakten Beschriftungen; Werkzeugleisten-Titel und Kürzel; linke Bereiche, rechte Reiter, Statuszeile und „Infos“.
- Schreibfluss: Szene → Atmo → Rolle → Dialog mit `Enter`; `Tab` nach Rolle (Spielanweisung), nach Dialog (SFX), in Szene/Atmo (Formatwechsel derselben Zeile); `Umschalt+Tab` im Dialog (neue Rolle); `Strg+Enter` mitten im Dialog; Rollenvorschlag in leerer Rollenzeile (nächster Gesprächspartner); Sprechzusatz „(TELEFON)“ ohne neue Rolle; Szenen-Tageszeitvorschläge; `Strg+Z`, `Strg+Umschalt+Z`, `Strg+Y`.
- Ideenpool: mehrzeiliges Einfügen ergibt einzelne Gedanken, `Enter` teilt, `Alt+↑` verschiebt, `Umschalt+Enter` neue Zeile.
- Skriptnotizen: Anlegen über Kontextmenü, Menü der Notiz, Löschen des Gedankens im Pool entfernt die Notiz, `Strg+Z` im Pool stellt beides wieder her.
- George & Steven: vollständiger Ablauf mit synthetischer Rückgabe bis zur Übernahme als neue Idee.
- Rollen & Besetzung: Umbenennen ändert alle Rollenzeilen (Code: nur Rollenzeilen, Zusätze bleiben); Löschen ist für im Skript verwendete Rollen gesperrt.
- Speichern: erster Speicherdialog, Statusanzeigen, Erhalt ungespeicherten Texts nach Neuladen, Öffnen-Dialog, Lokale Sicherungen (leerer Zustand), Drive-Dialoge ohne echte Anmeldung, Update-Hinweistext.
- Dialoge Formatfarben, Oberflächenskalierung, Seitenumbrüche, Titelblatt, Rechtschreibung, Castingtexte, Unterlagen & Berichte.

Zusätzlich prüft `web/tests/program-help.spec.ts` automatisch, dass jeder in der Hilfe fett genannte Menüpfad („**Datei → …**“ usw.) in der Oberfläche existiert, dass alle Verweise auflösen und die Bereichs-/Reiternamen vorhanden sind.

## Widersprüche und Korrekturen

| Fund | Behandlung |
| --- | --- |
| Werkzeugleiste „Suchen · Strg+F“: Die Lupe fragt per Eingabefeld nach dem Wort und springt zum nächsten Treffer. Für `Strg+F` gibt es keinen eigenen Programmweg; es öffnet die Seitensuche des Browsers. „Suchen und Ersetzen“ und „Fehler finden“ (I36) gibt es nicht. | Hilfe beschreibt den tatsächlichen Stand. Programm nicht verändert (nicht beauftragt). Offener Hinweis für einen späteren Auftrag. |
| `docs/EDITOR_BEHAVIOR.md` nennt bei Skriptnotizen noch „Umgesetzt/Umgesetzte ausblenden“; die Oberfläche heißt „Erledigt/Erledigte ausblenden“ (wie `docs/SKRIPTNOTIZEN.md`). | Hilfe verwendet die Oberflächenbegriffe. Vertragsdokument nicht umgeschrieben (Verhaltensvertrag, keine Anleitung). |
| `docs/RECHTSCHREIBUNG.md` nennt „Bearbeiten → Wortaktionen …“ und „Hilfe zur Rechtschreibung …“. Tatsächlich: **Bearbeiten → Rechtschreibung und Wörterbuch …** mit „Aktuelles Wort prüfen …“, „Nächste Fundstelle · Strg+M“ und „Hilfe und Tastenkürzel“. | Hilfe beschreibt den tatsächlichen Weg. |
| `docs/RESULT_20261220_ROLLEN_SOLO.md` beschreibt das Figur-Symbol der Werkzeugleiste und „Werkzeuge → Rollen und Casting …“. Beides ist seit I29 entfallen. | Historischer Bericht bleibt unverändert; Hilfe nennt die aktuellen Wege. |
| Ältere Format-/Verhaltenstexte beschreiben 30-Sekunden-Sicherungen im Anwendungsordner der Windows-App. | Gilt nicht für die Web-App; Hilfe beschreibt die Browserablage und die automatischen Sicherungen vor riskanten Schritten. |
| `Strg+N`, `Strg+Tab` und je nach Browser `Strg+1` bis `Strg+8` gehören im normalen Browserfenster dem Browser. | In Kapitel „Tastenkürzel“ als Hinweis mit Ausweichwegen (Menü, `Strg+Alt+→`). |
| Mac: `Strg+Leertaste`, `Strg+M`, `Strg+Alt+A`, `Strg+Alt+→`, `Strg+Tab` werten nur die Control-Taste aus, andere Kürzel auch `Cmd`. | In der Hilfe benannt. |

## Verbleibende Unsicherheiten

- Echte Google-Drive-Anmeldung, Geräteabgleich mit einem zweiten Gerät und Konfliktfassungen konnten nicht praktisch durchgespielt werden; die Texte beruhen auf Oberfläche, Statusmeldungen und Code.
- Verhalten auf einem echten iPad (Safari, Bildschirmtastatur) ist nur über WebKit in der CI und Touch-Emulation geprüft.
- Welche Kürzel ein bestimmtes Betriebssystem oder eine Browsererweiterung zusätzlich belegt, ist nicht vorhersehbar; die Hilfe nennt jeweils den Menüweg.
- Die PDF-Vorschau im Fenster hängt von der PDF-Anzeige des Browsers ab.
- Die vorhandene Prüfung `ci/check-web-only.py` meldet bereits auf dem Ausgangsstand, dass der Deploy-Job in `web-pages.yml` zusätzlich von `finish` abhängt. Das stammt aus der I29/I35-Lieferung und ist nicht Teil dieses Auftrags; die Prüfung wurde nicht gelockert.

## Gepflegte Stellen

- Projektregel im parallel ergänzten Abschnitt „Verbindliche Pflege der Programmhilfe“ in `AGENTS.md` um den Pflegesatz, Ablageort und die automatische Menüpfadprüfung ergänzt (die parallelen Dokumentcommits `97096d5` und `4e9a74d` wurden übernommen).
- Katalogeintrag I38 in `docs/BACKLOG.md`.
- Pflegehinweise für Autoren der Hilfe in `docs/hilfe/README.md`.


## Abgleich I02/I36 im gemeinsamen Lieferbranch

Die bisherige Bestandsbeschreibung der alten Suche ist durch I02/I36 ersetzt: Kapitel 02/06/10/11/13 und Synonyme nennen die tatsächlich vorhandene nicht modale Suche, Strg+F/Strg+H und manuelle Formatprüfung. `14-suchen-fehler-finden.md` ist die gemeinsame Quelle für beide Werkzeughilfen und die allgemeine Hilfe. Die oben dokumentierte alte Plattformprüfungsabweichung wurde an die bereits vorhandene exakte Web-Topologie einschließlich `finish` angeglichen; Pflichtabhängigkeiten bleiben erhalten. [Laufender Liefernachweis](COORDINATION_FIND_REPLACE.md).
