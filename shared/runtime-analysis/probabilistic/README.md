# Experimenteller probabilistischer Modellkandidat

`runtime-probabilistic/hierarchical-1`, Merkmale `runtime-features/de-proxy-1`.
[Ergebnisbericht mit Vergleichsmessungen](../../../docs/RUNTIME_PROBABILISTIC_RESULT.md),
[Methoden und Quellen](RESEARCH.md), [Integration](INTEGRATION.md),
[private Kalibrierung](LOCAL_CALIBRATION.md).

Der Bestandskern `runtime-analysis/1` und seine goldenen Vergleichsergebnisse bleiben
unverändert. Kein Austausch der normalen Spielzeitanzeige, keine Veröffentlichung.

## Modell

Der Kandidat übernimmt die vorhandene Dokumentvalidierung, Absatz-/Rollenidentität,
optionale Zeit-/Platzierungsangaben und den Ereignisgraphen. Eine getrennte,
lesende Kandidatenprojektion erkennt zusätzlich eng definierte Pausenformulierungen
wie `(Pause von 3 Sekunden)`. Keine Änderung des Quelldokuments oder Dokumentformats.

Sprachmerkmale: Unicode-Wörter, Vokalgruppen als ausdrücklich **heuristische** deutsche
Silbenannäherung, Wortlängen, Satz-/Klauselzeichen und mittlere Satzlänge.
Abkürzungen einer kleinen veröffentlichten Liste und Dezimalpunkte werden bei den
Satzstopps geschützt. Dies ist keine phonetische oder syntaktische Vollanalyse.
Alle Koeffizienten in `DEFAULT_PARAMETERS` sind transparente Startannahmen.
Die bestehende lexikalische Basisrate 150 WPM stammt aus v1, nicht aus gemessener
Hörspielproduktion; Satzpausen werden getrennt berücksichtigt.

Artikulationsmittel je Fragment:

```text
Einheiten = max(0,2 W, W + a (Silben − 1,7 W) + b Langwörter)
Komplexität = 1 + min(0,25, c max(0, W/Sätze − 20) + d Klauseln/Sätze)
Mittel = Einheiten × 60 / vorhandene effektive WPM × Komplexität × speechScale
```

Exakt benannte Erzählerrollen werden automatisch erkannt. Deren zusätzlicher
Ratenfaktor bleibt mangels eigener Daten zunächst neutral (`1`); längere Sätze
wirken bereits über die Textmerkmale. Eine statistisch nicht belegte pauschale
„Erzähler sind langsamer“-Regel wird nicht als Tatsache eingeführt.

Explizites langsam/schnell wirkt wie bisher. Eng erkannte Haltungen wie `wütend`
oder `flüsternd` erweitern die angenommene lokale Streuung, erzwingen aber keine
unbelegte emotionale Sprechgeschwindigkeit. `lacht`/`seufzt` usw. erhalten eigene
positive, breite Nichtsprach-Priors. Bei anderen unbekannten Anweisungen modelliert
eine Punktmasse bei null plus positive Verteilung, dass eine Anweisung zeitlos oder
zeitverbrauchend sein kann. Negierte Anweisungen werden nicht als positive Tempo-
oder Emotionsangaben interpretiert. Das kleine Lexikon und seine Grenzen stehen im Code.

Sprechwechsel, Satz-/Klauselpausen und Szenenwechsel bleiben eigene Zeitanteile.
Handlung/Übergang liegen standardmäßig in Folge, SFX parallel, unbestimmte Atmo/Musik
als Szenenbett; reine Klangpassagen erhalten eigenständige Dauerpriors wie in v1.
Vorhandene exakte Dauern bleiben exakt. Begrenzte Dauerangaben werden innerhalb ihrer
Grenzen aus einer Beta-Verteilung mit Konzentration 4 und dem angegebenen Mittel
gezogen. Bei explizit offener Obergrenze bleibt die bekannte Untergrenze erhalten;
der positive Rest zum angegebenen Mittel erhält eine separate breite Verteilung.
Diese Verteilungsform ist eine zusätzliche Annahme, keine Information des
Autors und keine validierte Verteilung. Auch ihr Mittel wird nicht global mitskaliert.

## Abhängigkeiten und Ausgleich

Für einen positiven Anteil mit Mittel `m` wird ein mittelwerterhaltender Faktor
`exp(a·Z − ||a||²/2)` verwendet. Unabhängige Standardnormalvariablen stehen für
Produktion, Rollen-UUID und Szene; zusätzliche lokale Lognormalstreuung hat einen
vorgegebenen Variationskoeffizienten. Eine konfigurierbare Gamma-Verteilung dient
als Vergleich für die lokale Streuung. Keine Normalverteilung negativer Dauern.

Lokale Einheitenstreuung nimmt mit der Sprachmenge ab. Gemeinsame Produktions- und
Stimmabweichungen bleiben dagegen über längere Skripte korreliert. Optional erlaubt
`compensation` eine gegenläufige Szenenkomponente zwischen Artikulation und Pausen.
Standard ist **0**: Ohne Messdaten wird dieser mögliche Ausgleich nicht erzwungen.
Die algebraische Kontrolle in `algebra.js` verwendet die hergeleitete Identität
`Cov(Xi,Xj)=mi*mj*(exp(ai·aj)−1)` für lineare Lognormalsummen. Das ist unsere explizite
Kontrolle, **keine behauptete Formel von Markus**.

Die ausgewählte Methode simuliert den vollständigen Graphen je Ziehung: Summen,
Anker, Offsets, Maximum paralleler Enden, Szenenbetten und kumulierte Szenenenden.
`max(E[X],E[Y])` ist im Allgemeinen kleiner als `E[max(X,Y)]`; ein algebraischer
Mittelwertgraph allein unterschätzt daher konkurrierende Nachläufe. Kumulierte
Quantile werden aus denselben vollständigen Pfaden berechnet, niemals aus der
Summe einzelner Szenenquantile. Mittelwerte bleiben additiv und dienen als Punktwert.

Standard: 512 reproduzierbare Pseudozufallsziehungen mit festem Seed und stabilen
Ereignis-/Szenen-/Rollenkennungen. FNV-abgeleitete Mulberry32-Ströme mit Box-Muller-
Normalen; nicht kryptografisch, keine Garantie exakter engineübergreifender letzter
Floating-Point-Bits. Gamma verwendet Marsaglia-Tsang, kleine Formen die übliche
Formanhebung. 8–4096 Ziehungen; ein explizites Operationsbudget verhindert unbeschränkte
Aufträge. Es werden nur Szenenziehungen gespeichert, keine Textkopie je Ziehung.

## Ergebnisvertrag

```js
import {analyzeProbabilistic} from './model.js';
const result = analyzeProbabilistic(snapshot, {samples:512, seed:20261217});
// result.total: harte Grenzen und erwartete Sekunden
// result.distribution: mean, p05, p50, p95, standardDeviation, meanStandardError
// result.scenes: duration/start/end plus distribution und endDistribution
```

`low/estimate/high` bleiben **harte Unterstützungsgrenzen**, keine Quantile.
Eine unbekannte Obergrenze ist `null`, niemals null Sekunden. Exakte Marker können
endliche Grenzen liefern. Separate `p05/p95` sind **modellbedingte Priorprognosen**,
keine empirisch validierten 90-%-Intervalle. `calibrated:false` und
`intervalsValidated:false` bleiben auch nach einer lokalen Mittelwertanpassung erhalten.
Der Monte-Carlo-Standardfehler beschreibt nur numerischen Fehler des simulierten
Mittelwerts, keine Prognosegüte. `parameterId` ist ein nicht kryptografischer
Konfigurationsfingerabdruck; vollständige Parameter und Quellcommit zusätzlich sichern.

Nicht gelöst: allgemeine Regiesprache, verlässliche Ton-/Musiklängen ohne Medien,
semantische Platzierungsunsicherheit, unbekannte Schnittentscheidungen, echte
Aussprache und empirisch identifizierte Verteilungen/Korrelationen. Ergebnisse gelten
unter den ausgewiesenen Platzierungsannahmen. „Mindestens so brauchbar wie ACTORIST“
ist weiterhin ein Qualitätsziel ohne erreichten Gleichstandsnachweis.

## Vergleich und lokale Kalibrierung

`compareRuntimeModels` liefert unverändertes v1, reine Wortzeit und Kandidat im selben
Lauf. `compareProductionDataset` verwendet den bestehenden strengen Messvergleich für
Szenen, kumulierte Enden und Gesamtdauer; zusätzlich modellbedingte Intervallabdeckung,
produktionsgewichtete Abdeckung und den 90-%-Intervallscore (Breite plus Fehlverfehlung).
Synthetische und gemessene Daten werden nicht gemischt. Szenenanzahl ist keine Anzahl
unabhängiger Produktionen.

`fitRuntimeParameters` passt standardmäßig nur `speechScale` an. Optional sind
`gapScale` und `mediaScale` möglich, aber nur bei vollem Rang der numerischen
Sensitivitätsmatrix. Bounds 0,5–2, robuste relative Huber-Verluste, gleiche Gewichte
je Produktion und Schrumpfung zum neutralen Faktor 1. Gemeinsame Zufallsziehungen
stabilisieren den Vergleich der Parametersätze. Es werden nicht gleichzeitig WPM
und ein redundanter globaler Faktor frei optimiert. Ungefähr bekannte Gesamtdauern
und zwei Gesamtwerte allein können keine Anpassung auslösen: nötig sind mindestens
zwei Trainingsproduktionen und mehrere gemessene Szenen. Bei Szenenmessungen werden
deren Produktionssummen nicht ein zweites Mal ins Trainingsziel aufgenommen.
Validierungs-/Testlabels beeinflussen keine Parameterwahl. Verteilungen und
Varianzkomponenten werden mangels identifizierbarer Daten **nicht mitgefittet**.

Private Referenzen bleiben außerhalb des Repositorys. Normaler Autorentext braucht
keine Marker, Pflichtfelder oder manuellen Bewertungen. Die folgenden Werkzeuge
sind für Entwickler/Referenzaufbereitung, keine Node-Laufzeitpflicht der Anwendung:

```sh
node shared/runtime-analysis/probabilistic/cli.mjs prepare /privat/manifest.json --out /privat/referenzvorlage.json
node shared/runtime-analysis/probabilistic/cli.mjs compare /privat/PROJEKT.stromscript --out /privat/vergleich-neu.json
node shared/runtime-analysis/probabilistic/cli.mjs evaluate /privat/manifest.json --out /privat/auswertung-neu.json
node shared/runtime-analysis/probabilistic/cli.mjs fit /privat/manifest.json --out /privat/profil-neu.json
node shared/runtime-analysis/probabilistic/cli.mjs pack /privat/manifest.json --out /privat/browser-daten-neu.json
```

Ausgabedateien müssen neu sein; vorhandene Dateien und Originalskripte werden nicht
überschrieben. `--profile /privat/profil.json` verwendet gespeicherte `parameters`,
`--samples 1024` verändert nur die Simulationsauflösung.

Manifest: `documents:[{productionId,cutId,file}]` und `references` im bestehenden
Messschema mit `revision:'$script'`. Der CLI ersetzt ausschließlich diesen expliziten
Platzhalter durch SHA-256 der exakten lokalen Skriptbytes; vorgegebene Revisionen
müssen passen. Szenen-UUID und Reihenfolge, Messdefinition, Schnittidentität,
Toleranz und Produktionssplit müssen stimmen. `pack` erzeugt ein privates Inline-
Dataset für die Browseranbindung; nur Skriptfelder werden übernommen. Im Browser
werden Identitätsschlüssel geprüft, keine Behauptung über die tatsächliche Audiozuordnung.

GARWINDEL (~6000 s) und CALVARIA (~7920 s) sind bisher lediglich ungefähre Gesamtangaben
unbekannter Skript-/Schnittfassung. Sie sind **keine Trainings- oder Testmessungen**.
Für die praktische lokale Aufnahme siehe `LOCAL_CALIBRATION.md`.
