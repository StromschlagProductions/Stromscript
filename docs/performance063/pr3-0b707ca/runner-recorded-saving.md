### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 38 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 34 | 74 | 174 | 0 | 53 | 109 | ✅ |
| 224 S. · Seiten · Drive off · end | 24 | 27 | 136 | 0 | 0 | 46 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 31 | 47 | 174 | 7 | 0 | 73 | ✅ |
| 224 S. · Seiten · Drive upload · end | 24 | 31 | 170 | 4 | 0 | 45 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 25 | 37 | 143 | 5 | 0 | 54 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 23 | 25 | 146 | 5 | 0 | 42 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 24 | 28 | 159 | 5 | 0 | 57 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 21 | 28 | 164 | 5 | 0 | 41 | ✅ |

**Alle Grenzen eingehalten.**

