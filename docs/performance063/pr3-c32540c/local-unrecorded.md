### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 40 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 36 | 46 | 230 | 0 | 0 | 80 | ✅ |
| 224 S. · Seiten · Drive off · end | 30 | 46 | 222 | 3 | 0 | 39 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 31 | 38 | 156 | 0 | 125 | 71 | ✅ |
| 224 S. · Seiten · Drive upload · end | 29 | 33 | 171 | 0 | 118 | 38 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 26 | 32 | 134 | 0 | 72 | 61 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 25 | 32 | 156 | 1 | 0 | 49 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 28 | 29 | 133 | 1 | 0 | 66 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 25 | 27 | 145 | 0 | 0 | 54 | ✅ |

**Alle Grenzen eingehalten.**

