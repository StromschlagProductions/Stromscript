### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 31 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 30 | 64 | 158 | 0 | 0 | 88 | ✅ |
| 224 S. · Seiten · Drive off · end | 21 | 29 | 124 | 0 | 0 | 44 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 24 | 38 | 156 | 6 | 0 | 63 | ✅ |
| 224 S. · Seiten · Drive upload · end | 21 | 28 | 147 | 2 | 0 | 46 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 22 | 30 | 133 | 4 | 0 | 47 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 19 | 22 | 132 | 3 | 0 | 39 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 20 | 31 | 143 | 5 | 0 | 43 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 20 | 28 | 148 | 3 | 0 | 36 | ✅ |

**Alle Grenzen eingehalten.**

