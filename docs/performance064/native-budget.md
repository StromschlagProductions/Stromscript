### Schreiblatenz Windows/Qt

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 34 über 48 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 900 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 284 S. · fortlaufend · Anfang | 16 | 31 | 148 | – | – | 22 | ✅ |
| 284 S. · fortlaufend · Mitte | 16 | 26 | 151 | – | – | 37 | ✅ |
| 284 S. · fortlaufend · Ende | 14 | 17 | 122 | – | – | 17 | ✅ |
| 284 S. · Seiten · Anfang | 32 | 34 | 264 | – | – | 36 | ✅ |
| 284 S. · Seiten · Mitte | 24 | 25 | 197 | – | – | 28 | ✅ |
| 284 S. · Seiten · Ende | 14 | 34 | 140 | – | – | 32 | ✅ |

**Alle Grenzen eingehalten.**

