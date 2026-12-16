### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 60 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 42 | 71 | 216 | 3 | 0 | 99 | ✅ |
| 224 S. · Seiten · Drive off · end | 33 | 37 | 179 | 5 | 0 | 39 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 35 | 60 | 160 | 1 | 0 | 54 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 26 | 32 | 146 | 1 | 0 | 35 | ✅ |

**Alle Grenzen eingehalten.**

