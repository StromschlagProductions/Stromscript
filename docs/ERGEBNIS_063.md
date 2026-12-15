# STROMSCRIPT 0.6.3 DEV · Schreibflusskorrektur

Lange Skripte wurden bei echter Tastatur- und Mausbedienung reproduziert und optimiert. Seitenansicht, Nummerierung, lokale Sicherung und geschützte Drive-Synchronisierung bleiben aktiv. Veraltete Umbruchberechnungen dürfen weder eine neuere Auswahl noch deren Sichtbarkeit überschreiben. Keine neuen Produktfunktionen; Laufzeitintegration bleibt zurückgestellt.

[Ursachen, Verfahren, Umgebung und Grenzen](PERFORMANCE_063.md).

## Lokaler Vorher-/Nachher-Vergleich

Alle Werte in Millisekunden. Eingabe: acht Zeichen mit insgesamt etwa640ms absichtlichem Tastenabstand; Bereiche über Anfang/Mitte/Ende und alle drei Drive-Zustände. P95 betrifft Keydown bis zwei Animation Frames während der eigentlichen Worteingabe, getrennt von nachfolgenden Enter-/Tab-Befehlen.

| Dokument / Ansicht | Eingabe vorher | Eingabe nachher | Darstellung P95 vorher → nachher |
| --- | ---: | ---: | ---: |
| Kurz (2 Seiten) · Seitenansicht | 690–717 | 673–695 | 26 → 31 |
| Kurz (2 Seiten) · Fortlaufend | 690–785 | 671–743 | 29 → 32 |
| 131 Seiten · Seitenansicht | 3600–4665 | 729–808 | 620 → 33 |
| 131 Seiten · Fortlaufend | 1801–2018 | 719–744 | 283 → 24 |
| 224 Seiten · Seitenansicht | 8085–9432 | 798–1045 | 1308 → 60 |
| 224 Seiten · Fortlaufend | 3905–5352 | 783–1004 | 720 → 56 |

Im vollständigen Nachher-Raster:54/54 Fälle, richtige Zeichen und logische Cursorposition nach der Worteingabe, Schreibstelle sichtbar, Fokus erhalten und vollständiges Undo auf das ursprüngliche ProseMirror-Dokument. Die zusätzlichen gezielten Langtests prüfen Löschen/Undo/Redo, Seitengrenzen, lokale Sicherung während des Tippens, gehaltene Übertragung und Wiederherstellung. Hintergrundarbeiten sind nicht kostenlos: Im 224-Seiten-Raster blieb ein einzelner konservativer Darstellungswert von146ms in fortlaufender Ansicht; die übrigen P95-Werte stehen oben. Daraus wird keine garantierte Hardware-Latenz für alle Geräte abgeleitet.

[Rohwerte vorher](performance063/browser-before.json) · [nachher](performance063/browser-after.json).

Die aus echten Browser-Screencasts erzeugten Sequenzen wurden anhand ihrer Bildfolge kontrolliert. Vorher ist der Sprung von Seite113 zu92 während der Worteingabe sichtbar, nachher bleibt die Schreibstelle an Seite113. Spätere Bewegungen durch den absichtlichen Enter-/Tab-Befehl gehören zum getrennten Tastaturtest.

[224 Seiten vorher](bilder063/224-Seiten-vorher.mp4) · [224 Seiten nachher](bilder063/224-Seiten-nachher.mp4) · [während gehaltener Übertragung](bilder063/224-Seiten-Upload-nachher.mp4).

Native Linux-Vergleichsmessung: fortlaufende Ansicht vorher6975–7191ms, nachher780–802ms für dieselben acht Zeichen. Seitenansicht nachher767–936ms. Alle gemessenen Tastenreaktionen einschließlich Pfeilen, Enter und Tab im abschließenden Lauf höchstens45ms; Text und vollständiges Undo in allen sechs Fällen exakt. Der alte paginierte Lauf brach durch den dokumentierten Qt-Zeilenfehler ab und liefert daher keinen gültigen Vorherwert. Die explizite erste Projektion bleibt umfangreich; spätere kontinuierliche Navigatorprojektionen laufen im Hintergrund und dürfen keinen neueren Stand überschreiben.

[Native Rohwerte vorher](performance063/linux-native-before.json) · [nachher](performance063/linux-native-after.json) · [224 Seiten bei200%](performance063/browser-zoom200.json) · [Abgleich des ergänzenden Patches und fehlender separater Messbericht](CLAUDE_ABGLEICH_063.md).

## Bereitstellung und abschließende Prüfungen

Die Quellversion und endgültigen CI-/Downloadnachweise werden nach erfolgreichem Build und Sichtkontrolle ergänzt. Bis dahin ist dieser Abschnitt kein Veröffentlichungsnachweis.

## Persönliche Abnahme

Private Google-Anmeldung, das private CALVARIA-Original, iPad und das tatsächliche Schreibgefühl am persönlichen Arbeitsplatz bleiben persönliche Abnahme. Simulierte Dienste werden nicht als private Google-Abnahme ausgegeben. Kein privater Text oder Zugangstoken ist Bestandteil der Nachweise.
