# .stromscript · Version 1

Die Datei enthält ein einzelnes kompaktes UTF-8-JSON-Objekt. Ohne eingebettete Ressourcen ermöglicht Klartext die Prüfung mit Standardwerkzeugen und erspart eine ZIP-Abhängigkeit. Ein Container für Bilder oder andere Medien erfordert eine neue, explizit migrierbare Version.

```json
{
  "format": "stromscript",
  "version": 1,
  "blocks": [
    {"id":"bd24e845-9f2d-46c0-a933-fb5042d2b63e","kind":0,"runs":[["MORGEN",false,false]]},
    {"id":"f3410181-3a4b-49df-ae7e-7dc7bed7a704","kind":2,"role":"252e1dad-bbd4-43c0-8187-ceec6773a803","runs":[["IDA",false,false]]},
    {"id":"2d212f54-b969-4b13-bbfa-e0ccbacb3270","kind":3,"runs":[["Heute.",true,false]]}
  ]
}
```

- blocks enthält mindestens einen Absatz in Lesereihenfolge. Jede id ist eine eindeutige UUID. Eine Szenenüberschrift identifiziert ihre Szene durch diese UUID.
- kind ist ein stabiler Index von 0 bis 9 in der Reihenfolge Szene, Handlung, Rolle, Dialog, Sprecher-Regie, Atmosphäre, Geräusch, Musik, Übergang, Notiz. Neue Typen niemals dazwischen einfügen.
- runs enthält Tripel aus Text, fett und kursiv. Leere Listen sind zulässig. U+2028 steht für einen weichen Zeilenwechsel. Absatztrenner stehen außerhalb des Textes.
- Jeder nicht leere Rollenabsatz referenziert eine Rollen-UUID. Der Namensvergleich vereinheitlicht Zwischenräume, NFC und Großschreibung. Unterschiedliche Schreibweisen bleiben im Text erhalten. Eine einzelne Namensänderung zu einem unbekannten Namen legt eine andere Rolle an. Dokumentweites Umbenennen ist eine spätere Operation.
- Vorschläge, Szenenindex, Drucklayout, Schriftpfade und Statistiken sind keine Dateifelder. Unbekannte Zusatzfelder werden beim erneuten Speichern verworfen.

## Fehler und Wiederherstellung

QSaveFile schreibt erst in eine temporäre Datei und ersetzt das Ziel bei erfolgreichem Commit. Kein direktes Überschreiben als Rückfall. Beim Öffnen validiert der Leser Format, Version, Typen, IDs, Referenzen und Textläufe vor dem Austausch des Dokuments.

Alle 30 Sekunden schreibt das Programm geänderte Dokumente unter einer eigenen UUID in den lokalen Anwendungsdatenordner Stromschlag Productions/Stromscript/Sicherungen. Ein reguläres Speichern oder bewusstes Verwerfen entfernt die zugehörige laufende Sicherung. Bei einem Abbruch bleibt die Kopie erhalten. Beim nächsten Start kann die jüngste Kopie geladen werden. Weitere Kopien sind über Datei → Sicherung öffnen erreichbar. Wiederhergestellte Inhalte unter neuem Namen sichern und alte Kopien nach Prüfung manuell entfernen. Eine frühere Absturzkopie kann bis dahin erneut angeboten werden. Die Sicherungen sind lokaler Klartext und enthalten keine Versionshistorie.

## Erweiterung in 0.2 DEV

Optionales Wurzelfeld speakers ist ein JSON-Objekt aus Rollen-UUID und Sprechername. Bestehende Version-1-Dateien ohne dieses Feld bleiben lesbar. Ein Sprechername darf mehreren Rollen zugeordnet sein. Keine private Zuordnung ist im öffentlichen Beispiel enthalten.

0.2 bewahrt alle zehn ursprünglichen Elementtypen. Neue Dokumente bieten nur die ersten acht im normalen Schreibworkflow. Die sichtbare Großschreibung ersetzt nicht den gespeicherten Originaltext. Ein Profilwechsel verändert keine Textläufe oder IDs. Die alten 0.1-Programme verwerfen beim erneuten Speichern ihnen unbekannte Zusatzfelder, darunter speakers. Für zugeordnete Dokumente daher 0.2 verwenden.

## Kompatibilitätspräzisierung 0.3

Format und Element-IDs bleiben Version 1. Handlung, Übergang und Notiz werden nicht konvertiert. In der regulären Auswahl stehen sie nicht, am Cursor werden sie als Altbestand angezeigt.

Vorhandene Dateien können mehrere Namensvarianten derselben Rollen-UUID enthalten. Solche Aliasse werden beim Laden und Speichern erhalten. Ebenso bleiben ältere getrennte ß-/ss-Rollen mit unterschiedlichen UUIDs erhalten. Die gemeinsame Referenz shared/fixtures/legacy-roles-v1.json wird in Qt und Web verlustfrei eingelesen und wieder ausgegeben. Die reine Anzeige-Großschreibung verändert keine Zeichen oder IDs. Neue Rollenvorschläge übernehmen die bekannte Originalschreibweise.
