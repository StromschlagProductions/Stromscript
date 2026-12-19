# STROMSCRIPT im Browser am Arbeitsplatz · Auftrag für Codex A

17.12.2026 · Gemeinsamer Editor, B15, B16, I01, I08, I19, I22 und Web-Bereitstellung

## Ziel

Die aktuelle Anwendung für den direkten Aufruf im Browser am Arbeitsplatz vorbereiten. Der Autor möchte zu Hause am Windows-Desktop schreiben, normal speichern, im Büro über die gewohnte Adresse dasselbe Projekt öffnen und abends zu Hause mit dem neuesten Stand weiterarbeiten. Auf dem Arbeitsgerät soll dafür eine normale Browser-Sitzung genügen. Keine lokale Installation, Desktop-EXE, Startdatei, Kommandozeile, Node.js oder Desktop-OAuth-JSON voraussetzen.

Setze die nötigen Browserkorrekturen im gemeinsamen Produktcode um. Liefere den geprüften, veröffentlichungsbereiten Webstand mit einem konkreten Weg zum Aufruf. Falls ein bereits freigegebener getrennter HTTPS-Vorschauweg existiert, nutze ihn im erlaubten Umfang und prüfe die echte Adresse. Ohne solchen Zugang bleibt die öffentliche Umschaltung ein separater letzter Schritt. Kein neues Hosting suchen. Eine nur lokal startbare ZIP-Datei reicht als Arbeitsplatzlösung nicht aus.

## Parallel beginnen

- Aktuelle AGENTS.md und docs/BACKLOG.md auf main lesen, insbesondere B15, die Ersetzung früherer Vorgaben und den gemeinsamen Web-/Tauri-Ansatz. Den aktuellen Status von PR #17 und PR #15 abfragen. Die Berichte der bisherigen Arbeiten nutzen.
- In eigenem Checkout auf `feature/web-workplace` arbeiten. Bekannter Ausgangspunkt ist PR #17, `feature/narrative-timeline-overlays`, zuletzt gesehen bei `398ced1cb6ac6942b9f54c4d1f3f05063de2069e`. Darin ist Auftrag A aus PR #16 bereits enthalten. Vor Beginn den tatsächlichen Code prüfen und die Basis festhalten. Jetzt mit den unabhängigen Webarbeiten beginnen. Wenn B inzwischen neuere geprüfte Änderungen liefert, diese vor der Abschlussprüfung kontrolliert übernehmen. Bei noch laufenden Arbeiten den verwendeten Stand klar benennen.
- Der Hauptentwickler bearbeitet die native Ausgabe und ihre Integration. Keine Qt-/GDI-Dienste im Browser starten, keine Änderung der Schriftgröße, kein Nachbau des Desktop-Renderers. Codex B behält die Gestaltung des Story Room. Vorhandene Produktfunktionen im gemeinsamen Editor erhalten. Keine parallele Web-Produktlinie und keine Änderungen direkt in fremden Arbeitsbranches.
- Bei gemeinsamen Dateien die Änderungen klein und separat übernehmbar halten. Für die spätere Integration die Webänderungen gegenüber dem tatsächlichen PR-17-Ausgangspunkt eindeutig benennen. Keine doppelte Übernahme von PR #16/#17. Ein gemeldetes Windows-Problem mit Qt6Core.dll am Arbeitsplatz blockiert diesen Auftrag nicht.

## Zuerst den Bereitstellungsweg klären

1. Bestehende GitHub-Pages-Konfiguration, den aktuellen öffentlichen Stand und die Zieladresse `https://larseickstaedt.de/Stromscript/` prüfen. Pfad, Assets, Fonts, Worker, PDF, Google-Konfiguration und Service Worker aus dem tatsächlich gebauten Paket prüfen. Einen alten erfolgreichen Lauf nicht als Beleg für die aktuelle Erreichbarkeit verwenden.
2. Den vorhandenen Workflow `.github/workflows/web-pages.yml` vor jedem Start lesen. Im geprüften Stand kann ein manueller Lauf mit Standardparametern die öffentliche App ersetzen. Für Prüfungen ausschließlich nachweislich veröffentlichungsfreie Abläufe verwenden. Bei Bedarf einen eigenen reinen Prüf- und Paketweg im Branch schaffen. Keine Änderungen an der öffentlichen App, Domain, produktiven Konten, Cloud-Konfiguration oder Berechtigungen. Keine Veröffentlichung, Zusammenführung in main oder Release im Rahmen dieses Auftrags.
3. Das Webpaket unter dem echten Unterpfad mit zwei getrennten Browserprofilen prüfen. Wenn eine externe Voraussetzung fehlt, einmal präzise benennen und die übrige Umsetzung unabhängig abschließen. Keine erneute allgemeine Hostingsuche. Erst nach echter Bereitstellung und verifiziertem Aufruf von einem nutzbaren externen Link sprechen.

## Bedienung und Datensicherheit

- Dunkle Oberfläche, weißes Papier, Skriptfarben, beide Layoutprofile, Tastaturabläufe, Tabs, linke Navigation, rechte Szenenübersicht und die tatsächlichen verfügbaren Produktionsfunktionen erhalten. Story Room mit Timeline und allen fünf Erzählmodellen ohne Ollama, GEORGE oder STEVEN prüfen. Neuere Änderungen von B anhand von docs/TIMELINE_HILFE.md abgleichen, keine konkurrierende Neugestaltung.
- Normaler Browserstart und Schreiben funktionieren ohne Anmeldung. Öffnen und Speichern, lokales Wiederherstellen und PDF mit dem tatsächlichen Projektnamen prüfen. PDF muss zum exportierten Dokumentstand passen, mit korrekten Zeilen, Seiten, Nummern, Farben und eingebetteten Schriftschnitten. Vorhandene Skriptdateien aus dem gemeinsamen Editor in beide Richtungen prüfen.
- Vorhandenen Browser-Login und automatische Drive-Synchronisierung nach B15 konkret durchspielen. Nach einmaliger Einrichtung normales Speichern, stabile Projektidentität, Öffnen über die gemeinsamen Projektwege, automatische Aktualisierung und Rückweg. Keine gesonderte Drive-Konvertierung oder manuelle Upload-Pflicht. Web- und Desktop-Clientkonfiguration getrennt halten. Keine Desktop-Geheimnisse oder privaten Skripte in Browserpaket, Repository, Logs oder Testartefakte übernehmen.
- Mit synthetischen Projekten nachweisen, dass neue, importierte und bestehende Dokumente zwischen getrennten Sitzungen wiedergefunden werden, ohne Dubletten oder verlorene Änderungen. Ausstehende Uploads, vorübergehende Offlinephase, erneute Anmeldung, Konflikt bei paralleler Bearbeitung und Wiederanlauf prüfen. Lokale Sicherung, ausstehende Synchronisierung und vom Dienst bestätigte Fassung korrekt unterscheiden. Keine unbemerkten Überschreibungen. Simulierte Dienste, echte Browser-Sitzungen und echten geräteübergreifenden Google-Nachweis getrennt ausweisen. Keine Anwender-Zugangsdaten anfordern.
- Das Update vom bisherigen Webstand mit vorhandener lokaler Browserablage, ungesichertem Text und laufender Warteschlange proben. Auch erster Aufruf, erneuter Start, Offline-Nutzung nach erstem Laden und Rückkehr ins Netz prüfen. Kein pauschales Löschen von Browserdaten, kein Verlust offener Skripte und kein vermischter alter/neuer Programmstand. Sicheren Rückweg für ein späteres Update dokumentieren.

## Prüfung und Lieferung

Zuerst gezielte Fälle am konkreten Fehler ausführen und beheben. Dann den fertigen Stand im gebauten Webpaket mit Chromium und WebKit, Schreibprüfung langer Dokumente bei 125 und 150 Prozent sowie den einschlägigen vorhandenen Offline-, Speicher-, PDF- und Navigationsprüfungen absichern. Bestehende Grenzen unverändert lassen. Ergebnisse anderer Branches nur bei nachweislich identischem Stand und Prüfumfang übernehmen. Keine unnötigen Windows-Neubauten für reine Webänderungen.

Eigenständig arbeiten und testen. Keine manuellen Test-, Screenshot- oder Protokollaufträge an den Autor. Einen konkreten Blocker samt verbleibendem Schritt festhalten und weiter an allen unabhängigen Teilen arbeiten. Bei technischer Unterbrechung einen nachvollziehbaren Zwischenstand sichern.

Liefern:

1. Eigenen PR gegen die tatsächlich verwendete Story-Room-Basis, überprüfbaren Programmcommit, Webpaket mit sicherer Prüfkonfiguration und echte Browseraufnahmen von Skript und Story Room mit synthetischen Daten.
2. Kurzen Bericht `docs/WEB_WORKPLACE_RESULT.md` mit geprüftem Stand, Änderungen, Ergebnissen, bekannten Einschränkungen und genauer Übernahme für den Hauptentwickler. Katalog im eigenen Branch gezielt aktualisieren.
3. Zu Beginn des Abschlussberichts klar angeben, ob der neue Stand bereits über einen geprüften Browserlink erreichbar ist, ob der echte Drive-Abgleich bestätigt ist und welcher einzelne Schritt oder welche konkrete Abhängigkeit noch zur öffentlichen Nutzung fehlt. Den bisherigen öffentlichen Stand nicht mit dem neuen Kandidaten verwechseln.
