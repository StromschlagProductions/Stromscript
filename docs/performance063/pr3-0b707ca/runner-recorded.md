### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 38 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 34 | 70 | 172 | 1 | 58 | 96 | ✅ |
| 224 S. · Seiten · Drive off · end | 24 | 25 | 136 | 0 | 0 | 33 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 26 | 49 | 139 | 5 | 0 | 77 | ✅ |
| 224 S. · Seiten · Drive upload · end | 23 | 24 | 128 | 0 | 0 | 44 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 25 | 26 | 123 | 0 | 0 | 49 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 23 | 27 | 128 | 0 | 0 | 43 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 24 | 35 | 131 | 4 | 0 | 55 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 21 | 26 | 124 | 0 | 0 | 46 | ✅ |

**Alle Grenzen eingehalten.**

