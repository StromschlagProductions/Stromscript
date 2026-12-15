# STROMSCRIPT 0.6.1 DEV · Praxiskorrekturen

Dieser Auftrag korrigiert Seitenflächen, Google-Kontozustand, Menütext und den Rollenschreibfluss auf Basis von main nach 0.6. GEORGE/STEVEN und andere Zusatzfunktionen sind nicht Bestandteil. Projektdateien, Drive-IDs, Speicherzuordnungen und vorhandene Fassungen werden nicht migriert oder gelöscht.

## Seitenflächen

Die bisherige Umbruchdekoration zeichnete einen 210 mm breiten weiß-grauen Verlauf innerhalb unterschiedlich eingerückter Textabsätze. Dadurch konnten Hintergrundbänder seitlich versetzt erscheinen. Umbruchabstände reservieren jetzt ausschließlich Platz. Die eigentlichen A4-Flächen liegen unabhängig davon direkt im Seitenkoordinatensystem: gleiche Breite, feste Rechteckhöhe, ein durchgehender Abstand über die gesamte Breite. Fortsetzungsbeschriftungen und Seitenzahlen sind ebenfalls im Seitenkoordinatensystem verankert. Es wird nichts durch Abschneiden oder überdeckende Randflächen verborgen.

Die Berechnung des Textflusses und der PDF-Generator bleiben unverändert. Ansichtszoom skaliert weiterhin nur die Darstellung. Die neue gemeinsame synthetische Datei `shared/fixtures/pages-061.json` enthält mehrere Szenen, lange und kurze Dialoge sowie unterschiedliche Einzüge. Browserprüfungen scrollen alle Seiten bei 100/125/150/200 %, kontrollieren Rechteckgeometrie und Abstände, ändern Fenster und Navigator und bearbeiten anschließend den Text. Die PDF-Platzierungen werden vor und nach den Ansichtsänderungen verglichen. Native Aufnahmen verwenden dieselbe Datei und mehrere Seitenübergänge in beiden Profilen.

## Konto und Speichern

Der Verbindungsdialog unterscheidet „✓ Mit Google Drive verbunden“ mit aktuellem Konto, „Nicht mit Google Drive verbunden“ und „Anmeldung abgelaufen“. Historische Kontoinformationen tragen ausdrücklich den Zusatz, dass sie keine aktive Verbindung darstellen. Bei aktiver Verbindung sind Trennen und Kontowechsel verfügbar. Menü und offene Kontoinformationen aktualisieren sich bei Zustandsänderungen. Ein Web-Token gilt erst nach bestätigter Kontoprüfung als aktive Sitzung.

Die kompakte Anzeige unter dem Navigator bleibt erhalten und verwendet klare Symbole, dunkle Schrift beziehungsweise einen kontrastreichen grünen Verbindungsnachweis. Dokumentbestätigung und Kontoverbindung bleiben getrennt. Der Menüeintrag heißt nur „Speichern“; Strg+S verwendet weiterhin das zugeordnete Ziel, „Speichern unter“ die bewusste Auswahl von Name und Ziel.

Die neuen Speicherregressionen prüfen Trennung mit erhaltener Projektidentität und Zuordnung, Offlineänderungen, Wiederverbindung, bestehende Fassungen, Tokenablauf und Schutz vor Upload unter einem anderen Konto. Die bisherigen Prüfungen für Uploadunterbrechung, parallele Fassungen, Konflikte, Wiederherstellung und lesbare Drive-Dateien bleiben im vollständigen Testlauf. Die Wiederherstellungsmeldung wird erst nach vollständiger Initialisierung des getrennten Ersatzbereichs als bereit angezeigt, damit unmittelbar folgende Tastatureingaben erhalten bleiben.

## Tastatur und Kontext

Die Vorschlagsübernahme ersetzt im Web jetzt ausdrücklich nur Text. Die frühere HTML-basierte Einfügung konnte den Rollenabsatz verändern und damit den nächsten Tab in den falschen Übergang schicken. Erstes Tab übernimmt den Vorschlag als Rolle; das nächste Tab erzeugt die Spielanweisung. Enter nach einem Namen führt zum Dialog. Markierungen und Eingabemethoden lösen keine zusätzliche Vorschlagsübernahme aus.

Das leere Klammerpaar ist bereits vor der ersten Eingabe sichtbar und besitzt im Web zwei abgeleitete Dekorationen mit dem logischen Cursor dazwischen. Windows verwendet die native Cursorposition zwischen den gezeichneten Klammern. Leeres Überspringen hinterlässt keine Klammern im Text. Der [vollständige Zustandsvertrag](EDITOR_BEHAVIOR.md) beschreibt auch Enter mit Präfix, leere Rolle, Auswahl, Rückwärtswechsel, Escape und Pfeile.

Rollen der aktuellen Szene werden nach jüngster Beteiligung gereiht; der letzte Sprecher wird hinter die übrigen kürzlich beteiligten Rollen gestellt. Andere bekannte Namen folgen. Ein getippter Präfix hat Vorrang. Beim Szenenwechsel wird der Kontext neu ausgewertet. Web und Qt prüfen dieselben Fälle aus `shared/fixtures/writing-061.json`.

## Prüfung und Auslieferung

Die lokalen Abschlussprüfungen umfassen 47 bestandene Qt-Prüfungen, 82 bestandene Chromium-Fälle und zwei erfolgreiche Konfigurationsprüfungen. Der Produktionsbuild sowie das erweiterte Live-Prüfskript am lokalen Produktionsserver sind erfolgreich. Die native tatsächliche App wurde mit mehreren Seitenübergängen, Kontoanzeigen und dem Cursor vor der ersten Eingabe aufgenommen und visuell kontrolliert.

Der Release-Quellstand ist [`606c826`](https://github.com/StromschlagProductions/Stromscript/commit/606c826b4f65fa5a9dd1b17a7cc156cfa58158ec). [Web-CI 49521331761](https://github.com/StromschlagProductions/Stromscript/actions/runs/49521331761) und [Windows-CI 49521348149](https://github.com/StromschlagProductions/Stromscript/actions/runs/49521348149) sind erfolgreich: 164 Browserfälle (82 Chromium und 82 WebKit), zwei Build-Konfigurationsprüfungen und 47 Qt-Prüfungen. Der öffentliche Web-Nachweis bestätigt HTTP 200, Seitentitel STROMSCRIPT, beide Profile und alle vier Zoomstufen. Geladen wurde `/Stromscript/assets/main-Bp30D_C2.js`.

Die tatsächliche portable Windows-App wurde im Windows-Hell-/Dunkelmodus und mit Qt-Geräteskalierung 125/150/200 % gestartet. Von 71 verglichenen Bildpaaren sind 70 identisch; nur die Aufnahme des gesamten Desktops unterscheidet sich durch die Systemoberfläche. Mehrere Seitenübergänge und die leere Spielanweisung wurden gesichtet. Für den Cursor wurde die Aufnahmeprüfung nachgeschärft: Ein inaktives Fenster genügt nicht; der eingebettete Editor wird aktiviert, und Fokus sowie sichtbare dunkle Cursorpixel werden vor der ersten Eingabe geprüft. Das ändert keine normale Editorfunktion.

[Web öffnen](https://larseickstaedt.de/Stromscript/) · [Windows-x64-ZIP herunterladen](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.6.1-DEV/STROMSCRIPT-v0.6.1-DEV-Windows-x64.zip) · [Release mit vollständiger Bildserie](https://github.com/StromschlagProductions/Stromscript/releases/tag/v0.6.1-DEV) · [Ausgewählte Screenshots und Nachweise](bilder061/README.md).

Das ZIP umfasst 14.244.670 Bytes, enthält die benötigten Qt-/MSVC-Laufzeitdateien und Lizenzen und besteht die ZIP-CRC- und x64-PE-Prüfung. SHA-256: `ea3343167ec632e83e736877939b3b7ad526a33671ab099957501703806401b3`. Nach Veröffentlichung wurde es ohne Anmeldung erneut vom öffentlichen Downloadlink geladen und bytegleich bestätigt; [Nachweis](bilder061/public-download-evidence.json). Frühere Releases bleiben erhalten. Alle öffentlichen Skripte und Kontodaten sind synthetisch. Simulierte Dienste sind keine private Google-Abnahme.

Offen für die persönliche Abnahme bleiben die echte Google-Anmeldung, Freigaben der privaten Drive-Ordner, praktischer Gerätewechsel einschließlich iPad sowie die gestalterische Freigabe am persönlichen Arbeitsplatz. Physische Drucker und ein realer Monitor-DPI-Wechsel mit Ab-/Anmeldung werden durch Qt-Skalierungstests nicht ersetzt. Nach Bereitstellung dieser Korrektur folgen keine weiteren Funktionen ohne neuen Auftrag.
