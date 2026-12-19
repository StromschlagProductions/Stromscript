### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 69 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 57 | 76 | 214 | 1 | 0 | 74 | ✅ |
| 224 S. · Seiten · Drive off · end | 48 | 56 | 220 | 0 | 0 | 49 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 37 | 56 | 197 | 0 | 0 | 61 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 34 | 38 | 250 | 0 | 0 | 36 | ✅ |

**Alle Grenzen eingehalten.**

