# Arbeitsregeln für STROMSCRIPT

## Verbindlicher Lieferstandard – 20.12.2026

**Ein konkreter Implementierungs- oder Fehlerbehebungsauftrag umfasst standardmäßig die vollständige Lieferung bis zur veröffentlichten und öffentlich nachgeprüften Web-App.** Der Anwender hat diese Freigabe dauerhaft erteilt und am 20.12.2026 ausdrücklich erneut bestätigt. Für den letzten Schritt ist keine erneute Bestätigung einzuholen.

- Auftragsformulierende Chats/Agenten übernehmen diesen Lieferumfang in jeden konkreten Codex-/Claude-Implementierungsauftrag: umsetzen, angemessen prüfen, relevante Fehler beheben, in den aktuellen Produktbranch integrieren, über den bestehenden Web-Ablauf veröffentlichen und das öffentliche Ergebnis nachprüfen.
- Keine selbst erfundenen Einschränkungen wie „kein Produktmerge“, „kein Deployment“, „nur Prüfbranch“, „Veröffentlichung später auf Wunsch“ oder erneute Schlussfreigaben einfügen. Ältere entsprechende Einschränkungen sind durch diese aktuelle Anwenderfreigabe überholt, sofern der Anwender sie nicht für eine konkrete neue Aufgabe ausdrücklich wieder vorgibt.
- Ein PR, Entwurfs-PR, lokaler Build oder Vorschauangebot ist ein Zwischenstand, kein Abschluss einer Implementierung. Den Auftrag bis zur tatsächlichen Lieferung fortsetzen; notwendige technische Integrations-/Veröffentlichungsschritte übernimmt der ausführende Agent.
- Eine ausdrücklich als reine Diskussion, Planung, Analyse, Review oder Probe beauftragte Aufgabe bleibt auf diesen Umfang begrenzt. Aus einer bloßen Idee folgt keine Implementierung. Wenn ein Implementierungsauftrag erteilt ist, gehört die Lieferung jedoch ohne zusätzliche Nachfrage dazu.
- Bestehende Prüfgrenzen, Datensicherheit und der aktuelle Programmstand bleiben verbindlich. Fehler nicht durch Überspringen von Prüfungen oder Behaupten eines Erfolgs umgehen. Nur bei einem tatsächlichen, nicht selbst behebbaren Blocker unterbrechen, diesen konkret belegen und die minimal benötigte Mitwirkung nennen. Persönliche spätere Gestaltungs-/Geräteabnahme nicht eigenmächtig in einen zusätzlichen allgemeinen Veröffentlichungsstopp umdeuten.
- Ausschließlich Web/PWA; keine Windows-Builds oder -Releases. In den tatsächlichen aktuellen Produktbranch integrieren, nicht ungeprüft nach dem älteren `main`. Keine parallelen Veröffentlichungen derselben Änderung starten, wenn eine ausführende Sitzung die Lieferung bereits betreibt.
- Abschlussmeldung nennt die nutzbare öffentliche URL, den tatsächlichen Programmcommit, bestandene Prüfungen und verbleibende praktische Grenzen. „Implementiert“ und „öffentlich verfügbar“ wahrheitsgemäß unterscheiden.
- Diese Regel steht im Repository für neue und fortgesetzte Aufträge. Auftragsformulierende Agenten lesen sie vor dem Erstellen eines Auftrags und prüfen dessen Wortlaut auf widersprechende Lieferverbote. Die Übertragung in andere Chats ist nicht automatisch; keine garantierte Benachrichtigung oder Kenntnis anderer Sitzungen behaupten und die technische Koordination nicht dem Anwender aufbürden.

**Bereits laufender Rechtschreibauftrag I02 / PR #49:** Die dort dokumentierte Beschränkung auf einen Prüfbranch ohne Produktmerge/Deployment ist hiermit aufgehoben. Bestehende Prüfungen auswerten, erforderliche Korrekturen und die vollständige Web-Lieferung fortsetzen. Diese Klarstellung ist noch kein Nachweis eines erfolgten Merges oder Deployments.

## Verbindliche Plattformentscheidung – 20.12.2026

**Ab sofort wird ausschließlich die Web-App weiterentwickelt und veröffentlicht.**
Das schließt die über Chrome installierte Web-App (PWA) ein; sie ist keine separate Windows-Anwendung.
Diese ausdrückliche Anwenderentscheidung ersetzt alle älteren Vorgaben für eine gemeinsame Web-/Windows-Lieferung, Qt als Rückfallversion oder Tauri als weiterzuentwickelnde Desktop-Hülle.

- Keine neuen Windows-/Qt-/Tauri-Funktionen, Builds, EXE-/ZIP-Pakete oder Windows-Releases. Keine native Windows-Abnahme als Voraussetzung für Web-Änderungen.
- Letzte eingefrorene Windows-Lieferung: `v0.6.4-DEV-common-display-b5377f31`, Programmcommit `b5377f31beeb38cada3d0b2e85f36f325e242d92`. Quellcode, Tags und vorhandene Downloads bleiben erhalten; nichts überschreiben oder löschen.
- Aktuelle Produktgrundlage ist `feature/web-workplace-publication` (Solo/Mute, B27 und B28 integriert). `main` enthält noch einen älteren Programmstand und darf nicht als aktuelles Produkt veröffentlicht werden. Vor neuer Arbeit aktuelle Remote-Heads und Katalog auf dem Produktbranch lesen. Keine pauschale Zusammenführung der auseinanderlaufenden Historien.
- `web/`, die vom Browser benötigten Teile von `shared/`, Schriften, Fixtures und Web-Hilfsprogramme erhalten. Windows-Code bleibt historische Referenz; gemeinsame Browsermodule nicht mit ihm entfernen.
- Chromium und WebKit, Offline-/Update-/Speicherwege, PDF und Schreibfluss bleiben relevant. Während der Umsetzung gezielt betroffene Bereiche prüfen; vollständige Web-Prüfung vor Veröffentlichung. Ohne neue Änderung oder konkrete Fehlerursache keine identischen Prüfläufe wiederholen. Keine bestehenden Prüfgrenzen abschwächen.
- Die mit dem Anwender und Claude abgestimmte Spielzeitberechnung, `hoerspieltempo/1`, Skriptschrift und PDF-Geometrie bleiben unverändert, sofern nicht ausdrücklich anders beauftragt. Ollama-Versuchsreihe/PR #40 bleibt pausiert; keine KI-Anbindung als Voraussetzung.
- Neue Fachaufträge entstehen im jeweiligen Fachchat und enthalten Repository, aktuellen Ausgangsbranch, Umfang und Abnahmepunkte. Ein neuer Entwickler liest diese Regeln und den Katalog; alte Chatverläufe sind keine Voraussetzung. Bereits laufende externe Sitzungen müssen den neuen Stand tatsächlich neu einlesen. Keine automatische Benachrichtigung anderer Chats behaupten.

Einzelheiten und Abschlussnachweis: [Web-Entwicklung und Windows-Archiv](docs/WEB_ONLY.md).

## Produktkatalog und Übergaben

Vor einer neuen Aufgabe [docs/BACKLOG.md](docs/BACKLOG.md) lesen. Dort stehen die erhaltenen Funktionsideen, Beobachtungen, Quellen und offenen Entscheidungen; [Issue #6](https://github.com/StromschlagProductions/Stromscript/issues/6) ist die Eingangsstelle dazu. Auf älteren Branches den aktuellen Stand auf `feature/web-workplace-publication` nachlesen, ohne lokale Änderungen zurückzusetzen.

Der Katalog ist keine pauschale Entwicklungsfreigabe: Nur den ausdrücklich beauftragten Umfang umsetzen. Vorhandene Wünsche bei Änderungen berücksichtigen; Konflikte benennen. Neue bestätigte Punkte und Erledigungsnachweise im Katalog pflegen. Die Tabelle „Ersetzte Vorgaben“ beachten; alte technische Versuche nicht als aktuelle Anforderungen wieder einführen. Übergaben und Abschlussberichte nennen die berührten Kennungen. Sammelliste und Dokumentation ersetzen keine Prüfung des tatsächlichen Implementierungsstands.

- Schreibkomfort hat Vorrang vor Funktionsumfang. Die klassische Drehbuchästhetik, die deutsche Bedienung und die vollständig per Tastatur erreichbaren Schreibfunktionen erhalten.
- Der Autor schreibt. Das Programm leitet Organisation, Berechnungen und Analysen ab. Keine verpflichtende Datenpflege, Projektassistenten, Dashboards oder Unterbrechungen.
- Der Editor muss lokal und offline nutzbar bleiben. Keine Telemetrie, keine Übertragung von Skripten. Unveröffentlichte Texte, lokale Schriften und Wörterbücher dürfen weder im Git-Verlauf noch in Logs, Screenshots oder Artefakten landen. Ausschließlich synthetische Beispieldaten verwenden.
- Änderungen klein halten. Semantik, Darstellung und Projektionen trennen. Keine fremden proprietären Implementierungen übernehmen. Keine allgemeine Projektlizenz ohne Entscheidung des Inhabers festlegen.
- Vor Änderungen docs/EDITOR_BEHAVIOR.md und docs/FILE_FORMAT.md berücksichtigen. Neue Übergänge, Speicheränderungen und Fehlerfälle mit passenden Web-Prüfungen absichern. Layoutänderungen an echten Fensteraufnahmen prüfen. Den Ablauf aus docs/TESTING.md ausführen und Grenzen offenlegen.

## Verlässliche Produktversion und Änderungshistorie

- Neue veröffentlichte funktionale Änderungs-/Fehlerbehebungsrunden erhalten eine bewusst fortgeschriebene sichtbare Produktversion; reine Dokumentationsänderungen, Prüfwiederholungen und identische Wiederbereitstellungen keine neue Programmversion. Aktuelle Anforderungen B36/I44 im Katalog beachten.
- Seit V1.0 (24.12.2026, Entscheidung des Anwenders) entfällt die Kennzeichnung DEV. Fehlerkorrekturen heißen V1.0.1, größere Runden V1.1; Schreibweise ausschließlich über `web/src/product-label.mjs`.
- Versionsanzeige aus einer maßgeblichen Quelle mit tatsächlichem geladenem Programmstand und Änderungseintrag konsistent halten. Ein älterer/offline geladener Client darf nicht die Nummer einer neueren Serverfassung als seine eigene ausgeben.
- Nutzerverständliche Änderungshistorie im selben Lieferauftrag aktualisieren (neu/verbessert/behoben, Version und Datum); die Appansicht unter Hilfe und der Offline-/PWA-Updateweg nutzen diese gemeinsame Quelle. Bis zu deren Erstintegration den beauftragten Umfang B36/I44 berücksichtigen, nicht deren Fertigstellung behaupten.
- 1.0 oder der Wechsel von DEV auf regulären Status ist eine eigene Anwenderentscheidung. Alte Tags, Liefernachweise und die eingefrorene Windows-Fassung nicht umetikettieren.

## Verbindliche Pflege der Programmhilfe

- Jede Änderung an sichtbaren Funktionen, Bedienabläufen, Menüpfaden, Bezeichnungen, Tastenkürzeln oder Speicher-/Ausgabeverhalten umfasst im selben Auftrag die Aktualisierung der betroffenen Nutzerhilfe. Dies gilt für Codex, Claude und andere ausführende Agenten; kein gesonderter Nutzerauftrag erforderlich.
- Praktische Anleitungen, Funktionsreferenz, Suchbegriffe/Synonyme und Tastenkürzelübersicht gegen den tatsächlich gelieferten Produktstand abgleichen. Veraltete Angaben korrigieren oder entfernen; geplante Funktionen nicht als verfügbar beschreiben.
- Eine gemeinsame versionierte Inhaltsquelle für Hilfeanzeige und Suche erhalten. Änderungen zusammen mit dem Produkt über den bestehenden Web/PWA- und Offline-Updateweg ausliefern; keine konkurrierende zweite Anleitung anlegen.
- Vor Abschluss prüfen, ob die Änderung Hilfe betrifft. Betroffene Kapitel und nötige Verweise aktualisieren und angemessen prüfen. Der Lieferbericht nennt die aktualisierten Kapitel oder begründet kurz, warum keine Hilfeänderung erforderlich ist.
- Bei Änderungen an sichtbarer Bedienung, Menüpfaden oder Tastenkürzeln müssen die betroffenen Hilfekapitel und Suchbegriffe mit aktualisiert werden. Die Hilfe liegt in `docs/hilfe/` (Aufbau: `docs/hilfe/README.md`, gleichbedeutende Suchwörter: `docs/hilfe/synonyme.md`) und erscheint unter Hilfe → STROMSCRIPT-Hilfe. `web/tests/program-help.spec.ts` gleicht alle dort genannten Menüpfade mit der Oberfläche ab.
- Solange die Programmhilfe erstmals aufgebaut wird, Änderungen anhand der aktuellen Hilfe-Arbeit koordinieren und deren Integration erhalten. Laufende externe Sitzungen werden durch diese Datei nicht automatisch benachrichtigt; vor Integration die aktuellen Regeln und den Produktstand erneut einlesen.

## Entwicklung der Web-App

Für neue und geänderte Appdialoge gilt der gemeinsame [Fenster- und Arbeitsbereichsstandard](docs/UI_FENSTER.md). Schwebende Fenster verwenden `presentDialog`; eingebettete Hauptansichten erhalten keinen schwebenden Rahmen. Dokumentbindung, sichere Abbruchsemantik und begrenzte Lebenszeit der Ereignisbehandlungen erhalten.

`shared/studio.json` bleibt die Quelle für Elementnamen, Enter-/Tab-Regeln, Profilgeometrie, Farben und Symbole; `shared/fixtures` enthält synthetische Testdokumente. Dokumentformat und bestehende IDs erhalten. Fachfunktionen im Web-Editor entwickeln. Schreiben und reguläre Werkzeuge funktionieren ohne KI; George und Steven bleiben optionale gestalterische Begleiter. Optionale spätere Modellanbindungen erfordern einen konkreten Auftrag und berechtigen nicht zur Übertragung privater Skripte.

Vor Änderungen Remote-Branches und offene Arbeiten prüfen. Eigene Branches/Arbeitsverzeichnisse verwenden; keine erzwungenen Pushes. Zusammenführung und Veröffentlichung nur im konkret beauftragten Umfang. Eine erfolgreiche CI ersetzt keine persönliche gestalterische Abnahme.

## Verlässliche Aufträge und überprüfbare Übergaben

- Bei neuen Menübefehlen zuerst die aktuelle Zuordnung und den Katalogpunkt I29 prüfen. Jeden Befehl bewusst nach Zweck einordnen; zusammengehörige Funktionen bündeln, Benennungen verständlich halten und Menüs nicht durch bloßes Anhängen neuer Einzelbefehle verlängern. Gezielte Alternativzugänge dürfen keine widersprüchlichen parallelen Verwaltungsbereiche erzeugen.

Der Anwender beschreibt das gewünschte Verhalten; die vollständige technische Übersetzung und der Abgleich liegen beim formulierenden Agenten. Der Anwender muss technische Aufträge nicht als zweite Qualitätssicherung Wort für Wort prüfen.

- Bestätigte Namen, Schreibweisen, Farben, Positionen, Tastaturabläufe und Ausschlüsse gegen den aktuellen konkreten Auftrag und den aktuellen Katalog abgleichen. Markenschreibweise exakt **STROMSCRIPT**. Bestätigte Angaben bei Folgeaufträgen nicht beiläufig umformulieren oder normalisieren.
- Eine maßgebliche aktuelle Auftragsfassung erhalten. Änderungen gezielt einarbeiten; keine widersprüchlichen Nachträge oder stillschweigenden Umfangserweiterungen. Angeforderte kopierbare Aufträge vollständig in einem betitelten Dokument-/Schreibkasten liefern, nicht als Codeblock oder verstreute Fragmente.
- Vor Abgabe den Auftrag anhand der relevanten Vorgaben kontrollieren: Was muss enthalten sein, was muss erhalten bleiben, was ist ausgeschlossen, woran wird die konkrete Lieferung erkannt? Nicht beauftragte Entscheidungen nicht als Nutzeranforderung ausgeben. Nur tatsächlich fehlende, entscheidende Informationen erfragen.
- Unabhängige Arbeiten nicht unnötig koppeln: Die aktuelle Navigation wartet nicht auf die parallele Schriftuntersuchung. Keine neue Gesamtprüfung oder Architekturänderung allein aus einem anderen Arbeitspaket ableiten.
- Übergabe von Anhängen überprüfen: Ein Chat-/Library-Link oder ein hier sichtbares Bild belegt keinen Dateizugriff des empfangenden Entwicklers. Autorisierte Projektressourcen über einen für den Empfänger erreichbaren Weg bereitstellen; konkrete Dateipfade und Revisionen nennen. Private Referenzbilder, Texte und lokale Schriften nicht dadurch veröffentlichen.
- Jeden Web-Teststand mit eindeutigem Programmcommit, URL/Paket und verständlichem Zweck kennzeichnen: aktueller Gesamtstand oder isolierte Probe auf anderer Grundlage. Dem Anwender genau sagen, welcher Stand für welchen Zweck bestimmt ist; keine Probe als vollständigen Ersatz ausgeben.
- Beobachtung, Hypothese, gemessenen Befund und fertig integrierte Korrektur auseinanderhalten. Ein grüner Test ersetzt keine sichtbare Umsetzung oder persönliche Gestaltungsabnahme. Ergebnisgrenzen nicht allein durch wiederholte Formulierung zu bewiesenen Ursachen oder Unmöglichkeiten machen.
- Aktuelle ausdrückliche Freigaben und Lieferziele prüfen, statt Einschränkungen wie „keine Web-Veröffentlichung“ ungeprüft aus jedem alten Auftrag weiterzukopieren. Bereitstellung, Merge und Produktfreigabe getrennt benennen.
- Kein Hintergrundarbeiten oder automatisches Erreichen anderer Chats behaupten. Laufende externe Sitzungen müssen Änderungen tatsächlich einlesen. Keine erfundenen Fertigzeiten oder zugesagte Fehlerfreiheit; geschätzte Zeiten und tatsächlich abgeschlossene Ergebnisse klar unterscheiden.

## Erweiterungen ab V1.7 (I59)

Vor Pluginarbeit [docs/plugins/README.md](docs/plugins/README.md) lesen. Zusätzliche eigene Module verwenden die versionierte WASM-/Manifest-Schnittstelle, deklarative Hostoberflächen und getrennten eigenen Speicher. Keine beliebigen Skripte, DOM-/Credential-/Netzimporte, Community-Kataloge oder Testangebote in der Produktion. Der Branch `extensions-catalog` dient ausschließlich eigenen geprüften unveränderlichen Releasepaketen und ihrem Katalog; kein zweiter Web-Publisher. Änderungen am Host weiterhin regulär vollständig Web/PWA liefern.

Die vier Core-Schalter sind programmweit; gemeinsame Projektideen und platzierte Skriptnotizen bleiben Hostdaten. Jeder neue Zugang muss dieselbe Lebenszeit respektieren. Diktieren und Schreibmaschinensound bleiben feste Funktionen. Vor Lieferung alle 16 Kombinationen und echte Paket-/Offline-/Rollbackwege prüfen. Projektverlauf und Picker-Ausblendungen sind Geräte-Metadaten, niemals eine Berechtigung zur Projektlöschung.
