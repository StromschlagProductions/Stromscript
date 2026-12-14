# API · language-tools/1

Die vollständigen TypeScript-Verträge stehen in `index.d.ts` und `hunspell.d.ts`. ES-Module, Node 22/24 oder moderner Browser; der DOM-freie Kern benötigt keine Anwendung. UTF-16-Offsets passen zu Browser-/Qt-Textpositionen innerhalb eines Absatzes. Es gibt keine automatische Textkorrektur.

## Dokumentadapter

`ScriptDocument = {format:'stromscript', version:1|2, blocks:[{id,kind,role?,runs}]}`. Runs sind die bestehenden Tripel/Vierer. `textOf(block)` verbindet Runs ohne zusätzliche Zeichen. U+2028 ist ein weicher Umbruch. Zusatzfelder werden gelesen, soweit sie Rollenwissen betreffen (`project.roles[].name`); sie werden nicht verändert. `applyReplacementPlan` kopiert das gesamte Dokument einschließlich unbekannter Wurzel-/Absatz-/Projektfelder.

Die Validierung prüft konsumierte Felder, doppelte/leere Absatz-IDs, Typen 0–10 und Textläufe. Sie ist kein Ersatz für die volle Validierung des produktiven Formats (z. B. UUID-Syntax, Casting- und Importreferenzen). Beliebige nichtleere ID-Strings sind für eigene Adapter/Testdaten zulässig. Keine Formatmigration, keine Rückschreibung durch die Prüffunktionen.

`tokenize(text)` liefert `{word,from,to}`. Unicode-Buchstaben, Ziffern und kombinierende Zeichen; innere gerade/typografische Apostrophe und Bindestriche bleiben erhalten. Reine Zifferntokens werden nicht rechtschreibgeprüft. Groß-/Kleinschreibung wird für die Engine erhalten; NFC und Apostrophvariante werden erst für den Hunspell-Aufruf normalisiert. Originaltexte/Offsets bleiben unverändert.

## Hunspell und Rechtschreibung

`await createHunspellEngine({aff,dic,moduleURL?})`: lokales UTF-8-Affix-/Wörterbuchpaar als String oder Uint8Array. `SET UTF-8` ist erforderlich. `moduleURL` ermöglicht den expliziten lokalen Engine-Import im ungebündelten Browser-Worker; ohne URL wird das installierte `hunspell-wasm` geladen. Keine Engine-Downloads durch diese API.

Engine: `check(word)`, `suggest(word,limit=8)`, `stems(word)`, `analyze(word)`, `generate(lemma,example)`, `dispose()`. Dies sind Aufrufe des echten Hunspell-C++-Kerns. Wörter bis 128 UTF-16-Einheiten, ohne Leer-/Kontrollzeichen; Vorschlagslimit 0–32. `dispose()` nach Nutzung aufrufen. Persönliche Wörter werden als Overlay berücksichtigt und verändern das Basiswörterbuch nicht.

```js
const checker = new SpellChecker({
  engine, dictionaries: store, dictionaryIds: ['personal', 'project-x', 'ith-series'],
  enabled: true, kinds: [0,1,2,3,4,5,6,7,8,10]
});
const result = checker.checkDocument(document, {documentId:'local-id', revision:'exact-snapshot-id'});
```

`result = {documentId,revision,enabled,issues,diagnostics,stats}`. Issues enthalten `word,from,to,documentId,blockId,occurrenceId,blockIndex,kind,sceneId,roleId`. Sie bedeuten **möglicher** Rechtschreibfehler, keine gesicherte sprachliche Diagnose. `stats` enthält `checkedBlocks,reusedBlocks,checkedTokens,engineCalls`. Zu lange Tokens erzeugen `token-too-long` statt einer unzuverlässigen Bestätigung.

Bekanntes Rollenwissen stammt aus nichtleeren Rollenabsätzen und dem Projektrollenregister. Schauplätze werden aus Szenenüberschriften vor ` - ` / ` – ` / ` — ` abgeleitet, nach Entfernen von INT./EXT.-Präfixen. Die einzelnen Namensteile werden ohne Beachtung der Großschreibung akzeptiert, auch in Dialogen. Das ist eine sichtbare Produktkonvention: ein falsch geschriebenes, als Name verwendetes Wort kann dadurch akzeptiert werden. Keine automatische Ortserkennung in beliebiger Prosa. INT., EXT. und INT./EXT. am Anfang einer Szene werden übersprungen. Notizen (9) sind standardmäßig ausgenommen; historische Handlung/Übergang bleiben prüfbar.

`setEnabled(bool)`, `setDictionaryIds(ids)`, `suggestions(word,limit)`, `ignoreOnce(issue)`, `ignoreDocumentWord(documentId,word,{caseSensitive=true})`, `clearIgnores(documentId)`, `forgetDocument(documentId)`. Einmaliges Ignorieren gilt für genau eine Fundstelle bis zur Änderung des Absatztextes; eine veraltete Fundstelle wird abgewiesen. Dokumentignorieren gilt nur für die angegebene Dokumentidentität. Beide Ignorierarten sind flüchtig, nicht Teil des Skripts. `forgetDocument` beim Schließen aufrufen, um private Texte/Caches freizugeben.

Unveränderte Absatztexte werden aus dem Cache übernommen, auch wenn nur Rich-Text-Stile geändert wurden. Ein Textwechsel prüft den betroffenen Absatz erneut; Rollen-/Schauplatzwissen, Wörterbuchauswahl oder Wörterbuchänderungen invalidieren die abhängigen Prüfergebnisse. Dokumentreihenfolge und aktive Szenen-/Rollenzuordnung werden bei jedem Aufruf erneuert. Die Adaptervalidierung und Metadatenprojektion durchlaufen weiterhin das Dokument; eine Ein-Absatz-Änderung ist deshalb nicht insgesamt O(1). Hunspell-Wortergebnisse haben einen begrenzten Cache von 20.000 Einträgen.

## Wörterbücher

`new DictionaryStore()` verwaltet unabhängige Begleitobjekte, keine Dateien oder Cloud-Verbindungen:

```json
{
  "schemaVersion":1,
  "id":"ith-series",
  "scope":"series",
  "locale":"de-DE",
  "label":"ITH-Saga",
  "revision":2,
  "entries":[{"word":"Ythral","caseSensitive":true}]
}
```

Scopes: `personal` (allgemein), `project`, `series`. Stabile Wörterbuch-IDs erlauben dieselbe Serienliste in mehreren Projekten. Projekt-/Dokumentbindung geschieht durch eine explizite Liste aktiver IDs außerhalb des produktiven Dokuments. Ein Projekt bekommt keine fremde Liste automatisch zugewiesen.

Methoden: `create({id,scope,label?,locale?})`, `addWord(id,word,{caseSensitive=true})`, `removeWord(...)`, `accepts(word,ids)`, `snapshot(id)`, `exportDictionary(id)`, `importDictionary(jsonOrObject,{replace=false,expectedRevision?})`. Export ist deterministisch sortiertes UTF-8-JSON. Doppelte Einträge werden abgefangen; NFC wird vereinheitlicht. Einträge sind Einzelwörter, dürfen innere Apostrophe/Bindestriche, aber keine Leerzeichen enthalten. Automatische Flexionen für Fantasiewörter werden nicht erfunden.

Änderungen erhöhen die lokale Revision; Hinzufügen/Entfernen geben bei tatsächlicher Änderung `true` zurück. Import einer bestehenden ID verlangt ausdrücklich `replace:true` und die aktuelle `expectedRevision`; Konflikte werden abgewiesen. Es gibt keinen stillen Merge und kein stilles Überschreiben. Der zusätzliche Store-Zähler `version` invalidiert Caches unabhängig von der importierten Revision. Synonymquelle und Basiswörterbuch sind davon getrennt.

## Synonyme

`new SynonymIndex(openThesaurusText,{version,sourceId='openthesaurus',license='LGPL-2.1-or-later'})`. Eine Quellzeile bildet eine Bedeutungsgruppe mit stabiler ID `<sourceId>:<Zeilennummer>` innerhalb genau dieses Snapshots. `lookup(query,{engine?,enabled=true,maxGroups=12,maxTerms=20})` gibt `query,source,match,groups,truncated` zurück. Gruppen bleiben getrennt; die Software wählt keine vermeintlich passende Bedeutung aus.

Pro Alternative: `text,sourceText,qualifiers,display,forms,inflection`. Originale Quelle bleibt in `sourceText`; bekannte nachgestellte Registerangaben wie „ugs.“/„Hauptform“ werden separat geliefert. Grammatische Klammern werden konservativ erhalten. Mehrwortbegriffe werden als Ganze indexiert. Versalien-/Satzanfangsschreibung wird für `display` angepasst, deutsche Substantive werden nicht pauschal kleingeschrieben.

Zuerst exakte Suche ohne Beachtung der Großschreibung; anschließend optional Hunspell-Stämme aus bestätigten **nicht zusammengesetzten** Analysen. Zusammensetzungsfragmente wie „Hörspielskript → spiel“ werden nicht als Synonyme des ganzen Wortes behandelt. Mehrdeutige Stammdeutungen bleiben in getrennten Gruppen sichtbar. Hunspell kann Flexionskandidaten erzeugen; nur erneut von Hunspell bestätigte Formen werden ausgegeben. Beim gewählten Grundwörterbuch sind solche Formen häufig nicht verfügbar: `inflection:'unavailable'`, leere `forms`, Grundform sichtbar. Insbesondere keine zuverlässig automatische Satz-/Mehrwortflexion und keine Ersetzung. Leere Treffer bleiben leer; keine KI-Ergänzung und keine erfundenen Alternativen.

## Suche und Ersetzung

`findAll(document,query,options)` liefert in Dokumentreihenfolge alle `SearchMatch`: `blockId,blockIndex,kind,roleId,sceneId,from,to,text,captures,groups`.

| Option | Standard / Bedeutung |
| --- | --- |
| caseSensitive | false |
| wholeWords | false; Wortgrenzen berücksichtigen Unicode-Buchstaben/Ziffern/Markierungen, Unterstrich, Apostroph und Bindestrich |
| regex | false; JavaScript-RegExp mit Unicode, optional explizit aktivieren |
| kinds | alle Typen 0–10, sonst Schnittmenge der gewünschten Typen |
| roleIds | explizite Rollen-UUIDs; Sprecherkontext nur bei Rolle/Dialog/Spielanweisung |
| sceneIds | explizite Szenen-UUIDs |
| enabled | true |
| maxMatches | 100.000; Überschreiten wirft statt unbemerkt unvollständiger Ersetzung |

Normale Suche behandelt Sonderzeichen wörtlich. Keine Längen verändernde ß/ss-Faltung und keine implizite NFC-Umformung des Quelltexts; dadurch bleiben Offsets zuverlässig. Suche bleibt innerhalb von Absätzen, U+2028 darf enthalten sein. Keine Suche in Casting, Importcontainern oder privaten Metadaten.

`navigateMatch(matches,{blockIndex,offset},{direction:'forward'|'backward',wrap=true})` liefert `{match,wrapped}`. Für Vorwärts-Weitersuche den Cursor ans bisherige Trefferende setzen; Rückwärtssuche an dessen Anfang. Bei Regex-Treffern mit Länge null den Cursor zusätzlich um einen Codepoint bewegen.

`planReplacement(document,query,replacement,{...searchOptions,selection?})` plant alle Treffer oder genau die angegebene `{blockId,from,to}`-Fundstelle. Rückgabe: `{schemaVersion:1,edits,skipped}`. Rollenüberschriften werden mit `semantic-role-heading` übersprungen. Globales semantisches Rollenumbenennen bleibt eine eigene Funktion.

`applyReplacementPlan(document,plan)` erzeugt eine **neue** Dokumentkopie. Vor jeder Änderung werden vollständiger Absatztext, Typ, Szenen-/Rollenkontext und Treffertext geprüft; Änderungen an unbeteiligten Absätzen sind zulässig. Veraltete/überlappende Ziele brechen atomar ab. Unveränderte Textbereiche behalten ihre Run-Stile, eingefügter Text übernimmt den Stil am ersten ersetzten Zeichen (bei Einfügung am Absatzende den letzten Run). Ersatz über mehrere Stilbereiche ist damit eindeutig definiert. Absatz-IDs und alle übrigen Daten bleiben erhalten; neue harte Absätze sind unzulässig, U+2028 ist erlaubt.

Regex-Ersatz unterstützt `$$`, `$&`, `$1`–`$99` und `$<name>`. Andere Token, insbesondere Präfix-/Suffix-Sonderformen, bleiben wörtlich. Ohne Regex bleibt der gesamte Ersatz wörtlich. Leere Treffer werden unter Unicode-Regeln weitergeschaltet, um Endlosschleifen zu vermeiden. Komplexe reguläre Ausdrücke können trotzdem Rechenzeit beanspruchen: ausschließlich im kündbaren Worker mit Zeitbudget ausführen; eine synchrone JavaScript-RegExp lässt sich während eines einzelnen `exec` nicht unterbrechen.

## Hintergrund-Worker

`worker.js` ist ein optionaler Dedicated Module Worker. Nachricht: `{id,op,...payload,revision?}`, Antwort `{id,revision,ok,result?}` oder generischer Fehlercode `language-operation-failed` ohne Skripttext. Anfragen werden seriell verarbeitet. Init: `op:'init', aff, dic, thesaurusText?, thesaurusVersion?, moduleURL, dictionaries?, dictionaryIds?, enabled?`. `moduleURL` muss dieselbe Origin haben. Daten kommen aus dem lokalen Offline-Paket.

Operationen danach: `check`, `suggest`, `synonyms`, `search`, `plan`, `ignoreOnce`, `ignoreDocumentWord`, `clearIgnores`, `forget`, `dictionaryIds`, `createDictionary`, `importDictionary`, `addWord`, `removeWord`, `exportDictionary`, `enabled`. Namen der Payloadfelder entsprechen den direkten APIs (`dictionaryId`, `dictionary`, `document`, `documentId`, `query`, `replacement`, `options` usw.). `enabled` schaltet Rechtschreibung/Synonyme/Suche/Pläne gemeinsam ab; einzelne Abfragen können zusätzlich `options.enabled:false` setzen. Das Anwenden eines Plans bleibt ein ausdrücklicher Aufruf des Haupteditors mit eigener Undo-Transaktion.

Aufrufer vergleichen Antwort-ID und Skriptrevision mit dem aktuellen Snapshot und verwerfen veraltete Antworten. Bei Zeitüberschreitung Worker beenden und bei Bedarf neu initialisieren. Der Worker ist kein Speicherort, kein Sync-Dienst und kein Produktivserver.
