### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 58 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 45 | 75 | 176 | 1 | 56 | 63 | ✅ |
| 224 S. · Seiten · Drive off · end | 41 | 47 | 232 | 1 | 0 | 43 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 38 | 58 | 176 | 0 | 0 | 51 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 29 | 33 | 231 | 10 | 0 | 31 | ✅ |

**Alle Grenzen eingehalten.**

