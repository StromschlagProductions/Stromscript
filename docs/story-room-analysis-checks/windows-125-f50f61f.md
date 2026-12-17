### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 34 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 31 | 35 | 222 | 1 | 0 | 39 | ✅ |
| 224 S. · Seiten · Drive off · end | 23 | 29 | 227 | 0 | 0 | 34 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 27 | 31 | 152 | 0 | 0 | 40 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 20 | 25 | 175 | 0 | 0 | 30 | ✅ |

**Alle Grenzen eingehalten.**
