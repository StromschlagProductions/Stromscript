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


Der erste Remote-Gesamtstand `b2a859c` besteht die vollständigen Browserfälle in Chromium (489 bestanden, 74 vorhandene bedingte Ausnahmen) und WebKit (480 bestanden, 83 vorhandene bedingte Ausnahmen), beide 224-Seiten-Schreiblatenzprüfungen, Ressourcen-/PDF-Nebenläufigkeit sowie alle Fachabläufe. Die gesonderte kalte WebKit-Navigationsvorprüfung meldet bei 125 % acht statt mehr als acht erfasste Zwischenpositionen. Die identische Bewegungsprüfung besteht im anschließenden Gesamtlauf. Keine Bewegungs-/Geometrieassertion wird geändert: Ein gesonderter kurzer CI-Job wiederholt exakt den kalten 125-%-Fall dreimal, bevor dieser Befund abgeschlossen wird. Die Publikation ist noch nicht erfolgt.

Die abschließende B33-Abnahme bestätigt einen weiteren echten Integrationsfehler: Tiptap meldet nachgestellte Normalisierungstransaktionen gemeinsam mit der Autorenaktion. Bislang wurden Suchauswahl und Fortsetzung nur anhand der ersten Transaktion abgebildet. Bei `S` → `ß` → gespeichertem `SS` zeigte Einzelersatz deshalb den eingefügten zweiten Buchstaben erneut an; eine gesicherte spätere Auswahl im selben Szenenabsatz fiel auf einen leeren Bereich. Beide Fälle wurden an der echten Oberfläche reproduziert. Die Werkzeugpositionen berücksichtigen nun die komplette Transaktionsfolge und verwenden bei tatsächlicher B33-Großschreibung dieselbe gemeinsame Unicode-Präfixabbildung wie die vorhandene Cursorregel. Einzelersatz fährt hinter dem vollständig gespeicherten Ersatz fort; gesicherte Auswahl, Undo/Redo und vollständig geleerte Bereiche bleiben korrekt. Vier gezielte lokale Prüfungen einschließlich der bisherigen Auswahlrücknahme bestehen; TypeScript ebenfalls. Die bestehende Normalisierung selbst und das Dateiformat wurden nicht verändert.


## Wiederkehrenden Veröffentlichungsfehler der Zeitleiste korrigieren

Der vorausgehende Hilfe-Publisher `50870655814` scheitert in beiden Versuchen an der unveränderten Fünfzig-Gedanken-Prüfung: nach einem echten Klick auf „+n“ fehlt die Liste der weiteren Punkte. Der Fehler liegt auch im gemeinsamen Ausgangsstand der I02/I36-Lieferung. Die Zuordnungsknöpfe wurden bei jeder asynchronen Neuzeichnung entfernt und neu erzeugt; ein dabei begonnener Mausklick verliert sein ursprüngliches Zielelement. Die ursprüngliche Sichtbarkeitsassertion bleibt unverändert.

Ein zusätzlicher synthetischer Browsertest hält den echten Mauszeiger während einer realen Größenänderung gedrückt, öffnet anschließend die Liste, wählt den richtigen Gedanken und vergleicht alle Ideenkennungen, Texte und Planwerte. Auf dem ursprünglichen Stand verschwindet das Ziel schon beim Scrollen beziehungsweise der Klick liefert keine Liste. Die Korrektur erhält „+n“-Knöpfe nach dem gleichen Prinzip wie die vorhandenen Planungspunkte, aktualisiert ihre aktuellen Listeneinträge und entfernt nur nicht mehr benötigte Knöpfe. Verlassene Dokumente und entsorgte Ansichten bleiben gesperrt. Text, Planung, Geometrie und Dateiformat ändern sich nicht.

Die korrigierte Oberfläche besteht drei lokale Wiederholungen mit echter Pointer-Eingabe und unveränderten Inhalten; TypeScript besteht. Die tatsächliche Listenaufnahme wurde geprüft. Die gemeinsame Zeitleistenhilfe erklärt nun ausdrücklich den Zugang über „+n“. Der bereits integrierte Programmstand `1a8927b` läuft weiter durch den seriellen Publisher; der gezielte Folgefix wird auf einem eigenen Branch gegen diesen aktuellen Stand geprüft und integriert. Erst die abschließende öffentliche Prüfung des korrigierten Gesamtstands schließt diesen Lieferauftrag ab.
