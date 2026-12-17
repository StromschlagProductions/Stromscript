# STROMSCRIPT – Story Room mit interaktiver Szenen- und Figurenanalyse

Anschlussauftrag für Codex B vom 17.12.2026 · I01, I08, I18, I19

## Ziel und Arbeitsstand

Implementiere alle nachstehenden Funktionen im gemeinsamen Editor für Browser und Tauri. Ein Autor soll beim Blick auf den Zeitverlauf eine Szene auswählen, die Verteilung einzelner Figuren nachvollziehen und an der gewünschten Stelle direkt weiterschreiben können. Die bisherige ruhige Ansicht bleibt der Einstieg.

- Eigener Checkout und neuer Branch `feature/story-room-scene-analysis` auf [PR #18](https://github.com/StromschlagProductions/Stromscript/pull/18), geprüfter Programmstand `055bb9c`, vollständige Übergabe `ef4f9d977c8f08c05654942230946b4997a5aff8`. Darin sind #16 und #17 bereits enthalten. Vor Beginn den Stand verifizieren und aktuelle AGENTS.md, BACKLOG.md, EDITOR_BEHAVIOR.md, FILE_FORMAT.md und die Berichte zu Story Room und Web-Arbeitsplatz lesen.
- Sofort unabhängig von der Veröffentlichung durch A und dem Windows-Zusammenschluss starten. Änderungen im neuen Branch und PR gegen die verwendete Basis halten. #15, #17, #18, #19, die öffentlichen Workflows, den Rückweg und fremde Arbeitsbranches unangetastet lassen. Kein Deployment, Release oder Merge in main.
- Die neue Bedienung vollständig offline ohne KI und ohne Pflichtangaben anbieten. Die optionale Unterstützung durch GEORGE und STEVEN bleibt für später möglich. Keine Anpassung der Schrift, des Zeitmodells, der Projektdateien oder der Drive-Synchronisierung im Rahmen dieses Auftrags.

## 1. Vom Skript zur Szene und zurück

- Beim Wechsel vom Skript in den Story Room die Szene an der aktuellen Schreibposition dezent in Balken und Tabelle hervorheben. Bei einer Textauswahl gilt das aktive Ende. Vorspann, fehlende Szenen und noch laufende Analyse sinnvoll behandeln. Den Cursor im Skript beim Betrachten der Übersicht unverändert lassen.
- Ein Klick auf einen Szenenbalken oder die zugehörige Tabellenzeile wählt die Szene in beiden Darstellungen und zeigt die bestehenden Szenendetails. Die zugehörige Zeile bei Bedarf innerhalb der Tabelle sichtbar machen. Die Auswahl muss auch ohne Farberkennung erkennbar sein. Kein vollständiger Neuaufbau des Diagramms bei jeder Bewegung.
- Doppelklick auf Balken oder Szenenbezeichnung öffnet das Skript unmittelbar an der betreffenden Szenenüberschrift und gibt dem Editor den Schreibfokus. Eine eindeutige Aktion „Im Skript öffnen“ in den ausgewählten Szenendetails bietet dieselbe Funktion per Tastatur und Touch. Keine Abhängigkeit von Doppelklick oder Maus. Den ersten Klick sofort verarbeiten und den zweiten nicht durch Ersetzen des Ziels verlieren.
- Die normale Rückkehr über „Skript“ ohne ausdrücklichen Sprung erhält die ursprüngliche Auswahl und Scrollposition. Beim bewussten Sprung hat die Zielszene Vorrang. Fokus- und Scrollwiederherstellung dürfen den Sprung auch im nächsten Bild nicht rückgängig machen. Beide Wege erhalten Text und Undo-Verlauf.
- Kurzinfo bei Mauszeiger oder Tastaturfokus mit Nummer, Titel, geschätzter Szenendauer, tatsächlich sprechenden Rollen und Anzahl der Takes. Bei vielen Rollen in der Kurzinfo knapp bleiben, die vollständige Liste in den Details anbieten. Keine dauerhafte zusätzliche Textfläche.

## 2. Optionale Figurenverteilung

- Eine kompakte zuschaltbare Ansicht „Figuren“ im Story Room anbieten. Rollen aus dem aktuellen Projekt auswählen und einzeln oder gemeinsam vergleichen können. Auch bei großer Besetzung nur die gewählten Figuren als beschriftete Spuren unter den Szenen zeigen. Die vorhandene Minutenachse und die Zoom-/Scrollposition mitbenutzen. Erzählmodell und Figurenspuren dürfen sich nicht gegenseitig verdecken.
- Markiere die Szenen, in denen eine gewählte Figur tatsächlich spricht. Erste und letzte Sprechszene sowie längere Lücken sollen erkennbar sein. Die Markierung über eine Szene bedeutet „spricht in dieser Szene“. Daraus folgt keine durchgehende Sprechzeit oder nachgewiesene Anwesenheit. Keine Auftritte aus bloßer Namensnennung, Besetzungszeile oder Regieanweisung ableiten. Im Tooltip oder Detail die Beziehung zur Szene verständlich machen.
- Klick auf eine Figurenmarkierung wählt die Szene wie oben. Kurze Szenen, Szenen ohne messbare Dauer und Rollen ohne auswertbaren Einsatz in den zugänglichen Details berücksichtigen. Keine künstliche Verbreiterung der Zeitintervalle. Projektwechsel, umbenannte Rollen, gleichlautende Namen und gelöschte Szenen sauber behandeln. Keine Übernahme der Auswahl in ein falsches Projekt.

## 3. Optionale Auswertung der Spielzeit

- Für das gesamte Skript und die ausgewählte Szene eine aufklappbare, kompakte grafische Übersicht mit lesbaren Zeitwerten anbieten. Dialog, Erzähler, Musik, Geräusche, Atmo und Pausen soweit anhand der vorhandenen Informationen unterscheidbar ausweisen. Eindeutige vorhandene Rollen-/Typinformationen verwenden. Ist Erzählertext nicht belastbar trennbar, gemeinsame Sprechzeit zeigen. Ungeklärte Zeiten offenlassen.
- Parallele Musik, Atmo und Sprache können zeitgleich laufen. Laufzeiten je Kategorie nachvollziehbar darstellen und die Gesamtspielzeit aus dem bestehenden Rechenkern beziehen. Keine künstlich auf 100 Prozent gerechnete Verteilung. Bei Überschneidungen erklären, warum die Einzelwerte nicht addiert werden können. Eine über die Szene gelegte Atmo nicht als zusätzlich verstrichene Szenendauer zählen. Fehlende, ausdrücklich nullsekündige und geschätzte Angaben unterscheiden.
- Die Auswertung bleibt eine Orientierung zum geschriebenen Material. Aus Länge und Sprechpausen keine inhaltliche Bewertung oder automatische Spannungskurve ableiten.

## 4. Umsetzung im vorhandenen Editor

- Maßgebliche Anschlüsse sind `web/src/timeline/view.ts`, `contracts.ts` und `axis.ts` im selben Ordner, `web/src/workshop.ts`, `web/src/script-index.ts`, `web/src/runtime-host.ts` und `shared/runtime-analysis/index.d.ts`. Die vorhandenen Rollen-, Take- und Szenendaten mit den zeitlich eingeordneten Ereignissen abgleichen. Eine Rolle kann mehrere Dialogabsätze pro Take haben. Solche Absätze nicht als zusätzliche Takes zählen. Regeln für unzugeordnete und leere Einträge offenlegen.
- Stabile Szenen- und Rollen-IDs nutzen. Bei Auswahl und Sprung die aktive Dokumentidentität, aktuelle Revision und das noch vorhandene Sprungziel prüfen. Positionen erst beim Sprung im aktuellen Dokument auflösen. Weder gespeicherte Tabellenindizes noch sichtbare Nummern als dauerhafte Schlüssel verwenden. Bestehende Navigation wiederverwenden.
- Den vorhandenen gemeinsamen Worker, Cache und die gemeinsame Zeitachse verwenden. Rollen- und Szeneninformationen nur für die passende Revision an die Ansicht übergeben. Neue Auswertungen außerhalb des Tastendrucks und nur nach Bedarf berechnen. Bei geschlossener Ansicht keine zusätzlichen Auswertungen oder Hintergrundprozesse. Keine Übertragung von Skriptdaten.
- „Story Room“ direkt unter „Skript“, bestehende Erzählmodelle, freiwillige Zielzeit, Zeitdetails, Nummerierung 01 bis 100 und Offline-Hilfe erhalten. Neue Werkzeuge zunächst eingeklappt lassen. Die vorhandene Hilfe knapp um das tatsächliche Verhalten ergänzen. Unnötige Erklärtexte aus der Hauptansicht heraushalten. Die Ansicht bleibt auch bei schmalem Fenster bedienbar.

### Phasentitel vollständig anzeigen

Nachtrag vom 17.12.2026 für PR #21. In der oberen Spur „Orientierung“ der Heldenreise fehlt bei „Gewohnte Welt“, „Ruf des Abenteuers“, „Prüfungen und Verbündete“, „Entscheidende Prüfung“ und „Rückkehr mit dem Elixier“ der untere Teil der zweiten Zeile. Der Umbruch ist erwünscht.

- Die Phasenkästchen in allen Erzählmodellen auf eine einheitliche Höhe bringen, die mindestens zwei vollständige Textzeilen einschließlich Ober- und Unterlängen, Innenabstand und Rahmen aufnimmt. Einzeilige und mehrzeilige Titel horizontal und vertikal zentrieren. Bestehende Schriftgröße beibehalten.
- Im geprüften Stand `d915958` setzt `web/src/narrative-timeline/narrative.css` die absolut positionierten `.narrative-phase` auf 36 px und ihren Container `.narrative-phases` auf 38 px. Beide Höhen an der tatsächlichen Zeilenhöhe ausrichten. Wenn bei schmalen Breiten mehr Platz nötig ist, die gemeinsame Höhe anpassen oder die vorhandene horizontal scrollbare Grafik nutzen. Texte dürfen weder abgeschnitten werden noch aus den Kästchen herausragen.
- Nummerierte Orientierungspunkte und Minutenachse müssen unterhalb der Titel Platz behalten. Proportionen, zeitliche Ausrichtung der Spuren und die Szenenbalken darunter erhalten.
- In der tatsächlichen Web-/Desktop-Ansicht mit Heldenreise bei breitem und schmalem Fenster prüfen. Für die breite Ansicht den gemeldeten Fall mit ca. 121 Minuten und zwölf Phasen nachstellen und die zweite Zeile auf einer echten Aufnahme kontrollieren. Diese kleine Korrektur im laufenden Auftrag mitliefern.

## 5. Nachweis und Übergabe

- Mit synthetischen Projekten den kompletten Weg vom Schreiben über Auswahl, Figurenvergleich und Sprung zum Weiterschreiben prüfen. Zusätzlich normale Rückkehr ohne Sprung, Undo/Redo, Tastatur, Touch-Alternative, Projektwechsel bei laufender Berechnung, Vorspann, kurze und lange Szenen, mindestens 100 Szenen, wiederkehrende Rollen, mehrere Absätze je Take, überlappende Ereignisse und unbekannte Zeiten prüfen.
- Aussagekräftiger Kontrollfall: Eine Figur spricht in 01 und 03, wird in 02 nur erwähnt. Nur 01 und 03 erhalten Markierungen. Eine während eines zehnsekündigen Dialogs gleichzeitig laufende zehnsekündige Atmo darf den gemeinsamen Abschnitt nicht auf zwanzig Sekunden verlängern.
- Chromium, WebKit und das gebaute Offlinepaket sowie den neuen Bedienweg im eigenen Tauri-Vergleichsstand prüfen. Unveränderte Leistungsgrenzen bei 125 und 150 Prozent im langen Dokument nachweisen. Für die spätere B17-Integration einen wiederverwendbaren Test für Wechsel, Sprung und native Textüberlagerung bereitstellen. Die Prüfung mit echter GDI-Ausgabe im gemeinsamen Build gehört zum Hauptentwickler. Bestehende Nachweise gezielt nutzen und Fehler selbst beheben.
- Liefere einen PR mit prüfbarem Programmcommit, eine eindeutig als B-Vergleichsversion bezeichnete Windows-ZIP, echte Bildschirmaufnahmen der ruhigen Ausgangsansicht, der Figurenverteilung und der Zeitdetails sowie eine kurze Bewegungsaufnahme vom Szenensprung. Bericht in `docs/STORY_ROOM_ANALYSIS_RESULT.md` mit Prüfungen, Grenzen und konkreter Übernahme in die gemeinsame Fassung. Katalog im eigenen Branch aktualisieren. Keine Handtests oder Protokolle vom Autor anfordern.
