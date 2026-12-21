# STROMSCRIPT – Standard für konkrete Entwicklungsaufträge

Stand: 20.12.2026. Maßgeblich: [AGENTS.md](../AGENTS.md), Abschnitt „Verbindlicher Lieferstandard“, und aktueller [Produktkatalog](BACKLOG.md).

Der Anwender beauftragt konkrete Implementierungen grundsätzlich **einschließlich Integration, Web-Veröffentlichung und öffentlicher Nachprüfung**. Die Schlussfreigabe ist bereits erteilt. Kein zusätzlicher Bestätigungsschritt und kein selbst ergänztes Merge-/Deploymentverbot. Fachliche Diskussionen und reine Analyseaufträge bleiben Diskussionen beziehungsweise Analysen.

## In jeden Implementierungsauftrag aufnehmen

> Setze die konkret vereinbarte Änderung auf dem tatsächlich aktuellen Web-Produktstand vollständig um. Lies zuerst die aktuelle AGENTS.md und die relevanten Katalogpunkte auf dem Produktbranch. Prüfe angemessen, behebe relevante Fehler, integriere die fertige Änderung in den aktuellen Produktbranch, führe die bestehende Web-Veröffentlichung aus und prüfe das öffentlich erreichbare Ergebnis gegen den tatsächlichen Programmstand. Die Freigabe für diese Schritte ist erteilt; frage nicht nochmals nach einer Schlussfreigabe. Ein PR oder eine Vorschau ist nur ein Zwischenstand. Keine Windows-Builds oder -Releases. Starte keine konkurrierende Veröffentlichung derselben Änderung. Melde erst die tatsächlich nutzbare Lieferung als abgeschlossen; benenne echte Blocker und praktische Grenzen konkret.

Dazu gehören die konkreten Anforderungen, Ausschlüsse, betroffenen Katalogkennungen und Abnahmepunkte des jeweiligen Fachthemas. Diese Vorlage erweitert nicht den fachlichen Umfang. Schrift, PDF-Geometrie und die abgestimmte Spielzeitberechnung bleiben ohne eigenen Auftrag unverändert.

## Programmhilfe gehört zur Änderung

In jeden konkreten Auftrag aufnehmen: Betroffene Hilfekapitel, praktische Anleitungen, Funktionsbeschreibungen, Menüpfade, Tastenkürzel und Suchbegriffe im selben Arbeitsgang an den tatsächlich gelieferten Funktionsstand anpassen. Die gemeinsame Hilfequelle und ihre Offline-/PWA-Auslieferung erhalten. Keine noch geplanten Funktionen als verfügbar beschreiben.

Vor Abschluss die Hilfeauswirkung prüfen. Im Lieferbericht die aktualisierten Kapitel nennen oder kurz begründen, warum keine Hilfeänderung erforderlich ist. Dafür ist kein weiterer Auftrag und keine zusätzliche Freigabe des Anwenders nötig. Maßgeblich ist der Abschnitt „Verbindliche Pflege der Programmhilfe“ in AGENTS.md.

## Gegenprüfen vor Übergabe

Der formulierende Agent kontrolliert den fertigen Auftrag selbst: Enthält er die vollständige Lieferung? Widersprechen Absätze wie „kein Produktmerge“, „nur Prüfbranch“ oder „Deployment auf Wunsch“ dem Standard? Ist eine Beschränkung ausdrücklich vom Anwender für genau diese Aufgabe vorgegeben oder nur aus alten Aufträgen kopiert? Nicht vorgegebene Einschränkungen entfernen. Der Anwender muss diese technische Kontrolle nicht übernehmen.

Bei Ausführung erst die bestehende Arbeit und laufenden Läufe prüfen. Erfolgreiche Prüfungen nicht grundlos wiederholen. Keine Veröffentlichung trotz fehlgeschlagener verpflichtender Prüfungen behaupten. Bei echten Zugangshürden oder nicht behebbaren Fehlern den tatsächlichen Stand und die minimal nötige Mitwirkung nennen.

## Laufender Rechtschreibauftrag

Für I02 / PR #49 ist die bisher dokumentierte Einschränkung gegen Produktmerge und Web-Deployment am 20.12.2026 ausdrücklich aufgehoben. Der Lieferauftrag umfasst jetzt den vollständigen Abschluss. Die Klarstellung behauptet kein bereits erfolgtes Deployment.
