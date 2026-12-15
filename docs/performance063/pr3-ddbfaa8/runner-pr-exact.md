### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 29 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 29 | 48 | 158 | 0 | 0 | 82 | ✅ |
| 224 S. · Seiten · Drive off · end | 22 | 24 | 148 | 0 | 0 | 39 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 24 | 28 | 134 | 0 | 0 | 85 | ✅ |
| 224 S. · Seiten · Drive upload · end | 23 | 28 | 139 | 0 | 0 | 37 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 25 | 29 | 144 | 0 | 0 | 45 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 21 | 26 | 123 | 0 | 0 | 40 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 26 | 28 | 138 | 1 | 0 | 50 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 21 | 27 | 132 | 0 | 0 | 46 | ✅ |

**Alle Grenzen eingehalten.**

