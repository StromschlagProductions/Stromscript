### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 28 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 24 | 52 | 137 | 0 | 0 | 71 | ✅ |
| 224 S. · Seiten · Drive off · end | 20 | 23 | 121 | 0 | 0 | 38 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 20 | 24 | 121 | 0 | 0 | 56 | ✅ |
| 224 S. · Seiten · Drive upload · end | 20 | 23 | 127 | 0 | 0 | 37 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 22 | 30 | 127 | 0 | 0 | 44 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 19 | 28 | 115 | 1 | 0 | 42 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 20 | 30 | 120 | 0 | 0 | 54 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 22 | 25 | 128 | 0 | 0 | 33 | ✅ |

**Alle Grenzen eingehalten.**

