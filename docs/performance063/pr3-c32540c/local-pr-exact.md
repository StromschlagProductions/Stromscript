### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 47 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 42 | 65 | 226 | 1 | 0 | 105 | ✅ |
| 224 S. · Seiten · Drive off · end | 31 | 41 | 213 | 0 | 0 | 52 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 34 | 53 | 206 | 8 | 0 | 107 | ✅ |
| 224 S. · Seiten · Drive upload · end | 30 | 34 | 196 | 0 | 70 | 48 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 30 | 33 | 157 | 0 | 82 | 53 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 26 | 30 | 159 | 0 | 0 | 46 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 28 | 29 | 154 | 0 | 0 | 49 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 26 | 30 | 159 | 1 | 0 | 49 | ✅ |

**Alle Grenzen eingehalten.**

