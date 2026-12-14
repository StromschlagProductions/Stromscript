# Speicherarchitektur · isoliertes Begleitformat

## Entscheidung

Native `.stromscript`-Dateien und das 0.5-Drive-Revisionsprotokoll bleiben unverändert. Dieses Modul verwendet ein **eigenes** privates Archivformat `stromscript-revisions`, Schema 1. Der Host stellt später ein einziges logisches Hörspielprojekt dar; interne Objekte/Checkpoints sind keine separat benannten Autorenskriptdateien.

| Ansatz | Entscheidung |
| --- | --- |
| Vollkopie je Tastendruck | Nicht implementiert; Editor arbeitet unabhängig, Capture nur bei ausdrücklichem Checkpoint |
| Vollständige unabhängige native Dateien je Fassung | Einfach, aber wiederholte Grafiken/Importquellen verschwenden Platz und werden für den Autor unübersichtlich |
| Reine Delta-Kette | Kleine Änderungen kompakt, aber Rekonstruktion abhängig von sämtlichen Vorfahren und schwieriger bei Korruption |
| Unveränderliche inhaltsadressierte Absatzobjekte | Gewählt; jede Fassung hat vollständigen Index, unveränderte Inhalte und Ressourcen dedupliziert, keine Replay-Kette |
| Datenbank/Bundle/Objektverzeichnis | Austauschbare lokale Persistenzadapter; unterschiedliche physische Kosten offen vermessen |

## Objektmodell und Integrität

`ObjectStore` speichert kanonische JSON-Envelopes `{type,data}`. SHA-256 der UTF-8-Bytes ist die 64-stellige Objekt-ID. Objekttypen: `piece`, `value`, `snapshot`, `annotations`. Ein einmal erzeugter Datensatz wird nicht geändert; identischer Inhalt ergibt dieselbe ID. `records()` gibt Kopien aus. Beim Import werden alle gelieferten Payloads vor Benutzung erneut gehasht, kanonische Darstellung und Typen geprüft.

Kanonisierung: gültige Unicode-Strings, rekursiv nach UTF-16-Codeeinheiten sortierte Objektschlüssel, Arrayreihenfolge erhalten, ECMAScript-JSON-Zahlendarstellung für endliche IEEE-754-Werte (einschließlich Normalisierung von -0 zu 0), keine Whitespace-Zusätze. Integerartige Objektschlüssel werden ausdrücklich lexikographisch serialisiert. Keine Unicode-NFC-Umschreibung des Textes. Zyklen, undefinierte Werte, Sparse Arrays, Funktionen und nicht unterstützte Objekttypen werden abgewiesen. Das Archiv erhält logische JSON-Inhalte, nicht die ursprüngliche Einrückung/Schlüsselreihenfolge der nativen Datei.

Pro Dokumentabsatz ein `piece`; native Wurzelmetadaten und State-Metadaten bilden weitere Pieces. Strings ab 4.096 UTF-16-Einheiten werden unabhängig von ihrer Feldbezeichnung als `value` ausgelagert, darunter Data-URLs, Covergrafiken und bewahrte Importquellen. Ein Piece enthält `{value,refs}`; Referenzen besitzen eindeutigen Feldpfad und Objekt-ID und dürfen nur explizite null-Platzhalter ersetzen. Echte benutzerdefinierte null-Felder bleiben unterscheidbar. Keine Pfade werden angelegt, keine Prototypen beschrieben und keine externen Ressourcen nachgeladen.

Ein `snapshot` enthält den vollständigen geordneten Absatz-ID-Objektindex sowie Dokument-/State-Metadatenreferenzen. Ein Snapshot braucht seine Absatz-/Ressourcenobjekte, aber **keinen Vorgänger-Snapshot** zur Wiederherstellung. Reihenfolgeänderungen ändern den Index und keine unveränderten Absätze. Große unveränderte Ressourcen werden einmal abgelegt. Alternativkörper und Anmerkungsbücher werden als Teil der Metadaten gesichert; identische Metadaten deduplizieren, veränderte Bücher werden bewusst vollständig gespeichert. Keine behauptete optimale Delta-Kompression.

Versionseintrag: `{id,label,createdAt,parentId,root,reviewRoot}`. `root` enthält den kompletten State inklusive damaliger Anmerkungen, `reviewRoot` zusätzlich eine direkte Sicht auf das damalige Projektbuch. Aktuelles Projektbuch liegt getrennt im Katalog, damit spätere Lektoratsarbeit zu alten Fassungen nicht deren Snapshots verändert.

Katalog: `{format,schemaVersion,projectId,versions,workingRoot,reviewRoot}`. Archiv: `{catalog,head,objects}`; `head` ist der kanonische Kataloghash. Import baut erst nach Hash-, Graph-, Snapshot-, Projekt-, Referenz- und Anmerkungs-Herkunftsprüfung ein neues Projekt. Fehlende Objekte, Duplikate, ungültige Parents, fremde Projekt-IDs, unbekannte Transportfelder/-Schemas und widersprüchliche Anker werden abgewiesen. Kein Rückfall auf eine zufällig andere Fassung. SHA-256 ist Integritäts-/Identitätsprüfung, keine Autorensignatur oder Verschlüsselung.

## Lokale Adapter

`node-storage.js`:

- `saveBundle(file,project,{expectedHead:null|hash})` / `loadBundle(file)`: ein vollständiges privates JSON-Bundle. Schreiben nur auf ausdrücklichen Aufruf, über exklusive Lockdatei, neue Tempdatei, Datei-fsync und atomaren Rename. Auf POSIX auch Verzeichnis-fsync. Vorhandenes Bundle vollständig verifizieren, erwarteten Stand und historische Einträge/Anmerkungslinien prüfen; beschädigte Originale niemals überschreiben. Dieses Format eignet sich als isolierter Checkpoint/Transfer, schreibt bei Save jedoch den gesamten Bundle erneut.
- `saveDirectory(folder,project,{expectedHead})` / `loadDirectory(folder)`: immutable `objects/<sha>.json` plus atomarer `catalog.json`. Nur fehlende Objekte schreiben, vorhandene Bytes prüfen. Erst Objekte, dann Katalog veröffentlichen; POSIX synchronisiert beide Verzeichnisse. Viele kleine Dateien verursachen erheblichen Block-/Metadaten-Overhead. Adapter dient als transparenter Append-/Crash-Prototyp, nicht als Empfehlung für Tausende lose produktive Dateien.

Beide schreiben keine native `.stromscript`-Datei. Neu erzeugte Projektordner/Dateien erhalten unter POSIX private Modi 0700/0600; bestehende Ordner und Windows-ACLs bleiben Verantwortung des Hosts. Vorhandene History darf durch eine neue/leere Projektinstanz nicht abgeschnitten werden; existierende Versionsdatensätze bleiben identisch, Anmerkungshistorien müssen echte Präfixe der neuen Verläufe sein. Working Root darf sich ändern. Fehlender/veralteter `expectedHead` führt bei bestehenden Daten zum Konflikt statt Überschreiben.

Lockdateien nach einem harten Prozessabbruch werden nicht automatisch gestohlen. Host muss aktiven Writer ausschließen und Wiederherstellung bewusst anbieten. Zurückgebliebene Tempdateien werden nicht als gültige Objekte gelesen. Bereits vollständig geschriebene, aber noch nicht referenzierte Objekte dürfen als harmlose Orphans bestehen bleiben; keine automatische Garbage Collection. Bereits gelieferte zusätzliche Objekte bleiben beim Import überprüft. Backups vor späterer Bereinigung, keine ungefragte Historienlöschung.

`indexeddb-storage.js`: `openDatabase(name)`, `saveIndexedDB(db,project,{expectedHead})`, `loadIndexedDB(db,projectId)`. Objekt- und Head-Updates passieren in **einer** Readwrite-Transaktion. CAS-Schlüssel sind `[projectId,id]`, damit ein anderer Projektbestand nicht versehentlich im Export landet. Vorab verifizierter Vorzustand plus erneute Head-Prüfung in der Schreibtransaktion verhindern verlorene Updates; Objektkollisionen brechen die ganze Transaktion ab. Quota-/Transaktionsfehler als ungespeichert behandeln. IndexedDB ist kein Backup gegen Browserprofilschäden; Browser-Persistenzrechte und private Bundle-Backups später vom Host verwalten.

## Grenzen und Wiederherstellbarkeit

Keine Entschlüsselung, Online-Sicherung, Synchronisation, Malwareprüfung, automatische Reparatur oder Produktions-Garantie bei Hardware-Stromausfall. Prozess-/Integritäts-/Konfliktfälle sind geprüft, echte Stromausfalltests und Dateisystemvarianten nicht. Windows bietet über diese Node-API keine äquivalente Directory-fsync-Zusage. Bei Fehler nach möglichem Commit Head neu laden, statt blind erneut zu schreiben.

Objektverzeichnis, Bundle und IndexedDB demonstrieren denselben Datenvertrag; für große native Projekte ist ein transaktionaler SQLite-Objektstore mit denselben unveränderlichen Payloadbytes eine naheliegende spätere Integration. Das Modul installiert weder SQLite noch eine neue Node-Laufzeit in Qt. Es gibt keine feste Zahl erlaubter Fassungen; tatsächliche Grenzen sind Arbeitsspeicher, verfügbare Bytes und Browserquota. Vollimport validiert alle Fassungen, dekodiert sie dabei nacheinander statt sämtliche vollständigen Zustände dauerhaft vorzuhalten.
