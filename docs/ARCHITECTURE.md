# Aktuelle Plattformvorgabe – 20.12.2026

**Ausschließlich Web/PWA weiterentwickeln und veröffentlichen. Windows/Qt/Tauri sind eingefroren.** [Verbindliche Regeln und Archivstand](WEB_ONLY.md). Ältere Desktop-, gemeinsame Liefer- und Windows-Abnahmeanweisungen im folgenden historischen Text sind damit überholt. Die abgestimmte Spielzeitberechnung bleibt unverändert; Ollama ist pausiert.

---

# Architekturentscheidung

Ein eigener Zeichenbereich würde auch Eingabemethoden, Cursor, Auswahl, Zwischenablage und Undo erfordern. QPlainTextEdit optimiert fortlaufenden Klartext. Seine vereinfachte Layout-Engine reicht für A4-Paginierung und unterschiedliche Absatzeinzüge nicht aus. QTextEdit mit QTextDocument stellt diese Funktionen in Qt Widgets bereit. Das lässt sich ohne Server und ohne Weblaufzeit testen.

## Zuständigkeiten

- Script, Paragraph und Run sind die Qt-Core-Daten für Speicherung und künftige Auswertungen. Der Editor hält während der Eingabe eine bearbeitbare Projektion. QTextBlockFormat trägt Typ und UUID im Undo-Verlauf. snapshot extrahiert die Struktur beim Speichern. restore baut sie in einem einzigen Bearbeitungsblock neu auf.
- Die Anzeige berechnet Abstände und Ausrichtung aus dem Typ. Ein QSyntaxHighlighter legt Überschrift und Sprecher-Regie über die expliziten Fett- und Kursivattribute. Die lokale Überschriftenschrift wird als Pfad in QSettings gespeichert und beim Start erneut geladen. Bei fehlender Datei gilt Courier Prime.
- Window verwaltet Dateidialoge, lokale Einstellungen, Sicherung und Szenenliste. Nach einer Eingabepause von 100 ms entsteht der Index erneut. Vorschläge suchen Rollen direkt im aktuellen Text. Keine gesonderte Rollenliste muss synchron gehalten werden.

## Seiten ab 0.2

production.cpp definiert das gemeinsame Layoutmodell. Ein QTextDocument nutzt physische A4-Abmessungen, Profilränder am Wurzelrahmen und feste 16-Pixel-Grundzeilen. Profile bilden die angegebenen CALVARIA- und KADAITCHA-Einzüge ab. Die Prüfung sichtbarer Textzeilen ergänzt Qt um Seitenwechsel für zusammengehörige Überschriften, Rollen und Sprecher-Regie. Eine Regiekette wird mit dem Anfang des folgenden Dialogs gehalten.

Der Editor lebt in einem QGraphicsProxyWidget. QGraphicsView skaliert das komplette Widget und seine Eingabekoordinaten, ohne die Schrift oder Seite des QTextDocument zu verändern. Bei großer Darstellung kann horizontal gescrollt werden. Der Texteditor scrollt vertikal.

PDF und Druck verwenden eine Projektion derselben Absatzstile und Umbruchregeln. PDF zeichnet Text über QPdfWriter bei 1200 dpi mit skalierter logischer 96-dpi-Geometrie. Seitenzahlen, Szenen- und Take-Nummern sowie optionale Besetzung sind separate gezeichnete Ableitungen. Sie sind durchsuchbarer Text. Nummern folgen der ersten sichtbaren Textzeile, damit sie an Seitengrenzen nicht getrennt stehen.

Die angenommene Fade-In-Abstandsinterpretation benötigt weiterhin einen Vergleich mit einer freigegebenen Referenz-PDF. Für sehr lange Überschriften oder eine Besetzung über eine Zeile bestehen noch Grenzen. Mehrseitige Dialoge werden aufgeteilt, Fortsetzungsmarker sind offen.

## Gemeinsames Produkt ab 0.3

Die Implementierungen bleiben technisch getrennt. Web nutzt Tiptap / ProseMirror für Eingabe und Undo, IndexedDB für lokale Sicherungen sowie pdf-lib mit fontkit für Ausgabe. Desktop bleibt bei Qt Widgets und QPdfWriter.

shared/studio.json wird in C++ als Ressource geladen und in TypeScript importiert. Die Profile, UI-Typen und Übergänge werden gegen dieselbe Datei geprüft. Dieselben SVG-Pfade versorgen beide Werkzeugleisten. Das versionierte Dokument und die Ableitungen bleiben unabhängig von der Oberfläche. Beide Tests verwenden dieselben JSON-Fixtures.

Die Besetzungszeilen verwenden Courier Prime 12 pt. Qt vermisst sie mit QTextLayout und reserviert den Absatzabstand vor der Paginierung. Web vermisst die Editorzeilen mit dem Browser und die Ausgabetexte mit den eingebetteten Schriftmetriken. Der Umbruchplan der Web-Seitenansicht ist identisch mit ihrem PDF. Für Desktop ist die vorhandene Qt-Projektion zuständig. Für beide gemeinsam gelten die Profilgeometrie und die Layoutregeln, keine unbelegte Garantie identischer Umbrüche zwischen verschiedenen Engines.

Das Weblayout bleibt beim Schreiben fortlaufend. Ein Wechsel zu einem vollständig paginierten Browsereditor wäre eine eigene technische Änderung und ist in dieser Feintuning-Stufe nicht vorgesehen.

### Windows-Schriftbackend und PDF

Die geprüfte native DirectWrite-Konfiguration von Qt 6.8.3 zeichnete das Beispiel-PDF als Glyphenumrisse. Die Darstellung war korrekt, die Schrift war aber nicht als durchsuchbarer Text enthalten. Der Windows-Standardstart verwendet deshalb den von Qt unterstützten Plattformparameter windows:fontengine=freetype. Er wird vor QApplication gesetzt und benötigt keine zusätzliche Installation neben den ausgelieferten Qt-Bibliotheken. Ein ausdrücklich gesetztes QT_QPA_PLATFORM wird respektiert.

Die Referenz für diesen unterstützten Parameter ist die [offizielle Qt-Implementierung](https://github.com/qt/qtbase/blob/v6.8.3/src/plugins/platforms/windows/qwindowsintegration.cpp). Der PDF-Test verlangt eingebettete TrueType-Daten und Unicode-Textzuordnung. Die heruntergeladene Auslieferungs-PDF wird zusätzlich mit pdftotext und pdffonts geprüft.

Unter Windows laufen die Qt-Tests und die Screenshot-Erzeugung mit demselben nativen FreeType-Backend. Unter Linux bleibt offscreen zulässig. Die Vergleichsaufnahme erzwingt im Testfenster 1600 × 1000 Pixel und prüft die tatsächliche Bildgröße. Es wird keine Aufnahme nachträglich vergrößert.

## Erweiterungen 0.4

Script und der Web-Adapter erhalten unbekannte Wurzelfelder und Version-2-Projektdaten. Web-workspace.ts speichert unabhängig adressierte Dokumente und Registerzustände in einem atomaren IndexedDB-Objekt mit Compare-and-swap-Commit-Marke. Geschlossene Dokumente bleiben in der lokalen Ablage. Alte Einzelablagen werden nicht gelöscht. Der Qt-Workspace verwendet QSaveFile und einen Prozess-Lock. Beide Projektionen erhalten Titelblatt und Rollen-/Casting-/Koordinationsdaten; Textausgaben übernehmen keine internen Bewerbernotizen.

Web-pagination.ts erzeugt ausschließlich ProseMirror-Dekorationen, Qt zeichnet abgeleitete Kennzeichnungen über sein Textlayout. Die beiden Satzsysteme bleiben unterschiedlich. Schriftprüfung verlangt reale Bohemian-Typewriter-Metadaten und Umlautglyphen. Datenfelder für Layout und Projektidentität bereiten spätere Drive-Integration vor, ohne Synchronisation zu behaupten.
