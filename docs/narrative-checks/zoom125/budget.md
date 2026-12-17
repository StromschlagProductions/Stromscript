### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 46 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 28 | 60 | 133 | 1 | 81 | 180 | ✅ |
| 224 S. · Seiten · Drive off · end | 21 | 24 | 116 | 1 | 0 | 48 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 21 | 21 | 81 | 0 | 0 | 49 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 17 | 25 | 83 | 1 | 0 | 39 | ✅ |

**Alle Grenzen eingehalten.**
