### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 40 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 39 | 40 | 132 | 1 | 0 | 39 | ✅ |
| 224 S. · Seiten · Drive off · end | 28 | 34 | 113 | 0 | 0 | 43 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 23 | 35 | 86 | 0 | 0 | 42 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 20 | 26 | 93 | 0 | 0 | 49 | ✅ |

**Alle Grenzen eingehalten.**

