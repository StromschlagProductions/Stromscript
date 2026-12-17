### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 24 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 22 | 40 | 102 | 0 | 0 | 58 | ✅ |
| 224 S. · Seiten · Drive off · end | 17 | 20 | 95 | 5 | 0 | 48 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 19 | 21 | 87 | 0 | 0 | 45 | ✅ |
| 224 S. · Seiten · Drive upload · end | 17 | 24 | 98 | 3 | 0 | 40 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 18 | 30 | 81 | 0 | 0 | 42 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 17 | 18 | 77 | 0 | 0 | 37 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 18 | 20 | 76 | 0 | 0 | 39 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 16 | 24 | 82 | 1 | 0 | 36 | ✅ |

**Alle Grenzen eingehalten.**
