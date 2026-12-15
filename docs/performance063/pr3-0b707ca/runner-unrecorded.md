### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 35 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 31 | 56 | 162 | 0 | 0 | 67 | ✅ |
| 224 S. · Seiten · Drive off · end | 23 | 25 | 133 | 0 | 0 | 36 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 26 | 30 | 131 | 0 | 0 | 61 | ✅ |
| 224 S. · Seiten · Drive upload · end | 23 | 25 | 130 | 0 | 0 | 44 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 24 | 27 | 122 | 0 | 0 | 49 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 22 | 24 | 126 | 1 | 0 | 48 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 24 | 29 | 120 | 0 | 0 | 54 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 21 | 27 | 125 | 0 | 0 | 47 | ✅ |

**Alle Grenzen eingehalten.**

