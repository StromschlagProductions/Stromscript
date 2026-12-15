### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 34 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 29 | 63 | 149 | 0 | 51 | 95 | ✅ |
| 224 S. · Seiten · Drive off · end | 21 | 26 | 128 | 0 | 0 | 48 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 26 | 35 | 123 | 0 | 0 | 58 | ✅ |
| 224 S. · Seiten · Drive upload · end | 22 | 23 | 121 | 0 | 0 | 38 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 22 | 30 | 108 | 0 | 0 | 47 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 21 | 23 | 117 | 0 | 0 | 43 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 22 | 27 | 116 | 0 | 0 | 50 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 21 | 24 | 118 | 0 | 0 | 43 | ✅ |

**Alle Grenzen eingehalten.**

