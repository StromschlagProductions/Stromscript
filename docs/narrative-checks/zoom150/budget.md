### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 36 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 27 | 50 | 131 | 1 | 0 | 81 | ✅ |
| 224 S. · Seiten · Drive off · end | 19 | 23 | 92 | 0 | 0 | 50 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 19 | 26 | 76 | 0 | 0 | 40 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 17 | 20 | 81 | 0 | 0 | 36 | ✅ |

**Alle Grenzen eingehalten.**
