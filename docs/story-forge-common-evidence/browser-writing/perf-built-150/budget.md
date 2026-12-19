### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 39 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 34 | 43 | 131 | 1 | 0 | 38 | ✅ |
| 224 S. · Seiten · Drive off · end | 29 | 36 | 115 | 0 | 0 | 54 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 30 | 34 | 106 | 0 | 0 | 55 | ✅ |
| 224 S. · Seiten · Drive upload · end | 27 | 29 | 105 | 0 | 0 | 47 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 22 | 39 | 100 | 0 | 0 | 43 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 21 | 24 | 100 | 0 | 0 | 43 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 23 | 24 | 86 | 0 | 0 | 43 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 20 | 23 | 91 | 0 | 0 | 39 | ✅ |

**Alle Grenzen eingehalten.**

