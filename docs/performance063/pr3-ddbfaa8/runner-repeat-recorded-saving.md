### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 72 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 40 | 74 | 212 | 1 | 57 | 52 | ✅ |
| 224 S. · Seiten · Drive off · end | 28 | 32 | 157 | 0 | 0 | 44 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 33 | 72 | 177 | 8 | 0 | 49 | ✅ |
| 224 S. · Seiten · Drive upload · end | 26 | 64 | 165 | 4 | 62 | 49 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 29 | 72 | 155 | 5 | 0 | 60 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 24 | 67 | 153 | 4 | 0 | 50 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 27 | 74 | 156 | 5 | 0 | 57 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 25 | 62 | 158 | 4 | 0 | 47 | ✅ |

**Alle Grenzen eingehalten.**

