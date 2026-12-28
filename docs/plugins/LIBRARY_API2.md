# Plugin API 2: kontrollierter Bibliotheksarbeitsbereich

Vertrag für STROMSCRIPT V1.8 und The Archives 1.0.0, festgelegt vor der ersten Änderung von Archivdaten. API 1 bleibt unverändert lesbar. Die vorhandene WASM-/Worker-ABI und das Paket aus ausschließlich `manifest.json` und `plugin.wasm` bleiben erhalten. Keine Skript-, HTML-, CSS-, WASI-, DOM-, Netzwerk- oder Credential-Importe für Module.

## Deklaration und Rechte

Ein API-2-Modul kann eine Navigation mit `view: {type:"library", title, library:{id,title}}` anmelden. Der Host stellt dafür einen wiederverwendbaren, kontrollierten Bibliotheksarbeitsbereich bereit. Die Kennungen und Beschriftungen stammen aus dem installierten Modul; der Host schaltet keine eingebaute The-Archives-Sonderfunktion anhand einer bestimmten Plugin-ID frei. Das wirkliche The-Archives-WASM-Paket meldet Navigation, Kontextübernahme und Hilfe an. Seine Version ist 1.0.0, der Hostbereich beginnt bei 1.8.0. Neue Installation bleibt optional.

Zusätzliche explizite Rechte: `library` (eigene Welten, Kategorien, Texte und Wiederherstellung), `library.media` (eigene Binäranhänge), `library.sync` (bewusst aktivierter bestehender privater Drive-Abgleich), `library.capture` (bewusste Kontextkopien), `projects.read` (vom Autor zugeordnete Skripte und belegbare Fundstellen) und `projects.navigate` (bewusster Quellsprung). Sämtliche Rechte werden im Host geprüft und bei Installation verständlich angezeigt. Ein Kontextbeitrag `action:"library.capture"` verweist auf eine Bibliothekskennung desselben Moduls. Keine privilegierten Vorgänge vor erfolgreicher Aktivierung/Validierung. API-1-Plugins, Core-Schalter und ihr eigener bisheriger JSON-Speicher bleiben erhalten.

## Daten und lokale Dauerhaftigkeit

Eigenständige IndexedDB `stromscript-plugin-libraries-v1`, getrennt von Skripten und Installationsdateien. Jeder Schlüssel enthält Plugin-ID, Bibliothekskennung und Speicherbereich. Bereiche sind lokal oder an genau Google-Konto und ausgewählten STROMSCRIPT-Root gebunden. Der erste ausdrücklich bestätigte Drive-Anschluss erhält eine unabhängige lokale Ausgangskopie. Andere Konten/Roots übernehmen keine Texte automatisch. Laufende Ansichten und Schreibaufträge bleiben auf ihren Bereich festgelegt, auch wenn ein anderer Tab einen anderen Bereich auswählt.

Welten, Kategorien, Einträge und Medienbeschreibungen haben eigene stabile UUIDs. Elternreferenzen bilden die veränderbare Hierarchie; Textlinks und Anhänge referenzieren UUIDs, niemals Namen als Identität. Jede bearbeitbare Eigenschaft besitzt einen beobachteten Mehrfachfassungsregister mit Gerätekennung, atomar vergebenem Zähler und Versionsvektor. Kein Zeitstempel entscheidet über Textverlust. Gleichzeitige Änderungen verschiedener Eigenschaften vereinigen sich; konkurrierende Fassungen desselben Textes bleiben vollständig vorhanden und können ausdrücklich geprüft und übernommen werden. Eine Konfliktentscheidung bewahrt die anderen Texte als Fassungen.

Automatische lokale Sicherung bestätigt erst den abgeschlossenen IndexedDB-Commit. Texte, Zähler und betroffene Register werden gemeinsam geschrieben; Medienbeschreibung, Inhaltsreferenz und unveränderte Binärdatei ebenfalls gemeinsam. Große Anhänge liegen als Blobs in einem eigenen Store, nie als Base64 in den begrenzten API-1-JSON-Werten. Ein Speicher-/Quota-/Transaktionsfehler bewahrt den bisherigen Bestand, behält den noch nicht bestätigten Entwurf zur Wiederholung und zeigt keinen Speichererfolg. Die anwendungsweite Schreibwarteschlange überlebt Ansichtswechsel; Deaktivieren wartet auf ihren Abschluss oder meldet den Fehler. Vor Verlassen mit unbestätigten Eingaben warnen.

Löschen ist ein eigener, mitabgeglichener Tombstone. Gruppenlöschungen markieren vorhandene Nachkommen mit derselben Batch-ID in einer Transaktion. Wiederherstellung betrifft ausdrücklich diesen Batch. Ein älteres Offlinegerät belebt gelöschte Inhalte nicht still wieder. Andere konkurrierende Löschungen bleiben wirksam. Bewusstes Verschieben prüft Zyklen; nach konkurrierenden Bewegungen bleiben nicht eindeutig einsortierbare Datensätze zugänglich und werden zur Prüfung angezeigt. Deaktivieren, Deinstallieren und Paketwechsel löschen keine Bibliotheksdaten oder Medien.

## Medien, Lesefassung und private Website-Entwürfe

Binärdaten werden durch Inhaltsprüfsumme identifiziert; Dateiname und Bildunterschrift sind bearbeitbare Metadaten. Bilder werden tatsächlich dekodiert, Proportionen erhalten; Dokumente werden über sichere Blob-Downloads beziehungsweise PDF-Ansichten geöffnet. Keine Ausführung angehängter HTML-/Skriptdateien. Verweise aus Markdown lösen keine automatischen externen Medienabrufe aus. Vorschau verwendet sichere DOM-Knoten, keine ungeprüfte HTML-Ausführung.

Hintergrundtext, Website-Text und deren jeweilige Materialauswahl sind getrennte Register. Website-Entwürfe beginnen leer. Hintergrund, Skriptauszüge, interne Links oder Bilder werden nicht automatisch hineinkopiert. Es gibt keine Homepage-Veröffentlichungsoperation in API 2.

## Optionaler Drive-Abgleich

Nur der Host verwendet vorhandenen OAuth-Client und ausgewählten Speicherort. Module erhalten keine Tokens, freien URLs oder Drive-Dateibindungen. Eigener appverwalteter Bereich pro Bibliothek; Konto, Root, Plugin, Schema und Ressourcenrolle werden über Metadaten und Elternbindung geprüft. Gleichnamige fremde Ordner sind keine eigenen Ressourcen.

Metadaten werden als unveränderliche Commitdateien abgelegt, Medien als getrennte unveränderliche Binärdateien. Inhaltsprüfsummen binden die Bytes; mehrere gültige Kopien desselben Inhalts dürfen gemeinsam zur Wiederherstellung dienen. Es gibt keinen überschriebenen gemeinsamen Textindex und kein Last-Writer-Wins zwischen Geräten. Alle vollständigen Metadatencommits werden über ihre Versionsvektoren vereinigt. Ein Plan mit reservierten Datei-/Ordnerkennungen und eingefrorenem Commit wird vor dem ersten Upload dauerhaft gesichert. Anhänge kommen zuerst, der Metadatencommit zuletzt. Wiederaufnahme und verlorene Uploadantworten lesen dieselben reservierten Kennungen zurück, statt blind neue Dokumente anzulegen.

Ein bestätigter Abgleich verlangt erneutes vollständiges Rücklesen und Integritätsprüfung sowie Abdeckung der aktuellen lokalen Revision. Neuere Eingaben bleiben ausstehend. Fehlende/beschädigte Anhänge behalten ihre Beschreibungen und Verknüpfungen, werden verständlich als nicht verfügbar angezeigt und verhindern eine falsche vollständige Bestätigung. Vorhandene lokale Inhaltskopien ermöglichen sichere Reparatur durch eine neue eigene Inhaltsressource. Unbekannte Formate oder beschädigte Metadaten werden nicht als leerer Bestand ausgelegt. Konto-/Root-/Sitzungswechsel prüfen vor und nach jedem asynchronen Schritt ihre Bindung. Hintergrundarbeit wartet auf Schreibpausen und bleibt bei deaktiviertem Modul aus.

## Sicherung, Austausch und Quellbezüge

Die vollständige Sicherung ist ein versionierter ZIP-Container mit Metadaten, sämtlichen Register-/Konflikt-/Löschständen und Binäranhängen samt Prüfsummen. Kein Token oder privater Zugang gehört hinein. Import prüft Format, Pfade, Größen, Identitäten und sämtliche Inhalte vor einer atomaren Übernahme; bestehende Daten werden vereinigt und nicht still ersetzt. Eine unvollständige Quelle wird nicht als vollständige Sicherung ausgegeben.

Markdown-Austausch ist ein eigener lesbarer Weg mit Welt-/Kategorieordnern, UTF-8-Text, stabilen optionalen Kennungen und zugeordneten Medien. Obsidian-Verweise und Überschriften bleiben nachvollziehbar. Verlustfreie Wiederherstellung wird ausschließlich durch das vollständige Sicherungsformat zugesichert.

Skriptzuordnungen verwenden die vorhandene stabile Host-Projektidentität; gleichnamige beziehungsweise unabhängig importierte Fassungen werden nicht vereinigt. Fundstellen werden aus tatsächlich zugeordneten Quelldaten abgeleitet und nach Projekt/Szene geordnet. Sprechende Rolle, Dialognennung, Anweisung und Klang werden getrennt bezeichnet. Quellsprünge prüfen Projekt-, Absatz- und Textstand frisch. Fehlende Quellen werden angezeigt. Übernahmen aus Skript, Idea Lab oder Forge kopieren nur bewusst gewählte Texte und bewahren die Quelle vollständig.

## Abnahme

Reale IndexedDB-Transaktionen und Blobs, konkurrierende Tabs/Geräte, Speicherfehler, Offlineänderungen, Teilübertragungen/Wiederanlauf, Löschung/Wiederherstellung, fremde Konten/Roots und beschädigte Medien prüfen. Eine synthetische Welt mit Figur, Ort, Gegenstand, Bild/PDF und zwei Skripten durchläuft Installation, Verknüpfung, Umbenennen/Verschieben, alle drei Kontextquellen, Fundstellen/Quellsprung, getrennten Website-Entwurf, Neustart/offline, Sicherung und Deinstallation/Neuinstallation. Erst echte Paket-/Katalog-/öffentliche Installation und tatsächliche Ansichtsaufnahmen gelten als Liefernachweis. Simulierter Drive-Transport ersetzt keine persönliche Google-Zweitgeräteabnahme.
