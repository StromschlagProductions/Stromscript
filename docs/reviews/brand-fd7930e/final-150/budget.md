### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 58 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 42 | 125 | 219 | 1 | 65 | 62 | ✅ |
| 224 S. · Seiten · Drive off · end | 34 | 42 | 199 | 1 | 66 | 40 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 36 | 51 | 159 | 1 | 0 | 106 | ✅ |
| 224 S. · Seiten · Drive upload · end | 34 | 39 | 185 | 1 | 0 | 59 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 33 | 37 | 124 | 1 | 0 | 69 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 30 | 33 | 144 | 0 | 0 | 41 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 48 | 76 | 204 | 1 | 0 | 72 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 33 | 40 | 165 | 2 | 0 | 52 | ✅ |

**Alle Grenzen eingehalten.**

