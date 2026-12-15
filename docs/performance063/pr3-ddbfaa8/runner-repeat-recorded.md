### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 45 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 36 | 52 | 182 | 0 | 54 | 106 | ✅ |
| 224 S. · Seiten · Drive off · end | 26 | 29 | 149 | 0 | 0 | 53 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 29 | 48 | 142 | 1 | 53 | 81 | ✅ |
| 224 S. · Seiten · Drive upload · end | 25 | 27 | 135 | 0 | 0 | 38 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 28 | 33 | 130 | 0 | 0 | 56 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 24 | 32 | 139 | 0 | 0 | 46 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 25 | 27 | 125 | 0 | 0 | 52 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 24 | 28 | 137 | 0 | 0 | 49 | ✅ |

**Alle Grenzen eingehalten.**

