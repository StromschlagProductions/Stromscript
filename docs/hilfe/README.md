# STROMSCRIPT-Hilfe · Quelldateien

Diese Dateien sind die einzige Quelle der Programmhilfe unter **Hilfe → STROMSCRIPT-Hilfe**. Anzeige, Inhaltsverzeichnis und Suche lesen dieselben Texte; sie werden beim Bauen in die App gebündelt und funktionieren offline. Diese README wird nicht angezeigt.

## Pflege

Bei Änderungen an sichtbarer Bedienung, Menüpfaden oder Tastenkürzeln die betroffenen Kapitel und Suchbegriffe im selben Auftrag mitändern (siehe `AGENTS.md`). Die Prüfung `web/tests/program-help.spec.ts` gleicht alle in der Hilfe genannten Menüpfade (`**Datei → …**` usw.), Seitenbereiche und Reiter mit der tatsächlichen Oberfläche ab und schlägt bei Abweichungen fehl.

Nur vorhandene Funktionen beschreiben. Geplante Wünsche aus `docs/BACKLOG.md` gehören nicht in die Hilfe. Beispiele sind kurz, fiktiv und synthetisch.

## Aufbau einer Datei

- Dateiname mit zweistelliger Reihenfolge, zum Beispiel `03-ansicht.md`.
- Kopf zwischen `---`-Zeilen: `id` (Kapitelkennung), `titel`, `kurz` (eine Zeile für das Inhaltsverzeichnis), optional `suchbegriffe` (kommagetrennt, für die Suche, nicht sichtbar).
- `# ` wird nicht verwendet; der Kapiteltitel kommt aus dem Kopf.
- `## Abschnittstitel {#kennung}` beginnt einen Abschnitt mit fester Sprungmarke. Kennungen sind innerhalb der ganzen Hilfe eindeutig, klein, ohne Umlaute.
- `### Zwischentitel` gliedert einen Abschnitt.
- Absätze, Listen mit `- ` oder `1. `, Hinweise mit `> `.
- Tabellen mit `| Spalte | Spalte |`, zweite Zeile `| --- | --- |`.
- Inline: `**fett**`, `` `Strg+S` `` als Taste, Verweise `[Text](#kennung)`.
- `<!-- suchbegriffe: Begriff, Begriff -->` innerhalb eines Abschnitts ergänzt unsichtbare Suchwörter.
- `<!-- einbinden: zeitleiste -->` bindet den autorisierten Oberflächentext aus `docs/TIMELINE_HILFE.md` unverändert ein (eine Quelle für Story-Forge- und Gesamthilfe).
