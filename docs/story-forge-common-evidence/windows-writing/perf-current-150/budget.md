### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 58 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 47 | 60 | 203 | 1 | 0 | 71 | ✅ |
| 224 S. · Seiten · Drive off · end | 42 | 50 | 195 | 0 | 0 | 40 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 33 | 38 | 200 | 0 | 0 | 54 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 29 | 30 | 240 | 0 | 0 | 38 | ✅ |

**Alle Grenzen eingehalten.**

