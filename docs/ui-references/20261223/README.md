# STROMSCRIPT – konkrete Gestaltungsreferenzen vom 23.12.2026


## Verbindlich freigegeben: warmgraue Idea-Lab-Schreibfläche

**Nutzerfreigabe vom 23.12.2026:** „Das sieht doch gleich viel angenehmer aus. Dann nehmen wir das so.“ Gewünscht ist, die genauen Farbwerte und diese Vorschau im nächsten Codex-Auftrag mitzugeben.

- **[Aktuelle freigegebene Idea-Lab-Vorschau](idea-lab-warmgrau.html)**
- **[Exakte Farbwerte als JSON](idea-lab-palette.json)**
- Die ältere [dunkle Idea-Lab-Vorschau](idea-lab.html) dient nur noch als historische Layoutreferenz. Ihre dunkle Schreibfläche und älteren Farbwerte sind nicht umzusetzen.

| Verwendung | Exakter Farbwert |
| --- | --- |
| Schreibfläche | `#E1DED6` |
| Notiztext und Notiztitel | `#3D4448` |
| Sekundärtext auf der Schreibfläche | `#5E6466` |
| Trennlinien auf der Schreibfläche | `#C8C5BD` |
| Sammlungsspalte | `#303B45` |
| Ausgewählte Notiz in der Sammlungsspalte | `#46525C` |
| Ordnersymbole und Anlege-Akzente | `#D6BD8E` |
| Dunkle Trennlinien | `#4A5660` |
| Haupttext auf dunklen Flächen | `#E1E5E8` |
| Sekundärtext auf dunklen Flächen | `#B7C0C6` |
| Dunkler Umgebungsrahmen im Entwurf | `#1B2127` |
| Werkzeug-/Menüfläche im Entwurf | `#252E36` |
| Textauswahl im hellen Notizfeld | `#D2BD94` |
| Text innerhalb dieser Auswahl | `#242A2E` |

Die explizite neue Farbfreigabe ersetzt für **Idea Lab** die älteren pauschalen Verweise auf vorhandene dunkle Themefarben. Den Notizbereich einschließlich Titel, Schreiben und seiner lokalen Kopf-/Fußzeile lesbar abstimmen; nicht nur den Hintergrund eines kleinen Textfelds austauschen und helle Schrift versehentlich erhalten.

Der dunkle globale Programmrahmen ist Kontext der Vorlage. Dies ist keine Freigabe zur umfassenden Umfärbung anderer Arbeitsbereiche oder des Skriptpapiers. Die Grün-/Goldbeige-Semantik der Modellinformationen bleibt erhalten.

18 px normaler Notiztext mit bestehender Oberflächenskalierung beibehalten. Ordnersymbole, eingerückte Notizen und sichtbarer „Neue Notiz“-Zugang gehören weiter zur Nachbesserung. Demo-Farbwähler außerhalb des gezeigten Produktfensters sind **kein Auftrag für eine zusätzliche Farbeinstellung in STROMSCRIPT**.

Der nächste Codex-Auftrag muss die aktuelle Referenzdatei und Palette tatsächlich nennen und die implementierte Darstellung visuell dagegen prüfen. Keine Screenshots vom Anwender ausschneiden lassen. Noch keine Appänderung durch diese Referenzablage.


Die folgenden Dateien sind die aus den besprochenen Gesprächsvorschauen exportierten, außerhalb des Chats abrufbaren Referenzen. Sie wurden **nicht** nach der abweichenden Produktoberfläche neu gezeichnet. Der Anwender muss keine Bilder ausschneiden oder an Entwickler weiterreichen.

- [Idea Lab: Darstellung und Bedienung](idea-lab.html)
- [Story Forge: Modellzuordnung und Skriptseitenleiste](story-forge.html)

Die Dateien herunterladen beziehungsweise aus dem Checkout in einem Browser öffnen. Es sind vollständige eigenständige HTML-Seiten, keine bloßen Chat-Verweise. Die Vorschau enthält nur Beispieldaten; persönliche Skripte und Originalschriften sind nicht enthalten. Beispiel-Projektnamen wurden für die öffentliche Referenz neutralisiert.

## Was an der Gestaltung maßgeblich ist

### Idea Lab

- Sichtbarer **„+ Neue Notiz“**-Button im inneren Sammlungsbereich, unter der Liste, zusätzlich zum Kontextmenü. Die aktuell gewählte Sammlung ist das Ziel.
- Sammlungskopf mit Anlegeaktion **„+ Sammlung“**.
- Kleine **Ordnersymbole in Goldbeige** an Sammlungen; darunter eingerückte **Notizen mit Dokumentsymbolen**.
- Unterschiedliche, zurückhaltende Flächen für Sammlungsnavigation und Schreibbereich, klare Auswahl und dezente warme Akzente.
- Titel und schlichte Schreibfläche rechts, keine neue Rich-Text-Werkzeugleiste.
- Gemeint ist insbesondere die Hierarchie **innerhalb** des Idea Labs. Die äußere Hauptnavigation besitzt im Produkt schon ihre Symbole.

### Story Forge

- Kompakte Bedienzeile oberhalb des Gedankenbereichs; gemeinsame Modellauswahl auch ohne geöffnete Zeitleiste.
- Stationsspalte links direkt neben den Gedanken.
- Erklärung **im rechten Gedankenbereich**, nicht als eigener Block oberhalb beider Spalten.
- Gedanken bleiben beim Nachlesen und Ziehen sichtbar; vorhandene Griffpunkte als direkter Zuordnungsweg.
- Die zuschaltbare Zeitleiste folgt darunter. Der Entwurf zeigt dort nur ein Schema, keine vollständige implementierte Zeitdarstellung.
- Wechsel auf „Skript“ zeigt beispielhaft die gemeinsam gegliederte rechte Gedankenleiste.

## Spätere Nutzerfestlegungen haben Vorrang vor älteren Vorschauwerten

Die Referenzen zeigen die konkret besprochene Anordnung und Farbgliederung. Folgende inzwischen bestätigte Vorgaben sind bei Umsetzung verbindlich, auch wenn ein älterer Beispielwert der Datei abweicht:

- Idea-Lab-Notiztext und Story-Forge-Gedankentext **18 px normal** bei 100 % UI-Skalierung.
- Rechter Gedankentext **16 px normal**, ebenfalls UI-skaliert.
- Rechte Szenentitel **14 px / 500**; rechte Rollennamen **14 px / 700**; linke Hauptnavigation **16 px normal**.
- Äußeres Idea-Lab-Symbol: **Laborkolben**, nicht die frühere Glühbirne. In der exportierten Idea-Lab-Referenz wurde dieser ältere Symbolplatzhalter angeglichen.
- Kategorien wie „Handlung“ **grün**; Modellstation samt ca.-Zeit **goldbeige**. Vorhandene Produkt-Themefarben verwenden, nicht abweichende Farben aus alten Vorschauvariablen ungeprüft einführen.
- Stationshilfe **zwei bis vier verständliche Sätze**, mit ausreichend Platz und unabhängig vom Gedankenfilter. Ein-Satz-Texte in der Demo sind Platzhalter.
- Produktwerte für Modelle, Stationen und Zeiten aus der tatsächlichen vorhandenen Bibliothek verwenden. Keine Demoprozente/-zeiten übernehmen.
- Bestehendes Produktlogo, Menüfunktionen und freigegebene Bezeichnungen erhalten; die vereinfachte Kopfzeile der Vorschau ist keine neue Markenvorgabe.

## Grenzen dieser Referenz und visueller Abgleich

Die Dateien sind lokale Gestaltungssimulationen. Sie greifen auf keine echten Konten zu, speichern keine Produktdaten und ersetzen weder Idea-Lab-Synchronisierung noch vorhandene Modell-/Skriptmodule. Sichtbare zusätzliche Demo-Funktionen, etwa ein Suchfeld oder vereinfachte Projektmenüs, sind keine automatische Umfangserweiterung des nächsten Korrekturauftrags.

Die Referenz nutzt für Symbole einen im Export eingebundenen Verweis auf Lucide. Bei eingeschränktem Netzzugriff kann das Nachladen fehlen; in der App die vorhandene lokale Symboltechnik nutzen. Die Seiten hängen nicht von einem ChatGPT-Login oder einer Chat-Datei-ID ab.

Im nächsten konkreten Korrekturauftrag:
1. Diese Dateien tatsächlich öffnen und die betroffenen Zustände ansehen.
2. Bestehende fachliche Funktionen und Datenwege erhalten.
3. Die korrigierte App bei vergleichbaren Fenstergrößen mit der Referenz vergleichen: Buttons, Baumhierarchie/Symbole, Flächen/Akzente und Anordnung der Story-Forge-Erklärung.
4. Echte Vorher-/Nachheraufnahmen mit synthetischen Beispielen erstellen und Abweichungen ausdrücklich begründen.

Der zugehörige offene Katalogeintrag ist **I41/I45 – Bedien- und Gestaltungsnachbesserung nach erster Nutzung**. **B40** bleibt der gesonderte bereits erfasste Sortierlinienfehler. Diese Übergabe ist noch keine Appkorrektur oder neue Produktveröffentlichung.


## Weitere verbindliche Nachbesserung nach Nutzung, 23.12.2026

- Die neue Stationsspalte darf die Gedanken nicht unnötig in die bisher begrenzte, zentrierte Story-Forge-Breite zwängen. Links bündigen Beginn und Nutzung der verfügbaren Arbeitsbreite prüfen und für die Nachbesserung vorsehen; eine schmale Stationsspalte und flexible Gedankenfläche sind das Ziel. Ältere Zusagen zur unveränderten Zentrierung stammen aus der Zeit vor dieser Erweiterung.
- Nach dem Ablegen auf eine Modellstation muss die Zuordnung **direkt am Gedanken in Story Forge** sichtbar sein. Ein grüner Rahmen während des Ziehens und ein verborgenes Kontextmenü reichen nicht. Kompakte goldbeige Stationsangabe, ggf. Modellname zur Eindeutigkeit; die Zählung der betroffenen Stationszeilen muss konsistent aktualisieren.
- Sichtbarkeit und Konsistenz derselben Zuordnung an vorhandenen Zeitleisten-Gedanken/Details prüfen. Modellrichtwert, individuelle Zeitplanung und Skriptposition nicht verwechseln oder still überschreiben.
- Bei Übernahme als **Skriptnotiz** die vorhandene Modellstation samt ca.-Zeit ebenfalls klein im grauen Kasten anzeigen, beispielsweise „Aufbruch · ca. 13:38“ in Goldbeige. Kategorie bleibt davon unterscheidbar grün. Dieselben Daten und dieselbe Zeitbasis wie im rechten Pool verwenden; kombinierte und reine Notizansicht berücksichtigen.
- Diese späteren Festlegungen gehen älteren vereinfachten Stellen der HTML-Demos vor. Sie begründen keine zweite Modellbibliothek, keinen automatischen Zeitversatz und keine Neuerstellung vorhandener Notizen.



## Schreibflächenkontrast im Idea Lab: neue Nutzerrückmeldung

Der Anwender lehnt die nahezu schwarze/dunkelgraue Notizfläche mit sehr heller Schrift als unangenehm und zu kontrastreich ab. Das ist eine zusätzliche Nachbesserung der **eigentlichen Schreibfläche**, nicht nur der Sammlungsnavigation.

Auch die ältere Idea-Lab-Vorschau verwendete einen sehr dunklen blaugrauen Editorhintergrund (`#20272f`) und hellgrauen Notiztext (`#d8e0e7`). **Diesen Hintergrund daher nicht allein aufgrund der referenzierten Vorschau als aktuell gestalterisch abgenommen übernehmen.**

Die Ersatzpalette wurde anschließend gezeigt und vom Anwender ausdrücklich freigegeben. Maßgeblich sind jetzt die warmgraue Vorschau und die exakten Werte im folgenden Abschnitt. Die alte dunkle Schreibfläche ist damit ersetzt. Daraus folgt keine pauschale Umfärbung der übrigen App.
