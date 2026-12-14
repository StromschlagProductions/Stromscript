# Gemeinsame Schreibregeln · Praxistest 0.4

Die reguläre Auswahl ist Szene, Atmo, SFX, Musik, Regiehinweis, Rolle, Spielanweisung und Dialog. Strg+1 bis Strg+8 folgen dieser Reihenfolge. Alte IDs bleiben erhalten, Regiehinweis erhält ID 10. Handlung, Übergang und Notiz sind weiterhin als Altbestand bearbeitbar.

Enter am Absatzende führt Szene → Atmo, Atmo/SFX/Musik/Regiehinweis → Rolle, Rolle/Spielanweisung → Dialog, Dialog → Rolle. Ein leeres Element wechselt mit Enter in denselben Folgetyp, ohne einen zusätzlichen Absatz anzulegen. Innerhalb von Text teilt Enter unter Beibehaltung des Typs. Eine Auswahl wird zuerst ersetzt. Umschalt+Enter fügt einen weichen Umbruch ein.

Tab nach geschriebener Rolle oder Spielanweisung erzeugt Spielanweisung beziehungsweise Dialog. Nach geschriebenem Dialog entsteht am Ende dieses Absatzes ein neues SFX-Element. Der geschriebene Text wird nicht umformatiert. Umschalt+Tab im geschriebenen Dialog erzeugt einen neuen Rollenabsatz am Absatzende. Leere Folgeabsätze nach Dialog wechseln SFX → Atmo → Musik → Regiehinweis → Szene → Rolle. Nach Szene gilt Atmo → SFX → Musik → Regiehinweis → Rolle. Umschalt+Tab folgt dem jeweiligen Zyklus rückwärts. Markierte Texte werden mit Tab nicht verändert. Diese Regeln sind ausdrücklich eine Praxistest-Version.

Rollenvorschläge bevorzugen den vorherigen Gesprächspartner. Pfeile wählen, Escape verwirft und Tab übernimmt einen Präfix. Enter übernimmt im leeren Rollenfeld den vorgeschlagenen Namen und beginnt den Dialog. Ein getippter Präfix bleibt bei Enter als eigener Name erhalten. Manuelle Rollen stehen sofort für Vorschläge bereit. Namen werden groß angezeigt, ohne Originalschreibweise oder UUIDs zu ersetzen.

Seiten- und Fortsetzungsmarken im Web sind abgeleitete Editor-Dekorationen. Sie erzeugen keine Absätze, Takes oder Undo-Schritte. Ein Ansichtswechsel verändert keine semantischen Textdaten. F6 schaltet den Navigator, F11 den Fokusmodus. Browser können Strg+Tab und Funktionstasten abfangen, deshalb bleiben anklickbare Register und Menübefehle vorhanden.

## Ergänzungen 0.4.1

Web-Hauptmenüs sind gegenseitig ausschließend. Überfahren wechselt bei geöffnetem Menü zum Nachbarn. Escape, Außenklick und Auswahl schließen sie; ein Außenklick wird nicht abgefangen. Ein eigenes Kontextmenü bietet nur verfügbare Schreibfunktionen.

Die Vorschlagsliste steht direkt am Cursor. Szenen bieten INT., EXT., INT./EXT., vorhandene Überschriften/Schauplätze und bekannte beziehungsweise bereits verwendete Zeitangaben. Rollen verwenden weiterhin Register und Gesprächspartnerfolge. Tab übernimmt zuerst einen sichtbaren Vorschlag. Pfeile wählen, Escape verwirft, Strg+Leertaste öffnet erneut.

Strg+C kopiert ausgewählte native Elemente einschließlich Fett/Kursiv/Unterstreichen, Strg+V fügt intelligent ein. Native Elemente haben Vorrang, danach HTML-Struktur und Textauszeichnung, Fountain und erkennbare Hörspielzeilen. Nicht erkannte Inhalte behalten das aktuelle Format. Eindeutige Rollenfolgen und Effektpräfixe benötigen keine Fountain-Syntax. Ein Einfügen bildet einen Undo-Schritt. Importierte Dateien öffnen ein neues Dokument; der ursprüngliche Dateipfad ist kein Speicherziel.

Strg+Umschalt+C kopiert Fountain, Strg+Umschalt+V fügt Fountain ein. Strg+Alt+V fügt ohne Strukturerkennung im aktuellen Absatzformat ein. Die fortlaufende Ansicht verwendet deshalb nun Strg+Alt+A. Im Web stehen Menü- und Kontextmenüeinträge zusätzlich zu den Tastenkürzeln bereit. Bei verweigertem Clipboard-API-Zugriff erscheint ein Textfeld für den bewussten manuellen Transfer; normales Strg+V verwendet direkt das Paste-Ereignis des Browsers.

B/I/U und Strg+B/I/U bearbeiten Textauszeichnungen. Die automatische Unterstreichung einer Szenenüberschrift bleibt eine Darstellungseigenschaft und wird nicht als manuell gesetzte Unterstreichung gespeichert.

Der Besetzungskasten ist eine abgeleitete Dekoration mit weißem Hintergrund, dünnem rechteckigem Rahmen und blauer Beschriftung. Die Sprechrollen stehen linksbündig und umbrechen in Courier Prime 12 pt. Er erzeugt keine Absätze, Takes oder kopierten Zwischenablagetexte. Editor und PDF reservieren seine Höhe. Ausblenden verändert keinen Skriptinhalt.
