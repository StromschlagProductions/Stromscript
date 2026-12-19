### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 60 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 52 | 61 | 193 | 1 | 0 | 73 | ✅ |
| 224 S. · Seiten · Drive off · end | 42 | 48 | 227 | 0 | 0 | 43 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 35 | 41 | 198 | 0 | 0 | 58 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 31 | 38 | 204 | 0 | 0 | 39 | ✅ |

**Alle Grenzen eingehalten.**

