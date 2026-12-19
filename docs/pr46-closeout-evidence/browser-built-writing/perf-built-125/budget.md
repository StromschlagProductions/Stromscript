### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 35 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 31 | 45 | 115 | 1 | 0 | 48 | ✅ |
| 224 S. · Seiten · Drive off · end | 26 | 29 | 102 | 0 | 0 | 37 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 31 | 34 | 97 | 0 | 0 | 32 | ✅ |
| 224 S. · Seiten · Drive upload · end | 26 | 39 | 101 | 0 | 0 | 43 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 20 | 22 | 78 | 0 | 0 | 40 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 18 | 20 | 84 | 0 | 0 | 38 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 21 | 22 | 82 | 0 | 0 | 41 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 19 | 20 | 87 | 0 | 0 | 37 | ✅ |

**Alle Grenzen eingehalten.**

