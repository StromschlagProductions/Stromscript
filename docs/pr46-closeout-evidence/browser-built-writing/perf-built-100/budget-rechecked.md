### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 35 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 30 | 37 | 108 | 1 | 0 | 45 | ✅ |
| 224 S. · Seiten · Drive off · end | 24 | 28 | 97 | 0 | 0 | 42 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 21 | 24 | 80 | 0 | 0 | 41 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 17 | 20 | 81 | 0 | 0 | 38 | ✅ |

**Alle Grenzen eingehalten.**

