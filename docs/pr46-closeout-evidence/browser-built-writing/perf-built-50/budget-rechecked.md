### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 37 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 34 | 38 | 120 | 0 | 0 | 58 | ✅ |
| 224 S. · Seiten · Drive off · end | 25 | 28 | 101 | 0 | 0 | 41 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 21 | 27 | 79 | 0 | 0 | 42 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 18 | 23 | 84 | 0 | 0 | 38 | ✅ |

**Alle Grenzen eingehalten.**

