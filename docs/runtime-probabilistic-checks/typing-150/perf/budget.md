### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 34 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 31 | 52 | 143 | 0 | 0 | 77 | ✅ |
| 224 S. · Seiten · Drive off · end | 24 | 41 | 148 | 0 | 0 | 49 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 33 | 34 | 144 | 2 | 0 | 92 | ✅ |
| 224 S. · Seiten · Drive upload · end | 26 | 30 | 149 | 0 | 0 | 46 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 24 | 30 | 112 | 0 | 0 | 49 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 23 | 27 | 120 | 0 | 0 | 42 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 24 | 27 | 102 | 0 | 0 | 53 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 22 | 27 | 113 | 3 | 0 | 38 | ✅ |

**Alle Grenzen eingehalten.**
