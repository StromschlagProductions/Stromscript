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
- Jeder nicht leere Rollenabsatz referenziert eine Rollen-UUID. Der Namensvergleich vereinheitlicht Zwischenräume, NFC und Großschreibung. Unterschiedliche Schreibweisen bleiben im Text erhalten. Eine einzelne Namensänderung zu einem unbekannten Namen legt eine andere Rolle an. Dokumentweites Umbenennen erfolgt über die Rollenverwaltung und erhält die Rollen-UUID.
- Vorschläge, Szenenindex, Drucklayout, Schriftpfade und Statistiken sind keine Dateifelder. Ab 0.4.2 bleiben unbekannte Wurzel- und Absatzfelder beim erneuten Speichern erhalten. Frühere Versionen boten diese Zusicherung nicht.

## Fehler und Wiederherstellung

QSaveFile schreibt erst in eine temporäre Datei und ersetzt das Ziel bei erfolgreichem Commit. Kein direktes Überschreiben als Rückfall. Beim Öffnen validiert der Leser Format, Version, Typen, IDs, Referenzen und Textläufe vor dem Austausch des Dokuments.

Alle 30 Sekunden schreibt das Programm geänderte Dokumente unter einer eigenen UUID in den lokalen Anwendungsdatenordner Stromschlag Productions/Stromscript/Sicherungen. Ein reguläres Speichern oder bewusstes Verwerfen entfernt die zugehörige laufende Sicherung. Bei einem Abbruch bleibt die Kopie erhalten. Beim nächsten Start kann die jüngste Kopie geladen werden. Weitere Kopien sind über Datei → Sicherung öffnen erreichbar. Wiederhergestellte Inhalte unter neuem Namen sichern und alte Kopien nach Prüfung manuell entfernen. Eine frühere Absturzkopie kann bis dahin erneut angeboten werden. Die Sicherungen sind lokaler Klartext und enthalten keine Versionshistorie.

## Erweiterung in 0.2 DEV

Optionales Wurzelfeld speakers ist ein JSON-Objekt aus Rollen-UUID und Sprechername. Bestehende Version-1-Dateien ohne dieses Feld bleiben lesbar. Ein Sprechername darf mehreren Rollen zugeordnet sein. Keine private Zuordnung ist im öffentlichen Beispiel enthalten.

0.2 bewahrt alle zehn ursprünglichen Elementtypen. Neue Dokumente bieten nur die ersten acht im normalen Schreibworkflow. Die sichtbare Großschreibung ersetzt nicht den gespeicherten Originaltext. Ein Profilwechsel verändert keine Textläufe oder IDs. Die alten 0.1-Programme verwerfen beim erneuten Speichern ihnen unbekannte Zusatzfelder, darunter speakers. Für zugeordnete Dokumente daher 0.2 verwenden.

## Kompatibilitätspräzisierung 0.3

Format und Element-IDs bleiben Version 1. Handlung, Übergang und Notiz werden nicht konvertiert. In der regulären Auswahl stehen sie nicht, am Cursor werden sie als Altbestand angezeigt.

Vorhandene Dateien können mehrere Namensvarianten derselben Rollen-UUID enthalten. Solche Aliasse werden beim Laden und Speichern erhalten. Ebenso bleiben ältere getrennte ß-/ss-Rollen mit unterschiedlichen UUIDs erhalten. Die gemeinsame Referenz shared/fixtures/legacy-roles-v1.json wird in Qt und Web verlustfrei eingelesen und wieder ausgegeben. Die reine Anzeige-Großschreibung verändert keine Zeichen oder IDs. Neue Rollenvorschläge übernehmen die bekannte Originalschreibweise.

## Erweiterung 0.4 · Version 2

Leser akzeptieren Version 1 und 2. Die IDs 0–9 bleiben stabil, Regiehinweis erhält ID 10. ID 4 heißt nun Spielanweisung. Dokumente mit dem neuen Typ oder Projektdaten werden als Version 2 ausgegeben. Ältere Programme sind dafür nicht als Bearbeiter geeignet.

Das optionale Objekt project hält roles (UUID → Name und optionale Rollenmetadaten), people (UUID → Forum-Alias und optionale Angaben), applications (Bewerbungen mit Rollen-/Personenreferenzen), final (finale Personenreferenz pro Rolle), coordination (Status pro Rolle), credits (Aufgaben ohne Dialogrolle), cover (enabled und text/image-items mit Millimetermaßen) und layout. speakers bleibt die interoperable direkte Rollen-/Sprecherzuordnung. Alle Bewerbernotizen sind private Projektdaten. Normale PDF-/Fountain-Ausgaben lesen diese Felder nicht als Skripttext.

Unbekannte Wurzelfelder werden ab 0.4 erhalten. Projektdaten sind private Klartextdaten. Eingebettete Titelbilder sind PNG-/JPEG-Data-URLs. Schriftdateien bleiben ausschließlich lokal. Die Web-Ablage besitzt eigene Dokument-UUIDs, geordnete offene Register, Ansichtszustände und atomare Commit-Marken. Diese Marken sind lokale Konflikterkennung, kein Drive-Sync-Protokoll.

Fountain verwendet erzwungene Szenen mit `.`, Rollen mit `@`, Atmo/SFX/Musik als `!Atmo:`, `!SFX:`, `!Musik:`, übergreifende Hinweise als `!REGIE:` und Spielanweisungen in Klammern. Der Import unterstützt zusätzlich verbreitete INT./EXT.-Überschriften und einfache großgeschriebene Rollennamen. UUIDs und Projektdaten werden nicht in Fountain übertragen. Die konkrete Control-Room-Kompatibilität bleibt zu prüfen.

## Ergänzung 0.4.1

Textläufe dürfen zusätzlich eine vierte boolesche Position für Unterstreichen besitzen: `[Text, fett, kursiv, unterstrichen]`. Leser nehmen die bisherigen Tripel unverändert an. Der Schreiber ergänzt die vierte Position nur für tatsächlich unterstrichene Textläufe und setzt dafür Version 2. Alte 0.4-Programme mit ausschließlich dreiteiligen Textläufen sind für diese erweiterten Dokumente nicht als Bearbeiter geeignet.

Importe erhalten eigene Absatz-, Rollen- und Projekt-UUIDs. Native Dokument-/Entwurfs-UUIDs werden nicht als Projektidentität verwendet. Das optionale Wurzelfeld sourceImport bewahrt das originale XML und bei Fade In den vollständigen ursprünglichen ZIP-Container als Base64. Unbekannte Stilzuordnungen und Hinweise stehen daneben. Diese Daten sind private Projektbestandteile; normale Skript-PDFs, Zwischenablagekopien und Fountain geben sie nicht aus. Das ist keine Zusicherung eines Rückexports nach Fade In oder Final Draft.

Fade-In-Stilreferenzen werden gegen die Definitionen im jeweiligen Dokument aufgelöst. Explizite id/index/builtin_index und Namen haben Vorrang vor der Position in der Definitionstabelle. Es gibt keine globale numerische 6-/7-Zuordnung. Action/Transition beziehungsweise unbekannte Elemente werden nur bei eindeutigen Atmo-/SFX-/Musik-/Regiepräfixen umgeordnet; sonst bleiben sie erhalten oder als unzugeordnete Handlung mit Quelldaten zugänglich.

Importgrenzen: 20 MB Quelldatei und 20 MB document.xml, Projektdateien mit aufbewahrten Importquellen bis 80 MB. Verschlüsselte Archive und mehrteilige beziehungsweise ZIP64-Container sind im nativen Import nicht unterstützt. Beschädigtes ZIP/XML ersetzt kein geöffnetes Dokument. DTD/Entity-Deklarationen werden abgewiesen. Fade In wird gelesen, nie überschrieben. In PDF und Fountain gehen ausschließlich Skriptinhalt und freigegebene Projektionen ein.


## Ergänzung 0.4.2

Formatversion 2 bleibt unverändert. Optionales `project.roleOrder` ist eine Liste von Rollen-UUIDs für die individuelle Verwaltungsreihenfolge; fehlende gültige Rollen werden alphabetisch ergänzt. Die Skriptreihenfolge wird davon nicht verändert. `project.credits[].personId` referenziert dieselbe Person wie `project.final[roleId]`. Alte direkte Sprecher- und Credit-Namen werden bei Verwendung der Verwaltung auf gemeinsame Personen aufgelöst; die lesbaren Namensfelder bleiben kompatibel erhalten.

Unbekannte Absatzfelder werden zusätzlich zu unbekannten Wurzel- und Projektfeldern aufbewahrt. Bei Szenenverschiebungen wandern sie mit den unveränderten Absatz-UUIDs. Neue, aus geteilten Absätzen erzeugte Elemente übernehmen keine unbekannten Identitätsfelder. Die synthetische Referenz `studio-042.json` prüft solche Felder einschließlich Importinformationen, Titelblatt, Besetzungen und Koordination. Legacy-Rollenfarben werden bewahrt, aber nicht mehr gerendert.


## Ergänzung 0.4.3

Die Datei bleibt Version 2. UI-Skalierung ist eine Anwendungseinstellung, kein Skript- oder Drucklayoutfeld. Skriptzoom bleibt ein davon unabhängiger Ansichtswert. Neue Standardfarben stehen in shared/studio.json; explizite projektspezifische Formatfarben in project.layout.colors bleiben erhalten. Web übernimmt diese Farben und speichert eigene Änderungen ebenfalls dort.

Der Fade-In-Importer erkennt eindeutige Atmo-/SFX-/Musik-/Regiepräfixe auch am Anfang weicher Zeilen innerhalb älterer Effekt-, Handlungs- oder Übergangsabsätze. Solche Zeilen beginnen semantisch passende neue Absätze; unmarkierte Folgezeilen bleiben beim vorigen Effekt. Der Trenner an der neuen Absatzgrenze wird zum Absatzwechsel, übrige weiche Umbrüche, Wortlaut, Reihenfolge und Run-Auszeichnungen bleiben erhalten. Gesprochene Dialoge und Rollen werden nicht anhand eines zufälligen Effektworts umklassifiziert. Original-XML und Originalcontainer bleiben in sourceImport erhalten. Synthetischer gemeinsamer Prüffall: import043/multiline.fadein.


Titelblattobjekte behalten ihre bisherigen Millimeterfelder und IDs. Hinzu kommen optionale `name`, `bold`, `italic`, `underline`, `color` und `aspectRatio`. Die Objektfolge definiert die Zeichenreihenfolge. Unbekannte Objekt- und Titelblattfelder bleiben erhalten. Benannte Vorlagen sind lokale Anwendungsvorlagen, keine Pflicht-Projektdaten. Titelblattzoom und Auswahl-/Hilfsrahmen sind keine Druckobjekte. Neue Textgestaltung benötigt 0.4.3 für ihre vollständige Darstellung; ältere Programme können die zusätzlichen Darstellungsfelder ignorieren.


## Ergänzung 0.5

Native Projekte bleiben Version 2. Das optionale Wurzelfeld `documentId` ist die gemeinsame Projekt-UUID. Erst eine bewusste Übernahme nach Drive stellt eine Cloud-Verbindung her. Ein optionales Absatzfeld `alignment` mit `left`, `center`, `right` oder `justify` überschreibt ausschließlich die Textausrichtung innerhalb der unveränderten Profileinzüge. Fehlendes Feld verwendet die Profilausrichtung. Rücksetzen entfernt es; ältere unbekannte Felder bleiben erhalten.

Das Drive-Protokoll verpackt vollständige native Projekte in unveränderliche Revisionen; es ersetzt nicht das lokale Exportformat. Siehe [GOOGLE_DRIVE_05.md](GOOGLE_DRIVE_05.md). Zugangstoken gehören nie in Projektdaten. Lokale Warteschlange und jeweiliger Dokumentstand werden gemeinsam dauerhaft gesichert. Vor der ersten Erweiterung bleibt eine unabhängige Kopie der vorherigen Ablage erhalten. Navigatorbreite, Statusauswahl und UI-Skalierung sind reine Geräteeinstellungen. Die 22 logischen Bildschirmpixel zwischen A4-Seiten (5,82 mm bei 100 % Skriptzoom) gehören weder zur Druckseite noch zur Datei.


Die native lokale Arbeitsablage speichert `driveDocumentId` getrennt vom exportierten Projekt. Eine Projekt-UUID allein aktiviert keine Drive-Verbindung. Nur bewusst übernommene/geöffnete Drive-Sitzungen erhalten diese lokale Zuordnung. Eine erneut als Datei geöffnete Exportkopie bleibt lokal; bei ausdrücklicher neuer Übernahme wird im Kollisionsfall eine neue gemeinsame Identität vergeben.

Drive-Speicherort ist eine Konto-/Ablageeinstellung, kein Skriptfeld. Die lokale Drive-Zuordnung enthält optional `folderId` und einen dauerhaften `folderPlan` mit reservierten Anlage-IDs. Ein neuer Standardort verändert bestehende Zuordnungen nicht. Die app-eigenen Speicherorteinträge besitzen einen eigenen MIME-Typ und werden nicht als Projektrevisionen gelesen. `project.layout.profile`, `cast` und `takePosition` sind die gemeinsamen Profilangaben; `nativeProfile` bewahrt zusätzliche native Geometrie, darf einen bewusst im Web geänderten gemeinsamen Profilnamen jedoch nicht überstimmen.

## Ergänzung 0.6

Das Projektformat bleibt Version 2. Die optionalen booleschen Angaben `project.layout.sceneStartNewPage` (alle Szenen) und `pageBreakBefore` an einem Szenenabsatz (diese Szene) steuern ausdrückliche Umbrüche. Fehlend entspricht aus. Beide Clients erhalten die Felder und unbekannte Daten beim Speichern. Der bisher implizite KADAITCHA-Szenenumbruch ist nun die ausdrückliche Projekteinstellung.

Drive behält den schema-1-Revisionsgraphen als unveränderliche Historie. Die zusätzliche aktuelle Datei unter `Projekte/<Name>.stromscript` enthält das reguläre native Projekt ohne Revisionshülle; App-/Dokument-/Revisionszuordnung der Datei stehen in Drive-Metadaten. Die Umstellung löscht keine alten Versionen. Lokale Zuordnungen ergänzen einen fortsetzbaren `layout06`-Plan mit reservierten Anlage-IDs und bestätigter aktueller Datei. Name, Speicherziel, Quittungsstand und Wiederherstellung bleiben getrennt von exportierten Skriptinhalten. Zugangstoken gehören nie in Projektdateien.

## Korrektur 0.6.1

Keine Formatmigration. Seitenflächen, Umbruchabstände, leere Klammerzeichen und Vorschlagsreihenfolgen bleiben abgeleitete Ansichten. Kontozustand, Menütexte und historische Kontodaten verändern keine Projektidentität, Drive-Zuordnung oder gespeicherte Fassung. Der PDF-Generator und seine Formatgeometrie bleiben unverändert.

## Korrektur 0.6.2

Keine Formatmigration. Bestehende IDs und gespeicherte Fassungen bleiben erhalten. Der bedingte Ersatz einer aktuellen Drive-Datei verwendet das v2-JSON-ETag statt eines vorausgesetzten v3-Antwortheaders. [Vertrag und Wiederaufnahme](DRIVE_CONDITIONAL_062.md).

## Korrektur Fountain und Sprechzusätze (Branch fix/fountain-interop-roles)

Keine Formatmigration, weiterhin Version 2. Neu ist das optionale Feld `project.roleExtensions`: eine Liste ausdrücklich definierter Sprechzusätze aus der Importquelle, etwa die FDX-SmartType-Liste oder `extension`-Einträge einer Fade-In-Datei. Ältere Programme bewahren es als unbekanntes Projektfeld.

**Rollenidentität.** Ein Rollenabsatz speichert weiterhin seinen vollständigen sichtbaren Text, zum Beispiel `IDA (TELEFON)`, und eine Rollen-UUID. Die Zuordnung Name → UUID darf wie bisher mehrere Namensvarianten (Aliasse) für dieselbe UUID enthalten. Neu: Ein noch unbekannter Name, der mit einem bekannten Sprechzusatz endet, erhält die UUID seiner Grundrolle (`IDA`). Umgekehrt übernimmt ein neuer Grundname die UUID vorhandener Zusatzvarianten, wenn diese eindeutig ist. Bekannte Zusätze stehen in `shared/studio.json` unter `roleExtensions` (zum Beispiel V.O., O.S., OFF, CONT'D, FORTS., TELEFON, FUNK, RADIO, FILTER, LAUTSPRECHER, DURCHSAGE, ECHO), ergänzt um `project.roleExtensions`. Der Vergleich ignoriert Groß-/Kleinschreibung, Punkte, Apostrophe und Leerzeichen. Andere Klammern wie `(JUNG)` oder `(ALT)` bleiben Teil des Rollennamens und damit eigene Rollen. Eine Doppeldialogmarke `^` am Ende gehört ebenfalls nicht zur Identität.

**Altbestände.** Bereits gespeicherte Name→UUID-Zuordnungen werden nie neu verteilt. Haben `IDA` und `IDA (TELEFON)` in einer vorhandenen Datei verschiedene UUIDs, bleiben sie getrennte Rollen samt Besetzung und Casting. Ein später neu geschriebener Zusatz wie `IDA (FUNK)` folgt dann der exakt gleichnamigen Grundrolle `IDA`. Gibt es keine Grundrolle, aber mehrere Zusatzvarianten mit verschiedenen UUIDs, ist die Zuordnung mehrdeutig; ein neuer Grundname erhält dann eine eigene UUID. Eine Zusammenführungsfunktion gibt es nicht; dafür bleibt die Rollenverwaltung zuständig.

**Ableitungen.** Takes zählen weiterhin je Rollenabsatz und behalten den sichtbaren Zusatz. Szenenbesetzung, Sprecherwechsel, Rollenbericht, Rollenskript und Besetzungsliste fassen nach Rollen-UUID zusammen. Der Registername einer Rolle ist der erste Auftritt ohne Zusatz, sonst der erste Auftritt. Globales Umbenennen ersetzt nur den Grundnamen; der Zusatz am Auftritt bleibt.

**Fountain-Export.** Rolle, Spielanweisungen und Dialog bilden einen Fountain-Dialogblock ohne Leerzeilen. Weiche Zeilen werden einfache Zeilenumbrüche. Mehrere Dialogabsätze derselben Rolle trennt eine Zeile mit zwei Leerzeichen; sie hält den Fountain-Dialog offen. Fett, kursiv und unterstrichen werden je Zeile als `**`, `*` und `_` ausgezeichnet, da Fountain-Auszeichnungen keine Zeilen überspannen. Zwischen eigenständigen Elementen steht eine Leerzeile. Rollen bleiben mit `@` erzwungen, Szenen mit `.`, Atmo/SFX/Musik/Regiehinweis/Handlung mit `!`.

Unvermeidbare Verluste: Ein leerer Dialogabsatz entfällt. Dialog ohne vorausgehende Rolle lässt sich in Fountain nicht ausdrücken und erscheint als eigener Absatz; andere Programme und der erneute Import lesen ihn als Handlung. Eine Szenenüberschrift mit weichem Umbruch verliert beim Wiedereinlesen den Szenentyp ihrer Folgezeile. UUIDs, Projekt- und Besetzungsdaten gehen wie bisher nicht in Fountain ein.

**Fountain-Import und Einfügen.** Leerzeilen beenden Dialogblöcke. Erkannt werden erzwungene Elemente, Szenenüberschriften mit INT/EXT/EST/I/E nach einer Leerzeile, vollständig großgeschriebene Rollen nach einer Leerzeile mit direkt folgender Zeile (auch mit Zusatz wie `BEN (O.S.)`), Spielanweisungen in Klammern (auch über mehrere Zeilen), zusammenhängende Dialogzeilen als ein Absatz mit weichen Zeilen, Handlung nach dem Dialog und Übergänge auf `TO:` beziehungsweise mit `>`. Großgeschriebene Zeilen innerhalb eines Dialogblocks bleiben Dialog. Abweichend von der reinen Spezifikation beendet eine Zeile mit `Atmo:`, `SFX:`, `Musik:` oder `Regie:` auch ohne Leerzeile einen Dialog. Titelseite, Abschnitte (`#`), Synopsen (`=`), Seitenumbrüche (`===`), Boneyard und Lyrics werden nicht eigens ausgewertet, sondern bleiben als Handlungstext erhalten; zentrierter Text wird Handlung ohne Markierung.

Frühere STROMSCRIPT-Exporte bis 0.6.2 trennten Rolle, Spielanweisung und Dialog durch Leerzeilen. Eine Datei, in der auf eine erzwungene `@`-Rolle nach einer Leerzeile unmarkierter Text folgt, wird deshalb vollständig nach der bisherigen Regel gelesen. Dateien, die beide Schreibweisen mischen, werden insgesamt als Altexport behandelt. In Altexporten war Handlung immer mit `!` markiert; mehrdeutig bleibt nur Dialog ohne Rolle.

Synthetischer gemeinsamer Prüffall: `shared/fixtures/fountain-roles-062.json`.
