### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 29 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 24 | 46 | 119 | 1 | 0 | 65 | ✅ |
| 224 S. · Seiten · Drive off · end | 21 | 25 | 112 | 0 | 0 | 37 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 23 | 31 | 103 | 0 | 0 | 63 | ✅ |
| 224 S. · Seiten · Drive upload · end | 21 | 24 | 109 | 0 | 0 | 35 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 25 | 27 | 108 | 0 | 0 | 63 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 18 | 21 | 96 | 0 | 0 | 38 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 23 | 24 | 121 | 0 | 0 | 45 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 18 | 32 | 123 | 1 | 0 | 29 | ✅ |

**Alle Grenzen eingehalten.**
