# I31 / I33 / B32 · Ideenpool und Skriptnotizen

Aktiver eigener Zweig `feature/script-notes-ideas`, Worktree `/workspace/Stromscript-script-notes`, Ausgangsprodukt `d4ce60880ece4da0854a8821395ede3936bc60c9`. Konkreter Anwenderauftrag vom Folgepaket I31/I33/B32 umfasst vollständige Web/PWA-Lieferung, keine Windows-Arbeit.

Dieser Zweig besitzt eigenständige Skriptnotizpositionen, ihre gemeinsame Ideenbearbeitung und Sichtbarkeit, Ideen-Kontextaktionen sowie die kurze Planungsanzeige und direkte Platzierung. Beratung aus PR #53 bleibt vollständig erhalten. Keine Absatzeigenschaft als Anker: Platzierungen werden als eigene logische Grenzpositionen gespeichert und bei Skripttransaktionen mitgeführt, auch durch Löschung beider Nachbarn und des übrigen Skripts. Normale Textlöschung löscht keine Platzierung. Inhalt bleibt ausschließlich am vorhandenen Ideeneintrag.

Die parallele Arbeit I30/I32/B31 liegt zu Beginn in PR #54 (`feature/role-names-acoustic-bulk`); Produkt unverändert `d4ce608`, kein laufender Web-Veröffentlichungsjob. I31 soll dessen `roleListPreview`/`addRoleList`-Weg verwenden, keine zweite Rollenverwaltung. Gemeinsame Anschlüsse an `main.ts`, Kontextbedienung und Pagination gezielt zusammenführen; fremde Arbeitsverzeichnisse und laufende Veröffentlichungen bleiben unangetastet. Vor Integration Produkt und PR erneut lesen, reguläre Zusammenführung, kein Force-Push, serieller bestehender Web-Ablauf.

Geplante Trennung: `web/src/script-notes/` hält private Positionsdaten, differenzierte Dokumenthistorie und Darstellungswidgets. Der reguläre Skriptbaum enthält weiterhin ausschließlich Skriptabsätze; Analyse und Ausgabe erhalten keinen Notiztext. Sichtbare Kästen werden nur für das Editorlayout zusätzlich gemessen; ausgeblendete Notizen nehmen keinerlei Platz ein. Unbekannte erlaubte Metadaten und zukünftige Formate werden erhalten.

Historischer Zwischenstand zu Beginn: Umsetzung begonnen. Der abgeschlossene Lieferstand folgt unten.

Am 20.12.2026 nach Integration des fremden PR #54 Produkt `b1d41af67a75007fa9968db20311fd6eeb376bd6` regulär übernommen. Einzige Konfliktstelle: Positionsliste der Editorpagination; Notizzeilen und die neue Behandlung benachbarter Klangtypen gemeinsam erhalten. Rollen-/Klangmodule, differenzielle Rollenanlage, Ausgabe und zusätzliche Prüfungen vollständig übernommen, nicht neu implementiert. Dessen Web-Lauf 50691139152 bleibt unangetastet.


## Abgeschlossen am 21.12.2026

PR #55 regulär integriert (`d954556`), danach notwendige Rückfall-Buildkorrektur PR #56 (`0c53e34`) und begrenzte WebKit-Schriftregistrierung PR #57. Tatsächlich veröffentlichtes Programm **9955f29183857d93fce5cccf82db8b183441eef5**, kanonischer Lauf **50721439815 vollständig erfolgreich** einschließlich öffentlicher Notiz-/Beratungsfälle und tatsächlich installierter Chrome-PWA mit echter Zwischenablage und Offlinezustand. [Liefernachweis mit Fehlerauswertung und Grenzen](RESULT_20261221_SKRIPTNOTIZEN_WEB.md). I31/I33/B32 im Katalog abgeschlossen. Keine Windows-Arbeit, keine KI-Anbindung, keine parallele Veröffentlichung. Diagnostische Workflow-/Fixtureänderungen des alten Prüfzweigs wurden nicht in den Produktstand übernommen.
