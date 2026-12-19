### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 42 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 35 | 43 | 129 | 6 | 0 | 64 | ✅ |
| 224 S. · Seiten · Drive off · end | 27 | 34 | 106 | 0 | 0 | 35 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 23 | 28 | 87 | 0 | 0 | 36 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 20 | 23 | 93 | 1 | 0 | 44 | ✅ |

**Alle Grenzen eingehalten.**

