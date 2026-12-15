### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 48 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 40 | 60 | 229 | 2 | 0 | 95 | ✅ |
| 224 S. · Seiten · Drive off · end | 30 | 37 | 179 | 1 | 0 | 39 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 36 | 55 | 234 | 5 | 71 | 94 | ✅ |
| 224 S. · Seiten · Drive upload · end | 31 | 44 | 221 | 6 | 58 | 34 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 33 | 46 | 184 | 3 | 72 | 67 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 29 | 35 | 229 | 2 | 88 | 49 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 27 | 33 | 182 | 5 | 0 | 58 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 29 | 34 | 171 | 3 | 86 | 49 | ✅ |

**Alle Grenzen eingehalten.**

