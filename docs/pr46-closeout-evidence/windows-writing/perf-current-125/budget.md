### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 71 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 50 | 81 | 276 | 1 | 0 | 75 | ✅ |
| 224 S. · Seiten · Drive off · end | 52 | 57 | 241 | 17 | 0 | 57 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 41 | 57 | 203 | 0 | 0 | 62 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 40 | 48 | 233 | 0 | 0 | 53 | ✅ |

**Alle Grenzen eingehalten.**

