### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 56 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 44 | 96 | 300 | 1 | 76 | 116 | ✅ |
| 224 S. · Seiten · Drive off · end | 35 | 56 | 215 | 15 | 0 | 42 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 32 | 36 | 134 | 1 | 0 | 38 | ✅ |
| 224 S. · Seiten · Drive upload · end | 27 | 51 | 176 | 13 | 0 | 42 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 35 | 61 | 176 | 1 | 0 | 60 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 27 | 29 | 129 | 0 | 0 | 33 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 33 | 35 | 146 | 1 | 0 | 70 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 35 | 47 | 179 | 1 | 0 | 74 | ✅ |

**Alle Grenzen eingehalten.**

