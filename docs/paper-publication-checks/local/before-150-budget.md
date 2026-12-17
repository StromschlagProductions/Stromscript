### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 66 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 44 | 66 | 196 | 1 | 131 | 104 | ✅ |
| 224 S. · Seiten · Drive off · end | 41 | 137 | 261 | 9 | 54 | 64 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 37 | 56 | 256 | 1 | 0 | 65 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 30 | 54 | 165 | 1 | 0 | 39 | ✅ |

**Alle Grenzen eingehalten.**

