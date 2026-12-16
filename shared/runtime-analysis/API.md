# Schnittstelle · Schema 1

Die vollständigen Typen stehen in `index.d.ts`. Kern und Deklarationen liegen nebeneinander; kein Build nötig. `index.js` exportiert:

| Funktion | Vertrag |
| --- | --- |
| `analyze(document, options?)` | Dokument → vollständiges Analyseergebnis |
| `normalizeDocument(document, options?)` | Dokument → akustisches Ereignismodell ohne Originaltext |
| `scheduleTimeline(normalized)` | Ereignismodell → globale Szenen-/Take-/Ereigniszeiten |
| `estimateSpeech(text, wordsPerMinute?, config?)` | Wort-/Satz-/Kommazähler und Sprechdauer |
| `countWords(text)` | Unicode-Wortzähler |
| `configure(overrides?)` | Validierte vollständige Parameterkopie |
| `MODEL_VERSION`, `DEFAULT_CONFIG` | Modellkennung und unveränderliche Standardparameter |

Alle Funktionen arbeiten synchron und verändern ihre Eingaben nicht. Validierungsfehler werfen `TypeError`. Keine Uhr, Zufallszahlen, Speicherung, Telemetrie oder Seiteneffekte im Kern. Ausgaben enthalten IDs und Merkmale, keine Skripttexte oder Projektdaten. Auch IDs und Zeitverläufe können privat sein und bleiben bei späterer Integration lokal.

## Eingabe und Annotationen

Gelesen werden ausschließlich `format`, `version`, `blocks[].id/kind/role/runs`. Unterstützt sind Dokumentversionen 1 und 2, Typen 0–10, drei- und vierteilige Runs. Runs werden ohne eingefügte Trenner zusammengefügt; U+2028 bleibt ein Worttrenner. Zusatzfelder beeinflussen die Analyse nicht. Keine Rückserialisierung des Dokuments.

Der Adapter prüft die konsumierte Struktur, doppelte/leere IDs, Run-Typen und Absatztrenner. Er ersetzt **nicht** die komplette Dokumentvalidierung der Anwendungen: UUID-Syntax, Rollenregister, Casting und Importdaten bleiben deren Verantwortung. Für Test-/Fremdadapter sind beliebige nichtleere ID-Strings erlaubt.

`options = {config?, annotations?}`. Unbekannte Konfigurations- und Annotationsfelder, ungültige Spannen sowie unbekannte Absatz-/Rollenreferenzen werden abgewiesen. Annotationen sind eine separate lokale Begleitdatei, kein Feld des produktiven Dokuments:

```json
{
  "version": 1,
  "roleWordsPerMinute": {"role-ada": 130},
  "blocks": {
    "dialog-a": {"duration": 10},
    "dialog-b": {
      "wordsPerMinute": 160,
      "placement": {"mode":"parallel", "anchorId":"dialog-a:0", "edge":"start", "offset":2}
    },
    "music-a": {"duration":{"low":8,"estimate":10,"high":15}, "placement":{"mode":"sequence"}}
  }
}
```

`duration` ist eine nichtnegative Sekundenzahl oder eine Spanne. Eine gemessene Zahl ersetzt die **gesamte** Dauer des betreffenden Ereignisses, einschließlich Interpunktion. Bei Dialogen ist das nur ohne eingebettete eckige Direktiven zulässig. Solche Dialoge erlauben auch keine Platzierungsannotation; stattdessen Ereignismodell verwenden. `wordsPerMinute` gilt nur für Dialogblöcke; eine Tempodirektive modifiziert diesen Basiswert weiterhin. Rollenraten gelten über alle Takes derselben UUID. Reihenfolge: Blockrate → Rollenrate → globale Rate, danach Tempofaktor.

Szenenüberschriften, Rollenabsätze und Notizen nehmen keine Ereignisannotation an. Für Rollenraten dient `roleWordsPerMinute`. Eine unbekannte Spielanweisung kann mit `duration` als zusätzliche Aufführungszeit präzisiert werden; reine Tempoanweisungen sind keine Dauerereignisse. Szenenbetten dürfen keine eigene Dauer haben. Ein unbekannter Parameter wird nicht stillschweigend ignoriert.

## Zeitspannen und Ergebnis

Jede Spanne hat `{low, estimate, high}` in ungerundeten Sekunden. `high: null` bedeutet **offene Obergrenze**; null ist niemals null Sekunden. Die Spannen sind konservative Modell-/Szenariobereiche unter den gewählten Platzierungsannahmen, keine statistischen Konfidenzintervalle. Alle Zahlen sind endlich und nichtnegativ. Überlauf wird abgewiesen. Erst eine spätere Darstellung rundet.

| Feld | Bedeutung |
| --- | --- |
| `schemaVersion`, `modelVersion`, `config` | Reproduzierbares Schema, Modell und vollständige Parameter |
| `calibrated` | In dieser Version stets `false`, auch bei geänderten Parametern |
| `words` | Alle Dialogwörter, auch bei verwaistem Dialog |
| `speechDuration` | Summe der Sprechdauern einschließlich Satzzeichenpausen; keine expliziten Spielpausen |
| `total` | Zeit vom Beginn der ersten bis zum Ende der letzten Szene |
| `scenes[]` | Stabile Szenen-ID, globale Start-/Endzeit, Dauer, Wortzahl, Ereignis-IDs |
| `takes[]` | ID des Rollenabsatzes, Szenen-/Rollen-ID, abgeleitete laufende Nummer, Wörter, Sprechdauer, Zeitspanne und Ereignis-IDs |
| `events[]` | Akustische Ereignisse mit getrennten Spuren und Quellenbezug |
| `diagnostics[]` | Codes und Absatz-IDs für Annahmen, offene Fragen und fehlerhafte Zuordnungen |
| `coverage` | Anzahl nicht aufgelöster Anweisungen, Ereignisse mit offener Dauer und angenommener Platzierungen |

Ein Take entsteht bei jedem nichtleeren Rollenabsatz, auch ohne Dialog (Stand 0.4.3/0.4.4). Rolle/Szene begrenzen ihn; eine leere Rolle beendet die aktive Zuordnung. Effekte beenden Takes nicht, gehören aber nicht automatisch zu deren Aufführungszeit. Dialoge und Spielanweisungspausen werden zugeordnet. Ein Take ohne akustische Ereignisse hat Dauer null, `start/end: null` und keine erfundene Position. Verwaiste Dialoge bleiben hörbarer Inhalt und werden als `orphan-dialogue` markiert. Dies weicht bewusst von der alten Schätzung ab, die solche Wörter ausließ.

Take-Dauer ist die Spanne vom frühesten eigenen Ereignis bis zum spätesten eigenen Ende, einschließlich dazwischenliegender Zeit. Sie ist keine Studio-Aufnahmezeit und enthält keine Retakes. `speechDuration` bleibt davon getrennt. Bei mehreren eigenen Ereignissen ist die Unsicherheit der Differenz konservativ; gemeinsame Unsicherheit in früheren Startzeiten wird nicht vollständig herausgekürzt. Dadurch können Grenzen sehr breit oder offen sein. Ein einzelnes Ereignis übernimmt seine eigene Dauerspanne direkt. Szenen-/Gesamtdauer dürfen nicht durch Summieren von Take-Spannen oder aller Ereignisdauern ersetzt werden.

## Mehrspuriges Ereignismodell

Normalisiert: `{schemaVersion:1, modelVersion, config, scenes:[{id, implicit, events}], takes, diagnostics}`. Eigene Adapter dürfen zusätzliche akustische Ereignisse direkt in dieses Schema eintragen. Dazu die Kernvalidierung und die Regeln für eindeutige IDs beachten. Keine Pflicht, das native Dokument zu erweitern.

Ein Ereignis enthält `id`, `sourceBlockId`, `kind`, `trackId`, `words`, `duration`, `placement`, `evidence` sowie optional `takeId`, `roleId` und `wordsPerMinute`. Scheduler ergänzt `sceneId`, globale `start/end` und aufgelöste `duration`. Spuren: `voice:<roleId>`, `pause`, `action`, `atmosphere`, `sfx`, `music`, `timing`. Weitere individuelle Spur-IDs sind bei direkten Ereignissen möglich; Track-IDs sind Kategorien, keine Exklusivsperren. Mehrere SFX auf derselben Kategorie dürfen sich überschneiden.

Ereignis-IDs des Dokumentadapters: `<blockId>:<Index innerhalb des Blocks>`. Der Index umfasst gesprochene Fragmente und Pausen. Änderungen an Inline-Direktiven können die Indizes verschieben; stabile Langzeitzuordnungen sollten Absatz-ID plus Skriptrevision verwenden. Szenenwechsel heißen `<sceneId>:scene-gap`.

| Platzierung | Wirkung |
| --- | --- |
| `sequence` | Beginnt am Ablaufcursor und verschiebt ihn zum Ende |
| `parallel` | Beginnt am Ablaufcursor, verschiebt ihn nicht; ein überstehendes Ende verlängert die Szene |
| `scene` | Bett ab Szenenbeginn bis zum berechneten Szenenende; verlängert die Szene nicht |

Bei `sequence`/`parallel` optional: `anchorId` auf ein **vorhergehendes** Ereignis derselben Szene, `edge: start|end` (Standard start), nichtnegativer `offset` in Sekunden. `sequence` startet frühestens am bisherigen Cursor. Ohne Anchor bezieht sich `offset` auf diesen Cursor. Anchors auf Betten, Vorwärtsreferenzen und szenenübergreifende Anchors sind unzulässig; damit sind Zyklen ausgeschlossen. Betten benötigen normalisiert `duration:null`, alle anderen Ereignisse eine Spanne. Nur das Ergebnis ersetzt Bettdauern durch die Szenendauer. Das Ergebnis ist daher kein Eingabeobjekt für einen erneuten Schedulerlauf.

Szenen folgen einander nach dem längsten Ereignisende. Szenenübergreifende Überblendungen sind noch nicht modelliert. Für sie ist später ein versionierter übergeordneter Graph notwendig. `events[]` ist keine garantierte Startzeitsortierung; Betten werden nach den anderen Ereignissen ergänzt. Eine Timeline sortiert nach `start.estimate` und behält IDs als Identität.

## Diagnosen

`assumed-placement`, `assumed-scene-bed`, `assumed-standalone-passage`, `unknown-duration`, `unresolved-direction`, `unrecognized-inline-direction`, `ambiguous-duration-cue`, `orphan-dialogue`, `missing-role-id`, `implicit-scene`, `speed-without-take`.

Nicht erkannte Spielanweisungen erzeugen ein offenes Ereignis mit Schätzwert null und `evidence:["unresolved-direction"]`. Damit erscheint keine erfundene Zusatzdauer, die obere Szenen-/Gesamtdauer bleibt aber offen. Redaktionelle Interpretation oder eine lokale Annotation kann diese Lücke auflösen.

## Lokale Prozessschnittstelle

Entwicklerwerkzeug für Offline-Auswertung. Der gemeinsame Web-/Tauri-Editor verwendet stattdessen den [browserfähigen Workeradapter](INTEGRATION.md) ohne Node-Laufzeit für Anwender. Cursor- und Anzeigeprojektionen liegen getrennt vom unveränderten Kern in `editor.js`/`editor.d.ts`. Das Paket bietet die zusätzlichen Exportpfade `./editor`, `./worker-client` und `./measurement-comparison`; der bisherige Hauptexport bleibt erhalten.

```text
node shared/runtime-analysis/cli.js
stdin:  {"document":{...},"options":{...}}
stdout: {"ok":true,"result":{...}}\n
```

Eine UTF-8-JSON-Anfrage bis 100 MiB, eine Antwort, danach Prozessende. Fehler: Exitcode 1, generische Meldung auf stderr ohne Originaltext, kein JSON-Teilergebnis. Exitcode 0 nur bei vollständiger Antwort. Kein Netzwerkdienst und kein Schreiben von Dateien. Für wiederholte Integration den direkten Import oder einen lokal verwalteten Worker bevorzugen.
