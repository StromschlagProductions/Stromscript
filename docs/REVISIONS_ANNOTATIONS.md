# Entwicklungsbericht · Fassungen und Anmerkungen

## Ergebnis und Abgrenzung

Branch `feature/revisions-annotations`, eigener Worktree `/workspace/work/revisions-annotations`, Ausgangscommit `78cf427882767cd46c3ad5a9707fe292664ec1f5` (0.5-Entwicklungsstand). Remote-Branches/offene Pull Requests wurden geprüft; keine offene PR und kein vorhandener Zielbranch zu Beginn. Keine fremde Arbeitskopie bearbeitet. Die abgeschlossenen Branches `feature/runtime-analysis` (`8f2aae6`) und `feature/language-tools` (`8be131f`) bleiben unverändert.

Die funktionsfähige isolierte Grundlage liegt unter [shared/revisions-annotations](../shared/revisions-annotations/README.md). Änderungen beschränken sich auf dieses neue Modul, dessen Test-Workflow und diesen Bericht/Messdaten. Kein Eingriff in Haupteditor, GUI, native Datei, Google Drive, vorhandene Sprach-/Laufzeit-/KI-Module oder bestehende Deployment-/Releaseprozesse. Kein Merge und kein Release.

## Untersuchte Verträge

AGENTS.md, EDITOR_BEHAVIOR/FILE_FORMAT/TESTING sowie die gemeinsamen nativen/Web-Modelle und Take-Projektionen wurden berücksichtigt. Bestehende UUIDs, Elementtypen 0–10, Runs, Projekt-/Coverdaten, 0.5-`documentId` und `alignment` werden bewahrt. Lokales Desktop-Layoutprofil ist kein garantiertes Dateifeld; die neue API nimmt es ausdrücklich zusätzlich an. Der ausdrückliche Branch-/Worktree-Auftrag hat Vorrang vor der allgemeinen Main-Entwicklungsregel.

Der 0.5-Drive-Revisionsvertrag wird nicht ersetzt. Neue History-Objekte, lokale Katalogköpfe und benannte Fassungen besitzen einen unabhängigen Begleitvertrag. Eine gemeinsame Projekt-UUID allein aktiviert keine Cloudverbindung.

## Geliefert

| Anforderung | Umsetzung |
| --- | --- |
| Vollständige benannte Fassungen | Unveränderliche Snapshotwurzeln für Skript, Reihenfolge, Formate, Layout, Cover/Ressourcen, Alternativen, Geistertext und damaliges Anmerkungsbuch |
| Unabhängige Arbeitsfassung | Kopierte States, historische Betrachtung, Weiterarbeit von beliebiger Fassung, keine Historienkopie pro Tastendruck |
| Effiziente Speicherung | SHA-256-adressierte Absatzobjekte, deduplizierte große Strings/Ressourcen, vollständige Indizes statt Delta-Replayketten |
| Vergleich | Stabile IDs, Szenen-/Take-/Absatzbewegungen, semantische Typen, Rollen, Text/Stile/Alignment, Cover/Layout, Archiv-/Produktionsstatistiken |
| Gezielte Wiederherstellung | Einzelabsätze, auch nicht benachbarte Takes, Szenen/Ranges, geprüfte Pläne für eine spätere Undo-Transaktion, Kollisionsschutz und Rollenabhängigkeiten |
| Alternative Dialogfassungen | Hinzufügen/Umbenennen/Umschalten/Löschen, fester Take-Rollenabsatz, vollständige formatierte Take-Körper inklusive Regie/Effekten |
| Deaktivierte Passagen | Reversible ID-Flags, semantische Ausschluss-Abschlüsse, gemeinsame aktive Produktionsprojektion, explizite aktive Casting-Rollen |
| Eigene/Lektoratsanmerkungen | Gemeinsames Buch mit getrennten Kategorien, Status, Verfasser, Daten, unveränderlicher Quellversion und angehängter Audit-Historie |
| Verankerung | Absatz-/Take-/Szenen-/Variantenidentität, UTF-16-Bereich, Quellhash und Kontext, eindeutige Verschiebung oder prüfpflichtiger/offener Bezug |
| Persistenz | Atomarer privater JSON-Bundle, immutable Objektverzeichnis, transaktionaler IndexedDB-Adapter; erwarteter Head und Schutz vor Historien-/Review-Rollback |
| PDF-Lektorat | Technisches Export-/Importkonzept und normalisierter Mapping-Prototyp; keine behauptete fertige binäre PDF-Extraktion |

Die [API](../shared/revisions-annotations/API.md) enthält vollständige TypeScript-Verträge. [Speichermodell](../shared/revisions-annotations/STORAGE.md), [PDF-Strategie](../shared/revisions-annotations/PDF_IMPORT.md) und [Integrationsanleitung](../shared/revisions-annotations/INTEGRATION.md) erläutern Trade-offs und spätere Hooks.

## Verhalten bei Wiederherstellung und Lektorat

Quellfassungen bleiben unverändert. Standardmäßig werden heutige kreative Alternativen und Deaktivierungen bei selektiver Wiederherstellung bewahrt; explizite Quellübernahme ist wählbar und im Plan ausgewiesen. Nicht passende Sprecherkontexte, Kollisionen und verwaisende Archive brechen ab. Aktuelle Anmerkungen werden nicht blind aus einer alten Ansicht überschrieben.

Später hinzugefügte Kommentare bleiben an der tatsächlich gelesenen Version. Projektbuch und damalige Snapshotstände sind getrennt lesbar. Neue Fassungen erfassen den aktuellen Buchstand; spätere Status-/Textänderungen verändern ihn historisch nicht. Löschen benutzt einen aktuellen Tombstone, kein heimliches Entfernen aus allen historischen Fassungen. Inaktive, gelöschte oder unklare Stellen behalten ihre Anmerkungen mit offenem Prüfstatus. Nummernsperren werden nicht erfunden; aktuelle Takes sind über Rollenabsatz-ID identifiziert, gewöhnliche Nummern bleiben Ableitungen.

## Tatsächlich ausgeführte Prüfungen

- **41 automatisierte Fälle** unter Node v24.22.3/Linux: vollständige/mehrfache Snapshots, 120 benannte gleiche Stände ohne feste Anzahlgrenze, Unveränderlichkeit, Deduplizierung, semantische Reihenfolgen-/Inhalts-/Formatvergleiche, selektive/mehrfache Wiederherstellung, Alternativen, Geistertext, Casting-Anforderungen, Notizkategorien/Herkunft/Status/Anker, Serialisierung, fehlende/korrupt/widersprüchliche Daten, Lock/Head-Konflikte und historischer Rewrite-Schutz.
- **TypeScript 5.9.3**: strikter deklarierter API-Verbraucher einschließlich Node- und IndexedDB-Adapter geprüft.
- **Chromium/IndexedDB**: Offline nach Laden sämtlicher Module, zwei getrennte Projekte, Wiederöffnen, Head-Konflikte, abgewiesener Review-Rollback, absichtlich beschädigtes Objekt mit Transaktionsabbruch und erhaltenem Head, Varianten/Restore/Anker. Keine externen Anfragen beobachtet.
- **Native Dokumentform-Kompatibilität**: synthetisches `fixtures/native-v2.json` mit echten UUID-Formen und vollständigem Titelblatt durch die bestehende unveränderte Web-`model.validate` des Ausgangsstands unter Node 24 erfolgreich geprüft. Kein produktiver Editoraufruf. Das separate Modulfixture verwendet zur Lesbarkeit zusätzlich opake kurze Test-IDs.
- Isolierter CI-Workflow für Node 22/24 unter Ubuntu 24.04 und Windows 2022 sowie separater Chromiumjob; nur Tests mit `contents:read`, keine Deployment-/Release-Schritte. Der zugehörige GitHub-Lauf des bereitgestellten Commits weist den abschließenden Plattformstatus aus.

Keine privaten Originalskripte/-bilder/-Notizen verwendet. Der Benchmark erzeugt ein gültiges synthetisches PNG mit **442,955 Bytes**; keine fremden Grafiken oder lokalen Schriften. Kern ohne npm-Laufzeitpakete; Playwright und TypeScript sind reine Testwerkzeuge (Apache-2.0). Keine allgemeine Projektlizenz neu festgelegt.

## Performance und Speicherbedarf

[Maschinenlesbarer Lauf](revisions-annotations-benchmark.json): **20 Fassungen**, **4.550 Absätze**, **1.500 Takes**, **50 Szenen**, ein gemeinsam genutztes PNG. Jede weitere Fassung ändert einen Dialog; die letzte verschiebt zusätzlich eine ganze Szene. CPU AMD EPYC 9V74 80-Core Processor, Linux x64, Node v24.22.3. Keine echte Hörspielproduktion, keine garantierte Zeitgrenze.

| Vorgang | Millisekunden |
| --- | ---: |
| Erster benannter Checkpoint | 261.54 |
| Weitere Checkpoints, Median (19) | 142.50 |
| Weitere Checkpoints, P95 (19) | 268.06 |
| Semantischer Vergleich | 226.47 |
| Szenen-Wiederherstellungsplan | 192.75 |
| Archivserialisierung | 159.68 |
| Vollständiger verifizierter Archivimport | 867.98 |
| Objektverzeichnis neu anlegen | 5514.19 |
| Objektverzeichnis laden | 1221.52 |
| Einzeldatei-Bundle neu anlegen | 173.82 |
| Einzeldatei-Bundle laden | 847.22 |

Capture-Zeiten sind In-Memory-Checkpoints inklusive Hashing, keine impliziten Dateicommitzeiten. Save-Messungen sind jeweils **Neuanlagen**; Überschreiben eines vorhandenen Bundles verifiziert zusätzlich den Vorbestand. P95 bei 19 Folgefassungen ist der größte Messwert; kein Hardware-/Browser-Leistungsversprechen. Der Lauf bestätigt eine Szenenverschiebung ohne künstliche Löschung und genau ein großes Ressourcenobjekt.

| Speichermaß | Bytes |
| --- | ---: |
| Unabhängige vollständige State-JSONs (Vergleichsbasis) | 19,580,025 |
| CAS-Nutzpayloads | 7,279,414 |
| Tatsächlicher einzelner JSON-Bundle | 7,964,112 |
| Belegte Bundle-Dateiblöcke auf diesem Dateisystem | 7,966,720 |
| Belegte Objektdateiblöcke auf diesem Dateisystem | 25,464,832 |

Die CAS-Nutzbytes liegen hier bei **37.18 %** der unabhängigen Vollkopien. Das ist **keine Behauptung über physische Dateisystemersparnis**: viele kleine Objektdateien belegen sogar mehr Blöcke als die Vergleichsbasis. Der Einzeldatei-Bundle liegt bei rund **40.67 %**. Für native große Bestände deshalb transaktionalen kompakten Objektstore (z. B. SQLite) prüfen, im Web IndexedDB. Der Ordneradapter demonstriert Append-/Crash-Semantik und ist nicht der voreilig gewählte Produktcontainer.

MaxRSS des gesamten Benchmarkprozesses: **355,516 KiB**; End-RSS **345,178,112 Bytes**, HeapUsed **134,675,592 Bytes**. Enthält wiederholtes Klonen/Serialisieren/Validieren beider Speicheradapter; kein isolierter Wert für dauerhaft gehaltene Projektdaten. Quota, RAM und sehr große Kommentarbücher sind reale Grenzen, auch ohne künstliche Fassungsanzahl. Import prüft alle Fassungen, hält ihre dekodierten Zustände jedoch nicht als vollständige permanente History-Kopien vor.

## Verbleibende Grenzen und Übergabe

Keine produktive UI, Qt-/Windows-Anwendungsintegration, Undo-/Pagination-/PDF-Abnahme oder tatsächliche Drive-Synchronisation. Browserharness und Node-Windows-CI ersetzen diese Prüfungen nicht. Keine echte Hardware-Stromausfallprüfung, automatische Lock-Reparatur, Verschlüsselung, Garbage Collection oder historischer Purge. Bundle ist privates Vollprojektarchiv, kein öffentlicher Export.

Rich-Text-Diff bei gleichzeitig geänderter Textlänge ist konservativ, Kontextanker sind keine perfekte Edit-Operationsabbildung. Unklare Bezüge bleiben absichtlich prüfpflichtig. PDF-Prototyp verarbeitet **normalisierte Datensätze**, keine PDF-Binärdateien: echte Qt-/Web-Exporte und Anmerkungen verschiedener PDF-Apps bleiben offen. Konkrete Anforderungen und Koordinaten-/Metadaten-/Textgrenzen stehen im PDF-Konzept.

Das vollständige Anwendungsmodell/Datei-/Drive-Protokoll wurde nicht erweitert. Die spätere Hauptentwicklung entscheidet über Modulnutzung, Persistenzintegration und Darstellung. Nach Bereitstellung des Entwicklungsbranches Entwicklungsstopp; keine eigenständige Zusammenführung oder Veröffentlichung.
