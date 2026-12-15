### Schreiblatenz Windows/Qt

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 39 über 48 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 900 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 284 S. · fortlaufend · Anfang | 17 | 24 | 241 | – | – | 24 | ✅ |
| 284 S. · fortlaufend · Mitte | 14 | 15 | 232 | – | – | 16 | ✅ |
| 284 S. · fortlaufend · Ende | 11 | 15 | 139 | – | – | 18 | ✅ |
| 284 S. · Seiten · Anfang | 39 | 40 | 359 | – | – | 41 | ✅ |
| 284 S. · Seiten · Mitte | 25 | 25 | 233 | – | – | 27 | ✅ |
| 284 S. · Seiten · Ende | 11 | 11 | 109 | – | – | 13 | ✅ |

**Alle Grenzen eingehalten.**

