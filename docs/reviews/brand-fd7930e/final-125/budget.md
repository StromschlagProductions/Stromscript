### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 57 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 49 | 84 | 252 | 2 | 64 | 107 | ✅ |
| 224 S. · Seiten · Drive off · end | 34 | 37 | 226 | 1 | 0 | 65 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 32 | 51 | 137 | 1 | 0 | 101 | ✅ |
| 224 S. · Seiten · Drive upload · end | 31 | 36 | 145 | 1 | 0 | 43 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 37 | 76 | 208 | 5 | 84 | 68 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 30 | 57 | 183 | 1 | 0 | 42 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 35 | 40 | 215 | 1 | 59 | 169 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 31 | 43 | 202 | 2 | 0 | 58 | ✅ |

**Alle Grenzen eingehalten.**

