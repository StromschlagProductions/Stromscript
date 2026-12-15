### Schreiblatenz Windows/Qt

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 34 über 48 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 900 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 284 S. · fortlaufend · Anfang | 15 | 19 | 235 | – | – | 20 | ✅ |
| 284 S. · fortlaufend · Mitte | 13 | 15 | 131 | – | – | 15 | ✅ |
| 284 S. · fortlaufend · Ende | 10 | 11 | 121 | – | – | 15 | ✅ |
| 284 S. · Seiten · Anfang | 34 | 35 | 361 | – | – | 36 | ✅ |
| 284 S. · Seiten · Mitte | 22 | 24 | 237 | – | – | 25 | ✅ |
| 284 S. · Seiten · Ende | 10 | 11 | 112 | – | – | 13 | ✅ |

**Alle Grenzen eingehalten.**

