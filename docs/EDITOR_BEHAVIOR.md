# Schreibregeln

Die Tabelle entspricht rules in src/document.h. Die Reihenfolge definiert Strg+1 bis Strg+8 sowie die Rückwärtsfolge mit Umschalt+Tab.

| Element | Enter am Ende | Tab oder Enter im leeren Absatz |
|---|---|---|
| Szenenüberschrift | Handlung | Handlung |
| Handlung | Rollenname | Rollenname |
| Rollenname | Dialog | Dialog |
| Dialog | Rollenname | Sprecher-Regie |
| Sprecher-Regie | Dialog | Atmosphäre |
| Atmosphäre | Handlung | Geräusch |
| Geräusch | Handlung | Musik |
| Musik | Handlung | Szenenüberschrift |


Enter ersetzt eine Auswahl zuerst. Innerhalb des verbleibenden Textes teilt es den Absatz unter Beibehaltung des Typs. Umschalt+Enter fügt einen weichen Umbruch ein. Tab formatiert den aktuellen oder die ausgewählten Absätze. Für eine Regie nach dem Namen Enter, Tab, Regie schreiben und Enter drücken.

## Rollen

Am Ende einer Rollenzeile sucht das Programm bei Eingabe oder Strg+Leertaste passende Namen. Es priorisiert rückwärts gefundene Rollen der aktuellen Szene und tauscht die ersten beiden verschiedenen Namen für den Wechsel A/B. Anschließend berücksichtigt es weitere Namen und spätere Absätze. Präfixe ignorieren Großschreibung. Die Heuristik kennt keine Sprecherabsichten.

- Pfeile wählen, Escape verwirft, Tab übernimmt den Namen. Enter im leeren Feld mit Vorschlag übernimmt und beginnt den Dialog.
- Bei getipptem Präfix bestätigt Enter genau den geschriebenen Text. Damit bleibt auch eine neue Rolle wie AN vor ANNA möglich.
- Ein Vorschlag ist keine gespeicherte Eingabe. Tippen ersetzt die angebotene Alternative. Undo nimmt eine Übernahme samt Folgeschritt zurück.

F6 schaltet den Navigator, F11 den Fokusmodus. Strg+F sucht, F3 wiederholt. Fett und Kursiv liegen auf Strg+B und Strg+I. Strg+Plus und Strg+Minus verändern den Zoom.

Übergang und Notiz aus alten Dateien bleiben erhalten. Sie stehen nicht in der normalen Auswahl. Szenen und Rollen werden automatisch in Großbuchstaben angezeigt, einschließlich eingefügter Texte. Der originale Text bleibt im Dokument. Zoom vergrößert die gesamte Editoransicht ohne Änderung der Dokumentgeometrie. Strg+Mausrad und die Prozentanzeige sind zusätzliche Zugänge.
