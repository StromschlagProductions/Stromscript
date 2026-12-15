### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 31 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 29 | 35 | 154 | 0 | 0 | 74 | ✅ |
| 224 S. · Seiten · Drive off · end | 26 | 27 | 146 | 0 | 0 | 48 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 27 | 30 | 132 | 0 | 0 | 71 | ✅ |
| 224 S. · Seiten · Drive upload · end | 24 | 25 | 133 | 0 | 0 | 54 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 25 | 27 | 120 | 0 | 0 | 57 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 23 | 28 | 130 | 0 | 0 | 38 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 26 | 29 | 124 | 0 | 0 | 60 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 23 | 26 | 128 | 0 | 0 | 41 | ✅ |

**Alle Grenzen eingehalten.**

