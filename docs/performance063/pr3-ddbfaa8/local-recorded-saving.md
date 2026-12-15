### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 62 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 40 | 73 | 198 | 6 | 0 | 101 | ✅ |
| 224 S. · Seiten · Drive off · end | 29 | 33 | 175 | 2 | 0 | 38 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 33 | 106 | 225 | 3 | 100 | 74 | ✅ |
| 224 S. · Seiten · Drive upload · end | 29 | 62 | 195 | 4 | 78 | 34 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 28 | 56 | 147 | 5 | 0 | 85 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 25 | 54 | 151 | 3 | 105 | 58 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 28 | 56 | 156 | 5 | 0 | 45 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 23 | 94 | 168 | 4 | 68 | 52 | ✅ |

**Alle Grenzen eingehalten.**

