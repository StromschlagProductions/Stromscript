### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 36 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 32 | 41 | 131 | 1 | 0 | 40 | ✅ |
| 224 S. · Seiten · Drive off · end | 30 | 35 | 113 | 0 | 0 | 44 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 22 | 28 | 87 | 0 | 0 | 47 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 20 | 23 | 93 | 0 | 0 | 42 | ✅ |

**Alle Grenzen eingehalten.**

