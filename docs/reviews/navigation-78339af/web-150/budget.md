### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 47 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 39 | 62 | 215 | 1 | 60 | 97 | ✅ |
| 224 S. · Seiten · Drive off · end | 30 | 34 | 144 | 1 | 0 | 38 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 31 | 34 | 128 | 0 | 0 | 86 | ✅ |
| 224 S. · Seiten · Drive upload · end | 33 | 47 | 197 | 4 | 0 | 52 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 30 | 37 | 129 | 1 | 0 | 67 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 27 | 37 | 140 | 0 | 56 | 39 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 34 | 47 | 154 | 1 | 0 | 55 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 31 | 46 | 219 | 3 | 0 | 62 | ✅ |

**Alle Grenzen eingehalten.**

