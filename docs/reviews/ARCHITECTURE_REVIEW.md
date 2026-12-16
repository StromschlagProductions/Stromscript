# Architekturprüfung STROMSCRIPT · I21

Lesende, unabhängige Prüfung vom 15.12.2026, einschließlich beider Präzisierungen des laufenden Auftrags. Entscheidungsunterlage für die gemeinsame Web-/Tauri-Grundlage; keine Implementierungsfreigabe. Ausschließlich synthetische Dokumente und simulierte Konten verwendet.

## Ergebnis und Entscheidungsvorschlag

**Die gemeinsame Web-/Tauri-Richtung ist tragfähig. Ein vollständiger Ersatz des Editors ist durch die Befunde nicht begründet. Neu aufgebaut werden sollten die Koordination des Dokumentzustands und der asynchronen Speicher-/Übernahmevorgänge.** Die reproduzierten Korrektheitsfehler und ihre gemeinsame Zustandsursache sind vor weiteren großen Modulintegrationen zu schließen. Die bestehenden Editor-, Datei-, Analyse- und Plattformbausteine können überwiegend weiterverwendet werden.

Der Schreibpfad wurde in 0.6.3 tatsächlich verbessert: unveränderliche ProseMirror-Knoten dienen als Cache-Schlüssel, Absatzmessungen erfolgen an getrennten Kopien, alte Paginationsergebnisse werden verworfen, und der IndexedDB-Commit läuft im Worker. Die aktuelle unabhängige Langmessung hält alle bestehenden Grenzen ein. Diese Arbeit zurückzunehmen wäre unbegründet. Die verbleibenden Probleme liegen insbesondere in widersprüchlichen Zustandsgrenzen und noch dokumentweiten Arbeiten, nicht pauschal in TypeScript, Rust, Tauri oder CSS-Transformationen.

### Gesamturteil über die Anwendung

Die Anwendung besitzt **einen sinnvollen Editor- und Dateikern, aber noch keinen hinreichend konsistenten Anwendungskern für das angestrebte Werkstattprodukt**. Semantischer Text und abgeleitete Dekorationen sind bereits getrennt. Gleichzeitig sind Projektdaten, aktuelle Editorinstanz, Speicherquittungen, Ansichtsattribute und asynchrone Aktionen über globale Variablen und DOM-Ereignisse verbunden. Änderungen wirken deshalb über mehrere voneinander unabhängige Pfade zurück in dieselbe aktive Session. Die reproduzierten Fehler sind Beispiele dieser fehlenden gemeinsamen Gültigkeitsgrenze, nicht das Hauptergebnis.

| Architekturebene | Gesamtbewertung | Konsequenz |
| --- | --- | --- |
| Eingabe, Auswahl und Texttransaktionen | Sinnvoller Bibliothekskern; eigene deutsche Schreibregeln liegen darüber. | Erhalten; semantische Befehle und ihre Historien vollständig an diesen Kern binden. |
| Dokument-/Projektzustand und Nebenläufigkeit | Zu stark über aktive Singletons und veränderliche Snapshots gekoppelt. Eine reine Snapshotprojektion fehlt. | Koordinationskern zusammenhängend ersetzen: Session, Befehle, Revisionen, Auftragsgültigkeit und Speicherquittungen. |
| Ableitungen und Darstellung | Gute Trennung vom gespeicherten Text, aber breite Invalidierung und verteilter Layoutabschluss. | Gezielter Umbau des Änderungs-/Layoutkoordinators; Caches und notwendige native Textdarstellung erhalten. |
| Dauerhafte Ablage und Dienste | Wertvolle Schutzprotokolle vorhanden; Vorbereitung, Lebensdauer und gemeinsame Zustandsübergänge unzureichend begrenzt. | Bestehende Commit-/Dateiprimitiven hinter dokumentgebundenen Adaptern erhalten; Ressourcen und Warteschlangen begrenzen. |
| Erweiterungen und Abnahme | Vorbereitete fachliche Kerne sind überwiegend anschlussfähig; Host- und Plattformintegration fehlen teilweise. Testgrenzen passen noch nicht vollständig zu den Nutzerabläufen. | Erst die gemeinsame Hostgrenze festlegen, dann Module einzeln anbinden und realen Gesamtpfad prüfen. |

Der nötige Neuaufbau ist damit **größer als eine Reihe lokaler Fehlerkorrekturen, aber kleiner als ein neues Schreibprogramm**. Er betrifft die Kontrollstruktur um den Editor: Wer darf welchen Dokumentstand ändern, ableiten, darstellen und quittieren? Zwei neue zusätzliche maßgebliche Datenmodelle oder eine zweite Desktop-Editorimplementierung würden diese Probleme verschärfen. Eine schrittweise Ablösung ist möglich, weil das native Dateiformat, ProseMirror-Transaktionen und die bestehenden Adapterprimitive stabile Übergangsgrenzen bieten. Abschnitt 6 beschreibt die Reihenfolge und deren Nachweise.

**Aktueller Darstellungsbefund:** Wechselnde Schärfe und scheinbare Textverschiebung sind durch die jüngste Anwenderbeobachtung ausdrücklich auch im Browser gemeldet. Die frühere Annahme „Browser stabil, nur Tauri betroffen“ ist überholt. Die lokale Linux-Prüfung hat diesen dynamischen Darstellungsfehler weder bestätigt noch widerlegt; Browser und Tauri müssen nun beide Gegenstand derselben Abnahme sein.

## 1. Untersuchte Stände, Umfang und Aktualität

Die Untersuchung begann ausdrücklich während der parallelen Entwicklung, in einem eigenen Clone mit eigenem Review-Branch. Die bereitgestellte andere Arbeitskopie wurde lediglich zur Orientierung gelesen und nicht verändert. Tauri wurde in einem eigenen, unveränderten Detached-Worktree geprüft. Kein Reset fremder Branches, keine Produktkorrektur, keine neue Produktabhängigkeit, keine Workflowänderung, kein Release, Deployment oder Merge.

| Quelle | Tatsächlich untersuchter Commit |
| --- | --- |
| `main`, Remote zu Beginn | `7b19dde017611ea112d7663866030a3b0877382f` |
| `prototype/tauri-desktop`, PR #7 | `48d058def084550a1fa3f30993747357c82cba72` |
| `main`, zwischenzeitlich abgeglichener Katalog | `b76a215c2b844fea7a05ed007607b53a372fd9e1` |
| Tauri: nachträglich gelesene Diagnostikänderungen | `e6ebcf25391339e64793aaf819c24b12f38515a4` |
| Sprache: Schnittstellen-/Workerprüfung | `8be131f62fc5169bfb9e9092c5907c9b0505c4e9` |
| Fassungen: Schnittstellen-/Speicherprüfung | `10f3318d55fe7d5caef3c4c935987692db8df130` |
| GEORGE/STEVEN: Schnittstellen-/Providerprüfung | `683ba86657c93c538f2dcc433f8f5b4700aa8d8c` |
| Ergänzend gelesener Spielzeitadapter | `97578b938eebdea3ed483177020044e4e49d3ee6`, `feature/runtime-editor-adapter` |

Der Wechsel von `7b19dde` auf `b76a215` betrifft ausschließlich `docs/BACKLOG.md`: I01 enthält nun den gelieferten Adapter samt Grenzen. Programmcode, gemeinsame Verträge und Fixtures unterscheiden sich dadurch nicht. Der ursprüngliche Spielzeitkern `8f2aae6d632562ac26bf1388f80038065dfee563` wurde als Herkunft berücksichtigt. Die Adapterquellen wurden gelesen, seine Entwicklungstests hier nicht erneut ausgeführt. Die ergänzenden Modulbranches sind keine integrierten Produktfunktionen. Tauri änderte sich während der Prüfung von `48d058d` über `501c8ab` auf `e6ebcf2`: ausschließlich Katalog, Schärfediagnose, deren Testkonfiguration/-hilfen und Workflow. Die neue gemeinsame Messhilfe protokolliert auch Tinten-/DOM-Positionen; der späteste Diagnosestand aktiviert sichtbares Edge und zusätzliche Rahmen-/Layerkandidaten; das ist zusätzliche Diagnose, keine hier nachgewiesene Browserkorrektur. `web/src` und `desktop-tauri` blieben in diesem Vergleich unverändert. Die Laufzeitbelege gelten für den ursprünglichen Code; die späteren Diagnosetests wurden nur gelesen.

Gelesener verbindlicher Kontext: `AGENTS.md`, `CLAUDE.md`, aktueller `BACKLOG`, `EDITOR_BEHAVIOR`, `FILE_FORMAT`, `SHARED_CONTRACTS`, `TESTING`, `GOOGLE_DRIVE_05`, `DRIVE_CONDITIONAL_062`, `LIVE_TIMELINE`, relevante Architektur-/Performanceberichte und der Tauri-Prüfstand. Spätere Ergänzungen haben Vorrang, etwa sofortige Takes ohne Dialog, optionaler Szenenumbruch und festes Zoom-Dropdown. Die älteren Qt-/getrennten Web-Architekturabschnitte sind Historie, keine Anweisung zum Rückbau. PR #2 ist offen und nicht als integrierte Fountain-/Rollenlösung bewertet.

Quelllinks ohne Commitangabe verweisen auf den Programmstand dieses Review-Branches, identisch zum untersuchten `main`. Tauri- und Adapterlinks sind auf ihre vollständigen Commits festgelegt. Abschließender Remote-Abgleich steht am Ende; spätere Änderungen sind ungeprüft.

## 2. Tatsächlicher Daten- und Ereignisfluss

```mermaid
flowchart TD
  K[Tastatur / IME / Einfügen / Undo] --> PM[ProseMirror EditorState und Historie]
  PM --> ID[UUID-Plugin]
  PM --> IX[scriptIndex: Knotencaches und Dokumentindex]
  IX --> UI[Navigator / Vorschläge / Statistik]
  PM --> DEK[Abgeleitete Dekorationen]
  PM --> L[Pagination: Absatzkopien messen und Umbrüche planen]
  L --> COM[Generationsprüfung und Layout-Commit]
  PM --> CAP[capture / fromEditor]
  META[Globale project / speakers / roleIds] --> CAP
  CAP --> ENTRY[Workspace Entry.document]
  ENTRY --> SNAP[Gesamten Workspace kopieren und einreihen]
  SNAP --> DBW[Worker: IndexedDB mit Commit-Vergleich]
  ENTRY --> DR[Drive: dauerhafter Uploadplan / Revision / aktuelle Datei]
  ENTRY --> N[Tauri: JSON-Bytes / IPC / Rust-Dateiersatz]
  ENTRY --> PDF[Separate PDF-Projektion mit gemeinsamen Umbruchregeln]
```

### Wer hält welchen Zustand?

Der aktive Text und seine Undo-Historie liegen im ProseMirror-`EditorState`. `Entry.document` ist eine bei Bedarf erneuerte native Projektion. Für andere Register bleiben EditorStates in `states` erhalten; Register-, Auswahl-, Scroll-, Ziel- und Quittungsdaten liegen im Workspace. Parallel halten Modulvariablen `original`, `project`, `speakers` und `roleIds` die Identität und Verwaltungsdaten des aktiven Dokuments. Das ist eine nachvollziehbare Aufteilung, aber noch kein einheitlicher, revisionsgebundener Dokumentzustand. `fromEditor` liest diese Variablen und verändert dabei auch Registerdaten. Genau hier entstehen R01–R03.

Die Ableitungen sind erfreulich überwiegend außerhalb des Texts: Seitenflächen, Nummern, Klammerzeichen und Vorschläge sind keine gespeicherten Absätze. Das Dateiformat und die erhaltenen unbekannten Felder bilden eine wertvolle Kompatibilitätsgrenze. Aktuelle Take-Nummern sind Ordinalzahlen; sie dürfen später nicht ungeprüft als feste Produktionsidentitäten benutzt werden.

### Arbeit pro Ereignis

| Auslöser | Synchron auf dem UI-Thread | Nachlauf / Speicherung |
| --- | --- | --- |
| Normales Zeichen im Dialog | ProseMirror-Transaktion; UUID-Plugin prüft alle Absätze; Dialogdekorationen werden möglichst nur gemappt; neuer `scriptIndex` mit wiederverwendeten Absatzwortzahlen; Auswahl- und Textcallbacks aktualisieren die Oberfläche. | Pagination wird terminiert, geänderte Absatzkopien werden gemessen; nach 400 ms Ruhe `capture`/native Projektion und Workspacekopie, danach Worker-Commit. |
| Rolle, Szene, Struktur-/Formatwechsel | Zusätzlich kann `derived.build` die Dekorationen vollständig aufbauen; Rollen-/Szenenvorschläge und Navigatorabhängigkeiten ändern sich. App-Befehle setzen teilweise selbst weitere `refresh`-Aufrufe ab. | Pagination und lokale Wiederherstellung wie oben. |
| Auswahl-/Cursorbewegung | Vorhandener Index und Dekorationen bleiben erhalten; `refresh` durchläuft dennoch Szenen und aktualisiert globale Statistik-/Vorschlagsoberflächen. Ein sichtbarer Vorschlag verlangt Cursor- und Popup-Geometrie. | Allein dadurch keine neue Pagination und kein Text-Autosave. |
| Ruhiger, blinkender Cursor | Kein App-Handler zum Blinkrhythmus gefunden. | Separate Statusintervalle existieren: Browser-Drive 1 s/30 s; native Zielanzeige 400 ms. Diese sind keine Cursorblinkereignisse. |
| Dokumentwechsel | Altes Dokument erfassen; globale Modelldaten neu laden; vorhandenen EditorState samt Undo übernehmen oder neu erzeugen; Ansichts-/Titelblatt-/Navigatorereignisse und Fokuswechsel. | Neue Pagination, Scrollnachführung im nächsten Frame, gesamter Workspace wird gespeichert. |
| Drive-Synchronisation | Projektion, Signaturen, Revisionen und Sicherungen vorbereiten; später Quittungen aktualisieren. | Netzwerk und Rücklesen asynchron; lokale Dauerhaftigkeit vor Upload, Konto-Generation gegen veraltete Antworten. |

Quellen: [main.ts](../../web/src/main.ts#L57), [Callbacks und refresh](../../web/src/main.ts#L282), [Index](../../web/src/script-index.ts#L1), [Dekorationen](../../web/src/refinement.ts#L23), [Pagination](../../web/src/pagination.ts#L76), [Workspace](../../web/src/workspace.ts#L110).

Eine instrumentierte kurze Dialogeingabe ergab **eine Transaktion, einen UUID-Dokumentdurchlauf, einen Indexaufbau, drei Statistikereignisse, einen Pagination-Commit und nach der Ruhezeit einmal `getJSON`**. Ein Pfeilschritt ergab eine Transaktion/Statistikaktualisierung ohne Indexneubau, `getJSON` oder Pagination. In anschließenden 1,6 s Ruhe wurden keine dieser Editorarbeiten beobachtet. Das sind konkrete Ereigniszählungen in einer kleinen Fixture, keine universelle Anzahl für alle Befehle und keine Latenzmessung.

### Arbeit, Umfang und Thread über die Modulgrenzen

| Aufrufweg | Umfang / Ausführung | Tatsächliche Grenze |
| --- | --- | --- |
| `main` → ProseMirror → UUID-Plugin → `derived`/`scriptIndex` → `refresh` → `refinement.refresh` | JavaScript-Hauptthread. UUID-Prüfung aller Knoten; neuer Gesamtindex aller Absätze bei Textänderung. Auswahl nutzt Index weiter, aktualisiert aber Szenen-/Seitenprojektionen. | Caches sparen Textberechnung, nicht alle globalen Durchläufe und DOM-Schreibvorgänge. |
| ProseMirror-Viewupdate → `pagination.schedule` → `measure` → `metrics` | RAF plus Timer verschiebt Arbeit, beide laufen weiter auf dem Hauptthread. Browser-Range/Layoutabfragen an Absatzkopien sind synchron; vorhandene Metriken werden wiederverwendet. | Keine Worker-Pagination. Unterbrechung erst zwischen Absätzen, späterer Zeilenlauf/Commit synchron. |
| Layout-Commit → Dekorationstransaktion → Browserlayout/Paint/Compositor | Semantischer PM-Text bleibt gleich; Positions-/Seiten-DOM und Extent ändern sich. Browserlayout-/Paint- und Compositing-Arbeit ist zusätzlich zur JS-Arbeit relevant. | Eine nicht semantische Transaktion ist nicht kostenlos. Layerpromotion beeinflusst Rasterung und Speicher. |
| 400-ms-Timer → `persistWorkspace` → `capture`/`fromEditor` → `structuredClone` → Queue → `postMessage` | Projektion, Signaturvorbereitung, Gesamtkopie und Versand auf Hauptthread; erst `commitWorkspace`/IDB-Transaktionskoordination im eigenen Worker. | Asynchroner Rückgabewert verlagert weder vorheriges Kopieren noch Serialisieren. |
| `syncAll` → lokale Dauerhaftigkeit → pro Entry Graph lesen → Download/Upload → `publishCurrent` → Rücklesen → Quittung | Fetch wartet asynchron; JSON-/Graph-/Signatur-/Backupvorbereitung und Reaktion auf Antworten im Hauptthread. Kontogeneration schützt viele spätere Übernahmen. | `AbortSignal.timeout(120000)` begrenzt einzelne Requests; Kontowechsel verwirft Ergebnisse logisch, bricht nicht automatisch jede laufende Anfrage ab. |
| Tauri `nativeSave` → TextEncoder/IPC → Rust `native_write` → `filestore::save` | JSON/Bytevorbereitung im WebView-Hauptthread; Dateioperation im asynchron aufgerufenen Rust-Kommando. Dort sind `fs`-/Dialogoperationen intern synchron, nicht als eigener `spawn_blocking`-Dienst abgegrenzt. | Getrennter Prozess-/Dienstpfad ist sinnvoll; die Frontendquittung muss trotzdem dem versandten Snapshot entsprechen. |
| Import → `unzipSync`/DOMParser/JSON → `addDocument` → EditorState/Layout | Nach asynchronem Datei-Lesen große synchrone Hauptthreadarbeit; 20-MB-Import-/80-MB-Projektgrenzen und zusätzliche ZIP-/Bildgrenzen vorhanden. | Kein Importworker, keine Auftragsreihenfolge oder Abbruchgeneration im Host. Größenlimit ist kein Latenzbudget. |
| Export/Bericht → `fromEditor`/`analyze` → `output` → Font-Fetch/Embedding → Satz/PDF | Nur Fetch/Promise-Warten ist asynchron. Analyse, Vorbereitung und wesentlicher PDF-Satz laufen auf Hauptthread; kein Ausgabe-Worker im Anwendungscode. | Bedarfsaufruf entlastet den normalen Tastendruck, schützt ihn aber nicht während einer langen Ausgabe. |

Zusätzlich zum unveränderten Latenzraster wurde der Aufrufpfad bei **5, 1.197 und 2.052 Absätzen** instrumentiert. Zählungen fanden nach abgeschlossener Fontladung und Pagination statt; die Instrumentierung dient nicht zur Zeitbewertung. Bei 2.052 Absätzen lagen 36 Szenen und 224 Seiten vor.

| Beobachtung | 5 Absätze / 1 Seite | 1.197 / 131 Seiten | 2.052 / 224 Seiten |
| --- | ---: | ---: | ---: |
| Ein Dialogzeichen: vom UUID-Plugin besuchte Absatz-/Textknoten | 10 | 2.394 | 4.104 |
| Ein Dialogzeichen: Absätze des neuen Gesamtindex | 5 | 1.197 | 2.052 |
| Ein Dialogzeichen: neu DOM-vermessene Absätze | 1 | 1 | 1 |
| Ein Dialogzeichen: Statistikprojektionen | 3 | 3 | 3 |
| Ein Dialogzeichen: vor Autosave vollständig serialisierte Absätze | 5 | 1.197 | 2.052 |
| Pfeilschritt: in `refinement` gefilterte Arrayelemente, u. a. Seitenumbrüche/Takes | 1 | 5.754 | 16.560 |
| Pfeilschritt: andere Szenenbuttons mit `removeAttribute` bearbeitet | 0 | 20 | 35 |

**Konkrete vermeidbare Querverbindungen:** Ein bereits sauberes lokales Strg+S erzeugte in allen drei Fällen zwei Workspace-Workeraufträge, zwei `strom-saved`, zwei `strom-layout` und eine erneute Pagination. Der Weg ist `file-workflow.save` → zweimal `persistWorkspace(false)` → `strom-document-changed` → `loadView.apply(false)` sowie `main`-Listener → zwei Layoutanforderungen, vom Scheduler zu einem fertigen Layout zusammengefasst. Der neue Textindex wurde dabei nicht unnötig neu aufgebaut; die falsche Kostenbehauptung „alles wird immer neu analysiert“ wäre daher ebenfalls unzutreffend.

Ein reiner Zoomwechsel erneuerte trotz gleichbleibendem Text `getJSON` für alle 2.052 Absätze und einen Workspaceauftrag: `settings` → `saveView` → globale `mutation` → Capturecache ungültig. Die Geometriecaches vermieden erneut alle Absatzmessungen. Die gemessenen Unterschiede zeigen genau, **was bereits vermieden wird und welche Schichten weiter global arbeiten**. [Pfadzählungen](diagnostics/path-results.json) und [Harness](diagnostics/path-diagnostics.mjs) dokumentieren diesen Lauf.

### Was lösen Cache-, CSS- und Zeitregeln wirklich?

| Technik | Tatsächlicher Gewinn | Verbleibender Preis / Kopplung |
| --- | --- | --- |
| Immutable-Node-/Absatzcache | Unveränderten Text nicht erneut extrahieren, zählen oder vermessen; im Langlauf nur ein gemessener Absatz pro Zeichen. Das beseitigt Arbeit tatsächlich. | Der globale Index und die Seitentabelle werden weiterhin durchlaufen. Cachegültigkeit braucht Text-/Geometrie-/Fontabhängigkeiten; ein Cache ersetzt keine Zustandsdefinition. |
| Mapping von Dialogdekorationen | Spart vollständigen Dekorationsneubau bei gewöhnlicher Dialogeingabe. | Spezialfall für eine häufige Operation; Rollen-, Szenen-, Struktur- und Metadatenänderungen brauchen einen allgemeineren Änderungsvertrag. |
| `contain: layout` / Papierlayer / `transform: scale` | Isoliert Browserlayout, hält kanonische Maße und vermeidet gemessene teure Layerneuberechnung. Die vorhandenen Messungen und das bestandene aktuelle Raster stützen den Nutzen. | GPU-/Rasterkosten werden verschoben, nicht semantisch beseitigt. Layer-/Pixelraster können Schärfe und scheinbare Position verändern; der neue Browserbefund betrifft diese bisher nicht hinreichend abgenommene Nebenwirkung. |
| RAF+Timer / 8-ms-Scheiben | Gibt dem Browser zwischen Teilen einer Layoutrechnung Gelegenheit zur Eingabe/Zeichnung und verwirft alte Generationen. | Rechenmenge bleibt; Einzelabsatz und spätere Schleifen sind nicht entsprechend begrenzt. Es entsteht außerdem zeitweise ein neuer Textstand mit altem Layoutstand. |
| 400-ms-Wiederherstellung / 8-s-Drive-Planung | Bündelt häufige Änderungen und spart IO/Netzwerk. | Bei lückenlosem Tippen unter 400 ms Abstand kann der lokale Timer fortlaufend verschoben werden. Ohne zusätzliche Sicherung existiert keine feste maximale Dirty-Dauer. Die kurze Acht-Zeichen-Messung mit anschließender Ruhe prüft keine minutenlange Sitzung ohne Pause. |
| Worker nur für Workspace-Commit | Entfernt die dokumentierte IDB-Callbacklast aus dem Eingabethread und erhält CAS. | Vorbereitung, Kopie, Versand und separater Backuppfad bleiben; daher kein vollständiges Ende der Speicherlast auf dem UI-Thread. |

Das aktuelle Leistungsproblem ist folglich **teilweise beseitigt, teilweise begrenzt oder in andere Phasen verlagert**. Solche Maßnahmen sind angemessene Bausteine. Eine bloße Ausweitung von Spezialfällen, Timern oder CSS-Ausnahmen wäre jedoch kein tragfähiger Ersatz für die fehlenden Session-, Änderungs- und Layoutgrenzen.

### Warum gemeinsamer Editor noch keine identischen Plattformen ergibt

Technisch erforderlich verschieden sind Dateidialoge/Dateisystemrechte, Anwendungsbeendigung, OAuth-Rückkanal und lokale Hilfsprozesse. Auch der Font-/Raster-/DPI-/GPU-Pfad des tatsächlich gestarteten Browsers bzw. WebView2 hängt von Laufzeitversion und Geräteumgebung ab. Derselbe JS-/CSS-Code garantiert deshalb weder identische Textpixel noch identische Eingabelatenz. Die Fehlerbeobachtung im Browser widerlegt allerdings eine rein Tauri-exklusive Ursachenzuschreibung.

**Vermeidbar verschieden** sind Quittungssemantik, Snapshotgültigkeit, Text-/Rollenidentität, Seitengruppierung und fachliche Analyse. Diese gehören in den gemeinsamen Kern. Die Frontendzweige für native Speicherung und `will-change` sind aktuell explizit vorhanden. Ein gemessener plattformspezifischer Renderparameter kann nötig sein, sollte aber hinter einem geprüften Darstellungsvertrag stehen; daraus darf keine zweite Layoutsemantik entstehen.

Browser-PWA und Tauri haben außerdem andere Auslieferungs-/Lebensdauern: Browser lädt über die Site und einen Service-Worker mit Caches; Tauri lädt eingebettete Assets und registriert diesen Service-Worker nicht. Das kann verschiedene ausgelieferte Stände erklären, ist hier aber **kein Nachweis** der Schärfeursache nach Strg+F5. Für Vergleiche müssen Commit, Build, Browser-/WebView2-Version, Fonts, DPR, Zoom und aktiver Service-Worker festgehalten werden. Browser speichert lokal in IndexedDB; Tauri verwendet dieselbe Wiederherstellung zusätzlich zur echten Datei. Diese zwei Bestätigungen dürfen nicht dieselbe Bedeutung erhalten.

### Weitere zentrale Abläufe: Import, Zwischenablage, Ausgabe, Migration und Lebensdauer

**Öffnen/Import:** [importFile](../../web/src/import.ts#L293) liest und validiert vor Austausch; beschädigter Import erhält den bisherigen Text, importierte Dokumente öffnen eigene Reiter. Native JSON-Versionen 1/2 und unbekannte Daten werden erhalten; ZIP/XML-/Bildgrenzen sind vorhanden. Diese Eigenschaften sind tragfähig. Der gesamte Parser, Source-XML und ggf. Base64-Originalcontainer sowie Bilddaten erhöhen danach jedoch die Snapshotlast. Import von Austauschtext ist außerdem keine verlustfreie native Migration: Fountain trägt keine Projekt-/Casting-UUIDs. PR #2 und tatsächliche Fremdprogrammabnahme bleiben gesondert offen.

**Zwischenablage:** Normales Copy/Paste verarbeitet Browserereignisse direkt; strukturierter Import bildet bewusst einen Historyschritt. Die menügesteuerten asynchronen Wege ([paste/copySelection](../../web/src/interaction.ts#L171)) halten dagegen keinen Session-/Auswahlauftrag. Zusätzlich reproduziert: „Im aktuellen Format einfügen“ in Dokument A starten, synthetische `readText`-Antwort halten, B aktivieren, Antwort freigeben. Der Text wurde in B eingefügt, A blieb unverändert. Das ist derselbe Architekturfehler wie die Speicher-/Übernahmefälle: eine alte Absicht benutzt die neue aktive Session. Beim asynchronen Ausschneiden löscht der Code nach Clipboardbestätigung die dann aktuelle Auswahl; dieser weitergehende Fall wurde nur gelesen, nicht separat reproduziert.

**Ausgabe und Druck:** [produce](../../web/src/refinement.ts#L630) nimmt das Dokument vor einem dynamischen Import auf, liest Profil, Font und aktuelle Ansichtsfarben danach aus globalem Zustand. Beim ersten, verzögerten Modulladen ist ein Wechsel zwischen diesen Zeitpunkten möglich. Das ist ein belegtes Mischzustandsrisiko, kein hier reproduziertes falsches PDF. Ein Exportauftrag muss Dokument und alle Ausgabeparameter zusammen einfrieren. Der PDF-Kern liest den übergebenen Text; das ist eine gute Grundlage für einen Ausgabe-Worker. Browserdruck (`window.print`) und generiertes Vektor-PDF sind getrennte Ausgabepfade, deren tatsächliche Druck-/Schrifteigenschaften nicht durch interne Platzierungsarrays allein nachgewiesen sind. Vorschau-Object-URLs werden beim Schließen freigegeben, Downloads nach Timer; hier kein belegtes permanentes URL-Leck.

**Wiederherstellung/Migration:** [initializeWorkspace](../../web/src/workspace.ts#L373) validiert alle gespeicherten Dokumente vor Verwendung, hält eine Vor-0.5-Kopie und besitzt eine separate Recoveryablage; Versionen und frühere Dateien werden nicht unbesehen überschrieben. Das ist ein sinnvoller Sicherheitsansatz. Ein ungültiges Dokument blockiert aber zunächst das Laden des gesamten Workspace, nicht nur dieses Dokuments. Die alte Ablage bleibt erhalten, eine gezielte Teilrettung ist nicht als klarer Vertrag implementiert. Die Prüfung deckt keine komplette Matrix historischer/abgebrochener Migrationen ab. Die Validierung produktiver UUID-/Runstrukturen ist stärker als die bloße Modulvalidierung; die Prüfer vorbereiteter Module dürfen sie nicht ersetzen. Referenzen in `final`, `coordination`, Layout und Erweiterungsdaten benötigen bei neuen Befehlen zusätzliche explizite Invarianten.

**Drive und Dienstausfall:** Immutable Revisionen, dauerhaft vorab gespeicherte IDs, Konto-/Generationsprüfung, ETag/If-Match und Rücklesen sind wesentliche Schutzarchitektur. Fehler führen überwiegend zu lokalem Erhalt statt unbedingtem Überschreiben. Der vollständige Graph wird jedoch je Synchronisationsrunde erneut gelistet; auch der unveränderte Zweig lädt eine Revision und ruft Veröffentlichung/Prüfung auf ([syncAll](../../web/src/drive-workspace.ts#L344), [unveränderter Zweig](../../web/src/drive-workspace.ts#L339), [revisions](../../web/src/drive-client.ts#L150)). `Object.values(workspace.documents)` schließt geschlossene verbundene Dokumente ein. Das ist ein begründetes Skalierungsrisiko für wachsenden Bestand/Historie; keine neue gemessene Netzwerklast oder Google-Störung. Vor weiteren Diensten werden begrenzte wartende Arbeit, logischer Ergebnisabbruch und tatsächlicher Dienstabbruch getrennt benötigt.

**Ressourcen/Lebensdauer, gemessen:** In einem eigenen Browserkontext wurden 20 synthetische Projekte mit jeweils rund 512 KiB Importtext regulär geöffnet, lokal gesichert und geschlossen. Es blieb **ein** offener Reiter; `documents` wuchs von 1 auf 21. Nach angeforderter Garbage Collection meldete CDP `usedSize` 3.983.344 → 14.921.028 nach fünf → 46.524.852 Byte nach 20 Zyklen. Die Nutzlast betrug dann 10.486.051 Zeichen. Das sind JavaScript-Heapwerte dieses Laufs, kein Gesamt-RAM-/GPU-Wert und keine allgemeine Speicherformel.

DOM-Knoten/Listener blieben nach den Dokumentzyklen bei 548/229 gegenüber 546/226 zu Beginn. Nach weiteren 20 regulären Öffnen-/Schließenzyklen der Rollenverwaltung waren sie weiterhin 548/229; alle 380 während der Probe gezählten globalen Listeneranmeldungen hatten passende Abmeldungen. **Kein wachsendes DOM-/Global-Handler-Leck wurde in dieser Probe nachgewiesen.** Die Heapzunahme entspricht vor allem bewusst gehaltenem geschlossenem Bestand und Kopien, nicht automatisch einem klassischen Leak. Der Bestand wird trotzdem bei Start und Snapshot immer mitgeladen. `states.delete` beim Schließen ist gut; `captures` referenziert für weiterhin im Workspace vorhandene Entry-Schlüssel noch den PM-Dokumentknoten. WeakMaps allein begrenzen diesen lebenden Bestand nicht. Sicherungslisten, angeheftete Fassungen, Legacyfonts und künftige Modulcaches benötigen eine ausdrücklich definierte Aufbewahrungs-/Freigabepolitik. Kein mehrstündiger Soak-/Heapdominanztest durchgeführt. [Lebensdauer-/Clipboardnachweis](diagnostics/lifecycle-results.json).

## 3. Belege für die strukturellen Grenzen

| Priorität | Befund | Belegstatus |
| --- | --- | --- |
| P1 | R01: Neue Eingaben können während der lokalen Sicherung vor einer Drive-Übernahme verschwinden. | Originale Übernahmefunktion mit kontrolliert verzögerter IndexedDB-Bestätigung reproduziert. |
| P1 | R02: Tauri bestätigt einen neueren Dokumentstand, obwohl ältere Bytes geschrieben wurden. | Originales Frontend mit gehaltenem synthetischem IPC-Aufruf reproduziert. |
| P1 | R03: Rollen-Undo nach Tabwechsel kann UUID und Castingbezug verlieren. | Echte Rollenverwaltung und originales Undo reproduziert. |
| P2 | R04: Wiederherstellung kopiert und überträgt den gesamten Arbeitsbereich einschließlich geschlossener Dokumente. | Quellpfad und tatsächlich kopierte Nutzlast nachgewiesen; keine Latenzverletzung daraus behauptet. |
| P2 | R05: Cursor-/Textereignisse erneuern mehr globale Ableitungen und DOM-Zustände als erforderlich. | Ereigniszählung und Quellpfade; Standard-Langraster bleibt innerhalb seiner Grenzen. |
| P2 | R06: Umbruchgruppen langer Einzelabsätze erzeugen quadratische Arbeit ohne Unterbrechung im zweiten Layoutdurchlauf. | Arrayzugriffe am originalen Algorithmus gezählt. |
| P1 vor regulärer Desktop-Auslieferung | R07: Lokaler Dateiersatz ist atomar, hat aber keinen Vertrag gegen konkurrierende Schreiber; Plattformgrenze ist noch Prototyp. | Quellprüfung; kein neuer Windows-/Dateisystemlauf. |
| P2 / Abnahme offen | R08: Darstellung und ihre Tests benötigen gemeinsame, getrennt ausgewiesene Nachweise für Schärfe, Latenz und Wechsel. | Quellprüfung der bereits vorhandenen Korrektur und Tests; B08/B09 hier nicht visuell reproduziert. |

P1 bedeutet Schutz von Text, Identität oder wahrheitsgemäßer Sicherungsanzeige. P2 bezeichnet begrenzte strukturelle Konsolidierung; daraus folgt kein belegter aktueller Ausfall für jedes Dokument.


### R01 · P1 · Eine Drive-Übernahme prüft den lokalen Stand vor, aber nicht nach der Sicherung

**Auslöser:** Eine entfernte Fassung darf übernommen werden, der lokale Text ist beim Vergleich noch unverändert. Während die vorherige lokale Fassung gesichert wird, schreibt der Anwender weiter.

[synchronizeEntry](../../web/src/drive-workspace.ts#L297) erfasst nach dem Download erneut den lokalen Stand und prüft `dirty(entry)`. Das ist ein vorhandener, sinnvoller Schutz. Anschließend ruft es jedoch [replaceEntryDocument](../../web/src/workspace.ts#L526) auf: `capture()` → `await backupEntry(...)` → bedingungsloser Austausch von `Entry.document` und EditorState. Zwischen Sicherung und Austausch fehlt der Vergleich einer erwarteten Inhaltsrevision. Das Backup wurde bereits vor den neuen Zeichen geklont.

**Reproduktion:** Die originale Übernahmefunktion wurde aufgerufen; allein die erfolgreiche `oncomplete`-Benachrichtigung der betreffenden IndexedDB-Sicherung wurde gehalten. In diesem Fenster wurden echte Tastaturzeichen ` LOKALE EINGABE` geschrieben. Nach Freigabe enthielten Editor und Dokument ausschließlich `REMOTE SYNTHETISCH.`; die davor angelegte Sicherung enthielt nur `Ausgangstext.`. `hasUnsaved()` war anschließend falsch. Der neue Text befand sich weder im aktuellen Dokument noch in dieser Sicherung; der Austausch erzeugte zudem einen neuen EditorState ohne dessen Undo-Historie.

**Einordnung:** Reproduzierter Fehler im originalen lokalen Übernahmepfad. Der zugehörige Netzwerkpfad wurde gelesen, aber nicht mit echtem Google ausgeführt. Die kontrollierte Verzögerung beweist die fehlende Zustandsprüfung, nicht die Häufigkeit auf einem bestimmten Gerät. Eine währenddessen zufällig abgeschlossene andere Wiederherstellungskopie kann zusätzliche Rettungsmöglichkeiten bieten; sie macht den Austausch nicht korrekt.

**Notwendig:** Übernahme als bedingten Dokumentbefehl ausführen: erwartete Dokumentidentität und Inhaltsrevision vor der Sicherung merken, unmittelbar vor dem synchronen Austausch erneut vergleichen; bei Änderung Text erhalten und Konflikt/erneute Prüfung anbieten. Auch Schließen, Verwerfen, Kontowechsel und Tabwechsel gehören in diesen Gültigkeitsvertrag. Keine längere Eingabesperre als allgemeine Lösung.

### R02 · P1 · Tauri-Speicherquittung ist nicht an die tatsächlich gesendeten Bytes gebunden

Quelle: [nativeSave, Zeilen 62–89](https://github.com/StromschlagProductions/Stromscript/blob/48d058def084550a1fa3f30993747357c82cba72/web/src/native-files.ts#L62), gemeinsam verwendetes [confirmSaved](../../web/src/workspace.ts#L242).

**Auslöser:** Speichern läuft; die Oberfläche bleibt beschreibbar. Während IPC/Dateioperation wartet, erneuert ein Autosave oder Tabwechsel `entry.document`. Gesendet wird `JSON.stringify(entry.document)` vor dem `await`; nach der Antwort bestätigt `confirmSaved(entry, entry.document, entry.name)` dagegen den dann aktuellen, veränderlichen Stand.

**Reproduktion:** Originales Tauri-Frontend in Chromium mit synthetischer nativer Brücke. `native_write` nahm die Bytes mit `Ausgangstext.` an und hielt die Antwort. Danach wurden ` NEUER TEXT` getippt und der reguläre Autosave abgewartet. Nach erfolgreicher synthetischer Antwort meldete `nativeSave` Erfolg; `savedDocument` enthielt bereits den neuen Text, obwohl er in den gesendeten Bytes fehlte; `hasUnsaved()` war falsch. Eine zusätzliche manuelle Erfassung vor der Freigabe war in diesem Lauf nicht nötig.

**Auswirkung:** Falsche Gesichert-Anzeige und fehlender Schließschutz für noch nicht in der Datei befindlichen Text. Der Rust-Dateiersatz selbst wird damit nicht als fehlerhaft bezeichnet; die Bestätigung wird bereits im Frontend falsch zugeordnet.

**Notwendig:** Einen unveränderlichen Speicherauftrag mit Dokument-ID, Inhaltsrevision, Ziel, Name und exakt serialisiertem Snapshot bilden. Ausschließlich diesen Snapshot quittieren. Neuere Eingaben bleiben ungesichert, bis ihr eigener Auftrag bestätigt ist. Dasselbe Prinzip an allen lokalen/Drive-/Exportgrenzen prüfen. Fehler beim anschließenden Workspace-Commit von einem bereits erfolgreichen Dateiersatz unterscheiden; beide Vorgänge haben eigene Quittungen.

### R03 · P1 · Rollenidentität hängt von einem neu aufgebauten Namenscache außerhalb von Undo ab

Quellen: [Modelldaten und toEditor](../../web/src/model.ts#L245), [fromEditor](../../web/src/model.ts#L313), [Rollen-Umbenennung](../../web/src/management.ts#L246), [Registeraktivierung](../../web/src/workspace.ts#L181).

**Auslöser und Reproduktion:** Synthetische Rolle ALPHA mit bestehender UUID und finaler Sprecherzuordnung über die echte Rollenverwaltung in BETA umbenennen; zu einem anderen Dokument und zurück wechseln; Undo ausführen und erfassen. Der Text wurde korrekt ALPHA, aber sein Rollenabsatz bekam eine neue UUID. Rollenregister und finale Sprecherzuordnung blieben an der ursprünglichen UUID mit Name BETA. Redo stellte BETA unter der alten UUID wieder her. Absatz-IDs blieben unverändert.

**Ursache:** Die Textänderung liegt in der ProseMirror-Historie, die Namens-/Registeränderung außerhalb. `toEditor` leert `roleIds` und baut die Zuordnung aus dem aktuellen Snapshot neu auf. `fromEditor` rekonstruiert `role` aus dem Namen und benutzt die im Editorattribut vorhandene Rollen-ID nicht als verlässlichen historischen Bezug. Der nach Undo wieder auftauchende Name ist nach dem Tabwechsel unbekannt. Das ist kein bloßes Anzeigeproblem: Berichte und Casting referenzieren UUIDs.

**Notwendig:** Rollenidentität und registerwirksame Umbenennung als zusammenhängenden semantischen Befehl/Historieneintrag behandeln. Neue Namen beim normalen Schreiben dürfen weiterhin gemäß Dateivertrag neue Rollen bedeuten; globales Umbenennen muss dagegen Identität und Verwaltungsbezüge durch Undo/Redo erhalten. Serialisierung sollte eine reine Projektion sein und weder Identitäten erzeugen noch Register umbenennen. Bestehende Aliasse, getrennte Alt-IDs und unbekannte Felder erhalten.

### R04 · P2 · Speicherentlastung endet vor der Vorbereitung des Gesamtsnapshots

Quellen: [persistWorkspace](../../web/src/workspace.ts#L132), [Workertransport](../../web/src/workspace-store.ts#L67), [CAS-Commit](../../web/src/workspace-commit.ts#L5), [geschlossene Einträge](../../web/src/workspace.ts#L323), [Backuparray](../../web/src/workspace.ts#L497).

**Auslöser:** Eine einzige Änderung oder ein Ansichts-/Registerwechsel bei gewachsenem lokalem Bestand. Vor der Queue werden auf dem UI-Thread das gesamte Workspaceobjekt und für lokale Ziele weitere gespeicherte Dokumentkopien erzeugt. `postMessage` überträgt später erneut den vollständigen Snapshot. Geschlossene Dokumente werden aus `order`, aber nicht aus `documents` entfernt. Die Queue begrenzt die Zahl vorbereiteter Zwischenstände nicht. Ein langsamer Commit lässt weitere vollständige Snapshots auflaufen.

**Nachweis:** Bei konstant zwei offenen Reitern enthielten die tatsächlichen Workspacekopien 2, 8 und 24 Dokumente. Darin wurden 1.048.576, 7.340.032 und 24.117.248 Zeichen synthetischer Importnutzlast mitgenommen, obwohl die zusätzlichen Dokumente geschlossen waren. Das misst kopierte Daten, keine Millisekunden. Das normale 224-Seiten-Raster mit anderer Bestandssituation bestand.

Daneben liegt `backupEntry` mit der gesamten Sicherungsliste weiterhin im Hauptthread-IndexedDB-Pfad; der neue Workspace-Worker deckt diese Operation nicht ab. Unbegrenzte angeheftete Sicherungen sind absichtlicher Bestandsschutz, benötigen aber eine Speicher-/Aufbewahrungsstrategie. Kontingentfehler dürfen nie bestätigte Textsicherung vortäuschen.

**Notwendig:** Dokumentdatensätze und Workspace-Metadaten innerhalb atomarer Transaktionen getrennt adressieren; nur geänderte Datensätze übertragen. Eine laufende und eine neueste wartende Wiederherstellungsabsicht begrenzen. Uploadpläne, Konflikte, Close-/Verwerfentscheidungen dürfen dabei nicht zusammengefasst oder verloren werden. CAS und idempotente Commit-IDs erhalten. Eine Migration benötigt eigene Wiederanlauf-/Fehlernachweise. Das ist ein Umbau des Persistenzkoordinators, kein Anlass, den geschützten Workercommit durch ungeschütztes Speichern zu ersetzen.

### R05 · P2 · Die Invalidierungsgrenze ist noch überwiegend das ganze Dokument

[UUID-Plugin](../../web/src/main.ts#L62) läuft bei jedem `docChanged` über sämtliche Absätze. [scriptIndex](../../web/src/script-index.ts#L8) spart Textanalyse unveränderter Absätze, baut aber Positions-, Szenen-, Take- und Besetzungsarrays für jeden neuen Dokumentknoten komplett. Die [Dialogoptimierung](../../web/src/refinement.ts#L30) vermeidet bereits viele vollständige Dekorationsneubauten; außerhalb ihres Spezialfalls wird alles neu abgeleitet.

[refresh](../../web/src/main.ts#L302) wird sowohl für Text als auch Auswahl aufgerufen. Es erzeugt Szenenschlüssel und Vorschlagslisten neu und entfernt `aria-current` an anderen Szenen. [Refinement.refresh](../../web/src/refinement.ts#L764) parst alle Umbruchpositionen und filtert sie für jeden Szenenanfang und jedes Szenenende. Bei S Szenen und P Seitenumbrüchen ist dieser Teil O(S×P), auch bei einem einfachen Pfeilschritt. Popups werden neu aufgebaut; anschließende Geometrieabfragen können Browserlayout erzwingen. Nicht jede Eingabe zeigt ein Popup.

**Auswirkung:** Die Kosten kleiner Änderungen wachsen mit Dokument/Seitenbestand; mehrere voneinander unabhängige Callbacks wiederholen UI-Arbeit. Der Ereignisnachweis mit drei Statistikereignissen belegt diese Mehrfachauslösung. Er belegt keine drei vollständigen `analyze()`-Aufrufe: Die frühere Gesamtanalyse wurde aus diesem Pfad entfernt und wird hier nicht erneut als offener Fehler behauptet.

**Notwendig:** Pro Transaktion einen Änderungsumfang bestimmen und Textindex, Rollennamen, Seitentabelle und Auswahl getrennt invalidieren. Szenenseitenbereiche nur bei geänderten Umbrüchen erneuern, Cursorort über Positionssuche bestimmen, DOM nur bei geänderten Werten schreiben. PM-Knoten-/Absatzcaches erhalten. Zuerst diese konkreten Kosten begrenzen; ein eigener Texteditor oder eine vollständige Viewportvirtualisierung ist daraus nicht zwingend abzuleiten.

### R06 · P2 · Lange Einzelabsätze brechen die behauptete lineare Umbruchplanung

Quellen: [keepThrough](../../web/src/pagination-rules.ts#L6), [zweiter Paginationdurchlauf](../../web/src/pagination.ts#L300), [Absatzmessung und Zeitscheiben](../../web/src/pagination.ts#L84), [PDF-Gruppierung](../../web/src/output.ts#L278).

**Auslöser:** Ein importierter oder eingefügter Dialogabsatz mit sehr vielen weichen Zeilen/Umbruchzeilen. `keepThrough(rows, i)` sucht für jede Zeile erneut bis zum Absatzende. Bei L Zeilen desselben Absatzes ergibt allein diese Suche L×(L−1)/2 Schritte. Die gemeinsame Funktion wird von der Bildschirm- und PDF-Projektion verwendet.

**Reproduzierter Aufwandsnachweis:** Originales `keepThrough` für jede Zeile eines Dialogabsatzes aufgerufen und numerische Arrayzugriffe über einen Proxy gezählt: 256 Zeilen → 32.896 Zugriffe; 512 → 131.328; 1.024 → 524.800; 2.048 → 2.098.176. Verdoppelung vervierfacht den Aufwand annähernd. Das ist ein Algorithmusnachweis, kein gemessener mehrsekündiger UI-Stillstand.

Zusätzlich wird im ersten Durchlauf erst **nach** einem vollständigen Absatz ggf. unterbrochen; `metrics` kann beliebig viele Text-/Rangeabfragen ohne Zwischenpause ausführen. Der nachfolgende gesamte Zeilendurchlauf und der Layout-Commit besitzen keine 8-ms-Unterbrechung. Die bestehende Generation verhindert veraltete Übernahmen zwischen Zeitscheiben, kann aber keine bereits laufende synchrone Arbeit unterbrechen. Eine pauschal lineare Beschreibung des gesamten Layouts ist deshalb zu korrigieren.

**Notwendig:** Absatzenden und Zusammenhaltebereiche einmal vorberechnen; Layoutarbeit an belastbaren Arbeitsmengen begrenzen. Für kalte/neu importierte sehr lange Absätze und viele kurze Absätze getrennt messen. Geänderte Geometrie und bestehende Absatzmesscaches erhalten. Worker eignen sich für numerische Planung, nicht unmittelbar für DOM-Range-Messungen.

### R07 · Vor regulärer Tauri-Auslieferung · Atomarer Ersatz ist noch keine vollständige Dateiarchitektur

Der [Rust-Dateispeicher](https://github.com/StromschlagProductions/Stromscript/blob/48d058def084550a1fa3f30993747357c82cba72/desktop-tauri/src-tauri/filestore/src/lib.rs#L88) ist ein erhaltenswerter Kern: temporäre Datei im Zielordner, Flush, Rücklesen, Sicherung der alten Fassung, erst danach Rename, Fehlerbereinigung. Es gibt keinen ungeschützten direkten Schreibfallback. Das ist substanzieller Bestandsschutz.

**Offene strukturelle Grenze:** Kein erwarteter Dateistand wird von Öffnen bis Speichern mitgeführt oder beim Commit verglichen; kein Dateilock bzw. koordinierter Ausschluss fremder Schreiber ist implementiert. Die alte Datei wird unabhängig vom ursprünglich gelesenen Zustand gesichert und ersetzt. Zwei Instanzen oder ein externer Editor können daher in der Anwendung unbemerkt auf veralteter Basis speichern. Sicherungen können Text erhalten, lösen aber weder die Konkurrenz noch die falsche aktive Fassung. Der Frontend-Schalter `saving` serialisiert nur diese JavaScript-Instanz. Die Wiederherstellung kann zudem einen weiteren Tab an denselben Pfad binden, während normales Öffnen offene Pfade nur per kleingeschriebenem String vergleicht ([Öffnen/Wiederherstellung](https://github.com/StromschlagProductions/Stromscript/blob/48d058def084550a1fa3f30993747357c82cba72/web/src/native-files.ts#L104)).

Die [nativen Befehle](https://github.com/StromschlagProductions/Stromscript/blob/48d058def084550a1fa3f30993747357c82cba72/desktop-tauri/src-tauri/src/lib.rs#L180) nehmen außerdem vollständige Frontendpfade entgegen; ein serverseitig gebundener Dateihandle-/Zielvertrag fehlt. Die Konfiguration enthält ausdrücklich [`csp: null`](https://github.com/StromschlagProductions/Stromscript/blob/48d058def084550a1fa3f30993747357c82cba72/desktop-tauri/src-tauri/tauri.conf.json#L23). Das ist eine bekannte Prototypgrenze; hier wurde kein Angriff entwickelt oder reproduziert.

**Notwendig:** Einen Datei-Adapter mit kanonischer Zielidentität, Bindung an bewusst gewählte Ziele, dokumentierter Konkurrenzstrategie und bedingtem Speicherabschluss definieren. Ein bloßer vorheriger Hashvergleich ohne Ausschluss des Zeitfensters bis Rename genügt für eine harte Mehrschreibergarantie nicht. Erwartete Konflikte verständlich behandeln; Original und Sicherungen erhalten. Die CSP mit den tatsächlich benötigten lokalen Assets, Workern und künftigen Plattformdiensten festlegen und im Paket testen. Die vorhandenen IO-Primitiven weiterverwenden. Desktop-Google-Anmeldung ist im geprüften Prototyp noch abgeschaltet und darf nicht als fertig gelten.

### R08 · P2 · Darstellung ist funktional gemeinsam, aber noch kein gemeinsam abgenommener Rendervertrag

Web verwendet kanonische A4-Maße, `transform: scale(...)`, Absatz-Containment und einen eigenen Papierlayer ([CSS](../../web/src/style.css#L229)). Bildschirmseiten werden an DOM-Kopien gemessen; PDF verwendet eigene Schriftmetriken und Platzierungen mit gemeinsamen Zusammenhalteregeln. Das sind zwei Projektionen; der gemeinsame Regelhelfer garantiert allein noch keine identischen Zeilenumbrüche für alle Schriften, Profile und Dokumente.

**Bereits berücksichtigt:** Tauri-Commit `48d058d` setzt `body.native-shell #paper { will-change: auto; }` und ergänzt einen verpflichtenden Schärfetest im Prototypworkflow. Der Korrekturkandidat ist also bereits im untersuchten Stand vorhanden; seine vollständige Wirksamkeit wird hier nicht als bewiesen behandelt. Der Browser behält seine gemessene Layeroptimierung und ist nach dem neuen Anwenderbefund ebenfalls von wechselnder Schärfe/Positionswirkung betroffen. Daraus wird hier weder eine weiter offene fehlende CSS-Korrektur noch eine unabhängige Windows-Entwarnung abgeleitet.

Der [Schärfetest](https://github.com/StromschlagProductions/Stromscript/blob/48d058def084550a1fa3f30993747357c82cba72/web/tests/tauri-sharpness.spec.ts#L91) misst Kantenstärke und Farbunterschiede im ganzen Absatzausschnitt. Farbunterschiede entstehen auch durch bewusst farbige Skriptelemente. Der Schwellwert ist deshalb kein allgemeiner Nachweis identischer ClearType-Glättung. Screenshots, mehrere Cursorstellen, DPI-Vektoren und die reale App sind sinnvoll; Blinkphasen, kurze Eingaben und eine geprüfte monotone Vergleichsregion müssen die Abnahme ergänzen. Das reine Screenshotmaß darf die persönliche Sichtprüfung nicht ersetzen.

**B09:** Beim Tabwechsel werden EditorState, globale Ansichtsattribute, Titelblatt, Scrollstand und asynchroner Seitencommit in verschiedenen Schritten gewechselt ([activate](../../web/src/workspace.ts#L181), [loadView](../../web/src/refinement.ts#L475), [Papierflächen](../../web/src/pagination.ts#L368)). `#paper` ist in Seitenansicht transparent, Weiß kommt von separaten Flächen. Diese Aufteilung ist ein prüfenswerter Mechanismus für vorübergehende falsche Flächen; sie beweist nicht die Ursache des gemeldeten grauen Aufblitzens. Hier wurde keine passende dynamische WebView2-Aufnahme erzeugt. B09 bleibt offen; B08 einschließlich der neuen Browserbeobachtung ebenfalls. Rasteränderung bei unverändertem Zeilenrechteck, tatsächliche Absatz-/Zeilenverschiebung und bloße Scrolländerung müssen dabei getrennt erfasst werden.

**Notwendig:** Layout-Ergebnisse mit Dokument-/Geometrie-/Schriftgeneration kennzeichnen und Papierflächen, Nummern, Umbruchdekorationen und Extent zusammen übernehmen. Tabwechsel über mehrere Frames mit derselben synthetischen Datei beobachten. Schärfe, Scroll-/Cursorstabilität, tatsächliche Eingabereaktion und PDF-Geometrie gemeinsam prüfen. Keine pauschale Rücknahme der 0.6.3-Optimierung und kein neuer Renderstack ohne diesen Nachweis.

## 4. Komponentenentscheidung

| Komponente | Entscheidung | Begründung / Grenze |
| --- | --- | --- |
| Tiptap / ProseMirror, Tastatur-/IME-Grundlage | **Erhalten** | Tragfähiger Transaktions-/Auswahl-/Historykern; die Fehler verlangen keinen eigenen Cursor-/Undo-Motor. |
| Native v1/v2-Dateien, gemeinsame Fixtures, UUIDs, unbekannte Felder | **Erhalten** | Kompatibilitätsbestand und prüfbare Verträge. Neue Referenzen explizit migrieren. |
| Model-/Workspace-Zustandskoordination | **Betroffenen Teil ersetzen** | Globale aktive Register, side-effect-behaftete Projektion und getrennte Historien erzeugen R01–R03. Ein dokumentgebundener Session-/Befehlskern soll sie ablösen; kein zweites parallel maßgebliches Dokumentmodell hinzufügen. |
| IndexedDB-CAS und idempotenter Worker-Commit | **Erhalten, Persistenzaufteilung überarbeiten** | Schutz funktioniert und wird getestet; Vorbereitung und Queue skalieren mit zu viel Bestand. |
| `scriptIndex`, Absatz-/Geometriecaches | **Erhalten und gezielt erweitern** | Vermeiden bereits teure Wiederholungen. Änderungsbereiche und separate Auswahlprojektion fehlen. |
| Pagination / Bildschirm- und PDF-Projektion | **Überarbeiten** | Gruppierung vorkomputieren, Arbeitsmengen begrenzen, Layoutzustand gemeinsam übernehmen; keine belegte Notwendigkeit eines vollständigen Satzengineersatzes. |
| Drive-Revisionsgraph, dauerhafte Uploadabsichten, Rücklesen, ETag/If-Match | **Erhalten** | Bewusste Konflikte, verlorene Antworten und aktuelle Datei sind bereits berücksichtigt; lokale Übernahmekoordination korrigieren. |
| Rust-Dateiprimitiven und schmale native Brücke | **Erhalten, Adaptervertrag vervollständigen** | Atomarer Ersatz und Sicherungen brauchbar; Quittung, Dateikonkurrenz und Zielbindung fehlen. |
| Casting, Rollen, Titelblatt, Berichte | **Erhalten, an Sessionbefehle anschließen** | Bestehende Nutzdaten und Funktionen bleiben; Metadaten-/Identitätsänderungen dürfen nicht außerhalb ihrer Revision erfolgen. |
| Vorbereitung Spielzeitadapter | **Erhalten, Anschluss gesondert prüfen** | Worker-/Antwortgültigkeit bereits vorhanden; tatsächliche Editorintegration und Prognosegüte sind offen. |
| Qt | **Als Rückfallversion erhalten** | Kein paralleler Neubau künftiger Module. Nur separat beauftragte kritische Bestandspflege. |

Qt wurde gezielt vergleichend gelesen: [snapshot/contentAnalysis](../../src/editor.cpp#L265) besitzen Revisionscaches; Layout-/Undo-Nachlauf wurde bereits angepasst. [Lokale Sicherung](../../src/window.cpp#L574) und `QSaveFile` liefern erhaltenswerte Vergleichseigenschaften. Eine vollständige Qt-Architektur-/Windowsprüfung wurde nicht durchgeführt. Seine andere Renderengine ist weder Beweis für Webfehler noch automatisch geeignete Zukunftsarchitektur.

## 5. Erweiterbarkeit ohne Belastung des unmittelbaren Schreibpfads

**Notwendige gemeinsame Grenze:** Jede Dokument-Session braucht stabile lokale/native Identität, monoton fortschreitende Inhaltsrevision auch bei Undo/Redo, referenzierbare unveränderliche Snapshots und explizite semantische Befehle. `mutation` und Speicher-`revision` in `workspace.ts` erfüllen dies noch nicht: Sie zählen auch Ansicht/Speicheraufrufe und sind global. Dokument-, Geometrie-, Auswahl- und Auftragsgeneration müssen unterschieden werden. Ergebnisse gelten nur für passende Dokument-/Inhalts-/Optionsgenerationen.

Der [vorbereitete RuntimeWorkerClient](https://github.com/StromschlagProductions/Stromscript/blob/97578b938eebdea3ed483177020044e4e49d3ee6/shared/runtime-analysis/worker-client.js#L1) enthält bereits 180-ms-Entprellung, sofortige Invalidierung, höchstens eine aktive und eine neueste wartende Anfrage, Timeout und Identitätsprüfung. Er projiziert nur verbrauchte Skriptfelder. **Diese Arbeit ist vorhanden und soll nicht neu erfunden werden.** Der Anwendung fehlt noch der passende Session-/Snapshotanschluss. Ein ProseMirror-Knoten ist dabei noch kein natives `Document`; die sichere Projektion ist ein eigener, zu messender Schritt. Für reine Cursorbewegungen sollte dieselbe Textanalyse weiterverwendet werden können; der gegenwärtige Adapter berechnet bei `analyze` erneut und beweist diese Optimierung noch nicht. Vollprojektion und Structured Clone bleiben trotz Worker Hauptthreadarbeit.

| Geplante Funktion | Passender Anschluss und erforderliche Eigenschaft |
| --- | --- |
| I01 Spielzeit / Live-Timeline | Vorbereiteten Worker hinter revisionsgebundene Textprojektion setzen; Cursor per Absatz-ID und UTF-16-Offset einschließlich weichem Umbruch abbilden. Nicht jede Cursorbewegung braucht neue Gesamtanalyse. Modellparität, Kalibrierung und Markus-Vergleich bleiben unterschiedliche Nachweise. |
| I02 Sprache / I07 Diktat | Absatzbezogene Aufträge, veraltete Markierungen verwerfen bzw. durch Transaktionsmapping verschieben; Wörterbuchversion berücksichtigen. Diktat als bewusste semantische Einfügeoperation mit Undo, keine unkontrollierte Textneusetzung. |
| I03 GEORGE/STEVEN / I08 Strukturhilfen | Optionale lokale Plattformdienste mit explizitem Snapshot, Abbruch, Timeout und Antwortgeneration; Vorschlag erst durch bewussten Befehl übernehmen. Normales Schreiben benötigt weder Dienst noch Konto. Keine neuen Qt-Anbindungen. |
| I04 Fassungen / Kommentare | Stabil referenzierte Szenen/Absätze/Takes und Fassung; Übernahme als bedingter Befehl samt Backup. Weder sichtbare Nummer noch Name ist eine dauerhafte Referenz. |
| I05/I06 Casting, Sprecherunterlagen und Berichte | Dieselben Personen-/Rollen-IDs, private Verwaltungsdaten von Ausgaben trennen; lange Berichte/PDF auf angefordertem Snapshot erzeugen. Bestehende Funktionalität erhalten. |
| I11 Dual Dialog / I14 Produktion / I16 Nummernfixierung | Gleichzeitigkeit und Produktionsidentität ausdrücklich modellieren, aktuelle Reihenfolgenummern weiterhin ableiten. Flaches Absatzschema nicht stillschweigend mit CSS zu paralleler Semantik erklären; Referenzen und spätere Formatmigration definieren. |
| I13/I18–I20 Gestaltung, Register und Werkstattleiste | Ansichtsprojektionen derselben Session; keine zusätzliche maßgebliche Datenkopie in einer Seitenleiste. B10/leerer Workspace ist ein konkreter Wunsch, kein Grund, eine Funktion zu streichen. |

Funktionen werden durch diese Bewertung nicht aus der Roadmap entfernt. Für die vorbereiteten Module wurden zusätzlich konkrete Schnittstellen und ausgewählte Implementierungspfade gelesen; das ist keine vollständige Funktions-/Modellabnahme dieser Branches:

| Vorbereiteter Stand | Tragfähiger vorhandener Vertrag | Noch nötige Hostintegration |
| --- | --- | --- |
| [Sprache, `8be131f`](https://github.com/StromschlagProductions/Stromscript/blob/8be131f62fc5169bfb9e9092c5907c9b0505c4e9/shared/language-tools/API.md) | Absatz-/Wörterbuchcaches, begrenzter Wortcache, UTF-16-Offsets, erwarteten Text prüfende Ersetzungspläne; `forgetDocument`/Engine-`dispose`. [Worker](https://github.com/StromschlagProductions/Stromscript/blob/8be131f62fc5169bfb9e9092c5907c9b0505c4e9/shared/language-tools/worker.js) verarbeitet Anfragen seriell. | Clientseitige Begrenzung/Ersetzung wartender Prüfungen, Antwort-ID plus Dokumentrevision, kündbarer Worker für teure Regex, Format-/History-erhaltende PM-Befehle; WASM/Wörterbücher lokal paketieren. Serielle Workerqueue allein verhindert keinen Stau. |
| [Fassungen, `10f3318`](https://github.com/StromschlagProductions/Stromscript/blob/10f3318d55fe7d5caef3c4c935987692db8df130/shared/revisions-annotations/API.md) | Eigenständige unveränderliche Fassungen, Take-ID aus Rollenabsatz-ID, UTF-16-Anker, geprüfte Wiederherstellungspläne. [IndexedDB-Speicher](https://github.com/StromschlagProductions/Stromscript/blob/10f3318d55fe7d5caef3c4c935987692db8df130/shared/revisions-annotations/indexeddb-storage.js) trennt Objekte und Head und prüft erwarteten Head in der Schreibtransaktion erneut. | Begleitarchiv und nativen Workspace gemeinsam sichern/wiederherstellen; kein zweiter konkurrierender aktiver Dokumentzustand. `RevisionProject` erst bei bewusstem Fassungsbefehl aktualisieren, keine Vollarchive pro Taste. Migration/Drive-Verpackung und Nummernfixierung gesondert definieren. |
| [GEORGE/STEVEN, `683ba86`](https://github.com/StromschlagProductions/Stromscript/blob/683ba86657c93c538f2dcc433f8f5b4700aa8d8c/modules/creative-intelligence/INTEGRATION.md) | Python-JSON-Einmalprozess, explizite Quellen, Manifest mit Projekt/Variante/Revision, lokale Ollama-Anbindung mit Zeit-/Kontextgrenzen; Vorschläge statt automatischer Änderungen. Provider hat bereits Abbruch-/Timeoutlogik. | Tauri-Prozessadapter statt alter Qt-/QProcess-Idee; kein generischer Shellaufruf. Browser kann Python nicht direkt laden und braucht optionalen geprüften lokalen Dienst. Quelladapter erwartet **Codepoints**, Host muss UTF-16 umrechnen. Ergebnis/Manifest, bewusste Übernahme und lokale Gedächtnissicherung koordinieren. |
| [Spielzeit, `97578b9`](https://github.com/StromschlagProductions/Stromscript/blob/97578b938eebdea3ed483177020044e4e49d3ee6/shared/runtime-analysis/INTEGRATION.md) | Bereits begrenzter Client/Worker und revisionsgebundene Antworten, unveränderter Kern, Cursorprojektion. | Host-Snapshot ohne Verwaltungs-/Importnutzlast, echte Cursorabbildung, Analysewiederverwendung, Paket/CSP und Gesamtlastnachweis. |

Die fachlichen Kerne sollten damit nicht wegen der Hostprobleme verworfen werden. **Fehlend ist eine gemeinsame Integrationsschicht**, die Dokumentidentität, Revision, Snapshotumfang, Offsetkonvention, Abbruch, Lebensende und bewusste Befehlsübernahme für alle Module verbindlich macht. Produktion/Casting lesen dann dieselbe Session und deren stabile Referenzen. Ein neues Modul direkt an `onUpdate`/`refresh` oder an ein weiteres globales `project` zu hängen, würde die gegenwärtige Kopplung ausweiten.

## 6. Begrenzter Umsetzungsplan mit Abnahme

Die folgenden Arbeitspakete sind ein Vorschlag für nachfolgende, ausdrücklich zu beauftragende Programmänderungen. Sie sind hier nicht implementiert.

1. **Dokumentbefehle und Speicherquittungen konsolidieren (R01–R03).** Dokumentgebundene Revision und reine Snapshotprojektion einführen; globales Rollenrename samt Verwaltungsbezügen historisieren; Speicher-/Übernahmeabsichten unveränderlich machen. Abnahme: ALPHA→BETA→Tabwechsel→Undo/Redo bewahrt Rollen-/Personen-/Absatz-IDs, Casting und unbekannte Felder; gehaltene Dateiantwort bestätigt nur gesendete Bytes; Eingaben vor, während und nach Backup/Download/Tab-/Kontowechsel bleiben erhalten. Fehler und Abbruch schließen kein ungesichertes Dokument. Dieselben Vektoren im Browser und gepackten Tauri-Frontend.
2. **Lokale Persistenz und Datei-Adapter begrenzen (R04/R07).** Atomare geänderte Datensätze, begrenzte Warteschlange, explizite Sicherungs- und Zielquittungen; Dateiidentität und Konkurrenzstrategie festlegen. Abnahme: offene und geschlossene synthetische Projekte mit Importmetadaten/Bildern; fremder Workspacecommit und verlorene eigene Bestätigung bleiben geschützt; zwei Schreiber am selben Dateiziel führen zu erkanntem Konflikt statt stiller Bestätigung. Quota, voller Datenträger, fehlende Berechtigung und Neustart erhalten bisherige Fassung und Uploadplan. Migrationsabbruch muss wiederaufnehmbar sein. Maximales Alter ungesicherter Eingaben auch bei minutenlangem Tippen definieren und prüfen; geschlossenen Bestand bedarfsgerecht laden. Festgelegte Mehrdokument-/Dialogsitzung nach GC auf Heap, DOM und Listener prüfen, statt nur einmaligen Start zu testen.
3. **Ableitungs-/Layoutarbeit begrenzen (R05/R06).** Ein Änderungsauftrag je Transaktion, separate Auswahlprojektion, vorberechnete Umbruchgruppen und zusammenhängender Layout-Commit. Abnahme: Cursorbewegung erneuert keine dokumentweiten Szenenseitenbereiche; Verdoppelung der Zeilen eines Einzelabsatzes verdoppelt statt vervierfacht Gruppierungsaufwand; neue/kalte Schriften, langer Einzelabsatz, viele kurze Absätze, Format-/Szenenänderung und Undo bleiben korrekt. Bestehendes achtteiliges Langraster und gemeinsame Grenzwerte unverändert ausführen; zusätzlich wachsenden geschlossenen Bestand und längeres ununterbrochenes Tippen messen.
4. **Darstellung und genau einen ersten Modulanschluss abnehmen (R08/I01).** Zuerst B08/B09 im Browser unter Windows **und** im realen Tauri-Paket mit 100/125/150 % DPI und allen sechs Skriptzoomstufen: neu/eingefügt/importiert, Cursorwechsel, Blinkphasen, Eingabe, Tabwechsel, Seiten-/fortlaufende Ansicht. Gleichzeitig Cursor-/Undo-/Latenz- und PDF-Geometrienachweise. Anschließend vorbereiteten Spielzeitadapter an die Session hängen: kein Gesamtmodelllauf im Tastencallback, veraltete/fremde Antworten ignorieren, Workerfehler blockiert Schreiben nicht, Offlinepaket/CSP lädt Worker. Unveränderten Kern gegen bestehende Baseline prüfen; Prognosequalität separat bewerten.

**Optional, erst nach Messung:** vollständige Viewportvirtualisierung, umfassenderes inkrementelles Satzsystem, Transferformate/Shared Memory und weitere Workeraufteilung. Dafür liegt noch kein Beleg vor, der die zusätzlichen Eingabe-/Auswahlrisiken rechtfertigt. Ein eigener Editor, neue Programmiersprache oder Totalneustart sind keine notwendigen ersten Maßnahmen.

## 7. Ausgeführte Prüfungen und ihre Aussagekraft

Umgebung: Debian GNU/Linux 13, Node `v24.22.3`, System-Chromium `156.0.8078.79`, headless; vier CPUs Cgroup-Kontingent. Installiert wurden nur die bereits festgeschriebenen npm-Abhängigkeiten in den eigenen Kopien (`npm ci`), keine neuen Produkt-/Testabhängigkeiten. Google-Konfiguration war der synthetische Schlüssel aus dem PR-Prüfworkflow; keine privaten Konten oder Skripte.

| Prüfung | Tatsächliches Ergebnis / Aussage |
| --- | --- |
| Web `npm run build`, main | Erfolgreich, einschließlich TypeScript. Vorhandene Vite-Warnungen zu Font-URLs, Importattributen und Chunkgröße; keine Architekturentwarnung daraus abgeleitet. |
| Tauri-Frontend `npm run build`, `48d058d` | Erfolgreich einschließlich TypeScript; kein Rust-/Windows-Paketnachweis. |
| Vollständige reguläre Chromium-Suite | **101 bestanden, 1 vorgesehen übersprungen**, 4,1 min. Der übersprungene Fall ist das separate opt-in Performance-Raster. Deckt u. a. Datei-/IDB-/Drive-Simulation, UI, Undo, lange Dokumente und PDF ab. |
| Konfiguration und gemeinsame Budgetauswertung | **12/12** Node-Prüfungen bestanden. Unter anderem erkennen sie unvollständige oder funktional falsche Performancebelege. |
| Bestehendes Performance-Raster, PR-Vektor | **8/8 Fälle**, 224 Seiten, Seiten/fortlaufend × Drive getrennt/gehaltener Upload × Mitte/Ende. Je acht echte Zeichen mit 80 ms Abstand, anschließend Befehle/Undo. Alle unveränderten Budgetgrenzen eingehalten. Separat nach Ende der funktionalen Chromium-Suite ausgeführt. |
| Lokale Architekturdiagnostik | Sechs erste Fälle sowie zusätzliche Pfadzählungen für drei Dokumentgrößen, 20 Dokument- und 20 Verwaltungsdialogzyklen und ein gehaltener Clipboardtransfer. Vier Korrektheitsfehler insgesamt reproduziert; Anwendungscode unverändert. |
| WebKit-Startversuch | Vier Fälle konnten vor dem Testbeginn nicht starten: Browserexecutable `webkit-2405/pw_run.sh` fehlt. **Kein WebKit-Verhaltensnachweis.** |

Die Langmessung ergab P95 **57 ms über 64 Zeichen**, längstes Zeichen **69 ms**, höchste gemessene Einzelblockade **185 ms**, längster Befehl **151 ms**. Das jeweilige Raster erfordert auch exakten Text, Cursor und Undo, nicht nur gute Zeiten. [Rohdaten](diagnostics/performance-measurements.json) und [unveränderte Budgetauswertung](diagnostics/performance-budget.md) liegen bei. Gemessen wird Keydown bis zweitem Animationframe als Darstellungsnäherung, kein physischer Tastatur-/Monitorpfad. Die Messung gilt für diese synthetische Last, diese Maschine und 150 % Zoom; insbesondere nicht automatisch für B08, Windows oder 24 geschlossene Großprojekte.

**Warum die drei Fehler trotz grüner Suite relevant sind:** Der vorhandene Rollentest prüft Rename und unmittelbares Undo, aber ohne dazwischenliegenden Tabwechsel. Die Drive-Tests halten Netzwerkantworten; R01 hält die danach folgende lokale Sicherungsbestätigung. Native Dateitests prüfen Schreiben, Fehler und Schließen, aber nicht den neueren Snapshot während einer gehaltenen Schreibantwort. Die Tests haben sinnvolle tatsächliche Eigenschaften; ihnen fehlen konkrete Kombinationen an den Zustandsgrenzen. Bloß weitere Testzahlen zu addieren schließt diese Lücken nicht.

**Warum beobachtete Produktprobleme trotzdem durch die Prüfungen gelangen konnten:**

| Nachweisart | Was sie unabhängig bestätigen kann | Was sie derzeit nicht schließt |
| --- | --- | --- |
| Exakte gemeinsame JSON-Fixtures, echte Tasten und Undo-Präfixe | Tatsächlichen Text-/ID-/Run-Erhalt, deutsche Übergänge und ursprünglichen Cursor gegen feste Erwartungen. Das ist mehr als ein Selbst-Roundtrip. | Wechselwirkungen von Projektmetadaten, Tabwechsel und ausstehenden externen Aktionen müssen kombiniert werden; das Clipboardbeispiel fehlt. |
| Roundtrip mit eigenem Import-/Exportcode | Interne Konsistenz und Erhalt der tatsächlich geprüften Felder. | Beide Richtungen können denselben Formatfehler teilen. Reale Fountain-/FDX-Fremdprogramme und unabhängige Parser bleiben eigene Abnahme. |
| PDF-Platzierungsarrays / gemeinsame Regeln | Vorgesehene Geometrie im eigenen Generator und ausgewählte harte Erwartungen. | Tatsächlich eingebettete Glyphen, gedruckte Maße, Lesbarkeit, fontabhängige Umbrüche und Nutzerästhetik. PDF-Text-/Fontprüfung und tatsächliche Ausgabe ergänzen den internen Test. |
| Fake Google / Fake IPC | Deterministische Konflikt-/Fehler-/Antwortreihenfolgen ohne private Konten. | Tatsächlicher CORS-/OAuth-/Dateisystem-/WebView2-Vertrag. Frühere ETag-Simulation war bereits nachweislich zu günstig; `DRIVE_CONDITIONAL_062` dokumentiert diese Lernstelle. |
| Kurzer Latenzvektor nach fertigem Import | Antwortzeiten einschließlich Funktionsnachweisen für einen klar definierten Warmzustand. | Kalte Font-/Importarbeit, Stundenbetrieb, großer geschlossener Bestand, ununterbrochenes Schreiben, paralleler PDF-Export und neue Modulqueues. |
| Statisches Bild bzw. globales Kanten-/Farbmaß | Sichtbarer Zustand und bestimmte Pixelunterschiede. | Dynamische Schärfekonstanz oder tatsächliche Textpositionsstabilität beim Cursorblinken. Dass eine bestimmte Glättungsfarbe vorkommt, beweist noch keine gewünschte Nutzerqualität. |

Die Lücke ist somit keine pauschal schlechte oder fehlende Testsuite, sondern ein **zu enger Systemvertrag zwischen den Tests**: Funktion, Warmzustandsperformance, Rasterqualität, Lebensdauer und externe Plattform wurden getrennt belegt und anschließend teilweise als Gesamtfreigabe interpretiert. Benötigt werden wenige gezielte integrierte Ablaufvektoren mit gehaltenen Grenzen und unabhängigen Ausgabe-/Sichtnachweisen, nicht nur weitere Tests derselben Implementierungsprojektion.

### Nicht ausgeführt / offene Abnahmen

- Rust-/Qt-Build und deren Tests hier nicht erneut ausgeführt: keine Rust-/Qt-/CMake-Werkzeuge in dieser Umgebung vorgefunden. Keine temporären API-Anpassungen oder Quellcodeersatz vorgenommen.
- Kein gepackter Windows-/WebView2-Lauf, reale native Dateidialoge, DPAPI, Windows-Druck, echte Datenträgerausfälle oder konkurrierende Dateiprozesse. Die bestehende Tauri-Dokumentation berichtet solche Teilprüfungen; das sind Fremdnachweise, keine hier erneuerten Ergebnisse.
- Keine unabhängige B08-/B09-Aufzeichnung, Bohemian-Typewriter-Prüfung, persönliche Schreib-/Gestaltungsabnahme oder Vergleich mit privaten Originalskripten.
- Kein authentifiziertes Google-End-to-End, echter Zweigerätekonflikt, Tokenablauf im Benutzerkonto oder realer CORS-/If-Match-Nachweis. Vorhandene deterministische Drive-Tests ersetzen das nicht.
- Kein vollständiges 54-Fälle-Releaseraster, kein Vorher-/Nachher-Benchmark, kein 32-Fälle-Aufzeichnungskontrolllauf und keine neue Offline-/PWA-Produktionsprüfung. Build-Erfolg beweist weder Betriebssystemintegration noch Offlineabnahme.
- Keine Kalibrierung der Spielzeit, kein empirischer Markus-/ACTORIST-Gleichstand, keine vollständige Prüfung der vorbereiteten KI-/Sprach-/Fassungsmodule oder externer Austauschprogramme.

## 8. Nachweise reproduzieren

[architecture-diagnostics.mjs](diagnostics/architecture-diagnostics.mjs) ist ein ausschließlich lokaler Diagnoseharness; [results.json](diagnostics/results.json) enthält die synthetischen Ergebniszustände. `ok: true` bedeutet, dass der Diagnosefall vollständig lief; die ersten drei Fälle dokumentieren dabei gerade die fehlerhaften Ergebnisse. Der Harness verändert weder Programmdateien noch echte native Dateien und verwendet für Tauri eine synthetische IPC-Brücke. Jeder Fall hat einen eigenen flüchtigen Browserkontext. Die verzögerte IndexedDB-Nachricht lässt den ursprünglichen erfolgreichen Commit bestehen und verschiebt ausschließlich dessen Benachrichtigung.

[path-diagnostics.mjs](diagnostics/path-diagnostics.mjs) zählt Aufrufe/Umfänge an den originalen Laufzeitobjekten, nachdem die jeweils neue Dokumentgröße und fertige Pagination bestätigt sind. Seine Wartezeiten sind reine Abgrenzung der Beobachtungsfenster. Er ist wegen der Instrumentierung ausdrücklich kein Benchmark. [lifecycle-diagnostics.mjs](diagnostics/lifecycle-diagnostics.mjs) erzeugt und schließt eigene synthetische Dokumente/Dialoge, fordert GC über CDP an und hält ausschließlich eine synthetische Clipboardantwort. Die dabei angelegten Browserkontexte werden geschlossen. Beide Zusatzharnesses benötigen nur den main-Devserver.

In eigenen Kopien der oben genannten Commits, nach `npm ci` in `web/`, zwei Vite-Server starten: main auf 5174 und Tauri auf 5175, beide Route `/Stromscript/`. Aus der main-Kopie:

```sh
CHROMIUM_PATH=/usr/bin/chromium node docs/reviews/diagnostics/architecture-diagnostics.mjs
```

Optional `REVIEW_MAIN_REPO`, `REVIEW_MAIN_ORIGIN`, `REVIEW_TAURI_ORIGIN` und `REVIEW_OUTPUT` setzen. Voreinstellung für die Ausgabe ist `work/architecture-review-diagnostics/results.json`. Die Commitangaben im Harness sind Herkunftsangaben dieses Laufs; bei anderer Codebasis zuerst deren Revisionen selbst verifizieren. Der Harness benutzt Dev-Modulimporte und ist kein Test des produktiven Bundles oder eines nativen Dateisystems.

Die regulären Prüfungen folgen den bestehenden Projektbefehlen; die synthetische Drive-Konfiguration wird mit `ci/configure-drive.mjs` entsprechend `.github/workflows/pr-checks.yml` erzeugt. Der gesonderte Langlauf verwendete:

```sh
CHROMIUM_PATH=/usr/bin/chromium \
STROMSCRIPT_DRIVE_CONFIG=/workspace/work/drive-synthetic.json \
STROM_PERF=/workspace/work/performance \
STROM_PERF_SOURCE=7b19dde017611ea112d7663866030a3b0877382f \
STROM_PERF_RECORD=0 STROM_PERF_SIZES=12 \
STROM_PERF_MODES=pages,continuous STROM_PERF_DRIVES=off,upload \
STROM_PERF_LOCATIONS=middle,end \
npm test -- --project=chromium --workers=1 tests/writing-performance063.spec.ts --reporter=line
```

Die absoluten Diagnosepfade dieses Kommandos sind lokale Laufparameter, keine Produktvorgaben. Danach mit `node ci/performance/budget.mjs web <Messdatei>` aus dem Repository die vorhandenen Grenzen auswerten.

## 9. Übergabe, Katalogbezug und Abschlussstand

Berührt: **I21** unmittelbar; **B04/B05/B08/B09** und **I01–I06, I07/I08, I09, I11, I13/I14, I16–I20** als Architektur-/Bestandsschutzbezug. B07 wurde als vorhandener getrennter Kontextmenüpfad eingeordnet, aber nicht als zusätzlich reproduzierter Architekturfehler ausgegeben. B10–B12 bleiben Produktwünsche bzw. Bedienbefunde, keine hier implementierten Änderungen. `BACKLOG.md` wurde wegen paralleler Pflege nicht editiert; diese Prüfung schließt dort keine persönliche Abnahme und keine Funktion eigenmächtig ab.

Die Entscheidungsvorlage lautet: gemeinsame Web-/Tauri-Richtung fortsetzen; Text-/Identitäts- und Quittungsfehler vor großen Integrationen korrigieren; Zustands-/Speicherkoordination als begrenzten zusammenhängenden Umbau beauftragen; übrige Komponenten mit den genannten Prüfungen erhalten und konsolidieren. Der Bericht erteilt keine Freigabe zum produktiven Ersatz von Qt.

Abschließender Remote-Abgleich: **15.12.2026, 20:33:59 UTC**. `main` = `b76a215c2b844fea7a05ed007607b53a372fd9e1`, Tauri = `e6ebcf25391339e64793aaf819c24b12f38515a4`, Spielzeitadapter = `97578b938eebdea3ed483177020044e4e49d3ee6`. Die Änderungen gegenüber den ausführlich geprüften Anfangsständen sind oben getrennt eingeordnet; kein neuer Anwendungscode in diesen Deltas. Nach diesem Stichtag eintreffende Änderungen, laufende Windows-Schärfediagnosen und deren spätere Ergebnisse sind nicht geprüft. Die Entwicklung wird für diesen Bericht nicht angehalten. Lieferung ausschließlich als Bericht und unmittelbar zugehörige Diagnosebelege auf `review/architecture-i21`; danach keine Implementierung.
