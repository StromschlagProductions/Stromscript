# I01 · Markus / ACTORIST und reproduzierbarer Qualitätsvergleich

> Neuer eigener Modellkandidat: [Methoden/Quellen](probabilistic/RESEARCH.md), [Implementierung](probabilistic/README.md), [private Kalibrierung](probabilistic/LOCAL_CALIBRATION.md). Er implementiert eigene hierarchische Verteilungen und Simulationen; Markus’ Formel bleibt unbekannt, und ein Qualitätsgleichstand ist weiterhin nicht nachgewiesen.

Fachliche Referenz ist der Abschnitt „Markus / ACTORIST“ in `docs/BACKLOG.md` auf main `712cd9df6d6d36939f69c2a112f904cb3baa1ffa`, ausdrücklich vom Anwender bekräftigt. Diese Datei ergänzt dessen Umsetzungsvorbereitung, ohne den zentralen Katalog zu ändern.

## Bekannte Aussagen, fehlende Angaben, eigene Annahmen

| Status | Aussage / Konsequenz |
| --- | --- |
| Überlieferte fachliche Beschreibung | Markus verwendet nach der im Katalog rekonstruierten Beschreibung eine algebraische Nivellierungsformel und probabilistische Berücksichtigung nicht konstanter Laufzeitgrößen. Kumulierte Szenen-/Gesamtzeiten sind besonders relevant. Die automatische Prognose soll möglichst keine zusätzlichen manuellen Tempo-/Pausen-/Effektangaben erfordern. |
| Nicht zugängliche Methodenangaben | Konkrete Formel, Merkmale, Verteilungen, Abhängigkeiten/Korrelationen, Parameter, Schätz-/Trainingsverfahren und Behandlung paralleler Ereignisse fehlen. Auch eine ausführbare, versionsidentifizierte Referenzimplementierung liegt nicht vor. Keine davon wird hier erfunden. |
| Gemeldete Ergebnisse | Aussagen zu „Der Kompass“ und „Erben der Finsternis“ sind keine unabhängig verifizierten Testdaten für unsere Engine. Abweichende später genannte Werte nicht mischen. Ohne genaue Skript-/Schnittfassung, Messdefinition und eindeutig zugeordneten Prognoselauf kein Prozentvergleich. |
| Bestehender eigener Kern | Deterministische Wort-/Satz-/Pausengewichte, explizite Ereignisbeziehungen, heuristische Platzierungen und offene Modellspannen. Unkalibriert, keine Verteilungsanpassung. Vollständig automatischer Lauf ohne Annotationen möglich, aber unbekannte akustische Dauern bleiben fachlich ungelöst. |
| Eigene Adapterannahmen | Wortzeitinterpolation am Cursor, Pausenverbrauch am Klammerende, Snapshotrevisionen und Workerwarteschlange sind technische bzw. zusätzliche Cursorannahmen. Sie sind keine übernommene Formel von Markus und ändern die bisherigen Szenen-/Gesamtschätzungen nicht. |

Insbesondere sind `low/estimate/high` **keine validierten Wahrscheinlichkeits-, Vorhersage- oder Konfidenzintervalle**. Der voreingestellte Sprechzeitfaktor ±25 % ist eine deterministische Annahme. Im bisherigen Kern fehlen Verteilungsfortpflanzung und Quantilschätzung. Der neue getrennte Kandidat implementiert angenommene Kovarianzen, Verteilungsfortpflanzung und Modellquantile. Empirisch belegte Fehlerverteilungen/Kovarianzen und gemessene Abdeckungsraten auf unabhängigen realen Produktionen fehlen weiterhin. Eine offene Obergrenze ist eine ehrliche Wissenslücke, keine normierte Wahrscheinlichkeitsmasse. Die vorhandenen Spannen können diese Forschung nicht ersetzen.

„Mindestens so brauchbar wie Markus’ Variante“ bleibt das Qualitätsziel. **Ein erreichter Gleichstand ist nicht nachgewiesen.** Ohne vergleichbare Daten sind weder Überlegenheit noch Minderwertigkeit gemessen. Niedrige einstellige Prozentfehler werden nicht zugesichert.

## Getrennte Versionierung

- Rechenkern `runtime-analysis/1`: `index.js` bytegleich zum Commit `8f2aae6d632562ac26bf1388f80038065dfee563`. SHA-256 und vollständige Ergebnisdigests für sechs synthetische Fälle stehen in `fixtures/baseline-v1.json`. Die ursprünglichen 32 Tests bleiben erhalten.
- Adapterpaket `0.2.0`, Cursorverfahren `word-model-prefix/1`: separat in `editor.js`, Workerdateien und deren Tests. Summen, Ereignisse und Diagnosen der Baseline bleiben vollständig gleich. Goldene Ergebnisse nicht automatisch neu erzeugen, um Regressionen verschwinden zu lassen.
- Vergleichsverfahren `runtime-measurement-comparison/1`: ausschließlich Auswertung in `measurement-comparison.js`; kein Fitten, keine neue Prognose und kein Austauschen von Kernparametern.
- Spätere Modellforschung braucht einen eigenen Branch, eine neue Modell-/Parameterkennung und denselben gesperrten Vergleichssatz. Erst nach fachlicher Abnahme ersetzt ein Kandidat die bisherige Vergleichsbasis.

## Vergleich vorbereiten, ohne Autoren zur Zeitpflege zu verpflichten

Messdaten dienen der **privaten Evaluation/Kalibrierung**, nicht der normalen Skripteingabe. Ohne Messdatei oder Zeitmarker rechnet der Adapter weiter automatisch. Private Originalskripte, Audios, Messdaten und ACTORIST-Vergleichsergebnisse bleiben außerhalb dieses öffentlichen Repositorys.

1. Exakte unveränderte Skriptfassung (`revision`, beispielsweise SHA-256 der lokalen Datei) und zugehörige Audio-Schnittfassung (`cutId`) sichern. Eindeutige Produktions-ID, stabile Szenen-ID und Szenenreihenfolge verwenden. Metadaten und Messdateien werden nicht in das native Dokument geschrieben.
2. Szenengrenzen und Produktionsanfang/-ende in der fertigen Audiospur messen. Eine gemeinsame Definition für Pausen, Intro/Outro, Nachläufe und Überblendungen festhalten; Messtoleranz notieren. `actualSeconds` muss zur gemessenen Grenze passen. Ungefähre Produktionsangaben bleiben Plausibilitätsmaterial, keine präzisen Messziele.
3. Dieselben Fassungen und Messdefinitionen für Wortbaseline, unveränderten Kern und spätere Kandidaten verwenden. Die reine Wortbaseline ist `gesprochene Wörter * 60 / festgehaltene WPM`; sie nutzt dieselbe Dialog-/Direktivabgrenzung, keine Pausen-/Szenen-/Effektdauern. Parameter, Annotationen bzw. deren Abwesenheit, Quellcommit und Konfigurationshash protokollieren. Modelle mit manuellen Zusatzinformationen gesondert vergleichen.
4. Ganze unabhängige Produktionen in Training/Validierung/Test trennen. Alle Fassungen einer Produktion bleiben in derselben Gruppe. Bei wenigen Produktionen gruppenweise Kreuzvalidierung verwenden; keine Optimierung auf die zwei bekannten Gesamtangaben. Testdaten nicht für Parameterauswahl nutzen.
5. Pro Szene und Gesamtproduktion signierten Fehler `Prognose - Messung`, absoluten Fehler und relativen Fehler ausweisen. MAE, Bias und MAPE getrennt nach Scope/Split prüfen; `mape:0.1` bedeutet 10 %. Produktionsgewichtete Szenen-MAE zusätzlich betrachten, damit viele Szenen einer Produktion den Vergleich nicht dominieren.
6. Kumulierte Szenenendpunkte prüfen. Das Werkzeug summiert nur vollständig ab Szenenindex 0 vorliegende, zusammenhängende Szenen; Messzeiten zählen ab Produktionsbeginn 0. Fehlende Präfixe, Lücken oder Überschneidungen ergeben `available:false` und `null`, keine erfundenen Zeitpunkte. Überblendungen zunächst eindeutig aufteilen oder separat fachlich modellieren. Gesamtdauer separat aus der Produktion messen, nicht aus ungeprüften Szenenteilen ableiten.
7. Später auch Tempo-/Szenentypen, Bias über Laufzeit, Residuen und Abdeckung echter probabilistischer Intervalle prüfen. Der zusätzliche Kandidat implementiert inzwischen Modellbereich-Abdeckung und Intervallscore; ein ausgeführter empirischer Nachweis auf echten unabhängigen Produktionen und die weitere stilbezogene Fehleranalyse bleiben offen. Bei Vergleichen mit Markus identische Eingaben, überprüfbare Prognoseläufe und genügend unabhängige Produktionen verlangen. Zusätzlich die praktische Brauchbarkeit (automatischer Eingabeaufwand, Stabilität, Offline-Verhalten) bewerten.

## Ausführbare Auswertung

```sh
cd shared/runtime-analysis
node examples/compare-measurements.mjs fixtures/measurement-example.json fixtures/candidate-example.json
```

Die Beispielzahlen sind vollständig erfunden und nur ein Schema-/Rechenbeispiel (`dataKind:'synthetic'`), kein Genauigkeitsnachweis. Das Werkzeug trennt synthetische und echte gemessene Reihen strikt. Lokaler privater Aufruf:

```sh
node examples/compare-measurements.mjs /privater/pfad/references.json /privater/pfad/candidates.json > /privater/pfad/report.json
```

`references.json` ist eine Liste wie `fixtures/measurement-example.json`, bei echten Messungen mit `measurement.status:'measured'`. Schlüssel: `productionId`, exakte `revision`, `cutId`, `scope:'scene'|'production'`, bei Szenen `sceneId` und nullbasierter `sceneIndex`. Hinzu kommen `schemaVersion:1`, `actualSeconds`, `split` und die Messgrenzen/-definition/-toleranz. Gemessene Null-Dauern sind nicht als Referenzen zugelassen.

`candidates.json` enthält `{id, kind, version, configurationId, provenance, predictions}` je Variante. Jede Vorhersage hat denselben vollständigen Zuordnungsschlüssel plus `seconds`. Fehlende/zusätzliche/mehrdeutige Zuordnungen, abweichende Schnitt-/Skriptfassungen, doppelte Szenenindizes und Produktionsleckage zwischen Datensplits werden abgewiesen. Die Software prüft diese Schlüssel und Zahlenkonsistenz, kann aber die tatsächliche Audiozuordnung oder ehrliche Herkunft nicht verifizieren.

Konkrete Erzeugung der beiden automatischen Vergleichsvarianten im privaten Entwicklerwerkzeug:

```js
import {analyze} from './shared/runtime-analysis/index.js';
import {compareMeasurements} from './shared/runtime-analysis/measurement-comparison.js';
const timeline = analyze(nativeSnapshot); // keine Pflicht-Annotationen
const identity = {productionId, revision, cutId};
const points = secondsForScene => [
  ...timeline.scenes.map(s => ({...identity, scope:'scene', sceneId:s.id, seconds:secondsForScene(s)})),
  {...identity, scope:'production', seconds:timeline.total.estimate}
];
const core = {id:'core-v1', kind:'existing-model', version:timeline.modelVersion,
  configurationId: savedConfigHash, provenance: savedSourceCommit,
  predictions: points(s => s.duration.estimate)};
const wpm = timeline.config.wordsPerMinute;
const word = {id:'word-only', kind:'word-baseline', version:'word-count/1',
  configurationId: savedWordBaselineConfigHash, provenance: savedSourceCommit,
  predictions: [
    ...timeline.scenes.map(s => ({...identity, scope:'scene', sceneId:s.id, seconds:s.words * 60 / wpm})),
    {...identity, scope:'production', seconds:timeline.words * 60 / wpm}
  ]};
const report = compareMeasurements(measuredReferences, [word, core]);
```

Die gezeigten Variablen stammen aus dem privaten Laufjournal; bei mehreren Produktionen die jeweiligen Vorhersagen je Kandidat sammeln. `kind:'reported-reference'` ist für spätere eindeutig zugeordnete externe Prognosen vorgesehen. Es macht gemeldete Zahlen nicht automatisch zu verifizierten Daten. Keine bekannten Ergebnisse wurden hier ohne passende Messgrundlage übernommen. Das bisherige einfache `evaluateReferences` in `calibration.js` bleibt unverändert verfügbar; der neue Vergleich ergänzt Schnittidentität, Kandidatenherkunft und kumulierte Endpunkte.
