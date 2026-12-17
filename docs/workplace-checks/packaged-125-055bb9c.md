### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 34 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 27 | 36 | 106 | 0 | 0 | 50 | ✅ |
| 224 S. · Seiten · Drive off · end | 20 | 27 | 100 | 0 | 0 | 38 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 20 | 23 | 75 | 0 | 0 | 41 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 16 | 24 | 76 | 1 | 0 | 32 | ✅ |

**Alle Grenzen eingehalten.**
