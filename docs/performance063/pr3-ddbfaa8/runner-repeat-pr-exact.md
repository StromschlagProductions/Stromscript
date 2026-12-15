### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 40 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 33 | 59 | 182 | 7 | 0 | 89 | ✅ |
| 224 S. · Seiten · Drive off · end | 26 | 29 | 164 | 0 | 0 | 46 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 32 | 55 | 180 | 0 | 0 | 59 | ✅ |
| 224 S. · Seiten · Drive upload · end | 31 | 40 | 219 | 5 | 0 | 53 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 25 | 29 | 135 | 0 | 0 | 48 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 23 | 29 | 142 | 0 | 0 | 46 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 28 | 30 | 142 | 0 | 0 | 51 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 24 | 27 | 146 | 0 | 0 | 33 | ✅ |

**Alle Grenzen eingehalten.**

