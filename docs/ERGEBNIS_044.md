# STROMSCRIPT 0.4.4 DEV, Build 3 – Lesbarkeit, helles Design und Schreibfluss

## Ergebnis

Die Windows-Anwendung besitzt jetzt ein zentral kontrolliertes helles Erscheinungsbild: Fusion, vollständig gesetzte aktive/inaktive/deaktivierte Palettenfarben und ein gemeinsames Stylesheet. Helle Felder, Schaltflächen, Register, Tabellen, Menüs, Kontextmenüs und Vorschläge verwenden ausdrücklich dunkle Schrift. Auswahl, Hover, Fokus und deaktivierte Zustände sind unterscheidbar. Windows-Titelleisten werden auf hell gesetzt; native System-Dateidialoge sind durch kontrollierte Qt-Dialoge ersetzt. Weiße Skript- und Titelblattseiten sowie schwarze Titelblatttexte sind ausdrücklich gesetzt. Die Titelblattvorschau passt sich dem verfügbaren Platz an. Lange Dialoge erhalten bei Bedarf Scrollbereiche.

Web und Windows verwenden größere UI-Schriften: regulär 16 px, Überschrift 22 px fett, Register 16 px, Tabellenkopf 15 px fett, Rollenname 17 px fett/groß, sekundäre Angaben mindestens 14 px und Aktionssymbole 20 px. Native Maße sind logische Qt-Pixel mit zusätzlicher DPI-Skalierung. Tabellen haben sichtbare Zeilentrenner; Rollenaktionen stehen näher beim Namen. Casting zeigt in Windows in der Bewerberliste Alias/Favorit/Final, während Name, Hörproben und mehrzeilige Notizen über die ausgewählten Bewerberdetails erreichbar bleiben.

Das originale Stromschlag-Audio-Logo steht im Programmkopf. Dasselbe Original ist als mehrstufiges ICO in die EXE eingebettet und als Programm-/Fenster-/Taskleistenicon gesetzt. Eine helle Unterlage hält die dunkle Originalmarke auf beiden Taskleistenfarben lesbar. Keine neue Marke wurde gezeichnet. Das Branding steht rechtsbündig hinter den Bedienelementen: STROMSCRIPT in lokal eingebetteter Selawik Bold (20 logische Pixel) und die Originalmarke mit 44 logischen Pixeln. Die Web-Leiste bleibt 54 Pixel hoch bei UI 100 %. Desktop hält die gleiche kompakte Proportion; beide skalieren mit der UI-Einstellung. Die bereits veröffentlichten Web-Zwischenstände 0.4.3 und 0.4.4 bleiben erhalten. Build 3 enthält zusätzlich die bei der Sichtprüfung korrigierte Rollenschrift in der Web-Castingübersicht.

## Getrennte Skalierung

Skriptzoom in der Statusleiste und Oberflächenskalierung unter Ansicht besitzen jeweils Vorgaben **100, 110, 125, 150, 175 und 200 %**, freie numerische Eingabe und Plus/Minus in **fünf Prozentpunkten**. Skriptzoom: 50–300 %, UI: 75–250 %. Beide werden unabhängig dauerhaft gespeichert. Das Windows-Kontextmenü ist ein eigenständiges Popup außerhalb der skalierten Skriptfläche. Es bleibt bei Skriptzoom 100/150/200 % gleich groß und folgt ausschließlich der UI-Skalierung; dieser Unterschied wird im tatsächlichen Windows-Prüflauf gemessen und aufgenommen. Die UI-Einstellung betrifft auch Dialoge und Verwaltungsfenster; der eigentliche Skriptzoom bleibt davon unabhängig. Skriptpunkte, Seitengröße, Umbruchvorgaben und PDF-Positionen werden dadurch nicht verändert. Web-Prüfungen vergleichen die vollständigen PDF-Platzierungen vor und nach UI-Skalierung.

## Farben und Import

| Element | Neuer Standard |
|---|---|
| Atmo | #008000 |
| SFX | #D00000 |
| Spielanweisung und Besetzung | #0000CC |
| Musik | #C00090 |
| Regiehinweis | #555555 |
| Szene, Rolle, Dialog | #000000 |

Die Defaults stammen aus dem gemeinsamen Vertrag und gelten in beiden Profilen, Editor und PDF. Individuelle Formatfarben bleiben erhalten. Web speichert Änderungen zusätzlich im Projekt und berücksichtigt importierte Projektfarben. Individuelle Rollenfarben bleiben gemäß dem bisherigen Auftrag deaktiviert.

Eindeutige Effektpräfixe werden beim Fade-In-Import auch innerhalb mehrzeiliger älterer Atmo-/Effektabsätze erkannt. „SFX: Klopfen an der Tür“ erhält den semantischen SFX-Typ. Unmarkierte Folgezeilen bleiben beim zugehörigen Effekt. Wortlaut, Reihenfolge, Fett/Kursiv/Unterstreichen, übrige weiche Umbrüche und Original-XML/ZIP bleiben erhalten. Dialogtext mit zufälligem SFX-Präfix wird nicht umklassifiziert. Gemeinsame synthetische ZIP-Referenz und Tests in beiden Implementierungen sichern dies ab.

## Take-Nummerierung und Spielanweisung

Ein nicht leerer Rollenname erhält **sofort während der Eingabe** seine Take-Nummer, auch ohne Spielanweisung oder Dialogtext. Leere Rollen bleiben unnummeriert. Weitere Dialog- und Spielanweisungsabsätze erzeugen keine zusätzliche Nummer. Einfügen, Löschen und Szenenverschiebung berechnen die Nummerierung neu; stabile Identitäten und profilspezifische Nummernpositionen bleiben erhalten. Eine Nummernsperre war bisher nicht vorhanden.

Tab aus der geschriebenen Rolle zeigt sofort **() in einer Zeile**, blau und kursiv, mit dem Cursor dazwischen. Die Anzeige erzeugt keinen zusätzlichen Klammertext. Bereits eingegebene Klammern werden nicht verdoppelt. Enter führt unmittelbar zum Dialog; Überspringen einer leeren Spielanweisung wandelt denselben Absatz um und hinterlässt keinen leeren Klammerabsatz. Autovervollständigung und gewöhnliches Schreiben bleiben Teil des Prüflaufs.

## Visueller Titelblatt-Editor

Der Titelblatt-Editor wurde in beiden Anwendungen ersetzt: reinweiße A4-Seite, neutrale Arbeitsfläche, direkt anwählbare und verschiebbare Text-/Grafikobjekte, Eckanfasser und proportionale Grafikskalierung. Textfelder lassen sich ebenfalls an den Ecken vergrößern und per Doppelklick direkt bearbeiten. Zentrierung beider Achsen, Elementausrichtung links/rechts, Mittellinien und optionales Einrasten gelten für sämtliche Objekte. Textausrichtung innerhalb eines Felds ist ein davon getrennter Befehl.

Jeder neue Text-/Bildbaustein besitzt eine eigene Identität. Duplizieren, Löschen, Vorder-/Hintergrund, eigener Seitenzoom und Undo/Redo sind vorhanden. Pro Textfeld werden Schriftart/-größe, Fett, Kursiv, Unterstreichen, Farbe, mehrzeiliger Text und Textausrichtung gespeichert. Die optionalen Millimeterfelder bleiben als Präzisionsansicht erreichbar. Die angebotenen gemeinsamen Web-Schriften sind Courier Prime, Arial/Helvetica und Times New Roman/Times Roman; die beiden letzteren werden im Web-PDF über die entsprechenden PDF-Standardschriften ausgegeben.

Die optionale Ausgangsvorlage **Fade-In Classic** platziert Titel oben mittig, Genre/Autor in der Mitte, Lektorat darunter und Kontakt/Copyright unten rechts mit linksbündigem Text im jeweiligen Feld. Alle Objekte bleiben unabhängig. Vorhandene Titelblätter werden beim Öffnen nicht durch diese Vorlage ersetzt. Beliebige weitere optionale Bausteine sowie mehrere benannte, lokal gespeicherte Vorlagen können verwendet werden. Die frühere einzelne Vorlage bleibt als Altvorlage zugänglich. Ein geladenes Vorlagenlayout kann per Undo wieder zurückgenommen werden.

Die gemeinsame vollständig synthetische Referenz enthält mehrere Textfelder, Logo, Titelgrafik und Kontakt-Platzhalter. Browser- und Qt-Tests skalieren tatsächlich mit der Maus, verschieben und zentrieren ohne numerische Eingaben, bearbeiten Text direkt, prüfen Bildproportionen, Ebenen, unabhängige Elemente, Undo/Redo und speichern/laden benannte Vorlagen. Editor-/Hilfsrahmen werden nicht als Druckobjekte gespeichert. Native Titelvorschau und PDF verwenden dieselbe Textformatierung; Web exportiert die individuellen Stile und begrenzt Text auf den Feldrahmen.

Fade-In-Titeltexte einschließlich weicher Umbrüche und einheitlicher Absatz-Auszeichnungen sowie inline oder im ZIP enthaltene PNG-/JPEG-Titelbilder werden übernommen, wenn die Referenz zuverlässig auflösbar ist. Explizite Bildmaße mit `units=mm`, `pt` oder `in` werden ausgewertet. Für unbekannte Layoutkonventionen wird eine bearbeitbare Ausgangsposition verwendet. Proprietäre Rahmen, Zeichenabstände, gemischte Textlaufgestaltung innerhalb eines Feldes, nicht eindeutig bezeichnete Koordinaten und nicht decodierbare Grafiken werden nicht vollständig rekonstruiert. Die Originaldaten bleiben im XML/ZIP erhalten; fehlende Grafiken werden gemeldet. Eine vollständige Kompatibilität aller privaten Original-Titelblätter wird nicht behauptet.

## Prüfung und Bereitstellung

[Web-Version](https://larseickstaedt.de/Stromscript/) · [Windows-x64-ZIP](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.4.4-DEV.3/STROMSCRIPT-v0.4.4-DEV.3-Windows-x64.zip) · [Release](https://github.com/StromschlagProductions/Stromscript/releases/tag/v0.4.4-DEV.3).

Quellstand: `a83ae873be22c7cfe6f6f658e1b6c259d4d6cc8b`. [Web-Lauf 49369092003](https://github.com/StromschlagProductions/Stromscript/actions/runs/49369092003) und [Windows-Lauf 49369100830](https://github.com/StromschlagProductions/Stromscript/actions/runs/49369100830) verwenden denselben Commit. Der Windows-Lauf baut mit Qt 6.8.3/MSVC x64 auf Windows Server 2022, entpackt das Portable-Paket, startet es mit bereinigtem PATH und öffnet anschließend dieselbe tatsächliche EXE mit synthetischen Testdaten in beiden Windows-Systemmodi. Beide Registry-Werte für Anwendungs-/Systemdesign werden auf 1 beziehungsweise 0 gesetzt und im laufenden Programm kontrolliert. Die Aufnahmen werden nach dem Download visuell geprüft; reine Testerfolge gelten nicht als Sichtnachweis.

[Aufnahmen und Nachweise](bilder044/) enthalten die öffentlichen Web-Aufnahmen und die echten Windows-Aufnahmen. Alle vollständigen Einzelaufnahmen und Referenz-PDFs werden zusätzlich als Release-Dateien ausgeliefert. Ausschließlich synthetische Inhalte; die private Referenzgrafik und ihre Kontaktdaten sind nicht Bestandteil des Repositorys.

- **100 Browserfälle** bestanden: Chromium und WebKit, je 50. **30 Qt-Prüfungen** einschließlich Initialisierung/Abschluss bestanden; zusätzlich erfolgreicher entpackter Portable-Start und tatsächlicher Windows-Oberflächenlauf.
- Öffentliche Web-Prüfung: **HTTP 200**, `2026-12-14T19:13:39.707Z`, ausgelieferter Einstieg `/Stromscript/assets/index-CWTsPMYw.js`. Selawik Bold ist geladen, Originalmarke 44 px, Leiste Web 54 px / Windows 52 logische px. Die Web-Castingnamen sind 17 px, fett und großgeschrieben.
- Windows-Hell-/Dunkel-Aufnahmen: **26 Paare**, davon **25 Fenster-/Menüpaare pixelgleich**. Nur der vollständige Desktop unterscheidet sich. Bei beiden Modi bleiben die Kontextmenüs bei Skriptzoom 100/150/200 % pixelgleich und wachsen mit UI 150 %. Die Aufnahmen wurden heruntergeladen und visuell kontrolliert. Programm-, EXE-, Fenster- und Taskleistenmarke sind sichtbar.
- Beide Windows-Referenz-PDF-Seiten sind bei UI100/UI200 nach Rasterung mit 100 dpi **pixelgleich**. Titelvorschau und PDF zeigen dieselben Objekte mit passenden Positionen, Proportionen und Textstilen; Auswahlrahmen/Hilfslinien erscheinen ausschließlich im Editor. Courier Prime ist in der Windows-PDF eingebettet, einschließlich Unicode-Zuordnung.
- Paket: **14,022,348 Bytes**, 37 Dateien, sämtliche ZIP-CRCs bestanden. Qt Widgets/PrintSupport/XML, Windows-Plattformplugin, deutsche Qt-Übersetzung, MSVC-Laufzeit und Schriften-/Bibliothekslizenzen sind vorhanden. SHA256: `78804df2aac7ca30f00fa793150e31e9052a1836488a02dd5fe240bf6a3b463c`.

Ein früherer WebKit-Lauf meldete eine Cursorabweichung 527/528; Wiederholung und abschließender vollständiger Lauf bestanden mit denselben Assertions. Ein verzögerter Browser-Installationslauf wurde auf einem frischen CI-Rechner wiederholt. Die Sichtprüfung fand zusätzlich das vom Skriptzoom mitvergrößerte Windows-Kontextmenü; die Korrektur und verpflichtende Größen-/Aufnahmeprüfung sind im endgültigen Quellstand enthalten. Bei UI 200 % bleiben breite Dialoge über horizontale und vertikale Scrollbereiche erreichbar.



Die bestehenden Prüfungen für 25 Szenen, 30 Rollen und 800 Takes sowie Import, Zwischenablage, Speicherung, Register, Wiederherstellung, Undo/Redo und PDF bleiben Bestandteil der Qualitätssicherung. Neue Tests prüfen eine anfangs absichtlich dunkle Palette, UI-/Skriptzoom-Persistenz, unveränderte Skriptdaten, vollständige PDF-Platzierungen, Mehrzeilenimport mit Textauszeichnungen und den Zustand des Takes vor jedem Dialogtext. Das eigene Prüfargument --ui-proof startet die tatsächliche paketierte EXE ausschließlich mit synthetischen Testdaten und isolierten Einstellungen; der Windows-Prüflauf setzt nacheinander beide Windows-Systemmodi und erfasst alle geforderten Fenster, Menüs, Vorschläge und zusätzlich UI 150/200 %.

## Grenzen und Abnahme

Die privaten Originalskripte und die echte Bohemian Typewriter liegen weiterhin nicht vor. Der neue Mehrzeilenfall ist synthetisch geprüft; eine abschließende Validierung des konkreten privaten CALVARIA-Originals wird nicht behauptet. KADAITCHA bleibt ohne die lokale Originalschrift gesperrt. Gemeinsame Nummerierungs-/Klammerregeln und Stildefinitionen gelten für beide Profile; ein positiver praktischer KADAITCHA-Font-/Umbruchtest bleibt offen. Hardwaredruck, alle Windows-DPI-/Monitorvarianten und die persönliche ergonomische Abnahme am eigenen Arbeitsplatz sind weiterhin eigene Praxistests.

Frühere Releases bleiben erhalten. Drive, Sprachwerkzeuge, KI, Casting-Generator, Timeline und Control Room wurden nicht begonnen. Nach dieser Korrektur gilt wieder Entwicklungsstopp zur persönlichen Abnahme.
