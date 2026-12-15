### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 47 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 37 | 92 | 227 | 4 | 0 | 107 | ✅ |
| 224 S. · Seiten · Drive off · end | 28 | 47 | 182 | 0 | 0 | 48 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 33 | 46 | 256 | 3 | 119 | 81 | ✅ |
| 224 S. · Seiten · Drive upload · end | 28 | 29 | 176 | 4 | 57 | 38 | ✅ |

**Alle Grenzen eingehalten.**

