# I02 / I36 · Suchen/Ersetzen und Fehler finden

Auftrag: vollständige Web/PWA-Lieferung einschließlich Integration und öffentlicher Nachprüfung, ohne Windows oder KI-Anbindung. Ausgangspunkt `feature/web-workplace-publication` bei `4e9a74dc4784caf3bc1cd6911942224823f2ca81` nach dem öffentlich gelieferten I29/I35-Programm `c0ded29b4918a1f6847991e91d065b67b17dcda4`. Eigener Branch `feature/find-replace-format-check`; fremde Arbeitsverzeichnisse werden nicht verändert.

## Bedienung und Vertrag

[Gemeinsame versionierte Nutzerhilfe](hilfe/14-suchen-fehler-finden.md) mit Anleitung, Suchbegriffen und Tastenkürzeln. Die Datei wird in beide neuen Fenster eingebunden und im Offlinepaket ausgeliefert. Kein konkurrierendes Prompt-Suchen. [Editorvertrag](EDITOR_BEHAVIOR.md), [Dateivertrag](FILE_FORMAT.md), [Prüfweg](TESTING.md).

Suchumfang standardmäßig gesamtes Skript einschließlich Solo/Mute; ausdrücklicher Sprung macht verborgene Treffer sichtbar. Elementfilter lesen vorhandene Elementkennungen. Gesicherte Auswahl behält ihre tatsächlichen Grenzen bei Fokuswechsel, Bearbeitung und Undo/Redo; vollständiges Leeren weitet den Bereich nicht aus. Absätze bleiben getrennt. Unicode-NFC und deutsche ß/SS-Suche ohne Beachtung der Großschrift; keine Expertensyntax. Kein automatischer Umlauf.

Einzel-/Sammelersatz erhält IDs und lokale Auszeichnung des ersten Trefferzeichens, überspringt Rollenabsätze und führt bei Bedarf zur UUID-spezifischen vorhandenen Umbenennung. Sammelersatz verwendet eine feste Treffermenge und einen Undo-Schritt; kein erneutes Ersetzen des eingefügten Textes. Fehlerprüfung liefert ausschließlich manuell zu entscheidende Hinweise auf echte Leerabsätze oder gewöhnliche Mehrfachleerzeichen. Keine Änderung allein durch Prüfen; nachgestellte Spielanweisungen sind erlaubt.

## Koordination mit allgemeiner Hilfe

Vor Arbeitsbeginn war keine neue Hilfestruktur vorhanden. Beim erneuten Remote-Abgleich lag `feature/program-help` mit `3262c7a` (I38, Aufbau auf demselben aktuellen Produktstand) vor. Dieser Stand wurde ohne Änderung des fremden Branches regulär in den eigenen Lieferbranch zusammengeführt. Die gesamte Hilfe und ihre vorhandenen Prüfungen bleiben erhalten. Die neue gemeinsame Quelle `docs/hilfe/14-suchen-fehler-finden.md` entspricht der vorhandenen Kapitel-/Sprungmarkenstruktur, wird automatisch in Anzeige und Suche aufgenommen und versorgt zugleich die Kurzhilfe beider Werkzeuge. Die frühere Übergangsdatei unter `docs/help/` wurde verschoben, nicht als zweite Quelle erhalten.

Abgeglichen wurden Schreiben/Suchen (02), Überarbeiten (06), Funktions-/Menüreferenz (10), Tastenkürzel (11), Fragen (13) und Synonymgruppen. Alte Angaben „Ersetzen nicht vorhanden“ und „Strg+F nur Browser“ wurden korrigiert. Die automatische Menüpfadprüfung und Suchbegriffsprüfung prüfen die neuen Zugänge mit. Bestehende Hilfezugänge sowie Story-Forge-/Tempo-Hilfe bleiben erhalten. Vor Produktintegration wird der Remote erneut abgeglichen; kein konkurrierender Publisher wird gestartet.

## Bisherige lokale Befunde

TypeScript bestanden. Auswahl-Grenzfall gezielt reproduziert: nach vollständiger Löschung hätte sich der Bereich auf den übrigen Text erweitert. Korrigiert und mit Undo/Redo geprüft. Zweiter echter Befund: nach Sammelersatz aus dem Ideenpool verlor der deaktivierte Aktionsknopf Fokus; Panel-Strg+Z erreichte dadurch nicht die Skripthistorie. Stabiler Panelfokus und eindeutige Skripthistorie korrigieren dies; fünf gezielte Wiederholungen bestanden. Drei tatsächliche Aufnahmen (Desktop-Suche, direkte Prüfung, schmale 420-Pixel-Touchansicht) geprüft.

Die abschließenden lokalen/CI-Ergebnisse, Programmidentität, Integration und öffentliche Abnahme werden hier nach deren tatsächlichem Abschluss ergänzt. Implementierung ist noch kein Veröffentlichungsnachweis. Bestehende CI-/Schreibgrenzen bleiben erhalten; keine erfolgreiche identische Langprüfung ohne neuen Befund wiederholen.


## Technische Vorqualifikation

Lokale abschließende Chromium-Entwicklungsabnahme: 14 bestanden, ein ausschließlich für das gebaute/öffentliche Offlinepaket bestimmter Fall korrekt ausgesetzt. Eingeschlossen sind 1.600 Absätze, Abbruch beim Dokumentwechsel, tatsächliche native Downloads sowie unabhängiger PDF-Text-/Geometrievergleich mit aktiven Such- und Prüfdekorationen. Die bestehenden Schreibbudgets werden in der unveränderten Vollmatrix geprüft.

Die Plattformprüfung enthielt noch die Topologie vor dem bereits gelieferten I29/I35-Fortsetzungsjob: sie beanstandete dessen zusätzliche `finish`-Abhängigkeit auf unverändertem Produktstand. Die exakte erwartete Web-Abhängigkeitsmenge wurde um diesen vorhandenen Web-Job ergänzt. Keine Abhängigkeit entfernt, kein Windowsweg zugelassen und keine Laufzeit-/Leistungsassertion gelockert. Die Prüfung besteht jetzt mit der tatsächlichen seriellen Publisher-Topologie.

Weitere gezielte Unicode-Abnahme: Bei `sß` mit Suchwort `ss` wurde ein gültiger späterer Treffer nach einem verworfenen halben ß/SS-Vergleich übersprungen (vor Korrektur zwei statt drei Dialogtreffer). Dasselbe Fortschrittsproblem betraf die Ganzwortsuche `a-a` in `xa-a-a`. Beide Fehler wurden an der echten Oberfläche reproduziert und behoben: Nach verworfenen Kandidaten wird nur eine Vergleichsposition weitergesucht, angenommene Treffer bleiben überschneidungsfrei. Die Nachprüfung bestätigt Anzahl und tatsächlich ausgewählten Originaltext (`ß` beziehungsweise `a-a`). Der laufende Remote-Prüfstand bleibt bis zum gemeinsamen Korrekturpush unverändert.
