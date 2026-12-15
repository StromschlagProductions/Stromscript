### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 27 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 23 | 29 | 129 | 0 | 0 | 59 | ✅ |
| 224 S. · Seiten · Drive off · end | 21 | 22 | 114 | 0 | 0 | 41 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 24 | 31 | 120 | 0 | 0 | 60 | ✅ |
| 224 S. · Seiten · Drive upload · end | 22 | 22 | 119 | 0 | 0 | 38 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 22 | 36 | 115 | 0 | 0 | 46 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 20 | 24 | 114 | 0 | 0 | 40 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 21 | 26 | 110 | 0 | 0 | 49 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 21 | 25 | 118 | 0 | 0 | 38 | ✅ |

**Alle Grenzen eingehalten.**

