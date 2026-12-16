### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 48 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 42 | 80 | 253 | 13 | 69 | 112 | ✅ |
| 224 S. · Seiten · Drive off · end | 31 | 45 | 158 | 1 | 55 | 132 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 34 | 48 | 164 | 1 | 0 | 99 | ✅ |
| 224 S. · Seiten · Drive upload · end | 30 | 35 | 162 | 1 | 71 | 82 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 29 | 31 | 119 | 0 | 57 | 62 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 25 | 44 | 172 | 3 | 62 | 57 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 34 | 38 | 149 | 5 | 0 | 65 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 28 | 36 | 153 | 1 | 0 | 51 | ✅ |

**Alle Grenzen eingehalten.**

