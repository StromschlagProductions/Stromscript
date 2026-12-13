# Gemeinsame Schreibregeln · vorläufig ab 0.3

Die reguläre Auswahl ist Szene, Atmo, SFX, Musik, Rolle, Dialog und Regie. Strg+1 bis Strg+7 folgen dieser Reihenfolge. Semantische IDs bleiben unverändert. Handlung (1), Übergang (8) und Notiz (9) bleiben in alten Dokumenten erhalten und werden nicht automatisch konvertiert.

| Element | Enter am Absatzende | Tab oder Enter im leeren Absatz |
|---|---|---|
| Szene | Atmo | Atmo |
| Atmo | Rolle | SFX |
| SFX | Rolle | Musik |
| Musik | Rolle | Rolle |
| Rolle | Dialog | Dialog |
| Dialog | Rolle | Regie |
| Regie | Dialog | Szene |

Diese Übergänge sind eine explizite Arbeitsannahme bis zu weiteren Praxistests. Die endgültige Reihenfolge ist nicht freigegeben. shared/studio.json ist die gemeinsame technische Quelle. Für Altbestände führt Enter aus Handlung und Notiz zur Rolle, aus Übergang zur Szene. Die Tastenkombinationen wählen nur reguläre Typen.

Enter ersetzt zuerst eine Auswahl. Innerhalb des verbleibenden Textes teilt es den Absatz unter Beibehaltung des Typs. Umschalt+Enter erzeugt einen weichen Umbruch. Tab wechselt das Element oder übernimmt einen Rollenvorschlag. Umschalt+Tab folgt der regulären Auswahl rückwärts.

Vorschläge entstehen aus bekannten Rollen, Präfixen und Gesprächskontext. Pfeile wählen, Escape verwirft, Tab übernimmt. Enter im leeren Rollenfeld übernimmt den vorgeschlagenen Namen und beginnt den Dialog. Ein getippter Präfix bleibt bei Enter ein neuer Name. Vorschläge sind kein gespeicherter Text. Neue Rollen benötigen keine Stammdaten.

Szene und Rolle werden groß angezeigt, ohne die originalen Zeichen zu ersetzen. F6 schaltet die Szenenliste, F11 den Fokusmodus. Browser können Funktionstasten abfangen, deshalb bleiben Menübefehle vorhanden. Fett und Kursiv verwenden Strg+B/I. Zoom ändert keine Dokumentgeometrie.
