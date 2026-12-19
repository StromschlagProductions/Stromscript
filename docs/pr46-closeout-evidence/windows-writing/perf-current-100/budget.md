### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 66 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 51 | 66 | 237 | 1 | 68 | 84 | ✅ |
| 224 S. · Seiten · Drive off · end | 55 | 61 | 227 | 12 | 0 | 62 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 42 | 70 | 217 | 0 | 0 | 71 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 38 | 48 | 232 | 0 | 0 | 47 | ✅ |

**Alle Grenzen eingehalten.**

