### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 59 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 56 | 71 | 259 | 1 | 0 | 78 | ✅ |
| 224 S. · Seiten · Drive off · end | 46 | 55 | 220 | 0 | 0 | 55 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 37 | 46 | 227 | 0 | 0 | 69 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 43 | 57 | 270 | 14 | 0 | 47 | ✅ |

**Alle Grenzen eingehalten.**

