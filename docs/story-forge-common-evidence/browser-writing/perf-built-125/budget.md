### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 37 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 34 | 44 | 121 | 1 | 0 | 41 | ✅ |
| 224 S. · Seiten · Drive off · end | 27 | 28 | 106 | 0 | 0 | 52 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 33 | 41 | 110 | 0 | 0 | 40 | ✅ |
| 224 S. · Seiten · Drive upload · end | 27 | 28 | 104 | 0 | 0 | 47 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 23 | 29 | 103 | 2 | 0 | 44 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 20 | 24 | 91 | 0 | 0 | 39 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 23 | 25 | 89 | 0 | 0 | 49 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 20 | 35 | 104 | 0 | 0 | 40 | ✅ |

**Alle Grenzen eingehalten.**

