# Architekturentscheidung

Ein eigener Zeichenbereich würde auch Eingabemethoden, Cursor, Auswahl, Zwischenablage und Undo erfordern. QPlainTextEdit optimiert fortlaufenden Klartext. Seine vereinfachte Layout-Engine reicht für A4-Paginierung und unterschiedliche Absatzeinzüge nicht aus. QTextEdit mit QTextDocument stellt diese Funktionen in Qt Widgets bereit. Das lässt sich ohne Server und ohne Weblaufzeit testen.

## Zuständigkeiten

- Script, Paragraph und Run sind die Qt-Core-Daten für Speicherung und künftige Auswertungen. Der Editor hält während der Eingabe eine bearbeitbare Projektion. QTextBlockFormat trägt Typ und UUID im Undo-Verlauf. snapshot extrahiert die Struktur beim Speichern. restore baut sie in einem einzigen Bearbeitungsblock neu auf.
- Die Anzeige berechnet Abstände und Ausrichtung aus dem Typ. Ein QSyntaxHighlighter legt Überschrift und Sprecher-Regie über die expliziten Fett- und Kursivattribute. Die lokale Überschriftenschrift wird als Pfad in QSettings gespeichert und beim Start erneut geladen. Bei fehlender Datei gilt Courier Prime.
- Window verwaltet Dateidialoge, lokale Einstellungen, Sicherung und Szenenliste. Nach einer Eingabepause von 100 ms entsteht der Index erneut. Vorschläge suchen Rollen direkt im aktuellen Text. Keine gesonderte Rollenliste muss synchron gehalten werden.

## Seiten

Bei 100 % gelten 96 logische Pixel je Zoll, 210 × 297 mm, 24 mm Rand, 16 Pixel für 12 pt, 108 % Zeilenhöhe, 23 mm zusätzlicher Dialogeinzug beidseits und 36 mm bei Sprecher-Regie. Rollen sind zentriert. Die Dokumentgröße bestimmt den Qt-Umbruch. Seitenzahlen und Trennlinien zeichnet der Editor. Die letzte Seite kann unterhalb des Textes abgeschnitten erscheinen.

Zoom variiert Schrift und Seitenformat. Einzüge, Absatzabstände und Rand bleiben in logischen Pixeln konstant, daher kann der Umbruch abweichen. Automatisches Zusammenhalten von Rolle, Regie und Dialog, Witwen- und Waisenregeln sowie Druck und PDF sind offen. Dafür eine gesonderte Layoutprojektion aus Script mit festem Ausgabegerät und getesteten Umbruchregeln erstellen. Die erste Fassung verwendet eine synthetische Annäherung an CALVARIA.
