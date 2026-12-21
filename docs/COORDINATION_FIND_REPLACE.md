# I02 / I36 · Suchen/Ersetzen und Fehler finden

Auftrag: vollständige Web/PWA-Lieferung einschließlich Integration und öffentlicher Nachprüfung, ohne Windows oder KI-Anbindung. Ausgangspunkt `feature/web-workplace-publication` bei `4e9a74dc4784caf3bc1cd6911942224823f2ca81` nach dem öffentlich gelieferten I29/I35-Programm `c0ded29b4918a1f6847991e91d065b67b17dcda4`. Eigener Branch `feature/find-replace-format-check`; fremde Arbeitsverzeichnisse werden nicht verändert.

## Bedienung und Vertrag

[Gemeinsame versionierte Nutzerhilfe](help/SUCHEN_UND_FEHLER_FINDEN.md) mit Anleitung, Suchbegriffen und Tastenkürzeln. Die Datei wird in beide neuen Fenster eingebunden und im Offlinepaket ausgeliefert. Kein konkurrierendes Prompt-Suchen. [Editorvertrag](EDITOR_BEHAVIOR.md), [Dateivertrag](FILE_FORMAT.md), [Prüfweg](TESTING.md).

Suchumfang standardmäßig gesamtes Skript einschließlich Solo/Mute; ausdrücklicher Sprung macht verborgene Treffer sichtbar. Elementfilter lesen vorhandene Elementkennungen. Gesicherte Auswahl behält ihre tatsächlichen Grenzen bei Fokuswechsel, Bearbeitung und Undo/Redo; vollständiges Leeren weitet den Bereich nicht aus. Absätze bleiben getrennt. Unicode-NFC und deutsche ß/SS-Suche ohne Beachtung der Großschrift; keine Expertensyntax. Kein automatischer Umlauf.

Einzel-/Sammelersatz erhält IDs und lokale Auszeichnung des ersten Trefferzeichens, überspringt Rollenabsätze und führt bei Bedarf zur UUID-spezifischen vorhandenen Umbenennung. Sammelersatz verwendet eine feste Treffermenge und einen Undo-Schritt; kein erneutes Ersetzen des eingefügten Textes. Fehlerprüfung liefert ausschließlich manuell zu entscheidende Hinweise auf echte Leerabsätze oder gewöhnliche Mehrfachleerzeichen. Keine Änderung allein durch Prüfen; nachgestellte Spielanweisungen sind erlaubt.

## Koordination mit allgemeiner Hilfe

Vor Arbeitsbeginn und während der Vorbereitung wurden aktuelle Remote-Heads/offene PRs geprüft. Es lag keine neue allgemeine Hilfestruktur zur Integration vor. Deshalb ist `docs/help/SUCHEN_UND_FEHLER_FINDEN.md` die eindeutig zugeordnete, zur Laufzeit erreichbare Quelle für beide Kapitel, Suchbegriffe und Kürzel. Vor Produktintegration erfolgt ein erneuter Abgleich. Bestehende Hilfezugänge sowie die vorhandene Story-Forge-/Tempo-Hilfe bleiben erhalten. Die allgemeine Hilfe ist kein künstlicher Veröffentlichungsblocker.

## Bisherige lokale Befunde

TypeScript bestanden. Auswahl-Grenzfall gezielt reproduziert: nach vollständiger Löschung hätte sich der Bereich auf den übrigen Text erweitert. Korrigiert und mit Undo/Redo geprüft. Zweiter echter Befund: nach Sammelersatz aus dem Ideenpool verlor der deaktivierte Aktionsknopf Fokus; Panel-Strg+Z erreichte dadurch nicht die Skripthistorie. Stabiler Panelfokus und eindeutige Skripthistorie korrigieren dies; fünf gezielte Wiederholungen bestanden. Drei tatsächliche Aufnahmen (Desktop-Suche, direkte Prüfung, schmale 420-Pixel-Touchansicht) geprüft.

Die abschließenden lokalen/CI-Ergebnisse, Programmidentität, Integration und öffentliche Abnahme werden hier nach deren tatsächlichem Abschluss ergänzt. Implementierung ist noch kein Veröffentlichungsnachweis. Bestehende CI-/Schreibgrenzen bleiben erhalten; keine erfolgreiche identische Langprüfung ohne neuen Befund wiederholen.
