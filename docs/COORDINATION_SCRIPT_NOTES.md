# I31 / I33 / B32 · Ideenpool und Skriptnotizen

Aktiver eigener Zweig `feature/script-notes-ideas`, Worktree `/workspace/Stromscript-script-notes`, Ausgangsprodukt `d4ce60880ece4da0854a8821395ede3936bc60c9`. Konkreter Anwenderauftrag vom Folgepaket I31/I33/B32 umfasst vollständige Web/PWA-Lieferung, keine Windows-Arbeit.

Dieser Zweig besitzt eigenständige Skriptnotizpositionen, ihre gemeinsame Ideenbearbeitung und Sichtbarkeit, Ideen-Kontextaktionen sowie die kurze Planungsanzeige und direkte Platzierung. Beratung aus PR #53 bleibt vollständig erhalten. Keine Absatzeigenschaft als Anker: Platzierungen werden als eigene logische Grenzpositionen gespeichert und bei Skripttransaktionen mitgeführt, auch durch Löschung beider Nachbarn und des übrigen Skripts. Normale Textlöschung löscht keine Platzierung. Inhalt bleibt ausschließlich am vorhandenen Ideeneintrag.

Die parallele Arbeit I30/I32/B31 liegt zu Beginn in PR #54 (`feature/role-names-acoustic-bulk`); Produkt unverändert `d4ce608`, kein laufender Web-Veröffentlichungsjob. I31 soll dessen `roleListPreview`/`addRoleList`-Weg verwenden, keine zweite Rollenverwaltung. Gemeinsame Anschlüsse an `main.ts`, Kontextbedienung und Pagination gezielt zusammenführen; fremde Arbeitsverzeichnisse und laufende Veröffentlichungen bleiben unangetastet. Vor Integration Produkt und PR erneut lesen, reguläre Zusammenführung, kein Force-Push, serieller bestehender Web-Ablauf.

Geplante Trennung: `web/src/script-notes/` hält private Positionsdaten, differenzierte Dokumenthistorie und Darstellungswidgets. Der reguläre Skriptbaum enthält weiterhin ausschließlich Skriptabsätze; Analyse und Ausgabe erhalten keinen Notiztext. Sichtbare Kästen werden nur für das Editorlayout zusätzlich gemessen; ausgeblendete Notizen nehmen keinerlei Platz ein. Unbekannte erlaubte Metadaten und zukünftige Formate werden erhalten.

Status: Umsetzung begonnen; noch keine neue Qualifikation, Integration oder Veröffentlichung behauptet.

Am 20.12.2026 nach Integration des fremden PR #54 Produkt `b1d41af67a75007fa9968db20311fd6eeb376bd6` regulär übernommen. Einzige Konfliktstelle: Positionsliste der Editorpagination; Notizzeilen und die neue Behandlung benachbarter Klangtypen gemeinsam erhalten. Rollen-/Klangmodule, differenzielle Rollenanlage, Ausgabe und zusätzliche Prüfungen vollständig übernommen, nicht neu implementiert. Dessen Web-Lauf 50691139152 bleibt unangetastet.
