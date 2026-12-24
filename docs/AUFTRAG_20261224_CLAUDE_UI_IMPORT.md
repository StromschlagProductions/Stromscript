Arbeite die folgenden Nachbesserungen für STROMSCRIPT vollständig ab: implementieren, prüfen, in den aktuellen Produktbranch integrieren, veröffentlichen und die öffentliche Web-App nachprüfen. Ein PR oder lokaler Build ist ein Zwischenstand. Für Merge und Veröffentlichung ist keine erneute Schlussfreigabe erforderlich.

## 1. Grundlage und Lieferumfang

- Repository: https://github.com/StromschlagProductions/Stromscript
- Produktbranch: feature/web-workplace-publication
- Öffentliche App: https://larseickstaedt.de/Stromscript/
- Zuletzt nachgewiesene Programmversion: 0.7.1 DEV, Programmcommit 4d306bc9a1e41f77ce045423108d8eeb04070f26. Danach wurden die heutigen Anforderungen im Katalog ergänzt. Vor Arbeitsbeginn den tatsächlichen Remote-Stand und offene Arbeiten prüfen.
- AGENTS.md, docs/BACKLOG.md, docs/TESTING.md, docs/UI_FENSTER.md sowie bei Import-/Speicheränderungen docs/FILE_FORMAT.md und docs/EDITOR_BEHAVIOR.md lesen.
- Die endgültigen Entscheidungen dieses Auftrags ersetzen ältere widersprechende Zwischenstände im Katalog.
- Betroffene Punkte: B41 sowie I13/I18/I19/I26/I29/I41/I45. Ausschließlich Web/PWA; keine Windows-Builds oder -Releases.

Ziel ist eine gründliche Korrektur der heute festgestellten Import-, Lesbarkeits- und Bedienprobleme. Bestehende Funktionen, Projekte und Schreibabläufe erhalten. Keine zusätzlichen Funktionen aus dem übrigen Backlog aufnehmen.

## 2. B41: Fade-In-Titelblätter tatsächlich korrekt importieren

Die persönliche Nachprüfung nach 0.7.1 zeigt bei KADAITCHA und GARWINDEL weiterhin erhebliche Fehler:

- Die Titelgrafik fehlt.
- Große vertikale Zwischenräume gehen verloren; Textgruppen rutschen oben zusammen.
- Der ursprünglich unten rechts platzierte Kontakt-/Rechteblock erscheint als mittiger Textstapel im oberen Seitenbereich.
- Bei KADAITCHA stimmen auch die Abstände zwischen Untertitel, Autor und Lektorat nicht.

Es genügt nicht, nur den Textinhalt zu erhalten oder nur das fehlende PNG nachzuladen. Grafik, Absatzaufbau und Ausrichtungen gemeinsam korrigieren.

### Bereits belegter Ressourcenfehler

In der bereits privat hinterlegten GARWINDEL-Fade-In-Datei liegt ein gültiges PNG ohne Dateiendung direkt im ZIP-Stamm. Das Bildelement unter titlepage/para verweist mit image@src darauf. Das Bild ist lesbar und liegt innerhalb der bestehenden Größenlimits.

Der importFile()-ZIP-Filter in web/src/import.ts berücksichtigt im veröffentlichten Stand neben document.xml jedoch nur PNG-/JPEG-Endungen oder Dateien unter images/, resources/ und assets/. Dadurch wird dieses Bild vor dem Aufruf von parseScriptXML() verworfen.

Endungslose, aus dem Dokument referenzierte Bildressourcen zuverlässig berücksichtigen, ihren Inhalt prüfen und die bestehenden Größen-/Anzahlgrenzen erhalten. Nicht wahllos alle ZIP-Einträge übernehmen.

### Tatsächliche Titelblattgestaltung

Der veröffentlichte Parser überspringt leere Textabsätze und stapelt bei fehlenden absoluten Positionsdaten Ersatzrechtecke. Untersuche den echten absatzbasierten Fade-In-Aufbau: Absatzfolge, Leerabsätze, wirksame Grund-/Absatzstile, Schriftgrößen, Zeilenhöhen, Einzüge, Ausrichtung, Absatzabstände und Bildskalierung.

Leite Positionen nachvollziehbar aus diesen Quelldaten ab. Keine Platzierung anhand der Namen GARWINDEL/KADAITCHA und keine passend zurechtgerückten Sonderfälle. Vorhandene Unterstützung für explizite Geometrie, Maßeinheiten und Objektfolge erhalten.

### Private Referenzen und Nachweis

Zum Auftrag gehört das private Paket STROMSCRIPT_Claude_Referenzen_20261224.zip:

- Unveränderte GARWINDEL(1).fadein aus einem früheren privaten Upload.
- Zwei Screenshotpaare: jeweils Fade-In-Originalansicht und STROMSCRIPT-Import für KADAITCHA und GARWINDEL.
- README und Dateiprüfsummen.

Prüfe den tatsächlichen Zugriff auf den Anhang. Ein angegebener Chat-/Dateilink allein ist kein Zugriffsbeleg. Das Paket enthält keine originale KADAITCHA-Datei; die GARWINDEL-Datei ist nicht als bytegleich mit der am 24.12. erneut importierten Fassung verifiziert.

Die privaten Originale und Kontaktangaben ausschließlich privat untersuchen. Nicht in Git, öffentliche Aufnahmen, Logs, CI-Artefakte oder Deployment übernehmen. Für öffentliche Tests entsprechende synthetische Texte und Grafiken erstellen.

Regressionstests müssen den vollständigen Fade-In-ZIP-Import über importFile(File) prüfen. Ein XML-Parsertest mit bereits vorab gefüllter Medienmap würde den bestätigten Ressourcenfilterfehler übersehen. Vorhandene Einstiege: shared/fixtures/import043/title-image.fadein, multiline.fadein und web/tests/cover043.spec.ts.

Editor und PDF vergleichen: Grafik vorhanden, richtiges Seitenverhältnis und nachvollziehbare Größe, passende Textgruppen, große Zwischenräume und unten rechts ausgerichteter Kontaktblock. Unterschiedlich gezoomte Screenshots relativ zur Seite vergleichen. Originalimport und Herkunftsdaten erhalten; Warnungen nur für tatsächlich verbleibende Grenzen ausgeben. Nicht geprüfte Originalfälle im Bericht klar benennen.

## 3. Ansicht-Menü: endgültige Reihenfolge und direkte Auswahlfelder

Das Menü exakt so ordnen:

| Reihenfolge | Eintrag | Bedienung |
|---|---|---|
| 1 | Oberflächenskalierung | Direktes Auswahlfeld |
| 2 | Skriptzoom | Vorhandenes direktes Auswahlfeld |
| 3 | Fokusmodus | F11 |
| 4 | Rechte Seitenleiste ein-/ausblenden | F6 |
| 5 | Linke Seitenleiste ein-/ausblenden | Umschalt+F6 |
| 6 | Seitenübersicht | Klein / Groß |
| — | Ein Trennstrich | Zwischen Arbeitsansicht und Layout |
| 7 | Layoutprofil | Auswahlfeld |
| 8 | Formatfarben | Vorhandene Auswahl |
| 9 | Take-Nummern | Beidseitig / Links / Rechts / Ausgeblendet |
| 10 | Szenenbesetzung | Links / Rechts / Ausgeblendet |
| 11 | Seitenumbrüche | Bestehende Umbruchbefehle |

Layoutprofil steht damit zuerst im unteren Block, nicht ganz oben im gesamten Menü. Die zwischenzeitliche Vorgabe „Layoutprofil als allererster Menüeintrag“ ist ersetzt. Keine weiteren unnötigen Gruppentrenner und keine alte Seiten-/Fortlaufend-Duplikataktion ergänzen.

### Oberflächenskalierung

Exakte Auswahl: 85 %, 90 %, 95 %, 100 %, 105 %, 110 %, 115 %, 120 %, 125 %. Standard ist 100 %.

Auswahl direkt in der Menüzeile, ohne zusätzliches Fenster und ohne zweite Menüebene. Sofort über den bestehenden UI-Skalierungsweg anwenden und gerätebezogen merken. Einen vorhandenen gültigen Wert beim Öffnen anzeigen, nicht jedes Mal auf 100 % zurücksetzen. Ältere gespeicherte Werte außerhalb der neuen Liste nachvollziehbar behandeln, ohne falsche Anzeige.

Die Bezeichnung bleibt „Oberflächenskalierung“. Skriptzoom und Oberflächenskalierung bleiben unabhängig; vorhandene Skriptzoomwerte erhalten.

### Szenenbesetzung

Eine einzige Zeile „Szenenbesetzung“ mit genau einem Auswahlfeld: „Links“, „Rechts“, „Ausgeblendet“.

Genauso wie bei den Take-Nummern lösen, nur ohne „Beidseitig“. Kein zusätzlicher Haken, kein „Szenenbesetzung anzeigen“, keine zweite Ausrichtungszeile und keine Alternativvariante. Nicht „Linksbündig/Rechtsbündig“ schreiben. Vorhandene Ausrichtung intern beim Ausblenden behalten; bestehende Ausgabe und Zustandsbindung erhalten.

Maus-/Tastaturbedienung und Menüverhalten prüfen: Die Auswahl muss erreichbar sein und darf keine benachbarte Aktion auslösen. Umschalt+F6 darf nicht zugleich die rechte Leiste umschalten.

### Bohemian Typewriter unter Datei/Google Drive

Bohemian Typewriter aus Ansicht entfernen. Einrichtung und Status im vorhandenen Google-Drive-Bereich unter Datei bündeln, passend zur bestehenden Dokumente-/Einstellungen-Verwaltung. Keine zweite konkurrierende Verwaltung aufbauen.

Dort den tatsächlichen Zustand sichtbar anzeigen, zum Beispiel „✓ Bohemian Typewriter – verfügbar“ in dem vorhandenen Erfolgsgrün, wenn die Schrift tatsächlich lokal verfügbar ist. Eine Drive-Verbindung allein genügt dafür nicht. Einrichtung bei Bedarf erreichbar halten; bereits eingerichtete Geräte nicht erneut zum Hochladen zwingen. Private Drive-Ressource und lokale/offline Verfügbarkeit erhalten.

## 4. Idea Lab: gut lesbarer Notiztext und etwas hellere Schreibfläche

Ausschließlich den eigentlichen Notizinhalt so darstellen:

| Eigenschaft | Sollwert bei UI 100 % |
|---|---|
| Schrift | Courier Prime |
| Größe | 20 px |
| Gewicht | 400, normal |
| Textfarbe | #000000, reines Schwarz |
| Schreibflächenhintergrund | #E9E6DE |

Der Hintergrund wird damit gegenüber #E1DED6 etwas heller, behält aber seinen warmen Charakter. Die gewünschte Aufhellung ist vom Anwender bestätigt; #E9E6DE ist die dafür im Plan konkret gewählte Umsetzung.

Courier Prime über den bestehenden lokalen/offline verfügbaren App-Schriftweg laden. Textgröße mit der Oberflächenskalierung führen, unabhängig vom Skriptzoom.

Die linke Sammlungs-/Notizliste, ihre Farben und Symbole sowie die Notizüberschrift bleiben ansonsten erhalten. Keine allgemeine Courier-Umstellung der übrigen App und kein neues Schriftwahlmenü. Die älteren Referenzen unter docs/ui-references/20261223 dienen weiterhin dem Aufbau; für Notizschrift und Schreibflächenfarbe gelten die neuen Werte dieses Auftrags.

## 5. Kleine Zusatztexte einheitlich auf 14 Pixel

Bei UI 100 % alle folgenden kleinen Zusatztexte auf 14 px vereinheitlichen und weiterhin mit der UI-Skalierung führen:

- Seitenangaben unter den Szenentiteln: 14 px erhalten.
- Statuszeilen unter dem rechten Navigator: Dokument-/Speicherstatus, Drive-Status, Speicherort, Statistiken und Szenenzeit.
- Kategorie-/Planungshinweise unter Gedanken und Ideen in Story Forge und im rechten Ideenpool.
- Modellstationen und zugehörige Zeitangaben, etwa „Theme stated · ca. …“, in beiden Ansichten.
- Entsprechende Kategorie-/Stationsangaben in der gruppierten Ideenansicht.
- Rollenkennzahlen in der rechten Spalte: Sprechzeit, Takes und Szenen.
- Kleine Story-Forge-Planungsbeschriftungen und Hilfetexte einschließlich der 45-/60-Minuten-Vorgaben.

Die bisherigen 11,5-, 12- und 13-Pixel-Werte in diesen Bereichen ersetzen. Konkrete Einstiege: web/src/style.css, ideas.css, role-solo.css und forge-plan.css. Die Zeitvorgaben sind bislang 13 px, während die Planungszeile daneben 14 px hat.

Entsprechende Metadaten in platzierten Skriptnotizen konsistent berücksichtigen; dort den bestehenden Skriptzoom verwenden und UI-Skalierung nicht zusätzlich doppelt anwenden.

Bedeutungsfarben und Gewichte erhalten: Kategorien grün, Modellstation/Zeit goldbeige, übrige sekundäre Angaben wie bisher. Keinen pauschalen 14-Pixel-Stil über alle Texte legen. Haupttext Story Forge 18 px, rechter Ideenpool 16 px und Idea-Lab-Notiztext 20 px bleiben getrennt. Bestehende Überschriften und Rollennamen nicht versehentlich verändern.

Größere Zusatztexte müssen vollständig lesbar bleiben; Höhen und Umbrüche mit anpassen, statt sie abzuschneiden.

## 6. Story Forge: zusammengehörige Bedienelemente vereinheitlichen

Kurzansicht, Zeitleistensteuerung und Modellzuordnung wirken derzeit unterschiedlich gestaltet: stark pillenförmig, stärker gerundet und fast eckig. Hinzu kommen teilweise gedrängte Abstände.

Zusammengehörige Bedienelemente auf eine stimmige Gestaltung bringen: leicht gerundete Außenformen, passende Höhen, Innenabstände, Textausrichtung und Abstände untereinander. Ein-/Aus- und Auswahlzustände müssen klar erkennbar bleiben. Wähle dafür einen passenden gemeinsamen Stil; ein bestimmter neuer Radiuswert wurde nicht festgelegt. Kein pauschales globales Überschreiben sämtlicher App-Buttons.

Die volle Arbeitsbereichsbreite und die Modellstationsspalte sind nach erster Nutzung grundsätzlich akzeptiert. Diese Anordnung beibehalten; sie wird durch den nachfolgend beauftragten Trenner individuell anpassbar. Keine neue Gesamtansicht, neue Modelle oder zusätzliche Planungslogik entwickeln.

## 7. Drei Bereiche am Rand in der Breite verstellbar machen

Das Bedienprinzip der bereits verstellbaren rechten Skriptseitenleiste auf drei weitere Stellen übertragen. Senkrechte Trennlinie, horizontales Ziehen. Es geht um Platzverteilung und die angenehme Lage des Schreibbereichs, nicht um eine Skalierung der Schrift.

### A. Linke globale Hauptnavigation

Den rechten/inneren Rand der linken Hauptleiste greifbar machen. Breiter und schmaler ziehen; der zentrale Arbeitsbereich samt bestehender Skriptzentrierung folgt dem verfügbaren Platz.

Schrift und Icons wachsen nicht mit. Das Logo nicht über seine vorgesehene Originaldarstellung vergrößern; bei knappem Platz proportional einpassen. Keine Verzerrung und keine unlesbar abgeschnittenen Menüpunkte.

Pfeil, Ansicht-Befehl und Umschalt+F6 weiterverwenden. Nach erneutem Einblenden die vorherige sinnvolle Breite wiederherstellen. Die vorhandene rechte Leiste bleibt unabhängig verstellbar.

### B. Idea Lab

Den inneren Trenner zwischen dunkler Sammlungs-/Notizliste und heller Notiz-Schreibfläche verschiebbar machen. Mehr Platz für die Liste oder für den Text ermöglichen.

Diese Einstellung ist unabhängig von der globalen Hauptnavigation und muss auch bei ausgeblendeter Hauptnavigation funktionieren. Die eingestellte Schriftgröße bleibt konstant.

### C. Story Forge

Bei eingeblendeter Modellzuordnung den Trenner zwischen Modellstationsspalte und Gedankenbereich verschiebbar machen. Beide Spalten sollen sich den vorhandenen Arbeitsbereich sinnvoll teilen.

Stationsnamen, Erklärungen und Gedanken müssen lesbar bleiben. Ziehen am Trenner darf keine Idee verschieben; Ziehen einer Idee darf nicht den Trenner aktivieren. Bei ausgeblendeter Modellzuordnung keinen leeren Zwischenraum oder unsichtbaren aktiven Trenner zurücklassen.

### Gemeinsames Verhalten

- Bestehenden rechten Splitter und geeignete gemeinsame Mechanismen prüfen und möglichst wiederverwenden.
- Auffindbare Greifkante mit passendem Mauszeiger; Maus, Touch/Pointer und Tastatur sinnvoll unterstützen.
- Sinnvolle Mindest-/Maximalbreiten, begrenzt durch Fenster und verbleibenden Schreibbereich.
- Breiten getrennt pro Gerät lokal speichern: Hauptnavigation, Idea Lab, Story Forge. Keine neuen Skriptinhalte oder Drive-Projektmetadaten daraus machen.
- Fensterverkleinerung, UI 85–125 %, Ansichtwechsel und Ein-/Ausblenden verlässlich behandeln.
- Abbruch, Captureverlust, neue Ziehvorgänge und Aufräumen der Ereignisbehandlungen absichern. Keine hängenbleibenden Linien wie beim früheren B40.
- Fokus, Cursor, Scrollposition, Schreiben sowie bestehende PDF-/Druckgeometrie erhalten.

Die Tabellenbereiche Rollen & Besetzung, Casting-Texte und Unterlagen & Berichte erhalten hierdurch keine zusätzlichen inneren Aufteilungen.

## 8. Prüfung und Dokumentation

Während der Umsetzung gezielt prüfen und Fehler im beauftragten Umfang beheben. Vor Veröffentlichung die bestehende erforderliche Web-Prüfkette nach docs/TESTING.md durchlaufen. Keine Prüfgrenzen abschwächen und ohne neue Änderung oder konkrete Fehlerursache keine identischen Gesamtläufe wiederholen.

Insbesondere nachweisen:

- Vollständiger ZIP-Import mit endungslosem PNG und realistisch aufgebautem absatzbasiertem Titelblatt; Editor und PDF.
- Exakte Menüreihenfolge, Auswahlwerte, Zustände, Maus-/Tastaturzugang und getrennte Leistentasten.
- UI-Skalierung einschließlich aller angebotenen Werte, Speicherung und Neustart.
- Idea-Lab-Schrift/Farben und tatsächliche 14-Pixel-Zusatztexte bei UI 100 %.
- Drei unabhängige Trenner einschließlich schmaler Fenster, Aus-/Einblenden, Abbruch und Wiederherstellung.
- Weiterhin funktionierendes Ziehen von Ideen auf Modellstationen sowie in das Skript.
- Schreibfluss, Cursor, Undo/Redo, bestehende Daten, lokales/offline Arbeiten und der bestehende Drive-Vertrag.

Gestaltung mit echten Appaufnahmen synthetischer Inhalte in Chromium und WebKit kontrollieren. Aufnahmen bei üblichen Fensterbreiten und relevanten UI-Skalierungen verwenden; richtige Anordnung und Lesbarkeit nicht allein aus grünen Tests ableiten. Private Titelblattreferenzen ausschließlich privat vergleichen.

Programmhilfe, Menüpfade, Suchsynonyme und Tastenkürzel im selben Auftrag aktualisieren. docs/BACKLOG.md mit den tatsächlichen Ergebnissen und offenen Grenzen pflegen. Nutzerverständlichen Eintrag unter „Was ist neu?“ ergänzen und die sichtbare Produktversion für diese neue Lieferung fortschreiben, voraussichtlich auf 0.7.2 DEV, sofern kein neuerer Produktstand dazwischenliegt. Versionsquelle, geladener Programmstand und Offline-/PWA-Update müssen übereinstimmen.

## 9. Vollständig veröffentlichen und abschließen

In den tatsächlichen aktuellen Produktbranch integrieren und den bestehenden einzigen Web-Veröffentlichungsablauf verwenden. Öffentliches Ergebnis einschließlich Browser/PWA-Update und Offline-Verhalten nachprüfen. Keine parallelen Veröffentlichungen derselben Änderungen.

Zum Abschluss liefern:

- Öffentliche nutzbare URL, sichtbare Version und tatsächlichen Programmcommit.
- Kurze Liste der gelieferten Änderungen und bestandenen Prüfungen.
- Aussagekräftige synthetische Vorher-/Nachheraufnahmen und einen verlinkten Lieferbericht.
- Klare Trennung zwischen nachgewiesenen Korrekturen und noch nicht persönlich geprüften Originaldateien, Geräten oder Konten.

Keine erneute allgemeine Freigabe verlangen und nicht mit „Vorschau auf Wunsch“, einem Entwurfs-PR oder „kein Deployment“ enden. Bei einem echten nicht behebbaren Blocker den konkreten Befund und die minimal benötigte Mitwirkung nennen. Ausstehende persönliche Gestaltungs- oder Zweitgeräteabnahme ist kein zusätzlicher allgemeiner Veröffentlichungsstopp.

Spielzeitberechnung, Dramaturgiemodelle, Projektinhalte und etablierte Speicherverträge erhalten. Dual Dialog, Diktieren, Serienfunktionen, neue KI-Anbindungen und Windows-Arbeiten gehören nicht zu diesem Auftrag.
