### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 50 über 72 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · start | 36 | 42 | 170 | 0 | 0 | 99 | ✅ |
| 224 S. · Seiten · Drive off · middle | 38 | 63 | 223 | 3 | 0 | 92 | ✅ |
| 224 S. · Seiten · Drive off · end | 30 | 37 | 179 | 0 | 0 | 34 | ✅ |
| 224 S. · Seiten · Drive connected · start | 36 | 37 | 155 | 0 | 97 | 82 | ✅ |
| 224 S. · Seiten · Drive connected · middle | 36 | 59 | 183 | 0 | 115 | 87 | ✅ |
| 224 S. · Seiten · Drive connected · end | 28 | 48 | 237 | 4 | 0 | 37 | ✅ |
| 224 S. · Seiten · Drive upload · start | 33 | 36 | 147 | 0 | 51 | 84 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 33 | 48 | 210 | 5 | 53 | 89 | ✅ |
| 224 S. · Seiten · Drive upload · end | 28 | 31 | 160 | 0 | 52 | 50 | ✅ |

**Alle Grenzen eingehalten.**

