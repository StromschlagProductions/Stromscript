### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 69 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 57 | 74 | 272 | 1 | 52 | 86 | ✅ |
| 224 S. · Seiten · Drive off · end | 53 | 64 | 214 | 14 | 0 | 71 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 44 | 49 | 208 | 0 | 0 | 64 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 37 | 42 | 219 | 1 | 0 | 46 | ✅ |

**Alle Grenzen eingehalten.**

