# Idea Lab – Speicher- und Synchronisierungsvertrag, Version 1

Stand 23.12.2026. Dieser Vertrag wurde vor der ersten Änderung an Produktdaten für I41 festgelegt und im selben Auftrag umgesetzt. Auftrag: B35–B39, I05/I18, I41, I44/I45; ausschließlich Web/PWA. Vollständige Lieferung und öffentliche Nachprüfung mit 0.7.0 DEV: [Liefernachweis](RESULT_IDEA_LAB_MODELLSTATIONEN_WEB.md). Reale persönliche Google-Zweitgeräteabnahme bleibt von der synthetischen Transportqualifikation getrennt.

## Getrennter Bestand und lokale Dauerhaftigkeit

Idea Lab ist kein Skriptprojekt. Die eigene IndexedDB `stromscript-idea-lab-v1` enthält Konfiguration, einen dauerhaften Gerätebezeichner mit transaktional vergebenem Zähler und getrennte Bestände je Google-Konto-ID und gewähltem STROMSCRIPT-Root. Der lokale Anfangsbestand ist eine eigene `local`-Ablage. Keine Texte, Quittungen oder Tokens in Projektdateien; keine Löschung durch Schließen/Löschen eines Skripts. Zugangstoken bleiben ausschließlich in der vorhandenen Google-Sitzung.

Eine Autorenaktion sichert Nutzdaten, Kausalstände und ausstehende Synchronisierung gemeinsam in einer IndexedDB-Transaktion. „Lokal gespeichert“ setzt deren tatsächlichen Abschluss voraus. Bei Fehler bleibt der sichtbare Entwurf erhalten, der vorherige dauerhafte Stand unverändert und die Meldung ausdrücklich unbestätigt. Keine vorherige Skriptablage migrieren. Parallele Tabs verwenden dieselbe transaktionale Ablage; BroadcastChannel/Storage-Ereignisse sind nur Aktualisierungshinweise, keine zweite Datenquelle. Beim Wiederanlauf wird vollständig aus der dauerhaften Ablage gelesen.

Eine Texteingabe schreibt nur die frische Entitätszeile und den Bereichszähler, nicht den gesamten Notizbestand. Die erste Drive-Bindung ergänzt die Zuordnung am bestehenden lokalen Bereich, damit bereits vorgemerkte Eingaben dieselbe Identität behalten. Eine getrennte schreibgeschützte Ausgangskopie wird gemeinsam mit dieser Bindung gesichert.

Jeder offene Tab hält seinen ausgewählten Bereich selbst fest. Die zuletzt dauerhaft gewählte Ansicht ist nur die Startauswahl neuer Tabs; eine Bereichswahl in einem anderen Tab wechselt kein laufendes Textfeld. Während des Schreibens werden Baum-/Bestandsprojektionen kurz gebündelt, die tatsächlichen lokalen Einzeltransaktionen laufen weiter. Der automatische Drive-Abgleich wartet auf eine Schreibpause im Skript und prüft diese auch nach Netzwerkantworten vor dem Entpacken; interne Verschiebung ist kein Speicherfehler und bestätigt keinen neuen entfernten Stand.

Gesicherte Eingabepuffer sind keine zweite maßgebliche Notizfassung. Eine ausdrückliche lokale Verwaltungsaktion verwirft veraltete gesicherte Puffer der tatsächlich ersetzten Fassungen, auch bei inaktiven Zeilen. Noch ungesicherte Eingaben und eigene Sicherungen nach dem gelesenen Transaktionsstand bleiben erhalten; die Prüfung verwendet die eigene dauerhafte Revision jeder Notiz. Auswahl-/Ansichtswechsel geben bereits gesicherte Puffer frei, während fehlgeschlagene oder laufende Eingaben beim Dienst bleiben.

Ohne Verbindung bleibt der zuletzt benutzte Bestand lokal editierbar. Der erste ausdrücklich gewählte bestehende Drive-Speicherort darf den noch ungebundenen Anfangsbestand übernehmen; die lokale Ausgangskopie bleibt erhalten. Ein späterer Konto-/Rootwechsel übernimmt keine Texte aus dem bisherigen gebundenen Bestand: der neue Bereich erhält seinen eigenen Bestand. Frühere lokale Bestände bleiben über einen klar beschrifteten Bestandszugang erreichbar. Keine automatische Querveröffentlichung zwischen Konten oder Speicherbereichen. Jede asynchrone Operation prüft die eingefrorene Konto-/Root-/Sitzungsgeneration vor und nach I/O; späte Antworten dürfen den neuen Bestand nicht verändern.

## Datenmodell und konkurrierende Änderungen

Format `stromscript.idea-lab`, Version 1. Sammlungen und Notizen haben stabile UUIDs; Titel und Dateinamen sind keine Identitäten. Notizwerte enthalten Titel, vollständigen Text mit Absätzen, Sammlungs-ID, Reihenfolge und Lösch-/Wiederherstellungsangaben. Sammlungswerte enthalten Titel, Reihenfolge und Löschstand. Die sichtbare Reihenfolge wird durch numerischen Rang und stabile ID bei Gleichstand bestimmt; eine erforderliche Neunummerierung ist eine gemeinsame lokale Aktion und ändert keinen Text.

Jede Entität ist ein beobachteter Mehrfachwert: `clock` hält je Gerät den höchsten bekannten Zähler, `values` die noch gültigen Fassungen mit eindeutigem Punkt `(deviceId, counter)` und vollständigem Wert. Zählervergabe und Änderung sind lokal atomar, auch bei mehreren Tabs. Zusammenführen ist kommutativ, assoziativ und idempotent: gemeinsame Punkte bleiben, ein nur einseitig vorhandener Punkt bleibt genau dann, wenn der andere Kausalstand ihn noch nicht kennt. Es gibt keinen Uhrzeit- oder Dateinamenvergleich als Textgewinner.

Eine Bearbeitung ersetzt ausschließlich die tatsächlich als Basis gewählte Fassung. Zwischenzeitlich entstandene andere Fassungen bleiben als Konflikt erhalten. Das Textfeld darf beim Schreiben nicht durch einen fremden Tab/Download ersetzt werden. Die Auswahl der sichtbaren Hauptfassung ist deterministisch; abweichende vollständige Texte/Titel/Zuordnungen sind über „Konfliktfassungen“ ausdrücklich erreichbar. Eine bewusste Auflösung vereinigt die beobachteten Kausalstände und bewahrt die nicht gewählten Inhalte als nachvollziehbare Konfliktkopien; keine stille Verlusterklärung. Unbekannte/future Formate werden unangetastet erhalten und nicht schreibend als Version 1 behandelt. Grenzen/Typen/IDs und Referenzen werden vor Austausch eines Bestands geprüft.

## Papierkorb

Löschen erzeugt einen ausdrücklichen Löschwert. Solange eine ungelöste konkurrierende Löschfassung besteht, bleibt die Entität im Papierkorb: eine alte Offlinebearbeitung darf sie nicht wieder sichtbar machen. Der Text der gelöschten Fassung und weitere konkurrierende Texte bleiben vollständig erhalten.

Sammlungslöschung versieht die Sammlung und ihre aktuell enthaltenen aktiven Notizen gemeinsam mit einer Löschgruppen-ID. Der Hinweis nennt den betroffenen Inhalt. Wiederherstellen der Sammlung stellt diese Gruppe gemeinsam her; zuvor unabhängig gelöschte Notizen bleiben gelöscht. Eine gleichzeitig offline angelegte Notiz unter einer gelöschten Sammlung bleibt durch den Eltern-Löschstand verborgen und wird erst bei ausdrücklicher Wiederherstellung dieser Sammlung erreichbar. Konkurrierende Verschiebungen/Änderungen werden nicht als stilles Wiederherstellen behandelt. Keine automatische endgültige Leerung und keine automatische Entfernung von Konflikttexten.

## Drive-Dateien und Commitpunkt

Der bestehende Drive-Client, Kontozugang und gewählte STROMSCRIPT-Speicherort werden verwendet. Die App legt darunter ihren eigenen Ordner **Idea Lab** an; keine manuell anzulegenden Dateien oder zusätzlichen Freigaben. App-/Schema-/Konto-/Root-/Rollenmerkmale kennzeichnen Ordner, Textdateien und Verwaltungsdateien. Gleichzeitige Ordneranlage darf zu vorübergehenden doppelten app-eigenen Ordnern führen; der Leser entdeckt und vereinigt sämtliche passenden Ordner desselben Konto-/Rootbereichs. Fremde gleichnamige Ordner werden nicht übernommen.

Notizfassungen liegen als unveränderliche UTF-8-`.md`-Dateien vor: eine Titelüberschrift und der vollständige unverändert erhaltene Text. Eine versionierte Indexdatei je Gerät enthält Sammlungen, Kausalstände, Fassungskennungen, Titel/Zuordnung/Reihenfolge/Papierkorb und Referenzen auf die passenden Markdown-Dateien (Drive-ID, Bytezahl, SHA-256). Reiner Titelvergleich oder Dateireihenfolge ersetzt keine Referenz. Texte gehören nicht als zweite abweichende Fassung in den Index.

Für einen Abgleich gilt:

1. Lokalen Stand dauerhaft sichern. Alle passenden Geräteindizes lesen und die referenzierten Textdateien vollständig nachladen und prüfen. Nur vollständige gültige Bestände zusammenführen; Fehler ersetzen keine lokalen Texte.
2. Einen unveränderlichen Übertragungsstand und erforderliche reservierte Drive-IDs/Uploadpläne lokal dauerhaft vormerken. Gleichzeitige lokale Eingaben bleiben davon getrennt und weiterhin ausstehend.
3. Neue Markdown-Dateien zuerst vollständig schreiben und rücklesen. Bereits bestätigte unveränderte Textreferenzen wiederverwenden. Vorhandene reservierte IDs bei verlorener Antwort prüfen, statt neue Kopien anzulegen.
4. Erst danach den vollständigen Geräteindex atomar schreiben. Er ist der Commitpunkt für den Mehrdateistand. Der Ersatz verwendet den echten v2-JSON-ETag mit `If-Match`; bei Konflikt neu lesen/vereinigen und begrenzt erneut versuchen. Mehrere Tabs dürfen keine ältere Indexfassung nach einer neueren unbemerkt bestätigen.
5. Index und seine referenzierten Bytes rücklesen/prüfen. Andere Geräteindizes erneut berücksichtigen. Erst jetzt den tatsächlich bestätigten Stand lokal quittieren. Neue lokale Änderungen während der Übertragung behalten ihre ausstehende Kennzeichnung. Teilübertragungen oder verwaiste, noch nicht referenzierte Markdown-Dateien sind kein vollständiger Speichererfolg.

Pro Gerät ist nur ein sicher ersetzbarer Index erforderlich; parallele Geräte erhalten eigene Indizes und dieselben zusammenführbaren Daten. Netzwerkabbruch, verlorene Antwort und Wiederanlauf verwenden die dauerhaft vorgemerkten IDs. Web Locks können unnötige Parallelübertragung vermeiden, sind jedoch keine Voraussetzung für Datensicherheit; transaktionale ID-Vormerkung und bedingtes Schreiben bleiben verbindlich. Automatischer Abgleich nach lokaler Sicherung, Wiederverbindung/Fokus und periodisch; Netzwerkfehler führen zu ausstehendem Status mit begrenztem Rückversuch, nicht zu Textverlust oder Daueranfragen. Trennen erhält alle lokalen Daten.

Beschädigte, fehlende, fremd geänderte oder zukünftig versionierte Dateien bestätigen keinen Erfolg. Die ursprünglichen lokalen und entfernten Ressourcen werden nicht gelöscht oder durch leere Werte repariert. Eine lesbare Markdown-Datei ist keine Zusicherung einer automatischen externen Markdown-Rundreise.

## Projektübernahme und Sammlungsexport

„In Projekt übernehmen …“ benötigt ein bewusst gewähltes Ziel oder neues Projekt. Die Quelle bleibt unverändert. Titel und vollständiger Text mit Absätzen werden zu genau einem Eintrag im vorhandenen gemeinsamen Projektideenpool, mit neuer eigener Ideen-ID; keine Zeit-/Modell-/Skriptplatzierung. Zielidentität und Bearbeitungszustand werden beim Abschluss erneut geprüft. Abbruch verändert weder Quelle noch Ziel. Die Übernahme nutzt denselben Projekt-/Ideen-Speicher- und Undo-Weg wie bestehende bewusste Ideenaktionen.

Sammlungsexport `.md`/`.txt` liest aktive Notizen in sichtbarer Reihenfolge mit Sammlungstitel, allen Notiztiteln und vollständigen Texten. Er verändert den Bestand nicht. Diese Textausgabe ist keine vollständige Wiederherstellung von IDs, Kausalständen, Sammlungszuordnung oder Papierkorb.

## Verbindliche Nachweise

Reine Modelltests sichern Zusammenführung in beliebiger Reihenfolge, Wiederholung, konkurrierende Texte/Metadaten, gelöschte Offlinebestände, Sammlungsgruppe/Wiederherstellung und Unabhängigkeit von Wandzeit. Browserprüfungen in Chromium/WebKit sichern wirkliche IndexedDB-Neustarts, Speicherfehler, parallele Tabs, Offlineeingabe, Sortieren/Verschieben/Duplizieren, Kontextmenü-/Tastatur-/Touchwege, Projektkopie und UTF-8-Export. Ein simulierter Drive-Transport prüft Teilübertragung, verlorene Antwort, ETag-Konflikt, zwei Geräte, Generations-/Kontenwechsel, fehlende Dateien und tatsächliches Rücklesen vor Bestätigung. Echte Google-Konto-/Zweitgerätetests werden davon getrennt ausgewiesen. Pflichtprüfungen, Budgets, bestehende Projekte, PWA-Update und öffentliche Programmidentität bleiben zusätzlich verbindlich.
