### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 45 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 42 | 64 | 202 | 1 | 68 | 104 | ✅ |
| 224 S. · Seiten · Drive off · end | 31 | 34 | 151 | 0 | 0 | 54 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 39 | 45 | 153 | 2 | 0 | 89 | ✅ |
| 224 S. · Seiten · Drive upload · end | 30 | 40 | 163 | 3 | 0 | 46 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 33 | 37 | 162 | 0 | 0 | 68 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 28 | 40 | 150 | 1 | 0 | 57 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 31 | 36 | 144 | 0 | 0 | 61 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 28 | 33 | 136 | 1 | 0 | 52 | ✅ |

**Alle Grenzen eingehalten.**

