### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 30 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 25 | 30 | 145 | 0 | 0 | 64 | ✅ |
| 224 S. · Seiten · Drive off · end | 23 | 25 | 125 | 0 | 0 | 37 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 23 | 35 | 114 | 0 | 0 | 61 | ✅ |
| 224 S. · Seiten · Drive upload · end | 21 | 23 | 117 | 0 | 0 | 40 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 21 | 33 | 109 | 0 | 0 | 53 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 19 | 23 | 109 | 0 | 0 | 41 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 22 | 27 | 112 | 0 | 0 | 46 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 20 | 29 | 122 | 0 | 0 | 41 | ✅ |

**Alle Grenzen eingehalten.**

