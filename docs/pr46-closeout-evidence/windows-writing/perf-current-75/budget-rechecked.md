### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 66 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 50 | 62 | 211 | 1 | 0 | 67 | ✅ |
| 224 S. · Seiten · Drive off · end | 51 | 72 | 225 | 1 | 0 | 50 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 41 | 66 | 208 | 1 | 0 | 57 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 35 | 42 | 212 | 0 | 0 | 46 | ✅ |

**Alle Grenzen eingehalten.**

