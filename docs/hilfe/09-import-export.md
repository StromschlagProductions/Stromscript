---
id: export
titel: Import, Export und PDF
kurz: Skripte aus anderen Programmen holen, PDF erzeugen, drucken und Fountain ausgeben.
suchbegriffe: Import, Export, PDF, drucken, Ausdruck, Datei, Format, Austausch, Fade In, Fountain, Final Draft
---

## PDF erzeugen {#export-pdf}

**Ziel:** Ein PDF des Skripts, wie es Sprecher, Regie oder Druckerei erhalten.

1. **Datei → Exportieren → PDF exportieren …** oder das PDF-Symbol in der Werkzeugleiste.
2. Das PDF wird erzeugt und als Datei heruntergeladen.

**Vorher ansehen:** **Datei → PDF-Vorschau** zeigt dasselbe PDF in einem Fenster, ohne es herunterzuladen. „Schließen“ beendet die Vorschau.

**Drucken:** **Datei → Drucken / PDF** erzeugt dasselbe PDF. Öffne es und drucke es von dort aus.

Das PDF verwendet das Layoutprofil und die Formatfarben des Projekts und enthält die Schriften. Seitenaufteilung und Seitenzahlen stimmen mit der Seitenansicht überein. Nicht im PDF erscheinen: Ideen, Planung, Markierungen der Seitenübersicht und Sprecher- und Castingangaben. Die blaue Szenenbesetzungszeile erscheint im PDF, wenn unter **Ansicht → Szenenbesetzung** Links oder Rechts gewählt ist.

Ist Solo oder Mute aktiv, fragt STROMSCRIPT, ob du das komplette Skript oder nur die gefilterte Ansicht willst, siehe [Rollen-PDFs und Auszüge](#rollen-pdfs).

<!-- suchbegriffe: PDF, PDF erstellen, PDF speichern, exportieren, drucken, Druck, Ausdruck, Vorschau, Druckvorschau, ausdrucken -->

## Skriptnotizen mitdrucken {#export-notizen}

Hat dein Skript offene Skriptnotizen, fragt STROMSCRIPT beim Exportieren und Drucken, ob sie mit ins PDF sollen.

1. **Datei → Exportieren → PDF exportieren …** oder **Datei → Drucken / PDF** wählen.
2. **Skriptnotizen mitdrucken** ankreuzen und **PDF erstellen** klicken.

- Die Notizen stehen als graue Kästen an ihrer Stelle im Skript. Erledigte und nicht platzierte Notizen bleiben weg.
- Der Haken ist jedes Mal zuerst aus. Der Dateiname enthält „mit Notizen“, damit du die Fassungen nicht verwechselst.
- Notizen brauchen Platz, deshalb kann das PDF mehr Seiten haben. Szenen- und Take-Nummern bleiben gleich.
- Rollen- und Sprecher-PDFs, die Sammelausgabe und die PDF-Vorschau enthalten nie Notizen.

<!-- suchbegriffe: Notizen drucken, Notizen im PDF, Kommentare drucken, Arbeitsfassung, mit Notizen, Skriptnotizen exportieren -->

## Titelblatt {#export-titelblatt}

**Werkzeuge → Titelblatt-Editor …** öffnet die Gestaltung:

- **Titelblatt im PDF** – ob das Titelblatt im PDF und im Druck erscheint.
- **Textfeld hinzufügen**, **Grafik hinzufügen**, **Baustein hinzufügen** – Titel, Autor, Kontakt oder ein Bild (PNG oder JPEG) platzieren.
- **Vorlagen …** – fertige Anordnungen als Ausgangspunkt.
- **Titelblattzoom** – nur die Ansicht im Dialog.

Das Titelblatt trägt keine Seitenzahl. Das **Titelblattsymbol** in der Werkzeugleiste blendet es im Skript ein oder aus und zeigt den aktuellen Anzeigenzustand. Ohne verfügbares Titelblatt ist es deaktiviert. Dieser Schalter ändert weder Inhalte noch „Titelblatt im PDF“: PDF und Druck behalten ihre eigene Freigabe. Beim Projektwechsel folgt der Schalter der Ansicht des jeweiligen Projekts. Nach dem Schließen des Titelblatt-Editors bleibt die bisherige Schreibstelle erhalten.

<!-- suchbegriffe: Titelblatt-Editor, Titelblatt gestalten, Titelblatt, Titelseite, Deckblatt, Cover, Titel, Autor, Logo, Bild -->

## Skripte importieren {#export-import}

**Datei → Importieren** liest Skripte aus anderen Programmen ein:

- **Fade In (.fadein) …**
- **Fountain (.fountain) …**
- **Final Draft (.fdx) …**
- **Klartext (.txt) …**

Alternativ: **Datei → Öffnen …** → **Lokale Datei öffnen / importieren**.

Was passiert:

- Das importierte Skript öffnet sich als neues Dokument in einem eigenen Tab. Ein bereits geöffnetes Dokument wird nicht ersetzt.
- Szenen, Rollen, Dialoge, Spielanweisungen sowie Atmo-, SFX- und Musikzeilen werden erkannt. Zeilen, die eindeutig mit „Atmo:“, „SFX:“ oder „Musik:“ beginnen, erhalten das passende Format.
- Rollennamen und Szenenüberschriften werden in Großbuchstaben übernommen.
- Die Originaldatei wird nur gelesen, nie verändert.
- Aus Fade In bleiben mittige und rechtsbündige Zeilen, einzeilige Listen, eingerückte Zeilen und eigene Seiten erhalten, ebenso einheitliche Farben der Formate. Text ohne Format steht als Handlung im Skript und behält sein Aussehen.
- Eigene Zeilen „CAST: …“ direkt unter einer Szenenüberschrift aus Fade In erscheinen nicht zusätzlich, weil STROMSCRIPT die [Szenenbesetzung](#ansicht-szenen) selbst anzeigt. Deine Zeile bleibt in der mitgespeicherten Originaldatei. Hat in der Szene niemand Dialog, bleibt deine Zeile im Skript stehen.
- Weicht etwas ab, öffnet sich das Fenster **Hinweise zum Import** und nennt die Textstellen, zum Beispiel Zeilen wie „MARA: …“, die in Fade In einfacher Text sind und deshalb nicht als Take zählen. Leerzeilen und schwarzer Text lösen keinen Hinweis aus.

Grenzen:

- Eine Importdatei darf höchstens 20 MB groß sein. Verschlüsselte oder beschädigte Dateien werden abgewiesen.
- Bei Klartext hängt die Erkennung davon ab, wie eindeutig die Zeilen aussehen; nicht Erkanntes behält das aktuelle Format.
- Prüfe nach dem Import stichprobenartig Formate und Rollen.

<!-- suchbegriffe: importieren, Import, einlesen, übernehmen, Fade In, FadeIn, Final Draft, FDX, Fountain, Textdatei, TXT, Word, umziehen, Hinweise zum Import, Importhinweis, Meldung nach dem Import, doppelte CAST-Zeile, mittig, einzeilig, Handlung rot -->

## Fountain exportieren {#export-fountain}

**Datei → Exportieren → Fountain exportieren …** speichert das Skript als Fountain-Datei. Fountain ist ein offenes Textformat, das viele Drehbuchprogramme lesen. So kannst du ein Skript zum Beispiel in Fade In weiterbearbeiten, indem du dort die Fountain-Datei importierst.

Beim Öffnen bleiben Sätze wie „Musik: Beethoven.“ innerhalb eines Dialogs gesprochener Text. Für eine eigenständige Musikzeile setze davor eine Leerzeile oder schreibe `!Musik: Beethoven.`.

Fountain enthält nur den Skripttext mit seinen Formaten. Nicht enthalten sind: Ideen, Skriptnotizen, Planung, Besetzung, Koordination, Titelblattgestaltung, Layoutprofil und Farben.

[Dual Dialog](#schreiben-dual-dialog) bleibt erhalten: Der zweite Take trägt in Fountain ein `^` hinter dem Namen. Auch beim Import aus Fountain und Final Draft wird so ein Paar erkannt. Aus Fade In übernommene Takes stehen untereinander; dort stellst du sie mit einem Klick wieder nebeneinander.

Für einzelne Stellen: Rechtsklick → **Fountain** → „Als Fountain kopieren“ (`Strg+Umschalt+C`).

STROMSCRIPT exportiert nicht direkt im Fade-In- oder Final-Draft-Format.

<!-- suchbegriffe: Fountain, Export, Austausch, Fade In, weitergeben, anderes Programm, Klartext -->

## Projektdatei, Austauschdatei, PDF: was ist was? {#export-formate}

| | Projektdatei (.stromscript) | Fountain (.fountain) | PDF |
| --- | --- | --- | --- |
| Erzeugen | **Datei → Kopie herunterladen …** | **Datei → Exportieren → Fountain exportieren …** | **Datei → Exportieren → PDF exportieren …** |
| Wieder in STROMSCRIPT öffnen | ja, vollständig | ja, als Import | nein |
| Skripttext und Formate | ja | ja | ja (als Seiten) |
| Ideen, Skriptnotizen, Planung | ja | nein | nein |
| Rollen, Besetzung, Koordination | ja | nur Rollennamen im Text | nein |
| Layoutprofil, Farben, Titelblatt | ja | nein | ja (sichtbar) |
| Gedacht für | Sicherung und Weiterarbeit | andere Programme | Lesen, Drucken, Verschicken |

Für eine vollständige Sicherung ist immer die **Projektdatei** richtig, siehe [Zusätzliche unabhängige Sicherung](#speichern-unabhaengig).

<!-- suchbegriffe: Dateiformat, Format, Dateiendung, .stromscript, .fountain, .pdf, Unterschied, welches Format, was geht verloren -->

**Fade-In-Titelblätter** werden so aufgebaut wie im Original: mit Titelgrafik, Leerzeilen, Absatzabständen, Einzügen, Ausrichtung und Schriftgrößen. Ein Kontaktblock unten rechts bleibt unten rechts. Feste Objektmaße (mm, cm, pt, in, px) gelten weiterhin, wenn die Datei welche enthält. Bei anderen Seitenformaten als A4 überträgt STROMSCRIPT die Anordnung im Verhältnis zur Seite und sagt dir das. Nicht verfügbare Schriften, gemischte Auszeichnungen in einem Block und nicht lesbare Grafiken werden als Hinweis gemeldet; die ursprüngliche Datei bleibt im Projekt erhalten. Hast du ein Skript schon früher importiert, importiere die Fade-In-Datei neu, um das Titelblatt richtig zu bekommen.
