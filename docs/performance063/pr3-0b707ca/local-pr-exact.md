### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 56 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 36 | 62 | 206 | 1 | 0 | 122 | ✅ |
| 224 S. · Seiten · Drive off · end | 31 | 35 | 225 | 4 | 0 | 53 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 48 | 57 | 251 | 1 | 168 | 130 | ✅ |
| 224 S. · Seiten · Drive upload · end | 30 | 48 | 230 | 5 | 109 | 56 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 36 | 75 | 219 | 2 | 70 | 64 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 28 | 32 | 173 | 0 | 0 | 55 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 31 | 39 | 178 | 4 | 64 | 55 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 28 | 33 | 173 | 1 | 55 | 41 | ✅ |

**Alle Grenzen eingehalten.**

