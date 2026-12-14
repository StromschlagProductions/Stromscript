# PDF-Lektorat: Strategie und Mapping-Prototyp

Der bestehende PDF-Workflow der Lektorin bleibt maßgeblich. Dieser Branch verändert weder Qt- noch Web-PDF-Exporter. **Es wird kein binärer PDF-Import als fertig behauptet.** Geliefert sind eine technische Importstrategie und ein isolierter Mapper für normalisierte Anmerkungs-/Layoutdaten, geprüft mit synthetischen Koordinaten und Texten. End-to-End-PDFs aus Acrobat, Vorschau, Foxit usw. sind noch nicht getestet.

## Späterer Export

1. Vor dem Export eine unveränderliche Quellfassung erfassen. Export-ID, logische Projekt-ID, Versions-ID und Hash der tatsächlichen Produktionsprojektion festhalten. Keine eigenen Notiztexte oder privaten Castingdaten in PDF-Metadaten einbetten.
2. Beim Layouten ein privates Exportmanifest erzeugen: pro ausgegebenem Textstück stabile Absatz-ID, UTF-16-Bereich, Quellzitat, Seite und tatsächliche Glyph-/Wortrechtecke. Weiche Umbrüche, Absatzfortsetzungen, Rollen-/Take-Beschriftungen und Titelblatt getrennt markieren. Abgeleitete Nummern sind keine Textidentitäten.
3. Minimale Exportkennung optional in PDF-Metadaten ablegen und das ausführliche Manifest im privaten Projekt behalten. Exportierte PDF-Seitenzahl/Datum allein beweist die Quelle nicht. Apps können Metadaten entfernen; dann muss der Anwender die gelesene Fassung ausdrücklich wählen.
4. Original-PDF-Hash zusätzlich zur Dokumentkennung erfassen. Ein kommentiertes PDF hat typischerweise **einen anderen Dateihash**; der Originalhash darf daher keine naive Gleichheitsbedingung beim Kommentarimport sein. Signatur-/Vertrauensfragen sind ein eigener späterer Bereich.

Die nötigen Änderungen an beiden bestehenden Exportern sind Integrationsarbeit: beim Zeichnen Textpositionen auf Absatz-/Run-Bereiche zurückführen, nicht hinterher über ungefähre Seitenzahlen raten. Font-Encoding, Ligaturen, Courier-Umbrüche und Qt-/Browser-Textmetriken müssen anhand realer synthetischer Exporte geprüft werden. Der vorhandene produktive PDF-Code wurde nicht dafür angepasst.

## Extraktion

Geeignete Kandidaten sind PDF.js (`getAnnotations`, Textcontent, öffentlich dokumentierte APIs, Apache-2.0) oder lokal eingesetzte Poppler-Werkzeuge mit gesondert zu prüfender GPL-Paketierung. Keine davon wurde als neue Laufzeitabhängigkeit aufgenommen. Die Integration muss die konkret gewählte Version und Lizenz festlegen und PDF-Dateien lokal lesen, ohne eingebettetes JavaScript oder externe Aktionen auszuführen.

Benötigte Informationen: `Text`-Haftnotizen, `Highlight`/weitere Textmarkierungen, Contents/Reply-Inhalte, NM bzw. stabile Objekt-Referenz, optional Author/Datum/Popup-Beziehung, Page, Rect, QuadPoints. Textmarkierungen enthalten häufig **keinen ausgewählten Text** in ihren Kommentardaten. Zitat ist dann nur aus Glyphen/Textcontent/Manifest mit überprüften Indizes abzuleiten; nicht mit dem Kommentartext verwechseln. Antworten/Popups dürfen nicht als unabhängige identische Hauptkommentare doppelt importiert werden.

Koordinaten normalisieren: MediaBox/CropBox, Rotation, UserUnit und Ursprung (PDF unten links vs. Bildschirm oben links) berücksichtigen. QuadPoints sind nicht immer in derselben Reihenfolge geliefert. Mehrspaltigkeit, Randkommentare und seitenübergreifende Markierungen benötigen mehrere Bereiche; ein großes Bounding-Rechteck allein ist kein sicherer Textbezug. Gescanntes PDF ohne belastbare Text-/Exportdaten bleibt manuell; kein OCR-Zwang.

## Isolierter Prototyp

`mapPdfAnnotationRecords(packet,manifest,sourceState)` aus `index.js`:

```text
manifest = {
 schemaVersion:1, projectId, versionId, exportId,
 documentHash: SHA256(kanonische Produktionsprojektion),
 coordinateSpace:'pdf-user-space-normalized',
 entries:[{blockId,from,to,quote,page,rect:[x0,y0,x1,y1]}]
}
packet = {exportId,records:[{
 externalId,type:'highlight'|'text'|...,comment,page,
 rects:[[x0,y0,x1,y1],...],selectedText?
}]}
```

Quelle muss exakt zum Manifest passen. Manifestbereiche werden gegen Originalabsätze/Zitat/aktive Produktion geprüft. Nur Highlight + eindeutiger Absatz + exakt übereinstimmendes Zitat und geometrischer Bereich ergibt `mapped` mit stabilem Anker. Koordinaten allein, Haftnotizen, mehrere Absätze, fehlende/abweichende Zitate und weitere Typen ergeben `needs-review` oder `unresolved`; Kommentar, Export-/Versionsbezug und Kandidaten bleiben erhalten. Keine direkte Änderung des Skripts und keine automatische Anlage im Anmerkungsbuch. Host zeigt den Import zur Prüfung und fügt bestätigte Einträge als `editorial` zur **gelesenen Quellversion** hinzu.

`importId` ist aus Projekt/Export/externer Anmerkungs-ID deterministisch abgeleitet. PDF.js-IDs oder PDF-NM/Objektreferenzen sorgfältig normalisieren; fehlen sie, Quelldateihash plus ursprüngliche Objekt-/Extraktionsidentität verwenden. Nicht allein nach Kommentartext/Seitenposition deduplizieren, da mehrere gleiche Notizen zulässig sind. `AnnotationBook` weist wiederverwendete IDs ab; Wiederholungsimport muss der Host bewusst als bereits importiert anzeigen.

Nach Import zur Quelle Auflösung auf die aktuelle Arbeitsfassung mit `resolveAnchor` gesondert projizieren. Verschobene Szenen funktionieren über IDs; geänderte Auswahltexte brauchen Prüfung, gelöschte oder unklare Stellen bleiben offen. Zuordnung zur historischen Quelle und Bearbeitungsstatus bleiben nachvollziehbar, auch wenn die aktuelle Fassung ganz anders aussieht.

## Noch erforderliche Nachweise

Echte synthetische PDF-Exporte beider Anwendungen, manuelle Anmerkungen in mehreren PDF-Apps, QuadPoint-/Crop-/Rotationsfälle, Zeilenumbrüche/Ligaturen/Umlaute, Popups/Replies, verschobene Seiten und Metadatenverlust. Erst danach binären Import und automatische eindeutige Treffer integrieren. Das hier getestete normalisierte Mapping ersetzt diese Nachweise ausdrücklich nicht.
