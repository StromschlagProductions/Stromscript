### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 65 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 51 | 67 | 237 | 2 | 0 | 64 | ✅ |
| 224 S. · Seiten · Drive off · end | 34 | 37 | 168 | 1 | 0 | 48 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 38 | 47 | 166 | 1 | 0 | 70 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 29 | 32 | 145 | 1 | 0 | 69 | ✅ |

**Alle Grenzen eingehalten.**

