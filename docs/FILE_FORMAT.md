# .stromscript · Version 1

**Aktuelle Präzisierung B33 (21.12.2026):** Rollen-Namensfelder und vollständige Szenenüberschriften werden tatsächlich deutsch groß gespeichert. Die unten erhaltenen historischen Aussagen zur rein sichtbaren Großschrift und unveränderten nativen Namensschreibweise sind für diese Felder durch B33 ersetzt; andere Texte und Import-Originalbelege bleiben unverändert.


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
- Jeder nicht leere Rollenabsatz referenziert eine Rollen-UUID. Der Namensvergleich vereinheitlicht Zwischenräume, NFC und Großschreibung. Unterschiedliche Schreibweisen bleiben im Text erhalten. Eine Änderung zu einem unbekannten anderen Grundnamen legt eine andere Rolle an; bekannte Sprechzusätze und gleiche sichtbare Schreibweisen ändern eine bestehende autoritative UUID nicht. Dokumentweites Umbenennen erfolgt über die Rollenverwaltung und erhält die Rollen-UUID.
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


## Gemeinsamer Speicherweg und Castingaufrufe – Folge-PR #12

Formatversion 2 bleibt unverändert. `documentId` bleibt die gemeinsame Projektidentität. Die frühere manuelle Drive-Übernahme ist nicht mehr der normale Weg: Eine bewusst gewählte Geräteabgleich-Einstellung beim normalen Speichern hinterlegt eine kontoabhängige Freigabeabsicht in der lokalen Arbeitsablage. Eine Projekt-UUID allein oder eine Anmeldung lädt ältere lokale Bestände weiterhin nicht ungefragt hoch. Datei- und Drivebindung können gleichzeitig dasselbe Projekt referenzieren; ihre Quittungen sind unabhängig. Zugangstoken, Freigabeabsicht und lokale Dateiquittungen gehören nicht in die exportierte Projektdatei.

Optionales `project.castingText` enthält `intro`, `genre`, `duration`, `production`, `editing`, `conditions`, `contact`, `deadline`, `coverUrl`, ausgewählte `roleIds`/`takeIds` und vollständig bearbeitete `drafts` nach `bbcode`/`html`/`text`. Es verwendet vorhandene Rollen-/Absatz-IDs. Diese Angaben und Entwürfe sind Projektdaten; nur der bewusst erzeugte Aufruf wird kopiert/exportiert. Private Bewerbernotizen und Personenangaben werden nicht automatisch in öffentliche Castingtexte übernommen. Unbekannte Projektdaten bleiben erhalten.

Die lokale native Dateiquittung verwendet einen begrenzten SHA-256-Hash des bestätigten kanonischen Schreibauftrags. Sie enthält keine zweite vollständige Dokumentkopie. Der Hash ersetzt weder die Datei-CAS-Version noch die unveränderlichen Drive-Revisionen. Alte Zwischenstandsquittungen mit vollständiger Signatur werden lokal einmalig auf den Hash umgestellt.

## B21 · Importnormalisierung vom 17.12.2026

Die ausdrückliche neue Importvorgabe ersetzt für nachweislich importierte Rollen
und Szenen die frühere reine Anzeige-Großschreibung: Textläufe der Typen 0/2 und
Namen in `project.roles` werden deutsch großgeschrieben. UUIDs und Run-Markierungen,
Sprechzusätze, Casting, Personen, freie Texte und unbekannte Daten bleiben erhalten.
Verschiedene bestehende Rollen-UUIDs dürfen denselben sichtbaren Namen besitzen,
etwa nach `Groß`/`Gross` → `GROSS`. Ein Name ist kein eindeutiger Identitätsschlüssel.
Der bisherige Dateiversionswert bleibt erhalten; keine neue Pflichtangabe.

Dateiimporte aus Fade In/FDX/Fountain/Text bewahren `sourceImport`. Der einmalige
Altübergang beim Installieren eines noch unmarkierten Importzustands korrigiert
Text und Register in einem Undo-Schritt. `sourceImport.stromscriptUppercaseV1`
bewahrt ursprüngliche betroffene Textläufe/Registerbezeichnungen; ein schon
vorhandenes unbekanntes Feld dieses Namens wird nicht ersetzt. Eine vollständig
geprüfte, nicht leere Quittung des früheren Produzenten gilt bereits als erledigt:
späterer Autorentext in einem solchen fortgeschriebenen Projekt bleibt erhalten.
Original-XML/-Container bleiben unverändert.

Ab Audit33 A trägt auch ein bereits vollständig großgeschriebener Import automatisch
`sourceImport.stromscriptImportUppercase` mit `schema: "stromscript/import-uppercase"`,
`version: 1`, `state: "complete"`, dem passenden `format` und `basis`
(`import`, `legacy` oder `legacy-receipt`). Nur eine gültige passende Kennung
beendet den Übergang. Belegte fremde/ungültige gleichnamige Felder bleiben erhalten;
die eigene Kennung verwendet dann den ersten freien Zusatz `$1`, `$2`, … .
Bei Altimporten liegt diese Kennung außerhalb des rückgängig machbaren Textschritts:
Undo ist eine bewusste Textentscheidung und löst beim Wiederöffnen keine neue
Korrektur aus. Nach Abschluss erfolgt kein neuer Undo-/Änderungsschritt.

Für mehrdeutige Rollenbearbeitung kann ein Absatz automatisch ein optionales
`stromscriptRoleEditV1` enthalten: `schema: "stromscript/role-edit"`, `version: 1`,
`paragraph` (genau diese Absatz-UUID), `role` (zuvor beobachtete Rollen-UUID) und
`key` (damaliger normalisierter Text). Diese begrenzte Bearbeitungsherkunft macht
Rückkehr zur ursprünglichen sichtbaren Grundrolle auch nach Neustart eindeutig.
Sie enthält keine aus Labels erratene historische Zuordnung. Rückkehr entfernt
sie; ausdrückliches globales Umbenennen bereinigt betroffene Herkunft im selben
Undo-Schritt. Unbekannte belegte Felder bleiben auch hier über freie `$n`-Slots
erhalten. Native Absatzkopien übernehmen eine im Zieldokument bekannte Rollen-UUID,
aber erhalten eine neue Absatz-UUID; fremde/unbekannte Rollen-UUIDs werden nicht
blind angebunden. Ein Namensschlüssel hält sämtliche Kandidaten, nicht einen
beliebigen Gewinner. Diese optionalen Felder verlangen keine Autorenangaben.
Ein nativer Autorenbestand ohne nachweisbare Importherkunft wird nicht pauschal
umgeschrieben. Externe Quelldateien und historische Fassungen werden nicht verändert.

Eindeutige einheitliche XML-Formatfarben werden als vorhandene
`project.layout.colors` übernommen. Rollen bleiben schwarz/fett. Uneinheitliche
Text-/Absatzfarben werden nicht als pauschale Farbe über andere Absätze gelegt;
sie bleiben mit Warnung in der Originalquelle. Vorhandene explizite Projektfarben
werden bei der Namenskorrektur nicht ersetzt.

## Story Forge · Ideenliste (I23) vom 18.12.2026

Das Format bleibt Version 2. Optionales `project.ideas` ist eine geordnete Liste von Einträgen `{ "id": UUID, "text": string }`. `text` enthält Zeilenumbrüche innerhalb eines Eintrags als `\n`. Die UUID bleibt beim Bearbeiten und Verschieben erhalten; kopierte Einträge erhalten eine neue. Zusätzliche unbekannte Felder eines Eintrags und unbekannte Projektfelder bleiben erhalten. Eine leere Liste wird nicht gespeichert; ältere Dateien ohne `ideas` öffnen unverändert. Die Ideenliste gehört zum Skriptdokument (eine Liste pro Dokument, auch bei leerem Skript), wird über dieselben lokalen, Datei-, Drive-, Wiederherstellungs- und Konfliktwege gespeichert und ist kein Skripttext: PDF, Fountain, Sprecher-, Szenen- und Produktionsausgaben lesen sie nicht. Doppelte oder ungültige Kennungen werden beim Öffnen abgewiesen.

## I41 / I45 · unabhängiges Idea Lab und projektgebundene Modellstationen

Idea Lab erweitert das Skriptformat nicht. Sein eigener versionierter IndexedDB-/Drive-Bestand, Mehrfachfassungen, Löschgruppen und Markdown-Commitpunkt sind in [IDEA_LAB_SYNC.md](IDEA_LAB_SYNC.md) festgelegt. Eine Projektübernahme erzeugt durch den vorhandenen Ideeneditor genau einen neuen `project.ideas`-Eintrag mit Titel, zwei Zeilenumbrüchen und vollständigem Text. Kein `plan`, `modelRole` oder `scriptNotes.items` wird dabei angelegt. Sammlungsexport ist lesbarer Text, kein Metadatenbackup.

Die Modellzuordnung eines Projektgedankens verwendet das bestehende optionale `modelRole`: `{model, landmark, name?, modelName?, libraryId?}`. Bestehende Landmark-IDs bleiben unverändert; Phasen verwenden `phase:<stabile Phasen-ID>`. Die Namensfelder sind erhaltene Anzeigen für verwaiste Zuordnungen. Eigene Modellbibliotheken haben eine UUID `libraryId`; gleiche Zeilenkennungen aus fremden Bibliotheken werden nicht umgedeutet. Ein unbekanntes oder entferntes Ziel bleibt als Metadatum erhalten und erhält keine erfundene Modellzeit.

`project.forgePlan.modelLibrary` hält optional `{format:"stromscript.narrative-library", version:1, id:UUID, preferences}`. `preferences` verwendet die vorhandenen Modellwahl-, Sichtbarkeits-, Zeitbasis- und Custom-Schema-Daten. Benutzerdefinierte Modell- und Stationskennungen sowie vollständige Texte gehören damit zur nativen Projektdatei und zu den bestehenden lokalen/Drive-/Konfliktwegen. Alte ausschließlich gerätebezogene `view.narrativeTimeline`-Werte bleiben Lesefallback; ein vorhandener Projektstand hat Vorrang. Änderungen eigener Modelle erhalten verbleibende IDs, neue Zeilen erhalten UUIDs. Unbekannte Felder werden erhalten; zukünftige Bibliotheksformate werden nicht schreibend zu Version 1 gemacht.

Modellzuordnung samt erforderlicher Bibliotheksaufnahme bildet einen Schritt in der vorhandenen Ideen-History. `plan.at`, `forgePlan.targetSeconds`, Kategorie, Herkunft und `scriptNotes.items[].position` bleiben unabhängig. Die ungefähre Modellzeit ist nur Projektion aus vorhandener relativer Modellposition und gültiger Zeitbasis; kein zusätzlicher Minutenwert wird gespeichert. PDF, Fountain und Produktionsdaten erhalten weder Modellstationen noch Idea-Lab-Inhalte.



## I02 · persönliches Wörterbuch (Web-Prüfbranch 20.12.2026)

Das Skriptformat, seine Versionen, Dokument-/Absatz-/Rollen-IDs und vorhandenen Speicher-/Importverträge ändern sich nicht. Prüfbefunde sind Editor-Dekorationen und werden weder als Runs/Marks noch als Autorenfelder gespeichert. Persönliche Wörter, Löschstände, lokale Tabbenachrichtigungen und Konto-/Ordnerbindung liegen in einem eigenen IndexedDB-Anwendungseintrag. Keine automatische Ausgabe in Projektdatei, Fountain, PDF oder Produktionsunterlagen.

Der explizite Wörterbuchexport verwendet `stromscript/personal-words`, Version 1; der private projektunabhängige Drive-Sidecar `stromscript/personal-dictionary`, Version 1, mit versionierten Änderungen einschließlich Tombstones. Beide sind **keine Skriptformaterweiterung**. Vollständiger Speicher-/Merge-/Fehlervertrag: [RECHTSCHREIBUNG.md](RECHTSCHREIBUNG.md).

## I03 / I23 / I24 · manuelle Ideenberatung

Das native Skriptformat bleibt Version 2. Optionales `project.ideaConsultation` enthält `format: "stromscript.idea-consultation"`, `version: 1`, `projectId` und `requests`. Jeder Auftrag hat stabile `id`, `version`, `templateVersion`, `feedbackVersion` (je 1), `projectId`, `createdAt`, geordnete `snapshot`-Einträge (`alias`, ursprüngliche `id`, `text`, vollständige `extra`-Metadaten), `task`, `question`, `extent`, `sequence`, `planning`, ausdrücklich gewähltes `model` oder null, tatsächlichen `prompt` und `replies`. Eine Antwort speichert eigene `id`, `receivedAt`, editierbare `source`, vollständige `raw`, `outside`, geprüftes `feedback` und `applied`-Belege je Vorschlags-ID; ausdrücklich gespeicherte identische Rückgaben haben `duplicateOf`.

Ideen behalten IDs und unbekannte zulässige Felder. Herkunft/Anmerkungen liegen in `stromscriptFeedback` mit `format: "stromscript.idea-feedback"`, `version: 1`, `items`; bei fremd belegtem Feld wird ein freier `$n`-Slot benutzt. Belege enthalten Auftrags-/Antwort-/Vorschlagskennung, Quelle, Berater, Art, Text, Begründung und Zeitpunkt/Übernahmeart. Beratung und Übernahmestände sind Teil der Ideenhistorie und desselben Projekt-Speicherwegs. Die autoritativen Ideen-/Beratungsdaten werden bei allgemeinen Metadatenänderungen nicht mit veralteten Dialogentwürfen ersetzt. PDF/Fountain/Produktionsausgaben lesen sie nicht.

Erkannte Version 1 wird vollständig und größenbegrenzt validiert. Ein unbekanntes zukünftiges oder fremdes Beratungsformat bleibt unverändert erhalten; die Beratungsoberfläche überschreibt es nicht. Fremde erlaubte Zusatzfelder in bekannten Projekt-/Beratungsobjekten bleiben erhalten. Der externe Antwortvertrag `stromscript.feedback` Version 1 ist streng und enthält ausschließlich die dokumentierten Felder. Vollständiger Vertrag, gültiges Beispiel und Grenzen: [IDEAS_CONSULTATION.md](IDEAS_CONSULTATION.md).

## I28 · projektbezogene Formatfarben-Presets

Version 2 bleibt unverändert. Die aktive Farbpalette bleibt `project.layout.colors`; optionales `cast` darin überschreibt ausschließlich die Textfarbe der abgeleiteten Szenenbesetzung, sonst gilt der bisherige Standardblauton. Optionales `project.layout.formatColorPreset` nennt `standard`, `monochrome`, `custom1` oder `custom2`; `project.layout.formatColorPresets` enthält `{version: 1, custom1: Farben, custom2: Farben}`. Die zwei Sätze gehören zum Projekt, nicht zu Geräteeinstellungen. Die erste bewusste Presetänderung bewahrt bestehende individuelle Farben einschließlich unbekannter Schlüssel in Custom 1. Unbekannte Layout-/Presetfelder bleiben erhalten. Ältere Leser verwenden weiter die aktive Palette und können die zusätzlichen Verwaltungsfelder ignorieren. Rollenfarben und Hintergrundmarkierungen bleiben getrennt.

B30 ändert weder `project.ideas[].plan.at` noch `project.forgePlan`: Minuten sind eine abgeleitete Anzeige aus dem bestehenden Anteil und gültiger Zeitbasis. Analyse-/Anzeigezustand wird nicht als neuer Minutenwert gespeichert.


## I30 / I32 / B31 · kein neuer Speichervertrag

Formatversion, Absatz-/Rollen-UUIDs und gespeicherte Runs bleiben erhalten. Großschrift bekannter Namen in Atmo/SFX/Musik und bedingte Klangabstände sind Projektionen; sie erzeugen keine gespeicherten Marken oder Migrationsfelder. Native Datei, Fountain und normale Text-/HTML-Zwischenablage enthalten die ursprünglichen Zeichen. PDF/Druck verwenden die sichtbare Großschrift.

Eine bewusst übernommene Rollenliste ergänzt vorhandenes `project.roles` um neue UUIDs mit `name` und die vorhandene Rollenreihenfolge. Bestehende UUIDs und sämtliche Rollen-/Besetzungs-/Projektfelder bleiben erhalten. Der differenzielle Rückweg gehört zum normalen Sitzungsverlauf, nicht zu einem neuen exportierten Verlaufsschema. Namen aus dieser Liste benötigen weder Skript-Takes noch eine zweite Figurenliste. [Vertrag und praktische Grenzen](ROLLENNAMEN_ROLLENLISTE_KLANGABSTAENDE.md).

### I33: private Skriptnotizpositionen

Optional hält `project.scriptNotes` das Format `stromscript.script-notes`, Version 1: `items` enthält je Ideenkennung höchstens `{ideaId, position, done?}`. `position` ist ein unabhängiger UTF-16-Grenzoffset im regulären ProseMirror-Dokument (Summe der Knotengrößen vor der Grenze), keine Absatzkennung und keine Zeit. `null` bedeutet bewusst aus dem Skript entfernt. Normale Texttransaktionen führen den Offset über ihr Mapping mit; gelöschte Nachbarn entfernen keine Platzierung. Im ansonsten leeren Skript ist die kanonische Position 0 vor dem schemaerforderlichen leeren Schreibabsatz. Undo enthält inverse Positionsschritte gemeinsam mit der Textänderung. Der eigentliche Text steht weiterhin ausschließlich in `project.ideas` unter derselben Kennung.

`visible:false` blendet alle Kästen vollständig aus, `showDone:false` nur umgesetzte. Anlegen/Platzieren aktiviert beide Sichtbarkeiten. Unbekannte zulässige Felder am Store und den Platzierungen bleiben erhalten. Bekannte ungültige Daten werden abgelehnt (u.a. doppelte Ideenkennung, negative/nicht ganzzahlige Position); höchstens 5000 Platzierungen und 8 MB Metadaten. Fremde/zukünftige Formate bleiben opak und werden nicht bearbeitet. Keine Notizdaten in Produktionsprojektionen, Spielzeit, Takes oder Besetzung.

## I29 / I35 · reine Geräteoberfläche

Das optionale Start-/Über-Fenster und die Menüordnung erzeugen keine neuen Projekt-/Dateifelder. `stromscript-show-intro` ist eine lokale Geräteeinstellung, außerhalb nativer Projekte, Zwischenablage, Fountain und PDF. Grafiken gehören zum unveränderlichen Programm-/Offlinepaket; die bestehende Warte-/Integritätslogik der PWA bleibt erhalten.


## B33 · gespeicherte Rollen- und Szenennamen

Die deutsche Unicode-Großschreibung gilt für Textläufe der Elementtypen 0/2 und `project.roles[].name`, unabhängig vom Anlageweg. Run-Markierungen, Absatz-/Rollen-UUIDs und weitere Metadaten bleiben erhalten; unterschiedliche UUIDs bleiben auch bei `Groß`/`Gross` → `GROSS` getrennt. Dialoge, Beschreibungen, Ideen und Beratung bleiben Autorentext. Die akustische I30-Projektion ist davon unabhängig.

Ein optionaler Wurzelbeleg `stromscriptNameCase` mit `{schema:"stromscript/name-case",version:1,state:"complete"}` beendet die ausdrückliche einmalige B33-Bestandskorrektur. Fremd belegte gleichnamige Felder bleiben erhalten; verwendet wird der erste freie `$n`-Slot. Der Beleg liegt außerhalb des einmaligen rückgängig machbaren Text-/Registerschritts. Undo stellt den vorherigen Namensbestand wieder her, ohne beim Wiederöffnen eine neue Korrektur auszulösen. Normale neue Eingaben und Anlage-/Änderungsaktionen speichern ihre Namensfelder weiterhin groß. Bereits vorhandene Import-Abschlussbelege, Original-XML/-Container und ursprüngliche Importquittungen werden durch B33 nicht geändert oder erneut ausgeführt.

Auch ältere Import-Historienschritte, die das gesamte native Wurzelobjekt vor diesem Beleg gespeichert haben, dürfen den B33-Abschluss bei Undo/Redo nicht entfernen. Der Historienübergang erhält ausschließlich den gültigen eigenen Abschlussbeleg in einem freien Slot; wiederhergestellte Texte, Rollen-UUIDs, fremde Felder und Originalbelege bleiben dabei unverändert. Ein Dokumentwechsel übernimmt keinen Abschluss aus dem vorherigen Projekt.

Neu erzeugte leere Projekte enthalten ihren Abschlussbeleg bereits im Ausgangsdokument. Sie benötigen keine Bestandskorrektur, keinen zusätzlichen Undo-Schritt und keine Änderungsmarkierung allein aufgrund dieses Belegs.

Die Formatversion bleibt unverändert. Validierung und Serialisierung schreiben keine Namen als Nebenwirkung um; die Korrektur geschieht beim ausdrücklich vorgesehenen Dokumentübergang beziehungsweise in der tatsächlichen Autorenaktion.

### Folgeüberarbeitung: Notizprojektion und bewusste Skriptübernahme

`project.scriptNotes` Version 1 trägt optional `view: "combined" | "script" | "notes"`. Fehlendes `view` übernimmt `visible:false` als `script`, sonst `combined`. `visible` bleibt für ältere Leser konsistent; `showDone` ist der gemeinsame Filter beider Notizprojektionen. Ansichtswechsel ändern weder Blöcke noch IDs/Platzierungen. Reine Notizansicht ist eine kompakte Bildschirmprojektion und keine neue semantische Skriptstruktur.

„Übernehmen als“ kopiert unveränderten Ideentext in reguläre Blöcke der bestehenden Art 3/5/6/7; eingebettete Zeilen werden über bestehende Hardbreaks (`U+2028` im gespeicherten Lauf) erhalten. Dialog erzeugt vorher einen echten Rollenabsatz mit ausdrücklich gewählter bestehender UUID und großem gespeichertem Namen. Die NotesStep im selben Skriptvorgang setzt ausschließlich die Platzierungsablage, bildet übrige Grenzpositionen durch die Einfügung ab und markiert die Quelle als umgesetzt. Quelle/Planung/Herkunft bleiben in der getrennten Ideenablage erhalten. Undo/Redo ändert keine fremden Projektfelder oder späteren Ideentexte.


## I02 / I36 · keine Formaterweiterung

Suchen/Ersetzen und manuelle Formatprüfung ergänzen keine Projekt-, Absatz- oder Textlauf-Felder. Suchbegriff, Ersatz, Kategorien, gesicherte Auswahl und Dekorationen sind flüchtige Werkzeugzustände. Beim Dokumentwechsel werden alte Ergebnisse verworfen. Bloßes Suchen/Prüfen verändert weder die native Ausgabe noch PDF/Druck. Expliziter Ersatz verwendet normale Textläufe und erhält vorhandene IDs, Elementarten, Rollenbeziehungen und unbekannte Daten; Sammelersatz ist eine gemeinsame Autorenhistorienaktion. Lokale Formatregel und erlaubte Absätze: [Bedienhilfe](hilfe/14-suchen-fehler-finden.md).

## Szenenfokus (I40)

Szenenfokus ist ausschließlich Laufzeitzustand je offenem Dokument. Kein neues Formatfeld, keine Szenenkopie und keine gekürzte gespeicherte Blockliste. Lokale Speicherung, Wiederherstellung und Drive sichern weiterhin das vollständige Dokument einschließlich unbekannter Felder. Nach Neuladen/Wiederöffnen ist Szenenfokus aus. Normale PDF-/Produktions-/Fountain-Ausgaben bleiben vollständig; allein ausdrücklich gewählte bestehende Ausgabefilter begrenzen sie.


## I13 / I18 / I34 / I36 · Schriftressource, CAST und Schreibklang

Formatversion und Dokument-/Absatz-/Rollenkennungen bleiben unverändert. Optionales `project.layout.castAlignment` ist `left` oder `right`; fehlend bedeutet links. Es gehört wie `cast` zum vorhandenen Projekt-/Layoutweg einschließlich Undo, Speicherung, Drive, Ausgabe und Übersicht. Abstand und Text der CAST-Zeile sind abgeleitete Layoutdaten, kein Leerabsatz.

Die Bohemian-Originaldatei bleibt außerhalb des Projekts im bisherigen gerätebezogenen Eintrag `stromscript-bohemian-local`. Eine bewusst übertragene private Drive-Ressource besitzt eigene appverwaltete Ordner-/Datei-, Konto- und Elternordnerkennung sowie eine Inhaltsquittung; sie gehört weder zum Revisionsgraphen noch zum Skript. Reservierte Anlage-IDs und Wiederaufnahmezustand liegen lokal konto-/bereichsgebunden. Zugangstoken bleiben ausschließlich in der vorhandenen Sitzung. Persönliche Originaldateien werden nicht mit dem öffentlichen Programm verteilt.

Schreibmaschinensound aktiv/aus und gemeinsame Lautstärke sind Geräteeinstellungen. Audioquellen, Aufnahme-/Testdaten, Fehlerfarbe, Fenstergeometrie und Prüfbefunde gelangen nicht in Projektdatei, Fountain, PDF oder Druck. Fehlernavigation setzt nur einen Cursor; manuelle Textauswahl bleibt eine Autorenaktion. Der endliche Sammelersatz und dessen gemeinsame Undo-Aktion ändern sich nicht.

## 0.7.1 DEV · Projektionen und Titelblattimport

Keine Formatmigration. Stationslabel und berechnete Modellzeit in Forge/Skriptnotizen sind reine Projektionen derselben Modellbibliothek und Idee. Kategorie, plan.at, UUIDs, Herkunft und Skriptposition werden davon nicht geändert. hideCover bleibt dokumentbezogener Geräteansichtszustand und schreibt weder cover.enabled noch PDF-Freigabe.

Fade-In-Titelblätter erhalten ihre XML-Objektreihenfolge. Explizite Maße mit mm/cm/pt/in/px werden in Millimeter umgerechnet (px: 96 pro Zoll), unterstützte Schriftfamilien, Punktgrößen, einfache Ausrichtung und mehrzeiliger Text übernommen. Eindeutige relative/URL-kodierte/backslashhaltige Ressourcenpfade werden gegen begrenzt gelesene PNG/JPEG-Ressourcen aufgelöst. Nicht darstellbare oder fehlende Angaben erhalten konkrete Hinweise und sichere Ersatzdarstellung; XML und vollständiger ursprünglicher Container bleiben unverändert in sourceImport. Keine Zusicherung eines allgemeinen Fade-In-Rückexports oder der persönlichen Originaldatei ohne deren Prüfung.

## 0.7.2 DEV · absatzbasierte Fade-In-Titelblätter

Keine Formatmigration. Titelblattobjekte können zusätzlich `lineHeight` tragen (Zeilenhöhe als Faktor der Punktgröße, zulässig 0,5–4). Fehlt das Feld, gilt unverändert 1,2. Editoranzeige, Titelblatt-Editor und PDF verwenden denselben Wert; ältere Programme bewahren das Feld und zeigen den Text mit 1,2.

`importFile()` liest zuerst nur `document.xml` und danach ausschließlich Archiveinträge, die das Dokument über `src`/`filename`/`file`/`resource` nennt, unabhängig von Dateiendung und Ordner. Unverändert gelten 5 MB je Bild, 32 Bilder, 20 MB zusammen. Ein Eintrag wird nur bei PNG-/JPEG-Signatur und erfolgreicher Dekodierung im Browser verwendet; sonst erscheint der bisherige Hinweis.

Ohne Objektgeometrie berechnet `web/src/title-flow.ts` die Anordnung aus den Quelldaten: Seitenmaß und Ränder (`settings`, Zehntelmillimeter), Zeilenraster (`normal_linesperinch` × Punktgröße/12 × `linespacing`), Leerabsätze, `spacebefore`/`spaceafter` in Zeilen × `element_spacing` (vor dem ersten Absatz der Seite entfallend), `leftindent`/`rightindent`/`firstlineindent`, Ausrichtung sowie über `basestyle` geerbte Angaben. Ein Bildpunkt entspricht bei `scale="1.000"` 0,15 mm; dieser Faktor steht nicht in der Datei, sondern wurde an einer privaten Referenz gemessen. Bilder werden höchstens auf die Satzbreite begrenzt. Unmittelbar folgende gleich gestaltete Absätze bilden einen Textblock. Andere Seitenformate werden relativ auf A4 übertragen und gemeldet. Explizite Geometrie behält ihren bisherigen Weg. Fehlen Seitenangaben, gelten die Ränder der Skriptseite und der Hinweis auf Ersatzmaße.

## 0.7.3 DEV · I46 Aussehen importierter Absätze

Keine Formatmigration, weiterhin Version 2. Optionale Absatzfelder, fehlend gilt das Ausgabeprofil:

- `spaceBefore`: Abstand davor in Skriptzeilen (0–10), `indentLeft`/`indentRight`: zusätzliche Einzüge in Millimetern (0–120), `textColor`: `#RRGGBB`. Sie wirken nur bei Handlung (`kind` 1); ungültige Werte werden ignoriert und nicht verändert. „Profilausrichtung wiederherstellen“ entfernt sie zusammen mit `alignment`. Beim Farbsatz Monochrom wirkt `textColor` nicht. Einzige Auswertung: `web/src/paragraph-layout.ts` für Editor und PDF.
- `pageBreakBefore` gilt jetzt für jeden Absatz, nicht nur für Szenen. Haben alle Szenenüberschriften einer Fade-In-Datei einen Seitenumbruch, setzt der Import stattdessen `project.layout.sceneStartNewPage`.

`sourceImport.notices` enthält die Hinweise des Imports (`text`, höchstens fünf `places`, `more`), `sourceImport.warnings` dieselben als Klartext. `sourceImport.castLines` bewahrt nicht dargestellte eigene CAST-Zeilen (`scene`: Absatzkennung, `text`). Alles davon ist privater Projektbestand und erscheint in keiner Ausgabe.

## V1.0 · B42 Lokale Ablage mit mehreren Fenstern

Kein neues Dateiformat und keine neue Ablagestruktur. Genau ein Fenster hält die Web-Locks-Sperre `stromscript-workspace` und schreibt; andere führen keine Dokumente und schreiben nichts. Der Wechsel läuft über `BroadcastChannel` `stromscript-window` ohne Skriptinhalte: Das schreibende Fenster bestätigt zuerst seine Sicherung und gibt dann die Sperre frei, das andere liest die Ablage neu. Die atomare Prüfung des Ablagestands beim Schreiben (`expected`) bleibt als letzte Sicherung bestehen. Erkennt sie einen fremden Stand, wird die eigene Fassung als angeheftete lokale Sicherung mit dem Grund „Aus gleichzeitig geöffnetem Fenster“ abgelegt. Umsetzung: `web/src/window-owner.ts`, `web/src/workspace.ts`.

## V1.1 · I48 Dialogdoktor

Optional hält `project.dialogDoctor` das Format `stromscript.dialog-doctor`, Version 1: `accepted` ist eine Liste von Kennungen abgehakter Hinweise. Sie bestehen aus Bereich und Bezug: `names:<Rollen-UUID>`, `repeats:<Rollen-UUID oder *>:<Wortfolge in Kleinschreibung>`, `speeches:<Absatz-UUID der Rollenzeile>`, `exposition:<Absatz-UUID der Rollenzeile>`. Hinweise selbst werden nie gespeichert, sondern bei Bedarf neu ermittelt. Unbekannte Kennungen bleiben erhalten; eine andere Version wird weder gelesen noch überschrieben. Setzen und Zurücknehmen sind eigene Undo-Schritte an den Projektdaten. Skriptblöcke, PDF, Fountain und Spielzeit bleiben unberührt. Die Formatversion des Dokuments bleibt unverändert; ältere Programmfassungen bewahren das unbekannte Projektfeld. Die Schwelle für lange Reden ist eine Geräteeinstellung (`stromscript-dialog-doctor-seconds`).

### V1.2 · I49 Sprachduktus

`project.dialogDoctor` (weiterhin Version 1) kann zusätzlich `notes` enthalten: je Rollen-UUID ein Merksatz als Text. Neue Kennungen in `accepted`: `voice:<Absatz-UUID der Rollenzeile>:<Prüfwert des gesprochenen Textes>`; ein umgeschriebener Take gilt dadurch wieder als offen, beim erneuten Abhaken entfällt die alte Kennung. Blindtests werden nicht gespeichert. V1.1 bewahrt `notes` unverändert. Platz und Größe des Fensters sind Geräteeinstellungen (`stromscript-window-dialog-doctor`).

## Dual Dialog (V1.3)

Ein optionales Feld `dual` an zwei Rollenzeilen (`kind` 2) stellt ihre Takes nebeneinander: `{ "pair": "<Kennung>", "column": 1 | 2 }`, beide mit derselben Paarkennung. Das Paar gilt nur, wenn der zweite Take unmittelbar auf den ersten folgt; ein Take ist die Rollenzeile mit den direkt anschließenden Spielanweisungen und Dialogen. Sonst werden beide untereinander dargestellt und die Felder bleiben unverändert erhalten. Reihenfolge, Take-Nummern, Rollen, Text und Spielzeit hängen nicht davon ab. Ältere Programmfassungen bewahren das Feld und zeigen beide Takes untereinander. Einzige Auswertung: `web/src/dual-dialogue/pairs.ts` für Editor, PDF und Fountain (`^` hinter dem zweiten Namen).

„Schreibzeile in der Mitte“ und „Rest abdunkeln“ sind Geräteeinstellungen (`stromscript-writing-center`, `stromscript-writing-dim`) und nie Teil des Projekts. Die Auswahl „Skriptnotizen mitdrucken“ wird nicht gespeichert.

## I13 · Eigene Layoutprofile ab V1.6

`project.layout.profile` kennt zusätzlich `custom1` und `custom2`. Die optionalen Einstellungen stehen unter `project.layout.customLayouts` je Platz mit gleichnamigem Schlüssel. Ohne gespeicherte Werte startet Custom 1 mit Classic, Custom 2 mit Compact. Das alte Profil `hybrid` bleibt lesbar.

`base` ist `classic` oder `compact`. `role`, `dialogLeft`, `width` und `directionLeft` sind Millimeter innerhalb des Satzspiegels. `roleBold`, `bohemian`, `tight` und `manual` sind Wahrheitswerte für Rollengewicht, Szenenschrift, engere Absatzabstände und individuelle Position der Spielanweisung. Ohne `manual` folgt die Spielanweisung dem Dialog. Die Auswahl der Schrift enthält keine Fontdaten. Die Leseansicht begrenzt Maße auf den verfügbaren Raum. Farben, Nummern, Textläufe und Absatzkennungen bleiben eigene Daten. Die Dateiversion bleibt 2.

## V1.7 · Erweiterungen und Projektlisten

Keine Änderung am Projektformat (weiterhin Version 2), keine Änderung an Ideen, forgePlan, scriptNotes oder Drive-Bindungen. Core-Auswahl (`stromscript-core-plugins-v1`) und Listen (`stromscript-project-lists-v1`: Verlauf mit stabilen IDs, separate ausgeblendete Picker-IDs) liegen ausschließlich im Browserprofil. Der Session-/Autosaveweg schreibt keine neuen Verlaufseinträge. Installierte Zusatzmodule und ihre getrennten eigenen Daten verwenden eine eigene IndexedDB; [API-Vertrag](plugins/README.md). Deaktivierung und Deinstallation löschen keine Benutzerdaten.
# V1.8: eigenständige Erweiterungsbibliotheken

Das Skriptformat bleibt unverändert. The Archives 1.0.0 speichert keine Weltbibel im Skript und verwendet keine importierten Dokumentnamen als Identität. Die wiederverwendbare API-2-Ablage `stromscript-plugin-libraries-v1` besitzt getrennte Stores `config`, `spaces`, `records`, `history`, `blobs`, `plans`, nach Plugin/Bibliothek/Speicherbereich qualifizierte Schlüssel und Schema 1. Register enthalten stabile UUIDs, beobachtete Fassungen und Versionsvektoren; Medienreferenzen SHA-256, Bytezahl und MIME-Typ. Originale liegen als rohe ArrayBuffer-Binärwerte mit MIME-Typ im separaten `blobs`-Store; die Lese-API rekonstruiert unveränderte Blobs. Frühere Blob-Datensätze bleiben lesbar. Kein Base64-Medienspeicher in API-1-JSON-Werten. Konto und privater Drive-Root bilden getrennte Bindungen, keine Zugangsdaten.

Die vollständige `.stromarchives`-Sicherung ist ein ZIP mit `archive.json` (`format: stromscript.plugin-library`, `version: 1`) und `media/<sha256>`. Alle Register, Konflikthistorie, Tombstones, Website-Felder und Originale gehören hinein. Vor einer atomaren Vereinigung werden sämtliche Pfade, Größen, Schema, Kennungen und Originalprüfsummen geprüft. Markdown/Obsidian ist ein davon unabhängiger Austauschweg und ersetzt diese verlustfreie Sicherung nicht. [Vollständiger Vertrag](plugins/LIBRARY_API2.md).
