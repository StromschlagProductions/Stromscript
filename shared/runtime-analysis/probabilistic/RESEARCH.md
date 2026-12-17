# Methodenwahl, Quellen und offene fachliche Lücken

Recherche und Implementierungsstand: 17.12.2026. Keine ACTORIST-Implementierung oder
Markus-Formel zugänglich. Die bekannte Referenz bleibt
[ACTORIST_COMPARISON.md](../ACTORIST_COMPARISON.md) und I01 auf main `e7eee79`.
Eigene Annahmen werden nicht als Aussagen von Markus ausgegeben.

## Herangezogene Quellen

1. **Jacewicz, Fox und Wei (2010), Between-speaker and within-speaker variation in
   speech tempo of American English.** [DOI 10.1121/1.3459842](https://doi.org/10.1121/1.3459842).
   Veröffentlichter Abstract über Crossref gelesen; bibliografische Identität und
   offene Ablage [PMC2933259](https://pmc.ncbi.nlm.nih.gov/articles/PMC2933259/) zusätzlich
   über OpenAlex verifiziert. Der PDF-Abruf lieferte hier keinen Artikel-PDF; keine
   Behauptung einer vollständigen Volltextauswertung. Der Abstract beschreibt
   zwischen-/innersprecherliche Variation, Phrasenlänge sowie Unterschiede von Lesen
   und freiem Sprechen. Das begründet, Sprecher-/Szenen-/lokale Variation getrennt
   vorzusehen. Es liefert **keine** deutschen Hörspielkoeffizienten; solche Werte
   wurden nicht übertragen.
2. **Pellegrino, Coupé und Marsico (2011), A cross-language perspective on speech
   information rate.** [DOI 10.1353/lan.2011.0057](https://doi.org/10.1353/lan.2011.0057).
   Veröffentlichter Abstract über Crossref gelesen. Er beschreibt einen Zusammenhang
   von Informationsdichte und Sprechrate über sieben Sprachen sowie Silbenkomplexität.
   Daraus wird keine feste Silbenrate für deutsche Hörspiele abgeleitet. Unsere
   Vokalgruppen-/Wortlängenmerkmale sind eigene, ausdrücklich unvalidierte Proxies.
3. **Gneiting und Raftery (2007), Strictly Proper Scoring Rules, Prediction, and
   Estimation.** [DOI 10.1198/016214506000001437](https://doi.org/10.1198/016214506000001437),
   [gelesener Autoren-Volltext](https://sites.stat.washington.edu/raftery/Research/PDF/Gneiting2007jasa.pdf).
   Abschnitt 6.2, Gleichung 43: zentraler Intervallscore als Breite plus mit `2/alpha`
   gewichtete Überschreitungen. Genau diese Scoreform wird zusätzlich zur Abdeckung
   implementiert. Schmale, häufig falsche Bereiche und beliebig breite Bereiche
   lassen sich so nachvollziehbarer vergleichen. Damit wird keine Validierung eines
   konkreten Hörspielbereichs behauptet.
4. **Fenton (1960), The Sum of Log-Normal Probability Distributions in Scatter
   Transmission Systems.** [DOI 10.1109/TCOM.1960.1097606](https://doi.org/10.1109/TCOM.1960.1097606).
   Bibliografische Metadaten über Crossref verifiziert; Volltext nicht ausgewertet.
   Literaturhinweis zur Momentannäherung, kein übernommener Hörspielalgorithmus.
   Die hier implementierte Lognormal-Momentidentität wird unten eigenständig
   hergeleitet und durch reproduzierbare numerische Kontrollen geprüft.

Keine Quelle belegt die Standardwerte dieses Kandidaten für reale Hörspiele.
Es wurden keine geschützten Programmteile oder Originalskripte übernommen.

## Vergleich geeigneter Verfahren

| Verfahren | Eignung und Grenze | Umsetzung/Entscheidung |
| --- | --- | --- |
| Reine Wortzeit | Automatischer, transparenter Vergleich; ignoriert Inszenierung und Pausen. | Unverändert als Referenz, kein neuer Standard. |
| Deterministischer Ereigniskern v1 | Bekannte Semantik und reproduzierbare Vergleichsbasis; Spannen keine Wahrscheinlichkeit. | Vollständig erhalten, Standard und Rückfall. |
| Algebraische Momentfortpflanzung / Lognormal-Momentannäherung | Für lineare Summen mit bekannter Kovarianz gut prüfbar; ein einzelner approximativer Verteilungstyp bildet Mischungen/Maxima nicht allgemein exakt ab. | Ausführbare Kontrolle in `algebra.js`; lineare Mittel/Varianzen gegen Simulation geprüft. |
| Einsetzen mittlerer Ereignisdauern in den Graphen | Schnell, aber `max(E[X],E[Y]) != E[max(X,Y)]`. | Als numerischer Kontrollwert ausgegeben; bei überlagernden Nachläufen kein Ersatz für die gewählte Simulation. |
| Hierarchische Monte-Carlo-Fortpflanzung | Positive Dauern, gemeinsame Ursachen, Nichtsprach-Mischungen und bestehender Ereignisgraph einschließlich Maxima/Ankern direkt ausführbar. | **Gewählter Modellkandidat**, feste Seeds, gemeinsame vollständige Szenenpfade. |
| Lokale Gamma- statt Lognormalstreuung | Beide positiv und mittelwertkontrolliert; gleiches Mittel/CV garantiert keine gleichen Randbereiche. | Als ausführbare Sensitivitätsvariante erhalten. Lognormal ist wegen der expliziten multiplikativen Abhängigkeiten die vorläufige Ausgangsannahme, nicht empirisch überlegen. |
| Algebraische lineare Ausgleichsrechnung | Eine global lineare Regression würde bei wechselnden kritischen Überlagerungspfaden und fixen Markern die Zielfunktion verfehlen können. | Sensitivitätsrang wird algebraisch geprüft; für die tatsächliche, nichtlineare Anpassung robuste beschränkte Koordinatensuche mit gemeinsamen Ziehungen gewählt. |
| Latin Hypercube / Quasi-Monte-Carlo | Mögliche spätere Effizienzsteigerung; variable Mischungen und Graphmaxima erfordern eigene Konvergenzkontrolle. | Nicht implementiert und keine behaupteten Geschwindigkeitsvorteile. Die vorliegende Methodenwahl benötigt diese Erweiterung nicht. |

Die Entscheidung ist eine technische/mathematische Eignungswahl unter unbekannten
Hörspieldaten, keine Auswahl des empirisch genauesten Prognosemodells. Synthetische
Scores dürfen nicht zur Behauptung realer Güte oder einer Übernahme von Markus dienen.

## Nachvollziehbare eigene algebraische Kontrolle

Mit unabhängigen Standardnormalvariablen `Z` und
`Xi = mi exp(ai·Z − ||ai||²/2)` gilt aus der momentenerzeugenden Funktion der
Normalverteilung `E[Xi]=mi` und
`Cov(Xi,Xj)=mi*mj*(exp(ai·aj)−1)`.
Für eine lineare Summe werden alle Kovarianzen mitgeführt. Gegenläufige Ladungen
können Varianz reduzieren; gemeinsame positive Ladungen bleiben auch bei langen
Skripten bestehen. Das erklärt den möglichen Ausgleich ohne eine unbekannte
„Nivellierungsformel“ zu erfinden. `compensation=0` vermeidet einen unbelegten
zwangsweisen Ausgleich in den Standardparametern.

Für zwei unabhängige identische Lognormaldauern mit Mittel `m` und Log-SD `sigma`
ist `E[max(X,Y)] = 2m Phi(sigma/sqrt(2))`. Der Benchmark prüft daran den simulierten
Nachlauf. Der Mittelwertgraph allein liefert lediglich `m`. Diese Kontrolle hat
eine analytische Referenz und ist unabhängig von erfundenen Szenen-Messwerten.

Der Vergleichsaufruf erzeugt alle Rohdaten lokal:

```sh
node shared/runtime-analysis/examples/probabilistic-benchmark.mjs /privat/synthetische-kontrollen
```

Er erzeugt getrennte Szenen-/Produktions-/kumulierte Fehler für Wortzeit, v1 und
Kandidat; vor/nach ausschließlich synthetischer Parameteranpassung. Ein zusätzlicher
reiner Wortuhr-Fall lässt absichtlich die Wortbaseline gewinnen. Numerische Kontrollen
prüfen Summenmomente, parallele Maxima und Lognormal/Gamma sowie Rechenaufwand bei
kurzen und langen synthetischen Skripten. Quellcommit, Seed, Skripthash des Benchmarks
und vollständige Parameter werden mitgegeben. Alle Messzeiten sind Entwickler-
Rechenzeiten, keine echten Hörspiel-Laufzeiten oder Eingabelatenzen.

## Offene methodische Angaben gegenüber Markus / ACTORIST

Unbekannt bleiben Originalformel, Verteilungen, Merkmale, Korrelationen,
Parameterschätzung, Material-/Schnittauswahl und Referenzprogrammversion. Unser
Code ist eine eigene Lösung. Er kennt keine allgemein verlässliche freie
Regiespracherkennung, Audio-/Musiklängen ohne Medien, automatisch gelöste
Platzierungsambiguität oder empirisch identifizierte Varianzkomponenten. Der
robuste lokale Fit passt Mittelwertfaktoren an; er ist keine vollbayesianische
Posteriorinferenz und keine statistische Kalibrierung aller Vorhersagequantile.

Ein fairer Qualitätsabschluss braucht passende reale Skripte/Schnitte, unabhängige
Produktionen und vergleichbar erzeugte Markus-Prognosen. Derzeit gibt es dafür
keine ausreichende Datengrundlage. Weder Gleichstand noch Minderwertigkeit oder
Überlegenheit sind nachgewiesen; „mindestens so brauchbar“ bleibt das Qualitätsziel.
