### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 44 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 38 | 70 | 195 | 1 | 0 | 98 | ✅ |
| 224 S. · Seiten · Drive off · end | 29 | 35 | 170 | 0 | 0 | 34 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 35 | 62 | 162 | 0 | 102 | 78 | ✅ |
| 224 S. · Seiten · Drive upload · end | 27 | 51 | 203 | 3 | 0 | 38 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 31 | 44 | 187 | 3 | 0 | 60 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 25 | 37 | 158 | 1 | 0 | 51 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 26 | 32 | 138 | 4 | 0 | 62 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 25 | 28 | 144 | 0 | 0 | 36 | ✅ |

**Alle Grenzen eingehalten.**

