### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 53 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 41 | 60 | 180 | 1 | 0 | 67 | ✅ |
| 224 S. · Seiten · Drive off · end | 38 | 46 | 229 | 0 | 0 | 43 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 32 | 50 | 199 | 1 | 0 | 60 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 29 | 36 | 239 | 0 | 0 | 39 | ✅ |

**Alle Grenzen eingehalten.**

