### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 99 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 49 | 62 | 224 | 2 | 57 | 105 | ✅ |
| 224 S. · Seiten · Drive off · end | 80 | 112 | 392 | 2 | 70 | 44 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 32 | 46 | 163 | 1 | 0 | 105 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 29 | 33 | 224 | 2 | 59 | 46 | ✅ |

**Alle Grenzen eingehalten.**

