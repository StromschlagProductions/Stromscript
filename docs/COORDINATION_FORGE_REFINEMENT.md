# Story Forge, Ideen-Seitenleiste und Skriptnotizen · Folgeüberarbeitung

Konkreter Auftrag vom 21.12.2026: vollständige Web/PWA-Lieferung einschließlich Produktintegration, bestehendem Veröffentlichungsweg und öffentlicher Nachprüfung. Keine Windows-/Qt-/Tauri-Arbeit, keine KI-Anbindung. Eigener Zweig `feature/forge-notes-refinement`, eigene Arbeitskopie `/workspace/Stromscript-forge-refinement`, tatsächlicher Produkt-Ausgangspunkt `18d04da9583cfe15067116a5005a410551cb8451`. Der ältere main ist keine Produktgrundlage. Vor Integration Produkt und laufende Veröffentlichungen erneut abgleichen, keine konkurrierende Auslieferung.

## Reihenfolge und Umfang

1. **B33 zuerst:** Rollennamen und vollständige Szenenköpfe tatsächlich deutsch/Unicode-groß speichern, über manuelle Anlage, Schreiben, Umbenennen, Rollenlisten, Ideenübernahme, native/fremde Importe und Altbestand. UUIDs und alle Rollenbeziehungen erhalten, Kollisionen nie zusammenführen. Einmalige Bestandskorrektur mit nachvollziehbarem Undo und erhaltenen Originalbelegen; keine wiederholte Altimport-Umschreibung. Andere Texte bleiben unverändert.
2. **B34 direkt danach:** Sounddesign-Sammelbericht und seine UI-Zugänge entfernen, alte Auswahl sicher auf einen gültigen Bericht zurückführen; Atmo/SFX/Musik/Dialoge und übrige Berichte erhalten.
3. Notizfläche: bestehende Breite/12-pt-system-ui/Textwachstum/hellgraue Fläche erhalten, äußeren Rand deutlicher, kein innerer Fokusrahmen und keine eingeblendete Aktionszeile oder Fokus-Höhenänderung. Deutlicher grüner Umgesetztstatus mit Text; Planminute kleiner im bestehenden Pool-Grün.
4. App-Notizkontextmenü mit Umgesetzt/Als offen markieren, Umplatzieren, Entfernen (nur Platzierung), Umgesetzte ausblenden; platzsparender Touch-/Tastaturzugang. Ungewollte Rollenvorschläge bei Platzierung zunächst reproduzieren und gezielt verhindern.
5. Übernehmen als: echter Dialog/SFX/Musik/Atmo-Absatz an Notizposition, bei Dialog ausdrückliche Rollenwahl und atomarer Abbruch. Idee/Herkunft/Planung erhalten, Notiz umgesetzt; Skripttext plus Status in einem differenziellen Undo-/Redo-Vorgang. Keine spätere automatische Textkopplung.
6. Ein fester Menübutton Skriptnotizen ▾ mit Skript und Notizen / Nur Skript / Nur Notizen und gemeinsamem Umgesetztfilter. Notizprojektion kompakt in Dokumentreihenfolge mit Szenenorientierung, keine unplatzierten Ideen/Leerpapier. Persistenz pro Dokument, alte Sichtbarkeit sinnvoll übernehmen.
7. Rechte Ideenleiste: Kurzansicht und unmittelbar die Liste. Keine Bereichswechsel-/Aktionsbuttons, Beratungs-/Auswahlverwaltung oder dauerhaften Rollen-Erfolgsmeldungen. Bearbeiten, Griffe, Skriptplatzierung, Kontextmenü, Metadaten/Planung, Textauswahl und notwendige Fehler erhalten.
8. Ein gemeinsamer Story-Forge-Bereich: Porträts/gemeinsamer Beratungszugang, Ideenliste mit bedarfsweiser Mehrfachauswahl, zuschaltbare Zeitleiste, aufklappbare Szenenzeiten/Aufschlüsselung; Gesamtzeit im Kopf. Keine zweite Liste, Bereichsumschalter oder Skriptplatzierungsaktion aus Forge. Direktes Planen mit Tastatur/Touch ohne Prozentdialog erhalten.
9. George & Steven fragen … als gemeinsamer sichtbarer Einstieg; drei Schnellaktionen entfernen, Aufgaben im Dialog erhalten. Vollständigen manuellen Prompt-/Antwort-/Notizbuch-/Quellen-/Konflikt-/Herkunfts-/Undo-Weg bewahren.
10. Bestehende STROMSCRIPT-Rechtschreibung mit demselben Worker, persönlichem Wörterbuch und Lern-/Ignorier-/Shortcutvertrag auf beide Ideenhosts und alle Notizprojektionen erweitern. Wort-/Fokus-/Projektzuordnung und alte asynchrone Ergebnisse absichern, kein Fokusraub zum Skript.

Alle normalen Notizen bleiben aus Analyse und Produktionsausgaben ausgeschlossen. Nur bewusst übernommener echter Skripttext zählt regulär. Unabhängige Notizpositionen, relative Zeitplanung, IDs, unbekannte Daten, Beratung, Offline-/Speicher-/Updatewege und bestehende Rollenfilter erhalten. Keine Änderung der abgestimmten Laufzeitberechnung, Skriptschrift oder Profilgeometrie.

## Anfangsbefund

AGENTS, Auftragsstandard, aktuelle Katalogdeltas, Notiz-/Beratungs-/Dateiformat-/Prüfverträge gelesen. Die beiden neuen Produktcommits nach der vorherigen vollständigen Lieferung ändern ausschließlich den Katalog. Alte offene PRs betreffen historische, bereits integrierte Lieferungen beziehungsweise den pausierten Ollama-Versuch; sie sind kein Auftrag zur erneuten Implementierung. Für den aktuellen Produkthead ist kein neuer push-Veröffentlichungslauf registriert.

`role-list.ts` speichert bereinigte Namen noch gemischt, `management.ts` speichert manuelle Namen unverändert, `session.ts` schützt Identität über roleKey/Provenienz, schreibt aber Großschrift nur als Vergleichsprojektion. `import-normalization.ts` ist eine separate einmalige Importkorrektur mit Abschluss-/Originalbelegen und darf nicht als wiederkehrender Normalisierer missbraucht werden. `project.ts` bietet Sounddesign tatsächlich als Mischung von 5/6/7 an; der bestehende initialReport-Fallback kann nach Entfernung für alte Werte wiederverwendet werden.

Historischer Anfangsstatus: Umsetzung vorbereitet; damals noch kein neuer Programmcode. Gezielte synthetische Fachprüfungen, tatsächliche Browseraufnahmen und unveränderte vollständige Webkette folgen vor Abschluss. Der Lieferbericht benennt tatsächliche Quelle/URL, Ergebnisse und Grenzen.


## B33 · erster Implementierungsstand

Gemeinsame Großschreibung für manuelle Anlage, Rollenliste/Ideenübernahme und Umbenennen; geänderte Skript-Namensfelder werden in ihrer Autorenhistorie nachgeführt, IME nach Abschluss. Eigene einmalige B33-Bestandskorrektur mit kollisionssicherem Abschlussbeleg, getrennt von unveränderten Import-Originalbelegen. Sechs gezielte Chromium-Fälle bestanden (einschließlich tatsächlicher Downloads, UUID-Kollisionen, Undo/Wiederöffnen und IME). Die erste Eingabegegenprobe fand eine native Cursorverfälschung durch die zusätzliche CSS-Großschrift nach Unicode-Erweiterung; ohne zweiten Texttransform bestanden identische Eingaben. WebKit und vollständige Gesamtlieferung stehen noch aus; keine öffentliche Lieferung dieser Überarbeitung behauptet.


## B34 · zweiter Implementierungsstand

Sounddesign aus der Auswahl und dem Mischfilter entfernt. Der vorhandene gültige Initialauswahl-Fallback führt auch den alten Namen auf Szenen zurück. Atmo, SFX, Musik und Dialoge behalten ihre getrennten Inhalte/CSV-Ausgaben; die übrigen Berichtstypen bleiben erhalten. Zwei gezielte Chromium-Fälle einschließlich tatsächlichem Altwerteinstieg und unverändertem Skriptdokument bestanden. Keine öffentliche Lieferung behauptet; als Nächstes folgen die beauftragten Notiz-/Ideen-/Forge-/Rechtschreibflächen.


## Gemeinsame Oberfläche · Implementierungsstand

B33 und direkt danach B34 sind in eigenen Commits implementiert. Die übrigen beauftragten Oberflächen sind im selben Arbeitszweig eingebaut. Die gezielte Gegenprobe des Platzierungsfehlers ergab bei leerem Rollenabsatz und bekanntem Namen tatsächlich ein geöffnetes MARA-Auswahlfenster; eine temporäre Platzierungsmarkierung begrenzt die Unterdrückung auf diese Aktion. Die neue Notizfläche hat keinen Fokus-Aktionsstreifen; drei Ansichten, gemeinsame Filter, eigenes Kontextmenü und echte atomare Textübernahme verwenden bestehende IDs/Historien. Forge verwendet einen einzigen bestehenden Editor und dieselbe Timeline/Modell-/Laufzeitinstanz. Der eine vorhandene Rechtschreibworker prüft zusätzlich Ideen mit getrenntem Feldschlüssel; Notiz- und Poolkorrekturen schreiben denselben Text.

Gezielte lokale Chromium-Prüfungen haben bereits Geometrie/Projektionen, alle vier Übernahmearten mit Undo/Redo, Dialogabbruch, Platzierung und beide Rechtschreibhosts bestanden. Eine breitere Regression und anschließend beide Browser-/Produktions-/PWA-/öffentliche Prüfketten stehen noch aus; keine öffentliche Lieferung dieser Überarbeitung behauptet.

Breitere lokale Regression: 53 Fälle bestanden und der bestehende Produktions-/Public-Offline-Fall im Entwicklungsmodus wie vorgesehen übersprungen; ein historischer Tabellenzugang musste ausdrücklich die neue Szenenzeiten-Faltung öffnen. Die neuen Fachfälle decken inzwischen auch alte ausgeblendete Einstellungen/leere Notizansichten sowie den tatsächlichen zweiten Worttreffer unter dem Mauszeiger und verspätete Workerantworten ab. Die einzige neue Zwischenprüfung betraf einen zu frühen Testlesezugriff vor dem vorhandenen 300-ms-Ideenflush; mit zustandsbezogenem Warten bestanden alle drei zusätzlichen Fälle. Kombinierte/reine Notizansicht, gemeinsamer Forge und schmale Touchansicht wurden auf tatsächlichen Aufnahmen angesehen. Vollständige Qualifikation und öffentliche Lieferung stehen weiterhin aus.

Der inzwischen hinzugekommene Produktcommit `dd753f45264a88190626888ace8fb4bf8342273e` ändert ausschließlich den Katalog (vorhandenes Produktionstool, zurückgestellte Nummernsperre, vorgemerkter Schreibmaschinensound). Diese fremden Präzisierungen sind vollständig integriert; sie erzeugen keinen Zusatzauftrag dieses Pakets.

## Befunde der ersten Zwei-Engine-Qualifikation

Beide Engines bestanden die gespeicherten Namens-/Identitätsfälle und die neuen Fachwege bis auf die schmale Touch-Fokusgegenprobe. Dort begann der Höhenvergleich noch während des ausdrücklich ausgelösten Navigator-Zuklappens; der Vergleich wartet jetzt auf die stabile Ausgangsgeometrie und bleibt exakt. Die fluiden Notizfelder passen ihre Höhe außerdem gebündelt an tatsächliche Breitenänderungen an.

Die 125-%-Schreibprobe überschritt einmal den bestehenden Gesamtstau-Grenzwert (632 ms gegenüber 600 ms); 150 % bestand. Die Untersuchung zeigte unnötige Aktualisierungen sämtlicher Notiz-Unterstreichungen bei regulären Skriptzeichen. Reine Notizprojektion wird nun nur bei Bedarf nachgeführt; unveränderte Textfragmente und sichtbare Ideenbefunde werden wiederverwendet, identische Notiz-Unterstreichungen behalten ihr DOM. Keine Budgetänderung und kein Überspringen der Probe. Die neue Qualifikation muss die unveränderten Grenzen bestätigen.

Nach Entfernung der früheren Rollen-Rücknahmezeile wurde zusätzlich die allgemeine Undo-Zuordnung gezielt geprüft: zunächst reproduzierter falscher Zugriff auf Ideenhistorie, anschließend korrigierte Zuordnung der erfolgreichen Rollenanlage zur Skripthistorie. Die Gegenprobe erhält Ursprungsidee und Rollen-UUID bei Undo/Redo. Alte Offline-Rollenabnahmen erwarten jetzt die ausdrücklich gespeicherte B33-Großschrift; ihre Identitäts-, Metadaten-, Klangtext-, Ausgabe- und Wiederöffnungsprüfungen bleiben erhalten.

Auf dem folgenden Prüfstand bestanden die unveränderten 125-/150-%-Schreibgrenzen und die Rollen-/Offline-/Seitenübersichtswege. Eine Chromium-Gegenprobe fand beim schnellen Wechsel nach Dialog-Redo einen tatsächlichen verzögerten Skriptfokus: Der nicht auf React beruhende Editor nutzte einen React-bedingt verzögerten Tiptap-Fokusaufruf. Ein kontrolliert zurückgehaltener Frame reproduzierte den Fokusraub. Globale Skripthistorie und Skript-Fundstellensprung setzen Fokus/Selektion nun synchron über den vorhandenen EditorView; spätere Notizfokus-Anforderungen prüfen zusätzlich den zwischenzeitlichen Benutzerfokus. Die Dialog-/Framegegenprobe bestand anschließend 20 Wiederholungen, ohne schwächere Text-/UUID-/Fokusprüfungen.

Die reale PWA-Probe wartet vor Offline-Neuladen ausdrücklich auf „Lokal gespeichert“, statt eine noch nicht bestätigte Zwischensicherung mit dem späteren Zustand zu vergleichen. Die vollständige Projektgleichheit bleibt Prüfziel. Planungspunkte und ihre Überlaufgruppen werden für die Vollständigkeitsprüfung im selben Browserzustand gelesen, damit zwei während eines Layoutwechsels getrennt erfasste Zählungen nicht vermischt werden; der vollständige Sollbestand und die tatsächliche Erreichbarkeit bleiben verbindlich.
