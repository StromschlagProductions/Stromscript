# I31 + I33 + B32 · Skriptnotizen und Ideenaktionen

Eigenständige Skriptnotizen stehen zwischen regulären Absätzen und bearbeiten denselben Ideentext unter derselben UUID. Ihre privaten Grenzpositionen werden unabhängig von Absatzkennungen und Zeitplanung gespeichert und bei normalen Textänderungen mitgeführt, auch durch Löschen beider Nachbarn und des übrigen Skripts. Der verbleibende leere Schreibabsatz ist nur Schemaanforderung. Normale Textlöschung entfernt keine Notiz; gezieltes Entfernen/Umplatzieren und Statusänderungen haben differenzielle Undo-Schritte. Die Ideen-/Beratungshistorie bleibt separat erhalten.

Rechts im Ideenpool am Griff ziehen oder „Ideenaktionen … → Im Skript platzieren …“ wählen und im Skript klicken/tippen oder Enter drücken. Escape bricht ab. Erneutes Platzieren verschiebt denselben Kasten. „Skriptnotiz hinzufügen …“ im Skript-Kontextmenü erzeugt sofort einen neuen Notizeintrag im Pool und fokussiert den Kasten am tatsächlichen Klickort. „Aus Skript entfernen“ erhält den Poolinhalt. „Umgesetzt“, „Umgesetzte ausblenden“ und die obere Wiederanzeige sind reine Status-/Sichtbarkeitsfunktionen.

Der obere Schalter „Skriptnotizen“ blendet alle Notizflächen vollständig aus. Keine Restmarker oder reservierten Flächen; ursprüngliche Skriptgeometrie und Umbrüche werden wiederhergestellt. Einstellungen und Positionen werden gespeichert; bewusstes Anlegen/Platzieren macht sie sichtbar. Kästen sind hellgrau, normal system-ui 12 pt, volle Atmo-/SFX-Inhaltsbreite beider Profile, Skalierung ausschließlich mit Skriptzoom. Lange Texte wachsen kontinuierlich auch über Bildschirmseiten; keine inneren Scrollbalken oder Textkürzung.

Die App-Kontextaktionen des gemeinsamen Ideeneditors folgen beiden Hosts. „Als Rolle übernehmen“ nutzt eine relevante mehrteilige Namensauswahl oder das angeklickte Wort. Die integrierte Rollenliste legt neue Rollen ohne Take an, meldet eindeutige vorhandene und schützt getrennte mehrdeutige Altrollen. Eine gezielte Rücknahme entfernt keine inzwischen benutzten/bearbeiteten Rollen. Die strukturierte Zwischenablage erhält die bestehende Kopie-/Ausschneideabsicht und zulässige unbekannte Ideenmetadaten; verweigertes Ausschneiden löscht keinen Inhalt. Alte Gesten, asynchrone Zwischenablageaktionen und zurückgehaltene Bedienelemente können nach Projektwechsel kein anderes Projekt bearbeiten.

Zeitplanung bleibt relativ und unabhängig von der Skriptposition. Alle Minutenlabels verzichten auf Basiszusätze. Direkte Zeitleistenvorschau mit Pointer/Touch oder Pfeilen/Home/End und Enter ersetzt den Prozentdialog; Escape verwirft ohne Datenänderung. Ohne gültige Zeitbasis entstehen keine erfundenen Minuten und keine Pflichtzielzeit.

Notizen existieren nicht im semantischen Skriptbaum. Spielzeitkern einschließlich `hoerspieltempo/1`, Wort-/Takezählung, gesprochene Besetzung, Produktionsseitenübersicht, PDF, Druck, Fountain und Sprecherunterlagen erhalten ausschließlich regulären Skriptinhalt. Die externe manuelle Beratung aktualisiert weiterhin dieselben Ideenkennungen; Snapshots, Konflikte, Herkunft und atomare Undo-/Redo-Regeln bleiben erhalten. Keine API-/Ollama-Anbindung und keine Windows-Builds.

Datenvertrag: [FILE_FORMAT.md](FILE_FORMAT.md). Bedienvertrag: [EDITOR_BEHAVIOR.md](EDITOR_BEHAVIOR.md). Konkrete Prüfungen: [TESTING.md](TESTING.md). Der Liefernachweis ergänzt tatsächlichen Programmcommit und öffentliche Prüfung nach erfolgreichem Abschluss.


## Öffentlicher Liefernachweis

I31/I33/B32 am 21.12.2026 vollständig auf `9955f29183857d93fce5cccf82db8b183441eef5` veröffentlicht und öffentlich nachgeprüft; [Lieferbericht mit tatsächlichem Lauf, Aufnahmen und Grenzen](RESULT_20261221_SKRIPTNOTIZEN_WEB.md). Öffentlich unter https://larseickstaedt.de/Stromscript/.
