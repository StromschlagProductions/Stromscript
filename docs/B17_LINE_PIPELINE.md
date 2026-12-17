# B17 – fortgesetzte Integration, begrenzte Zeilen statt Ganzbild

Die bisherige Arbeitsversion bleibt erhalten. Draft-PR #15 ist ein isolierter Versuch, kein Release, Merge oder produktives Deployment. Der aktuelle Fortsetzungsauftrag hebt die frühere Zweistundengrenze auf. Fehlgeschlagene Messungen sind Arbeitsnachweise, kein Abschlussgrund.

## Tatsächlich geprüfter Zwischenstand

Programm **cb1686e23612a29986bef3a45454baf89b2ddcd7**, Windows-Lauf **49928280267**:

- Gebündelte Original-Courier-Prime-Schnitte über ihre tatsächliche `hmtx`-Tabelle geprüft, nicht allein über den Familiennamen. GDI nachweislich aktiv.
- Originale Einzelglyphen gegenüber einem echten nativen Qt-Fenster pixelgleich; keine Änderung ihrer Größe, Kontur, Strichstärke oder Rasterung. Ganze Zeilen verwenden die ursprünglichen TTF-Vorschübe, siehe unten.
- Echte WebView2-Aufnahme gegenüber nativen Pixeln: **0 unterschiedliche Pixel bei 125 und 150 %** im vollständigen Tintenrechteck der geprüften Dialogzeile. Kein Maskieren von Glyphen, Weichzeichnen oder Vergrößern der Beweisbilder.
- Schreiben, Auswahl, Zwischenablage, Undo/Redo, Scrollen und Projektwechsel bestanden. Keine am Bildrand abgeschnittenen Glyphen/Unterstreichungen gemeldet.
- Unabhängige Prüfung derselben Bildschirm-/PDF-Dokumente bestanden: Classic/Compact, beide Zoomstufen, 19/14-seitiger synthetischer Text sowie Titelblatt einschließlich originalem Windows-Arial. **4.384 Textläufe**, tatsächliche eingebettete PDF-Schriften und MuPDF-Textpositionen; größte Grundlinienabweichung **0,103 pt**. Prüftoleranz 0,4 pt ist kleiner als ein physischer Pixel bei beiden Zoomstufen. Zeilen-/Seitenzuordnung, Größe, Schnitt, Farbe, Unterstreichung und generierte Beschriftungen einbezogen.

**Leistungsabnahme weiterhin negativ:**

| Zoom | Umfang und Verfahren | P95 | Längstes Zeichen |
| --- | --- | --- | --- |
| 125 % | 224 Seiten, Seiten/fortlaufend × Mitte/Ende, 32 Zeichen, acht Tasten mit 80-ms-Vorgabe | 257 ms | 361 ms |
| 150 % | identische Matrix, aktive native Ausgabe | 784 ms | 970 ms |

Grenzen unverändert: P95 120 ms, einzelnes Zeichen 200 ms, Acht-Tasten-Stau 600 ms, Wartezeit 100 ms, Long Task 250 ms, Befehl 300 ms. Der erfolgreiche kleine Funktionstest (16–39 ms je einzeln abgewarteter Einfügung einschließlich Steuerung) qualifiziert die lange Matrix nicht. Erste UI-Bereitschaft 7.278 ms ab Prozessstart, erste GDI-Bereitschaft nach Fensteränderung/Import 7.935 ms; beide enthalten CDP-/Testaufwand.

Die längere, damals noch sequenziell über Playwright ausgelöste Eingabe erreichte P95 92/97 ms; bei 125 % blieb ein 223-ms-Zeichen. Die zunächst verwendete Behauptung, dieselben **600 ms Gesamtstau für 80 statt acht Zeichen** seien die bestehende Grenze, ist falsch. Der unveränderte Acht-Tasten-Wert muss in Acht-Tasten-Fenstern geprüft werden. Die gesamten gemessenen Wandzeiten bleiben in den Rohdaten erhalten. Der nachfolgende Dauertest sendet über CDP zu festen Host-Zeitpunkten, auch wenn vorherige Eingaben noch verarbeitet werden; Sendeschwankungen werden getrennt ausgewiesen. Er wartet nicht je Taste auf ein fertiges Bild. Diese neue Testführung ist noch keine bestandene Leistungsmessung.

## Warum der Zeichenweg geändert wurde

Die ursprüngliche Ganzbildbrücke `b1ea4e9` erreichte im gültigen Lauf 49903954756 etwa 2,9 Sekunden P95. Jede kleine Änderung erzeugte sichtbare Vollbild-Geometrie, Raster/PNG, Base64 und neue globale Gültigkeitsprüfungen. Nachfolgende Pagination verwarf bereits geleistete Arbeit. Dieser Weg ist ersetzt:

1. ProseMirror bleibt alleiniger Besitzer von Dokument, Auswahl, Undo und Änderungen. Vorhandene Pagination/Analysen und Speicherung bleiben gemeinsame Produktfunktionen.
2. Der Adapter erfasst begrenzte sichtbare Textzeilen einschließlich erzeugter Beschriftungen. Er liest keine vollständige Dokumentanalyse und speichert nichts. Textknoten-/Zeilengrenzen werden wiederverwendet; veränderte Umbrüche laufen nur bis zum wieder passenden Suffix weiter. Lange Absätze werden binär am sichtbaren Ausschnitt angeschnitten, nicht je Taste vollständig zeichenweise mit DOM-Ranges vermessen.
3. Eine ersetzbare Warteschlange enthält nur die jeweils neueste Fassung einer Zeile. Gültigkeit hängt an Dokument, Epoche und einzelner Fläche, nicht am Abschluss sämtlicher älterer Aufträge. Eine native Anfrage ist gleichzeitig aktiv.
4. Rust wartet außerhalb des UI-Threads. Der feste mitgelieferte Qt-Dienst besitzt ausschließlich Schrift-/Zeichenausgabe. Kein zweiter Produkteditor, keine eigene Historie, kein Projektdateizugriff. Binärer Rückkanal: kurzer JSON-Kopf plus RGBA-Zeilen. **Kein PNG oder Base64 im normalen Zeichenweg.**
5. Canvas-Bitmap und CSS-Dichte bilden jedes native Texel auf einen physischen Bildpunkt ab. Papier und Schrift werden dafür nicht zusätzlich skaliert. PNGs entstehen ausschließlich für Prüfaufnahmen.

Getrennte Zahlen für Geometrie, Serialisierung, Rust-Warteschlange/Pipe, GDI, Kanalumordnung und Übernahme stehen in den begrenzten Messreihen. Beim kleinen aktuellen Funktionstest lagen Geometrie ungefähr bei 1,2–1,5 ms, GDI bei 0,7–1,1 ms, Transport bei 6 ms und Übernahme bei 0,3 ms. Dies sind Stichproben, keine Erklärung sämtlicher langen Ausreißer. Dort ist zusätzlich die übergreifende Warte-/Gültigkeitslogik maßgeblich; die laufende Korrektur normalisiert Rasterkoordinaten relativ zum Papier, entfernt unsichtbare Warteziele, priorisiert fehlende sichtbare Änderungen und streicht zusätzliche Leerframes zwischen fertigen Teilaufträgen. Ihre neue Windows-Leistungsquittung steht aus.

## Zwei gemessene Darstellungsursachen

### Eine Misch-Ebene veränderte bereits richtige Pixel

Unverändertes Programm `edd2df5`, Diagnoseprüfstand `6c2d26e`, Lauf 49925095398: Die gemeinsame `mix-blend-mode:multiply`-Ebene änderte im echten Windows-Compositor **1.146 Pixel**, maximal 112 Kanalwerte, obwohl ihre nativen Quelldaten richtig waren. Ohne diese Ebene war dieselbe Zeile **pixelgleich**. Die synthetischen Originalaufnahmen sind unter `reviews/b17-lines/` abgelegt; keine nachgebaute Darstellung.

Der Dienst zeichnet deshalb weiterhin auf eine **undurchsichtige weiße GDI-Zielfläche**. Erst danach wird ausschließlich vollständig unberührtes Weiß transparent. Jeder andere RGB-Wert bleibt unverändert und undurchsichtig. Es wird keine Glyphen-Deckung geschätzt oder nachgeschärft. So bleiben Cursor/Auswahl sichtbar und weiße Kachelränder löschen keine Nachbarzeilen. Die gemeinsame Misch-Ebene entfällt. Der erfolgreiche echte Bildschirmvergleich oben umfasst diesen Weg; eine bloße Canvas-Rücklesung wäre kein Compositor-Nachweis.

### GDI-Vorschub ist hier nicht der originale TTF-Vorschub

Gemessen: zehn M bei 12 pt/96 dpi haben mit dem normalen GDI-Bildschirmvorschub **100 px**, in der Original-TTF jedoch **95,9375 px** (`1228/2048 em × 16 px × 10`). `QTextOption::useDesignMetrics` allein änderte das in diesem Aufbau nicht. Das führte zu abgeschnittenen Zeilenenden und einem von Browser/PDF abweichenden Cursorbezug.

`metrics.h` liest die unveränderte Originaltabelle und verwendet deren wirklichen Vorschub über Qt-Layoutabstände. Die **Glyphen selbst werden nicht gestaucht oder anders gerastert**; Punktgröße und alle Originalfontdateien bleiben unverändert. Die Einzelglyphenprüfung vergleicht gegen den ursprünglichen GDI-Weg ohne diese Vorschubkorrektur. Die Zeilenprüfung vergleicht gegen dieselben originalen Entwurfsabstände im nativen Qt-Fenster. Daraus folgt ausdrücklich keine Behauptung, eine ganze Zeile sei auch hinsichtlich der gerundeten Standard-Qt-Laufweite identisch mit einer früheren Aufnahme. Persönliche Prüfung des gesamten aktuellen Schriftbilds bleibt eine getrennte Abnahme.

## Bildschirm und PDF

Die neue Prüfung liest das erzeugte PDF mit MuPDF, nicht nur die vom eigenen Generator behaupteten Platzierungen. Sie fand zuvor verdeckte Fehler: PDF-Grundlinien waren etwa 3 pt verschoben; Compact-Szenen benutzten eine abweichende Zeilenhöhe; PDF-Fortsetzungsbeschriftungen schoben zusätzlichen Dialogplatz ein; die Bildschirm-Pagination verwendete teilweise Glyphenrechtecke statt der festgelegten CSS-Zeilenkästen. Korrigiert sind diese konkreten Abweichungen. Papiermaße, vereinbarte Punktgrößen und Profilränder bleiben erhalten. Frühere ungleiche Zeilen-/Seitenzuordnungen sind damit nicht als gewünschte Geometrie konserviert.

B18: Linke Compact-Take-Ziffern verwenden echten Bold-Schnitt auf Bildschirm und PDF; andere Profile und rechte Nummern bleiben in ihrem vorhandenen Schnitt. Unterstreichungen verwenden dieselbe Formatfarbe wie ihr Text.

Ausgabeaufträge frieren Dokument, Profil, Farben und verfügbare Originalschriftressourcen vor asynchroner Arbeit ein. Der vorhandene Worker-/Lieferkanal bleibt begrenzt und dokumentgebunden. Die tatsächliche neue native Messung während weiterer Eingabe steht zusätzlich zur bereits bestandenen Snapshot-/Workerprüfung aus.

## Schriften, Fehler und Lebensdauer

Courier Prime bleibt mit seinen vier Originaldateien offline gebündelt. Gewählte lokale Originalschriften werden einmal über den privaten Binärkanal geladen; unbekannte Familien oder fehlende echte Schnitte werden nicht durch Courier ersetzt. Für Arial/Times-Titelblätter kann der Windows-Dienst exakt die gewählte installierte Originaldatei lesen und zur zulässigen PDF-Einbettung liefern. Kein allgemeiner Dateisystem- oder Shellzugriff und kein frei wählbarer Hilfsprogrammpfad.

**Browser-Grenze:** Ein Browser darf installierte Arial-/Times-Dateien nicht ohne bereitgestellte Originalquelle auslesen. Ein solches Titelblatt-PDF wird bei fehlenden Originalbytes ausdrücklich abgewiesen, statt still Helvetica/Times als Ersatz einzubetten. Dies ist eine verbliebene Verfügbarkeitsgrenze für diese gewählten Systemschriften, keine Erledigung durch Austausch der Schrift. Courier bleibt verfügbar. Die fehlende originale Bohemian-Typewriter-Datei wird weder erfunden noch durch eine andere Datei ersetzt; ihre feste Einbindung bleibt separat blockiert.

Bei unterbrochener nativer Ausgabe wird Eingabe geschützt, statt unsichtbar weiter anzunehmen oder Web-Schrift einzublenden. Zwei begrenzte automatische Wiederholungen und ein expliziter Wiederholungsweg erhalten den Dokumentzustand. Projektdateien erhalten keine neuen Begleit-, Log- oder Lockdateien.

Begrenzungen: JS-Rastercache 16 MiB/256 Einträge, Canvas-Pixelbudget 32 MiB mit Entfernung kalter Flächen, höchstens 160 gehaltene Container (Rückbau auf 128), nativer Rastercache 24 MiB. Fontressourcen sind begrenzt; abgewählte native Ressourcen werden freigegeben. Textlayout-Caches verwenden schwache Knotenschlüssel. Positive Langzeitsitzungs-/Speicher-/Drive-Quittungen des Menüstands gelten nicht automatisch für den neuen Adapter; die neue Ressourcen-/Nebenläufigkeitsqualifikation bleibt bis zu ihren tatsächlichen Läufen offen.

## Fortsetzung 57b78f4 / Prüfstand 598962e

Lauf 49934942202 baut Programm `57b78f4`; Lauf 49937660063 verwendet exakt dessen Paket erneut, ohne Programmneubau. Die eigene Folgeprüfung ist kein Ersatzprogramm. Original-GDI-Referenz einschließlich physischer Maßstäbe 1,25/1,5/1,5625/1,875/2,25 und alle zwölf unabhängigen PDF-Vergleiche bestehen erneut. Die erweiterte tatsächliche Fensterprüfung findet bei 150 % zusätzliche Pixel an rechtschreibmarkierten Wörtern: 168 bei DPR 1 und 186 bei DPR 1,25. Offlineanalyse der originalen Framebufferaufnahme: **kein einziges nichtweißes Pixel der nativen Dialogkachel verändert**, zusätzliche Browsermarkierungen und Glyphenfragmente liegen in vorher weißen Stellen. Diagnose ausschließlich auf demselben unveränderten Programm: `::spelling-error {color:transparent}` entfernt die zusätzlichen Glyphenfragmente; Abschalten der Browserprüfung entfernt auch deren rote Wellen und ergibt null Differenz. Die Rechtschreibprüfung wird deshalb im Programm **nicht abgeschaltet**. Nur ihre fehlerhafte zweite Textfüllung wird transparent; die Markierungen bleiben erhalten. Für den getrennten Glyphenrastervergleich werden ausschließlich die diagnostischen Wellenlinien zeitweise per Prüfstil ausgeblendet, ohne Glyphenmaskierung oder Änderung ihrer RGB-Werte. Der nachfolgende Programmnachweis steht aus.

Unveränderte lange Schreibmatrix des 57b78f4-Pakets: 224 Seiten, vier Fälle/32 Zeichen je Zoom, **P95 167/318 ms**, Maximalzeichen 247/332 ms. Negativ, Grenzen unverändert. Deutlich verbessert gegenüber cb1686e, aber nicht ausreichend. Die getrennte feste CDP-Tastenfolge mit 80 Zeichen und 80 Wiederholungs-Löschungen besteht bei beiden Zoomstufen: **P95 105,6/95,4 ms**, Maximalzeichen 181,2/156,9 ms, größter Acht-Tasten-Stau 22/10,8 ms, Dokument und Auswahl vollständig wiederhergestellt. Kein Abwarten der Ausgabe vor dem nächsten Tastendruck. Diese positive Dauereingabe widerlegt den Fehler beim ersten Schreiben nach dem Sprung in einen kalten Dokumentbereich nicht. PDF parallel zur nativen Eingabe: Text/Undo und richtige Ausgabe funktionieren, aber erstes Zeichen 221,4 ms verletzt die bestehende Grenze. Web-Wiederholung auf dem neuen lokalen Folgestand besteht mit P95 77,3 ms; die frühere negative Webstichprobe bleibt dokumentiert.

Die nächste Korrektur bündelt fehlende sichtbare Zeilen bis zu 4 MiB in einem begrenzten Paket, statt die Ausgabe über viele zusätzliche IPC-Antworten zu verteilen. Nur außerhalb des sichtbaren Bereichs liegende Vorbereitungsarbeit wartet während tatsächlicher Aktivität 120 ms und wird auf eine Kachel begrenzt; sichtbare Eingaben werden sofort verarbeitet. Eine ausstehende Geometrieabstimmung wird vor Bildübernahme direkt abgearbeitet, statt einen weiteren Browserframe abzuwarten. Keine längere Tipppausen-Entprellung der sichtbaren Ausgabe. Windows-Messung dieses neuen Programms noch ausstehend.

Breite lokale Chromium-Prüfung auf 57b78f4: 219 bestanden, 53 bedingt übersprungen, zwei Fehler. Die 800-Take-Geometrieprüfung fragte noch die leere, ausstehende asynchrone Dekorationsmenge ab (isolierte Wiederholung unverändert zweimal erfolgreich); sie wartet jetzt wie andere Seitentests auf veröffentlichte Pagination und behält sämtliche Nummern-/Abstandsbedingungen. Der PDF-Test behandelte `(MEHR)` im tatsächlich vorgesehenen Fußbereich fälschlich als normalen Text innerhalb des alten 780-pt-Limits; jetzt explizite Fußbereichs-/Blattgrenzen statt pauschaler Lockerung für Skripttext. Neun gezielte Folgeprüfungen einschließlich unabhängiger PDF-Geometrie, aller 800 Nummernpaare und PDF/Eingabe/Undo erfolgreich. Drei Protokoll-/Lebensdauer-/physische-Pixelprüfungen erfolgreich (synthetischer Kanal, ausdrücklich kein GDI-Schriftbeweis).

## Programm 081de6c / Lauf 49938629555

Tatsächliche Schrift-/Bedienungsprüfung jetzt vollständig erfolgreich: Classic-Szenen, Rollen, gemischte Regular/BoldItalic-Dialoge, kursive erzeugte Klammern, Besetzung und Seitennummern sowie Compact-Szenen/linke Bold-Take-Ziffern bei 125/150 %. Ebenso alle geprüften Schriftarten bei Browser-Gerätedichten 1,25/1,5 × Ansichtszoom 125/150 %. Im jeweiligen vollständigen Tintenrechteck **null veränderte Pixel**. Nur die Browser-Diagnosewellen werden für diese isolierte Rasterprüfung vorübergehend ausgeblendet; keine Glyphenmaske oder Bildskalierung. Markierungen bleiben im Produkt aktiv, ihre zusätzliche Textfüllung wird transparent. Echte App-Aufnahmen bleiben im Laufartefakt. Kleine einzeln abgewartete Eingaben 13–23 ms einschließlich Steuerung, keine Qualifikation der langen Matrix. UI-Start 5.932 ms, erster Import mit GDI bereit nach 6.282 ms einschließlich CDP/Fenster-/Importaufwand.

Unabhängige PDF-Prüfung wieder vollständig erfolgreich. Ganze lokale Chromium-Wiederholung **221 bestanden, 53 bedingt übersprungen** (7,1 min). Native PDF/Eingabe/Undo besteht nun einschließlich unveränderter Latenzgrenzen: größtes Zeichen/P95 113,1 ms, Acht-Tasten-Stau 520 ms, Undo/Redo 75/77 ms. Diese positive Stichprobe ersetzt die übrige Matrix nicht.

Die größeren unkomprimierten Kaltbereichspakete verschlechtern die lange Matrix: **P95 663/370 ms**, größtes Zeichen 820/491 ms. Wiederholtes Löschen im festen Takt erreicht 420/355,3 ms und verfehlt 300 ms, obwohl längeres Tippen selbst P95 109,7/104,1 ms einhält. Der Lauf bleibt negativ. Phasenmessungen: beispielsweise 1,62 MiB Antwort, 38 Zeilen, GDI 1,31 ms/Rust gesamt 4,78 ms, Frontend-Transport 130 ms; danach 1,60 MiB mit erneut rund 124 ms Transport. Keine Behauptung, der größere Rohdatenstapel sei eine erfolgreiche Lösung. Eine zusätzliche lokale Kanalsimulation fand beim selben Zeilenbesitzer keine Rasteridentitätswechsel für unveränderten Text; das ist kein Beleg für eine generelle neue Layout-/Cacheursache und kein nativer Leistungsnachweis.

Die folgende Korrektur kodiert ausschließlich unberührte transparente Weißläufe und kopiert jeden übrigen RGB-Wert unverändert in den privaten Binärkanal. Bei ungünstigen Daten bleibt ursprüngliches RGBA erhalten. Nach Dekodierung muss derselbe vollständige RGBA-Inhalt vorliegen; kein PNG/Base64, keine Deckungsschätzung, Schriftänderung oder Verzögerung bis zur Tipppause. Dekodierung, Warteschlange und Frame-Wartezeit werden getrennt aufgezeichnet. Komprimierter und entpackter Gesamtumfang bleiben jeweils begrenzt. Lokaler C++-Golden-Vector, sechs Protokoll-/Projekt-/physische-Pixelprüfungen erfolgreich, nativer neuer Nachweis ausstehend. Zusätzlich kann die Freigabe vieler früher gewählter Originalschriften den Acht-Alias-Grenzwert des nativen Befehls nicht mehr überschreiten; in begrenzten Teilaufträgen geprüft.
