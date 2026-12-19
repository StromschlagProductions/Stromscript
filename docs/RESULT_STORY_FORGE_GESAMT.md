# Gemeinsame Integration PR #43 und PR #44

## Grundlage und abgegrenzte Übernahme

Ausgangspunkt `765e73d781b172ef22b80979a0a6bcb3e0914e07`, aktueller gemeinsamer Nachfolger des veröffentlichten Programms d137b010 einschließlich der neueren Menü-, Logo-, Audit-, Speicher-/Fokus-, Zoomanker- und Navigationsreparaturen. PR #43 vollständig bis `e9401eb1f7d4a642dafcdebb0825f3e3b72d437c`, anschließend das darauf beruhende vollständige Delta von PR #44 bis `3d42a2a33e1db9b2794e035a5b3900f95791a867` übernommen. Keine doppelte Übernahme; keine ältere Gesamtversion ersetzt den aktuellen Stand. PR-40/Ollama-Kopf `5669406c7edc8171b512694aa7e3a980bf11c746` ist nachweislich kein Vorfahr des gemeinsamen Integrationsstands. Keine KI-Anbindung oder Planungspunkte auf der Timeline ergänzt.

[Bs Übergabe](RESULT_STORY_ROOM_FIT.md) und [Claudes Übergabe](RESULT_STORY_FORGE_IDEAS.md) sind getrennte Vorarbeiten. Frühere Browser-/Windowsbilder und Teilprüfungen werden nicht als neue gemeinsame Paketqualifikation ausgegeben.

Enthalten: vollständig eingepasste proportionale Zeitgrafik mit exaktem Achsenende, größere freigestellte Porträts; Story Forge mit Ideenpool/Zeitleiste und dieselbe bearbeitbare Ideenliste rechts im Skript unter Ideenpool. Dokumentgebundene Identitäten, getrennter Undo-Verlauf, gemeinsame vorhandene Speicherwege; keine automatische Ausgabe von Planungsnotizen in Skript-PDF, Fountain oder Produktionsberichten. Das Dateiformat bleibt Version 2 mit optionalem project.ideas.

## 420-px-Fall: Ursache und tatsächliche Bedienung

Den ursprünglichen roten Fall mit unveränderter Positionsassertion lokal am gemeinsamen Stand und direkt am unveränderten Programm e9401eb aus PR #43 reproduziert. Gleiches synthetisches studio-v1-Dokument, 420 × 800, Skriptzoom 150: Diagramm x=16, y=622,75, Breite 373, Höhe 240,59375; die alte Formel y + min(Höhe,200) ergibt in beiden Fällen **822,75 >790**. Der abweichende frühere 818,75-Wert der Übergabe ist kein neuer Grenzwert; beide Befunde widersprechen derselben früheren absoluten Positionsannahme.

Echte Anfangsaufnahme angesehen: größere Porträts stehen wie beauftragt oberhalb der Grafik. Der äußere Arbeitsbereich ist 699 px hoch, besitzt 1174 px Inhalt und normalen vertikalen Overflow. Es fehlt kein Bedienelement, kein horizontaler Inhalt wird abgeschnitten. Mit realem Mausrad wird die komplette Grafik sichtbar; Phasen, Achse und Szenen passen in die verfügbare Breite. Szenenbalken lässt sich per Fokus/Enter bedienen; Rückkehr, Text, Auswahl, vertikaler Skript-Lesepunkt und Undo/Redo bleiben erhalten.

Daher keine Verkleinerung der freigegebenen Porträts und kein Layouttrick für 790 px. Die überholte Positionsassertion ist durch tatsächliches äußeres Scrollen, vollständige Sichtbarkeit, fehlenden inneren Scrollweg und Tastaturbedienung ersetzt. Auch die ältere 300-Szenen-Prüfung verlangte noch den ausdrücklich abgelösten inneren horizontalen Scrollbereich; sie verlangt jetzt passende Grafikbreite und behält alle 300 erreichbaren Einträge und deren Tastaturauswahl. Windows verwendet für diesen Bedienfall echte eigene Fenster, mindestens 900 px gemäß vorhandener Desktop-Mindestgröße, keine 420-px-CDP-Emulation.

## Bestätigte Clipboard-Fehler und begrenzte Produktkorrektur

Die bisherige synthetische Abnahme deckte Kopieren innerhalb desselben Dokuments ab. Eine neue tatsächliche Browser-Zwischenablagefolge kopiert mehrere Gedanken, schneidet Originale aus, fügt sie mit ihren Kennungen wieder ein und kopiert anschließend in ein anderes Projekt. Das bestätigt einen echten Fehler: Kopien behalten im anderen Projekt ihre alten UUIDs. Ursache: Die bestehende Kollisionsprüfung vergibt neue Kennungen nur, wenn die Kennung bereits im Zieldokument vorkommt.

Korrektur ausschließlich im Ideen-Clipboardpfad: Kopierabsicht wird als transienter HTML-Marker übertragen. Jede Einfügung einer Kopie erhält neue UUIDs, auch in anderen Dokumenten; Ausschneiden/Verschieben behält die Kennungen. Der Marker wird vor Einbau in den Editor entfernt und nicht als Projektfeld gespeichert. Keine neue Dokumentart, keine Speicherformatmigration.

Zusätzlich durch gespeicherte Datei nach einem Clipboard-Rückweg bestätigt: ein unbekanntes Eintragsfeld future={kept:true} ging verloren. Ursache: der DOM-Serializer transportierte nur id und Text, der Parser rekonstruierte extra nicht. Auswahlbezogene unbekannte Eintragsfelder werden jetzt mit dem Clipboard-HTML übertragen und beim Parsen wiederhergestellt; die bestehende UUID-Normalisierung bewahrt sie. Reine Textübernahme bleibt reine Textübernahme. Keine Skriptfelder oder unbeteiligten Projekte werden übernommen.

Neue Windows-Abnahme verwendet echte Ctrl+C/X/V über die OS-Tastatur und liest die tatsächliche Windows-Zwischenablage (Unicode und CF_HTML). Keine synthetischen ClipboardEvents als Ersatz. Dateifelder, UUIDs und unverändertes Skript werden nach dem Rückweg geprüft. Die bisherige synthetische Abnahme bleibt als zusätzliche gemeinsame Browserprüfung erhalten.

## Nachgereichte Platzierung: Szenen / Ideenpool in der Tabzeile

Ausdrücklichen Folgeauftrag in dieselbe Lieferung aufgenommen: bestehende Schaltflächen bleiben im rechten Navigatorelement, dessen Kopf beginnt nun auf Höhe der Dokumenttabzeile. Die vorhandene gemessene Tabzeilenhöhe wird im bestehenden Chrome-Layout als CSS-Variable weitergegeben; keine zusätzliche Zeile, kein neuer Observer, kein zweiter Breitenzustand. Die Dokumenttabs reservieren rechts genau die vorhandene Navigatorbreite und den bestehenden Trenner. Die Szenenliste beziehungsweise der Plan beginnt direkt unter diesem Kopf; keine zusätzliche Inhaltsüberschrift.

Ein-/Ausfahren verwendet dieselbe vorhandene Breitenanimation auch für den rechten Rand der Dokumenttabzeile; beim direkten Ziehen keine verzögerte Transition. Der ganze Navigator einschließlich Umschalter bleibt durch denselben Overflow-/Inert-/ARIA-Pfad ausblendbar. Auswahlzustand und bestehende Eventhandler bleiben unverändert. Gezielte Abnahme: gleiche Oberkante und Höhe, Breitenänderung auf 380 px, kein Überdecken während der Bewegung, Tastaturwechsel, Einklappen/Wiederherstellen, unveränderter Editorzustand sowie schmales Browser-/echtes Windowsfenster. Neue echte Aufnahmen statt Designattrappe.

## Lokale Prüfung vor der Paketqualifikation

Produktions-/Offlinebuild und öffentlicher Prüfskript im ausdrücklich lokalen Loopback-Modus bestanden; kein Nachweis einer öffentlichen Bereitstellung. Echter gebauter Offlinepaketlauf: zehn Chromium-Fälle bestanden, der netzabhängige Drive-Fall ausdrücklich separat. Umfasst Ideenbearbeitung, geteilte Ansicht, unabhängigen Undo, Projekttabs, lokale Wiederherstellung, Dateikopie/-wiederöffnung, PDF/Fountain/Szenenberichte ohne Notizen, passende Grafik und Porträts. Zusammenhängende gezielte Prüfung: 23 Fälle bestanden, ein ausdrücklich nur auf Windows ausführbarer Prozessneustart lokal ausgenommen.

Unabhängige Dateirückwege und Outputs der neuen Ideenprüfung sind für Windows aktiviert statt durch pauschale Browserabdeckung übersprungen. Zusätzliche Abnahme startet die wirkliche Anwendung zweimal mit denselben Programmdaten neu und prüft beide Dokumentlisten, Kennungen, Dateibytes und Skriptinhalt. Windows-Clipboard und Prozessneustarts werden vor den übrigen großen Windowsfällen verlangt. Fehlende echte Google-Konten-/Geräteprüfungen werden nicht dadurch ersetzt.

## Gemeinsame Qualifikation und Lieferung

Noch ausstehend am eingefrorenen neuen Programmstand: tatsächliche vollständig entpackte Windows-ZIP, echte OS-Bildschirmaufnahmen, verpflichtende originale K1-Schärfeprüfung vor/nach Klicks/Tabwechseln, unabhängige PDF-Geometrie, aktuelle Funktions-/Speicher-/Navigationsfälle, ursprüngliche Schreibgrenzen und alle sechs Zoomstufen. Browsergesamtmatrix, tatsächlich gebautes Offlinepaket einschließlich Ideen, öffentliche HTTPS- und anonyme ZIP-Rückdownloadprüfung bleiben Veröffentlichungsgates. Keine Leistungsgrenze gelockert; Skript-CSS, Courier-Prime-Dateien, ursprüngliche 12 pt, Zoomanker und Budgetdateien bleiben bytegleich zum vorherigen gemeinsamen Stand.

Keine frühere Teilabnahme als Paketfreigabe. Gemeinsame Webfassung und portable ZIP erst nach erfolgreichen Gates. Kein Installer und kein Merge nach main; PR #33 bleibt ungemergt. Persönliche Gestaltungs-/Schreibabnahme durch den Anwender ist keine automatische CI-Aussage. Reale Google-Anmeldung und Abgleich mit einem zweiten autorisierten Gerät, geräteabhängige Web-/GPU-Rasterfragen und die sonstigen unabhängigen Katalogpunkte bleiben getrennt offen.

## Erster gemeinsamer Windows-Lauf: veralteter OCR-Name

Erster Kandidat `64977b417d77dc89a53e9a60151725b2442c4a4b`, Lauf 50449746581: Windowsbuild und 48 Rust-Prüfungen erfolgreich, aber normaler OS-Startnachweis endet am 60-Sekunden-Kriterium vor den nachfolgenden Windowsfällen. Die originale Aufnahme tatsächlich angesehen: vollständige sichtbare Oberfläche mit Story Forge, Menüleiste, Szenen/Ideenpool und korrektem leeren Anfangszustand. Kein Nachweis eines blockierten oder leeren WebViews. Ursache im Prüfer: `ready='storyroom' in boot_words` erwartet trotz bereits umbenanntem Menü weiterhin den alten Namen. Der Prüfer wartete auf ein nicht mehr vorhandenes Wort; das ist keine gemessene 60-Sekunden-Startdauer der Anwendung.

Ausschließlich das sichtbare erwartete Wort im bestehenden OCR-Prüfer auf storyforge korrigiert. Die unveränderte Menü-Bedingung, tatsächliche OS-Aufnahme/OCR und ursprüngliche 60-Sekunden-Grenze bleiben erhalten. Keine Programm-, Schrift-, Animations- oder Timeoutänderung. Der erste Kandidat wurde nicht veröffentlicht; die ursprüngliche negative Aufnahme und der fehlgeschlagene Lauf bleiben getrennt dokumentiert. Die eigentliche OS-Zwischenablage-/Neustartprüfung ist wegen des vorgeschalteten Fehlers noch nicht ausgeführt und wird erst nach ihrem tatsächlichen Erfolg als bestanden ausgewiesen.

Zusätzliche gemeinsame Schreiblast: Die bestehenden sechs-Zoom-Paketmessungen bleiben beim selben Tastatur-/Undo-/Cursor-/Latenzprotokoll und allen ursprünglichen Einzelgrenzen; sie laden nun zusätzlich 50 längere synthetische Gedanken und zeigen Ideenpool tatsächlich an. Die konkrete Last wird je Messfall als visiblePlanningIdeas=50 mitgesichert. Das unveränderte vollständige 54-Fall-Web-Grundraster sowie feste native Eingabe/Dauerlöschen bleiben zusätzlich erhalten. Kein Ersetzen durch leere Listen und keine neue Leistungsgrenze.

Abschließende ausdrückliche Benennungsänderung: überall sichtbarer Name **Ideenpool**, einschließlich rechter Auswahl, Story-Forge-Auswahl/-Überschrift, zugänglicher Listen-/Bereichsbezeichnung und Validierungsfehlermeldung. Allgemeine Gedanken-Eingabehinweise erhalten. Interne IDs, CSS-Klassen, `project.ideas`, Dateiversion, Speicherwege und Verhalten unverändert. Historische Übergabeberichte behalten ihre damaligen Namen.
