### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 49 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 40 | 99 | 248 | 1 | 67 | 102 | ✅ |
| 224 S. · Seiten · Drive off · end | 28 | 32 | 160 | 0 | 0 | 37 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 36 | 51 | 208 | 6 | 51 | 97 | ✅ |
| 224 S. · Seiten · Drive upload · end | 28 | 34 | 271 | 0 | 125 | 38 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 29 | 35 | 228 | 5 | 96 | 72 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 24 | 27 | 167 | 1 | 0 | 37 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 29 | 30 | 174 | 0 | 0 | 62 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 28 | 30 | 189 | 2 | 56 | 38 | ✅ |

**Alle Grenzen eingehalten.**

