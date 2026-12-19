### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 32 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 32 | 37 | 116 | 1 | 0 | 35 | ✅ |
| 224 S. · Seiten · Drive off · end | 26 | 29 | 104 | 0 | 0 | 42 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 26 | 32 | 96 | 0 | 0 | 41 | ✅ |
| 224 S. · Seiten · Drive upload · end | 25 | 27 | 98 | 0 | 0 | 45 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 21 | 24 | 78 | 0 | 0 | 36 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 18 | 25 | 92 | 0 | 0 | 35 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 20 | 24 | 83 | 0 | 0 | 45 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 19 | 32 | 101 | 0 | 0 | 43 | ✅ |

**Alle Grenzen eingehalten.**

