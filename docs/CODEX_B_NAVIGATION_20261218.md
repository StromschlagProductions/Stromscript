# Auftrag an Codex B – rechter Klapppfeil und verlässliche Szenensprünge

Verbindlicher Folgeauftrag vom 18.12.2026. Berührt **B24/I19 und B23**, erhält **B20, B25/I22 und B08/K1**. Bitte vollständig implementieren und integrationsfertig liefern, nicht bei einer Untersuchung oder einem anklickbaren Entwurf stehen bleiben.

## Ziel und Arbeitsteilung

Die rechte Szenenleiste erhält einen schnell erreichbaren grünen Klapppfeil. Ein Klick auf eine Szene zeigt deren Überschrift zuverlässig oben im sichtbaren Skriptbereich und den folgenden Text darunter. Beide Funktionen im gemeinsamen Web-/Tauri-Editor umsetzen.

Du bearbeitest ausschließlich diese Navigationsrunde. Der Haupt-Codex führt die Audit-Reparatur und die gemeinsame Auslieferung fort. Seine laufenden Prüfungen/Veröffentlichungen nicht abbrechen, umschreiben oder durch diesen Folgeauftrag blockieren. Fertiges Delta anschließend in den nächsten passenden gemeinsamen Build übernehmen lassen. Kein eigener Installer, keine separate öffentliche Webfassung und kein eigenständiger Produktrelease durch B.

## Ausgangsstand vor Beginn abgleichen

Zuerst AGENTS.md, den aktuellen docs/BACKLOG.md auf main und die relevanten aktuellen Verhaltens-/Dateiformat-/Prüfverträge lesen. main dient hier als Quelle der Aufträge, nicht ungeprüft als neueste Produktquelle.

Beim Formulieren dieses Auftrags:
- PR #36: integration/audit33-repairs, Kopf **e4a2f285c22bce21d159f9bc14899c8a92bf7e5e**. Laut PR-Beschreibung sind A/PR #35 (Rollenidentität, einmaliger Import) und B/PR #34 (flache Tabs, Goldakzent, sichere inaktive Tabaktionen) dort bereits integriert. Die endgültige Auslieferqualifikation war noch nicht als abgeschlossen gemeldet.
- Älterer Integrationszweig integration/browser-display-current: **af7db361cd4d3c64fb5ecd571ba2469e1d2c62f1**. Nicht allein wegen dieses Namens zum älteren Produktstand zurückgehen.
- Deine erledigte Tab-Arbeit PR #34 bleibt erhalten. Keine zweite Implementierung desselben Tab-Deltas und keine erneute Übernahme bereits integrierter A/B-Commits.

Vor dem ersten Produktcommit neuere Remote-Heads, den Status von PR #36 und eine inzwischen erfolgte Lieferung prüfen. Eigenen Branch, z. B. feature/scene-navigation-controls, in getrenntem Arbeitsverzeichnis vom tatsächlich neuesten passenden Gesamtstand anlegen. Basis-SHA im Ergebnis nennen. Fremde uncommittete Änderungen nicht zurücksetzen; keine erzwungenen Pushes. Diesen Auftrag nicht als Erlaubnis zum Mergen des Review-PR #33 behandeln.

## 1. B24/I19 – rechter Klapppfeil

- Kleiner grüner Pfeil im Stil des bestehenden linken Klapppfeils. Oben in der Textmenüzeile ungefähr über der **linken Grenze der rechten Szenenspalte** platzieren. Aus der tatsächlichen Panel-/Kopfgeometrie ableiten; keine feste Bildschirm-X-Koordinate. Menüs und andere Befehle auch im schmalen Fenster erreichbar halten.
- Ein Klick lässt die rechte Spalte sanft nach rechts einfahren. Im geschlossenen Zustand bleibt der Pfeil oben am rechten Rand sichtbar und bedienbar. Beim erneuten Klicken die zuletzt manuell eingestellte offene Breite wiederherstellen.
- Offene Wunschbreite, aktuelle animierte Breite und geschlossen/offen korrekt unterscheiden. Weder 0 noch ein Zwischenwert der Animation darf die gemerkte offene Breite ersetzen. Beim Verkleinern des Fensters sinnvoll begrenzen; beim erneuten Vergrößern die ursprüngliche Nutzervorgabe nicht unnötig verlieren.
- Vorhandenes manuelles Breitenziehen einschließlich vollständigem Wegschieben erhalten. Pfeil, Ziehgriff, F6, vorhandenes Szenenmenü und Fokusmodus verwenden konsistente Zustände. Ein über den Pfeil geschlossenes Panel muss über die vorhandenen Wege wieder zu öffnen sein und umgekehrt. Bestehende lokal gespeicherte Einstellungen sinnvoll weiterverwenden; keine Skript-/Dateiformatmigration.
- Linke und rechte Leiste bleiben unabhängig. Beide lassen sich schließen und wieder öffnen. Kein neues Untermenü oder Pflicht-Fokusmodus als Voraussetzung.
- Ruhige Bewegung wie links; bei schneller Gegenbetätigung aus dem aktuellen Zustand umkehren, keine Animationswarteschlange. Die vorhandene Einstellung für reduzierte Bewegung berücksichtigen. Keine Textskalierung oder neue Compositing-/Schriftkorrektur als Animationstrick.
- Frei werdende Fläche wie bisher für das zentrierte Blatt nutzen. Skriptzoom, Originalschrift/12 pt, Druckmaße und Umbrüche bleiben erhalten. Aktuelle Textstelle/Selektion beim Panelwechsel erhalten; kein ungefragter Szenensprung.
- Pfeilrichtung zeigt die mögliche Aktion. Verständlicher Tooltip, Tastaturbedienung sowie aria-expanded/aria-controls. Ein bewusst tastaturfokussierter Button darf bedienbar bleiben; dabei die gespeicherte Schreibposition nicht verlieren. Fehler-/Konfliktmeldungen bleiben auch ohne Szenenspalte erreichbar.

Konkrete Einstiegspunkte im gelesenen PR-#36-Stand: web/src/writing-workspace.ts enthält den vorhandenen Splitter, --navigator-width, die lokale Breitenablage und das Wiederöffnen über #nav. web/src/workshop.ts enthält den linken Klapppfeil und dessen Bewegung. Beide Zustandswege prüfen und gezielt erweitern, nicht parallel einen unabhängigen zweiten Splitter bauen.

## 2. B23 – Szene nach Navigatorklick oben anzeigen

Der gemeldete Fehler: bei 150 % erscheint die angeklickte Szene wechselweise oben oder nur als letzte sichtbare Zeile unten. Der Autor sieht dann keine anschließenden Inhalte.

- Nach bewusstem Szenenklick die **vollständige Überschrift mit einem kleinen konsistenten Abstand oben im sichtbaren Skriptarbeitsbereich unter der Bedienoberfläche** ausrichten. Nachfolgender Szenentext soll sichtbar sein, soweit das Fenster ihn aufnehmen kann. Nicht nur irgendwo in den sichtbaren Bereich scrollen.
- Szenenidentität aus dem aktuellen aktiven Dokument auflösen, nicht aus alten absoluten Pixel-/Dokumentpositionen. Vorwärts, rückwärts, wiederholter Klick und vorheriges manuelles Scrollen führen für dasselbe Ziel zu derselben oberen Ausrichtung.
- Seitenansicht und fortlaufende Ansicht, CALVARIA Classic und KADAITCHA Compact sowie die angebotenen Zoomwege berücksichtigen. Die aktuelle Zoomstufe bleibt beim Szenenklick erhalten.
- B20-Zoomanker weiterhin erhalten: Zoomen hält die gerade betrachtete Textstelle, ein bewusster Szenenklick setzt dagegen ein neues Ziel. Keine konkurrierenden Nachläufer, die dieses Ziel wieder zurückziehen.
- Spätere Fokus-/Cursor-Sichtbarkeit, Pagination, Fontladung oder verzögerte Scrollwiederherstellung dürfen die gezielte Ausrichtung nicht überschreiben. Bei schnellen Klicks gewinnt das letzte gültige Ziel. Bei Tab-/Dokumentwechsel, Benutzerscroll oder neuer Navigation veraltete geplante Arbeit sauber verwerfen; kein dauerhaft festgehaltener Anker, gegen den normales Scrollen ankämpft.
- Am Dokumentende gegebenenfalls nötige Scrollreserve nur als Ansichtsmaßnahme lösen. Keine Leerabsätze, zusätzlichen Druckseiten oder künstlichen Seitenwechsel erzeugen. Eine Szene mitten auf einer A4-Seite bleibt im Dokument dort.
- Den bestehenden beabsichtigten Cursor-/Szenenwechsel erhalten, rechten Listenscroll nicht unnötig zurücksetzen. Text, stabile IDs, Rollen/Casting, Take-/Seitennummern, Undo, Speicherung und PDF bleiben unverändert.

Gelesener Einstiegspunkt: web/src/script-navigation.ts, jumpToScene, löst die stabile Szenen-ID auf, ruft releaseZoomViewport auf und endet mit setTextSelection(...).focus().scrollIntoView(). Eine explizite obere Ausrichtung fehlt dort. Das ist der konkrete Ansatz, keine bereits abschließend bewiesene Erklärung sämtlicher gemeldeter Effekte. Den gemeinsamen Aufrufervertrag beachten, damit Such-/Story-Room-Wege und andere Cursoraktionen nicht unbeabsichtigt geändert werden.

## 3. Erhalten und eng begrenzen

- Native Schärfekorrektur aus K1, Browserdarstellung, aktuelle Schrift-/Compositingregeln, echte 12 pt und die bestehenden unveränderten Schreib-/PDF-Grenzen bewahren. Keine GDI-Rückkehr, neue Schriftengine oder Fontgrößen-/Stauchungskorrektur.
- Rollenidentität und einmalige Importnormalisierung aus PR #35 erhalten. Tabverhalten/-farben aus PR #34 erhalten. Aktuelle Menüs, Story Room, Modelle, Datei-/Drive-Wege und sichere Speicherquittungen erhalten.
- Das neue weiße Logo hat einen **separaten Auftrag an den Haupt-Codex**, docs/LOGO_EINBAU_20261218.md. Du ersetzt keine Logoassets und baust keine konkurrierende Markenkopfvariante. Deine Paneländerungen müssen mit dessen neuem Logo zusammenführbar bleiben.
- Bohemian-/Drive-Schriften, Dual Dialog, A4-Millimeterfeinabstimmung, Story Forge und Ollama gehören nicht zu diesem Auftrag.
- B24 und B23 möglichst in getrennten fachlichen Commits halten. Gemeinsame Schnittstelle nur soweit für diese beiden Funktionen nötig anpassen.

## 4. Gezielte Abnahme

Bestehende sinnvolle Testhilfen wiederverwenden. Reale Scroll-/Klickereignisse verwenden; ein gesetztes scrollTop allein belegt nach den bekannten Zoomanker-Testfehlern keine Benutzerbedienung. Bewegung vor dem auslösenden Klick aufzeichnen, damit Anfang und Ende tatsächlich erfasst sind.

- **Panel:** eigene Breite setzen → schließen → öffnen; manuell vollständig schließen → F6/Pfeil öffnen; beide Leisten geschlossen; schnelle Gegenklicks; schmale/breite Fenster; Fensterresize bei geschlossenem Panel. Sichtbarer Pfeil, Wiederherstellbreite und erhaltene aktuelle Textstelle/Selektion prüfen.
- **Szenen:** erste, mittlere und letzte Szene, kurze/lange Szenen, wiederholter Klick und wechselnde Sprungrichtung; lange synthetische Dokumente; schnelle Klickfolge/Tabwechsel während geplanter Ausrichtung. Endposition nach abgeschlossenen Layoutupdates prüfen, nicht nur den ersten Frame.
- **Darstellung:** Chromium und WebKit, gebauter Offlinebetrieb; beide Ansichten/Profile und angebotene Zoomstufen mit besonderem Blick auf 125/150 %. An den Randstufen insbesondere Clamp-/Koordinatenfehler prüfen. UI-Skalierung und Skriptzoom sauber unterscheiden.
- **Windows:** tatsächlich gebaute/entpackte Tauri-Anwendung, zumindest 125/150 % Skriptzoom und verschiedene Fensterbreiten. Sichtbare echte Aufnahmen von rechter Leiste offen/geschlossen, beiden Leisten geschlossen und oben ausgerichtetem Szenenziel liefern. Standardvergleich: 1600 × 1000, CALVARIA, 150 %, synthetisches gemeinsames Prüfdokument; zusätzlich eine schmale Ansicht.
- **Invarianten:** reine Panel-/Navigationsaktionen verändern keine Dokumentdaten, Dirty-/Undo-Zustände oder PDF-Pagination. B20 bleibt benutzbar. Betroffene bestehende Prüfungen und die für geänderte Produktpfade erforderlichen Checks ausführen. Unveränderte Schwellen und bedingte Ausnahmen nicht lockern, Fehler nicht pauschal als Testproblem ausnehmen.
- Vorhandene native Schärfe-/Leistungsgates bleiben für die spätere gemeinsame Lieferung verpflichtend. Keine neue ausufernde Testarchitektur und keine wiederholten Vollmessungen ohne neuen Befund; erforderliche gemeinsame Schlussqualifikation koordiniert der Haupt-Codex.

Ein nicht verfügbarer nativer Nachweis ist konkret als offen zu benennen und vom Haupt-Codex nachzuholen; Browserbilder nicht als Windowsaufnahmen ausgeben. Kein Warten auf eine perfekte universelle GPU-Aussage als Vorbedingung dieser begrenzten Bedienkorrektur.

## 5. Fertige Übergabe

- Eigener PR gegen den dann aktuellen gemeinsamen Integrationszweig, Basis und übernommenen Gesamtstand eindeutig nennen. Nicht aus Gewohnheit gegen einen veralteten Branch zielen.
- Ergebnisbericht docs/RESULT_20261218_B_NAVIGATION.md mit Fachcommits, tatsächlich bestandenen Prüfungen, echten Bildern und verbleibenden konkreten Grenzen. Katalogstatus von B24/I19 und B23 aktualisieren, Bereitstellung und tatsächliche Integration auseinanderhalten.
- Kurze Integrationshinweise für den Haupt-Codex: welche Commits/Dateien, erwartete Konfliktstellen, welche Prüfungen bereits erfolgt sind. Er behält die Verantwortung für gemeinsamen Web-/Windows-Build und Veröffentlichung.
- Im Abschluss klar sagen: rechter Pfeil und obere Szenenausrichtung implementiert oder konkret noch offen; keine reine Planung als erledigte Funktion melden.

Dieser Auftrag wird im Repository bereitgestellt. Deine bereits laufende externe Sitzung liest ihn nicht automatisch. Nach bewusster Übergabe selbstständig bis zum fertigen prüfbaren PR arbeiten.
