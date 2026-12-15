### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 38 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 32 | 57 | 172 | 0 | 0 | 84 | ✅ |
| 224 S. · Seiten · Drive off · end | 26 | 29 | 150 | 0 | 0 | 45 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 32 | 47 | 184 | 0 | 0 | 102 | ✅ |
| 224 S. · Seiten · Drive upload · end | 26 | 40 | 176 | 0 | 0 | 47 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 25 | 34 | 147 | 0 | 0 | 48 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 23 | 26 | 138 | 0 | 0 | 40 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 26 | 37 | 149 | 0 | 0 | 59 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 22 | 26 | 140 | 1 | 0 | 40 | ✅ |

**Alle Grenzen eingehalten.**

