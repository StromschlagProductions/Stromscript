### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 31 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 27 | 33 | 112 | 1 | 0 | 34 | ✅ |
| 224 S. · Seiten · Drive off · end | 25 | 29 | 103 | 0 | 0 | 37 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 21 | 24 | 83 | 0 | 0 | 47 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 19 | 21 | 88 | 0 | 0 | 43 | ✅ |

**Alle Grenzen eingehalten.**

