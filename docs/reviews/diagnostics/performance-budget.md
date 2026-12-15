### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 57 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 47 | 69 | 251 | 3 | 64 | 124 | ✅ |
| 224 S. · Seiten · Drive off · end | 35 | 43 | 238 | 1 | 0 | 39 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 43 | 50 | 222 | 1 | 113 | 112 | ✅ |
| 224 S. · Seiten · Drive upload · end | 32 | 40 | 187 | 1 | 185 | 51 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 36 | 52 | 199 | 1 | 121 | 69 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 32 | 49 | 200 | 1 | 69 | 57 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 33 | 38 | 171 | 1 | 97 | 151 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 45 | 50 | 258 | 3 | 68 | 56 | ✅ |

**Alle Grenzen eingehalten.**
