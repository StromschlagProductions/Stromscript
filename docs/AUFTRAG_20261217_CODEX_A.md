# Codex A – Import vereinheitlichen und Rollen-/PDF-Ausgabe fertigstellen

**Verbindlicher Rahmen:** [Gemeinsamer Auftrag vom 17.12.2026](AUFTRAG_20261217_GEMEINSAM.md), aktuelles docs/BACKLOG.md auf main, AGENTS.md und aktuelle EDITOR_BEHAVIOR-/FILE_FORMAT-Verträge. Katalogbezug B21 und Rollen-/PDF-Teil B17. Für diese Runde wechselst du von Spielzeitforschung zu diesen klar begrenzten Fachkorrekturen. Das bisherige Spielzeitmodell bleibt unverändert Standard.

## Ergebnis und Basis

Implementiere die nachfolgenden Korrekturen vollständig im gemeinsamen Web-/Tauri-Code und liefere einen integrierbaren Branch mit tatsächlicher Ausgabeprüfung. Haupt-Codex übernimmt deine Commits in die gemeinsame Auslieferung; du veröffentlichst keine konkurrierende EXE oder eigene Webfassung.

Geprüfte Basis: release/story-room-menu auf 56cadbc65f53a4fb54d39c06a7f71683540a6dc7; aktuelle Remote-Deltas vor Start lesen, neueste Menüarbeit und Papierfix erhalten. Eigener Zweig z. B. fix/import-role-output. Du kannst sofort starten und musst nicht auf die GDI-Entfernung warten.

## 1. Importierte Rollen und komplette Szenenüberschriften wirklich großschreiben – B21

Bei Fade In können gespeicherte Namen und Zeitangaben gemischte Schreibweisen enthalten, obwohl das Originalprogramm sie durch Formatierung ausschließlich groß anzeigt. STROMSCRIPT zeigt diese Rohschreibweisen teilweise im Figurenfilter und der Szenentabelle.

Normalisiere die tatsächlichen Texte importierter Rollen-/Sprecherbezeichnungen und vollständiger Szenenüberschriften einschließlich frei geschriebener deutscher Zeitangaben. Beispiele mit synthetischen Daten: „Mira“ → „MIRA“; „INT. TESTRAUM – Am frühen Morgen“ → „INT. TESTRAUM – AM FRÜHEN MORGEN“. Nicht nur eine englische Wortliste und nicht bloß CSS text-transform korrigieren. Namen sollen in Rollenvorschlägen, Figurenfilter, Besetzung, Navigator, Story Room und PDF konsistent sein.

Auf fachlich erkannte Rollen/Szenenköpfe beschränken. Dialog, Regie, freie Notizen und sonstiger Fließtext behalten Schreibweise und Formatierung. Alle tatsächlich angebotenen Importwege prüfen und den gemeinsamen passenden Eintrittspunkt verwenden; keine pauschale Veränderung unklassifizierten Texts.

Der neue ausdrückliche B21-Auftrag geht der alten Regel „Namen nur groß anzeigen, Rohschreibweise nie ersetzen“ für diese Importnormalisierung vor. Trotzdem Originalimport-Herkunft und unbekannte Daten erhalten, soweit bereits vorhanden. Rollen-/Absatz-/Dokument-UUIDs, Aliasse, Casting, Koordination und Sprechzusätze nicht verlieren. Bereits verwendete Rollen-IDs nicht anhand des großgeschriebenen Labels neu erzeugen.

Großschreibung kann Zeichenanzahl und Namenkollisionen ändern. Bestehende bewusst getrennte ß-/ss-Rollen nicht verschmelzen. Bei identischen sichtbaren Namen unterschiedliche bestehende Identitäten erhalten; keine ungeprüfte Vereinigung von Personen/Besetzungen. Neue Schreibweisen derselben eindeutig zugeordneten Importrolle dürfen keine zusätzlichen Rollen erzeugen.

Für bereits importierte Projekte einen sicheren Korrekturweg im bestehenden Lade-/Normalisierungsablauf liefern. Keine Pflicht zum erneuten Abtippen oder Neuimport. Keine fremde Datei oder lokale gespeicherte Altversion still überschreiben; Quell- und unbekannte Felder erhalten und Korrektur über reguläre Sicherung/Versionierung bzw. geeigneten Undo-Weg nachvollziehbar halten. Projektwechsel oder verzögerte Antworten dürfen keinen anderen Text verändern. Speichern/Öffnen muss die normalisierten Texte und alten Zuordnungen erhalten.

## 2. Fortsetzungsrollen richtig formatieren – vorbereiteten Ansatz abschließen

Nach einem seitenbedingten Dialogumbruch muss „MIRA (FORTS.)“ dieselbe Rollenformatierung wie eine reguläre Rolle haben: originale Courier Prime Bold, echte 12 pt, reguläre Profileinzüge, Schwarz und passende Position oberhalb des fortgesetzten Dialogs. Keine kleine 10-pt-Regular-Zeile mit pauschalem 63-mm-Einzug.

Wiederverwende/verbessere das fachliche Delta aus PR #28, Stand 8c025fc4b2a512e683f8a8668fbdcd2ee5c1b923: role-format.ts, page-presentation.ts, output.ts und die zugehörigen Labelregeln/Tests. Nicht den gesamten alten GDI-Unterbau mergen oder die Arbeitsbasis dorthin zurücksetzen. Gemeinsamer Formatgeber verhindert getrennte falsche Editor-/PDF-Werte.

Kurze und lange Rollennamen, mehrzeilige Fortsetzungsnamen, Spielanweisungen sowie mehrere Seiten prüfen. Keine Überlappung mit Dialog/Seitenzahl oder oben abgeschnittene Zeile. Keine zusätzlichen semantischen Rollenabsätze, Takes, geänderten Rollenzuordnungen oder Undo-Schritte erzeugen. Falls korrekte Labelhöhe Platz benötigt, gemeinsame Bildschirm-/PDF-Platzplanung richtig lösen statt Text zu verkleinern.

Die bisherigen neuen PR-28-Browserfälle sind nicht grün: Sie versuchten nach Classic/Compact das nur als Altbestand verfügbare Hybridprofil über die normale deaktivierte Auswahl zu setzen und liefen in ein Timeout. Hybrid über ein synthetisches Altprojekt importieren, ohne das Produktmenü nur für den Test zu ändern. Vorbereitete Tests fachlich beenden und am tatsächlichen erzeugten PDF prüfen.

## 3. Importfarben und doppelte Besetzungszeilen gezielt korrigieren

Im gezeigten Vergleich erschien zusätzlich zur abgeleiteten BESETZUNG-Zeile eine importierte Cast-Zeile; SFX waren im Vergleichsoriginal rot und in STROMSCRIPT schwarz. Mit synthetischem Fade-In-Dokument samt expliziten Stilen/Herkunftsmerkmalen den vorhandenen Import-/Formatweg prüfen und tatsächlich reproduzierte Fehler beheben.

Explizite Autoren-/Projektfarben, unterstützte Importformatierung und gemeinsame Formatregeln korrekt priorisieren. Die bestätigte reguläre Rollenformatierung schwarz/fett bleibt. Nicht sämtliche Texte rot färben oder bewusst gewählte bestehende Formatfarben überschreiben.

Importierte eindeutig strukturierte Besetzungsmetadaten und abgeleitete Szenenbesetzung so behandeln, dass nicht zwei technisch erzeugte Fassungen ausgegeben werden. Inhalt einer absichtlich geschriebenen Autorenzeile nicht anhand eines unsicheren „Cast:“-Textmusters löschen. Unbekannte Importinformationen erhalten. Fehlt im zugänglichen Material der Nachweis einer sicheren Erkennung, den konkreten offenen Spezialfall benennen und die übrigen fertigen Korrekturen liefern; keine privaten Skripte oder monatelange allgemeine Import-Neuentwicklung verlangen.

## Dateien, Prüfung und Übergabe

Voraussichtlicher Schwerpunkt: web/src/import.ts, Rollen-/Modellnormalisierung, ein eigener gemeinsamer Normalisierungs-/Formatgeber, web/src/output.ts und Fortsetzungslabel in page-presentation.ts. In style.css nur eng begrenzte Fortsetzungslabel-Regeln. Haupt-Codex besitzt Skalierung/Compositing; B besitzt Zoomanker und Phasentitel. Notwendige kleine Integrationsanschlüsse benennen, keine alten Gesamtdateien zurückschreiben.

Gezielte Prüfungen: synthetische Fade-In-/sonstige angebotene Importe, deutsche Großschreibung/Umlaute, erhaltene ß-/ss-Identitäten, Sprechzusätze, Casting und unbekannte Felder; unveränderter Dialog; Speichern/Neuladen und Projektwechsel. Chromium/WebKit für sichtbare Namen und Fortsetzungen. Tatsächliche PDFs unabhängig auslesen: eingebettetes Original-Bold, 12 pt, Position, mehrere Seiten, Farben, alle unterstützten Profile einschließlich Hybrid-Altbestand; 125/150 % verändern die PDF-Geometrie nicht. Bestehende erfolgreiche PDF-Vergleiche wiederverwenden, nicht eine zweite Testarchitektur bauen.

Gezielte Tests und Produktionsbuild nach deinen Änderungen; keine eigene komplette Windows-Auslieferungsmatrix parallel zum Haupt-Codex. Dieser übernimmt die abschließende echte Windows-Prüfung aller integrierten Änderungen. Fehler bis zur reviewbaren funktionierenden Umsetzung beheben; nicht nur Forschung oder ein unqualifiziertes PDF-Beispiel abgeben.

Liefere atomare Commits/PR mit genauer Basis, eigenem Programmcommit, betroffenen Dateien und Anschlussanleitung. Bericht docs/RESULT_20261217_A.md mit tatsächlich bestanden/nicht geprüft und den berührten Katalogpunkten. Keine eigenständige BACKLOG-Gesamtfassung aus altem Branch überschreiben; Haupt-Codex führt den gemeinsamen Abschluss zusammen. Deine bisherigen Spielzeitmodelle und ihre Nachweise vollständig erhalten, keine neue empirische Gütebehauptung.
