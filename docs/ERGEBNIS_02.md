# Entwicklungsbericht · 0.2 DEV

Die bestehende Qt-Widgets-Anwendung wurde weiterentwickelt. Das gemeinsame Layoutmodell und die aus dem Skript berechneten Produktionsdaten sind in production.h/cpp zusammengefasst.

## Implementiert

- CALVARIA mit A4, angegebenen Rändern und Einzügen, linksbündiger Rolle, unterstrichener fetter Szenenüberschrift und fester Grundzeile. spacebefore wird als Grundzeilenmultiplikator mit Faktor 1,15 interpretiert.
- KADAITCHA mit eigenen Einzügen und Szenen-Seitenwechseln, Hybrid mit lokaler Überschriftenschrift. Profile und ein eigenes Benutzerprofil bleiben lokal gespeichert.
- Anzeige-Großschreibung ohne Änderung der ursprünglichen Zeichen. Alte Typen bleiben lesbar, acht Typen stehen im Schreibworkflow.
- Dokumentweite Nummern, Mehrabsatz-Takes, optionale Szenenbesetzung, separate Nummern im Rand und korrigierte Position an Seitengrenzen.
- Reiner Ansichtszoom von 50 bis 300 Prozent mit Standard 150, Prozentfeld, Plus/Minus und Strg-Mausrad.
- Druck, Vorschau und durchsuchbarer PDF-Export über dasselbe Absatz- und Umbruchmodell.
- Berichtsfenster für Rollen, Takes, Szenen, Besetzung, Atmo, Geräusche und Musik. Bericht als Text speichern. Rollen- und Sprecherskripte mit hervorgehobenen Dialogen sowie Szenenauswahl als PDF.
- Optionale Zuordnung eines Sprechers zu mehreren Rollen, Speicherung im Dokument.
- Vorläufige Live-Spielzeit mit Cursorpräfix, Sprechzeit, Gesamtzeit, Szenenwerten und optionalem Ziel. Keine KI oder Netzdienste.
- Originales Logo aus dem öffentlichen Homepage-Repository, neuer STROMSCRIPT-Schriftzug und kompakte Symbole mit Tooltips.

## Prüfung und Befunde

Linux mit Qt 6.8.2 und GCC 14. Tests mit synthetischen Inhalten. Ein Fehler bei den Randnummern an Seitenwechseln wurde durch die PDF-Textausgabe gefunden und korrigiert. Nummern folgen nun den tatsächlich gesetzten Zeilen statt der über mehrere Seiten reichenden Absatzbox.

Die automatisierten Tests decken Speicherung, Unicode, Zwischenablage, Tastaturfluss, Rollenvorschläge, Undo/Redo, Navigation, Sicherung und die neuen Produktionsdaten ab. Die Live-Formel wird gegen einen festen Sekundenvektor geprüft. Der Lasttest verwendet 4.600 Absätze und erreicht über 150 Seiten. Konkrete Abschlusswerte und der Windows-Lauf werden nach Auslieferung ergänzt.

Bildschirmaufnahmen unter bilder zeigen echte Qt-Fenster unter Linux mit synthetischem Inhalt. Beispiel.pdf ist aus demselben Skript exportiert.

## Bekannte Grenzen

- Kein Original-Referenz-PDF zum Bestätigen der Fade-In-Abstandsinterpretation. Die geometrischen Werte stammen aus dem Auftrag, die spacebefore-Semantik bleibt zu vergleichen.
- Sehr lange Besetzungslisten werden noch nicht mehrzeilig umbrochen. Ihre Position und Schrift sind im aktuellen Profilmodell fest. Sehr lange Überschriften und Rollennamen benötigen weitere Randfalltests.
- Keine fortgesetzten Rollenbezeichnungen bei mehrseitigen Dialogen. Keine fixierten Produktionsnummern.
- Berichte bleiben Kernfassungen. Ein Rollen- oder Sprecherskript enthält das Gesamtskript mit fetten Dialogen. Automatische Begleitblätter, relevante Szenen pro Sprecher und Sammelausgabe aller PDFs sind offen.
- Kalibrierungsoberfläche, Realproduktionsvergleich und Genauigkeitsintervall fehlen. Effekte, Regie, Handlung, Musik und Atmo erhöhen die Schätzung nicht. Das kann bei spracharmen Inszenierungen stark unterschätzen.
- Physischer Druck, echte Windows-Arbeitsplatztests und Windows-DPI-Skalierung wurden in dieser Cloud nicht manuell geprüft.
- Layoutprofile bleiben lokale Einstellungen. Sie werden noch nicht mit dem Dokument transportiert.

## Gemessener Linux-Abschlussstand

Zwölf Qt-Testeinträge bestanden einschließlich Einrichtung, Abschluss und tatsächlicher Fensteraufnahmen. Keine fehlgeschlagenen oder übersprungenen Tests im erfolgreichen Lauf. Zehn Fachroutinen sind enthalten. Das Langskript hatte 230 Seiten. Ein Lauf ergab 275 ms Aufbau, 1208 ms für 101 Scrollschritte und 1057 ms für 100 simulierte Eingaben mit Ereignisverarbeitung. Einzelmessungen sind keine garantierten Latenzen am Arbeitsplatz.

Die PDF-Datei wurde mit pdftotext ausgelesen. Zwei Seiten, die Zuordnung der letzten Szenennummer zur Überschrift und Koordinaten innerhalb der Seitengrenzen wurden geprüft. pdfinfo meldet das übliche gerundete Qt-PDF-Seitenmaß von 595 × 842 Punkt. pdffonts bestätigt eingebettete Courier-Prime-Schriften mit Unicode-Zuordnung. Die Rasteransicht und die Qt-Fensteransicht wurden visuell verglichen. Kein privates Schrift- oder Skriptmaterial wurde verwendet.

## Windows-Auslieferung bestätigt

[GitHub Actions 49164916890](https://github.com/StromschlagProductions/Stromscript/actions/runs/49164916890) ist erfolgreich. Das Windows-x64-Paket wurde gebaut und getestet, mit Qt einschließlich PrintSupport und MSVC-Laufzeit verpackt, entpackt und mit bereinigtem Suchpfad gestartet. Die deutsche Beschriftung der Abbrechen-Schaltfläche wurde im Starttest geprüft. Der zweite Qt-Testlauf erzeugte Fensteraufnahmen und Beispiel.pdf unter Windows.

[DEV-Prerelease v0.2-DEV](https://github.com/StromschlagProductions/Stromscript/releases/tag/v0.2-DEV) basiert auf Commit 22bc5e651cda3b434877eba131e01f54a05b2bd6.

ZIP und Windows-Beispiel-PDF wurden erneut heruntergeladen. Die SHA256-Datei bestätigt das ZIP, und unzip meldet ein fehlerfreies Archiv. Die Windows-PDF enthält zwei A4-Seiten, eingebettete Courier-Prime-Schriften und die letzte Szenennummer auf derselben Seite wie MORGENGRAUEN.

SHA256 des ZIPs

```text
eafe4aa1918cc41734c6132514561fe11ed9093fe4361c2233bf785bbe4284e0
```

Die Cloud-Installations- und Startanweisungen sind erneut getestet und als Konfigurationsentwurf gespeichert. Die Veröffentlichung dieser Umgebung ist davon getrennt und wurde nicht ausgeführt.
