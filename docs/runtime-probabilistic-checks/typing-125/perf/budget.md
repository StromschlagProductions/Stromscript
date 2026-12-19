### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 29 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 28 | 43 | 129 | 1 | 0 | 65 | ✅ |
| 224 S. · Seiten · Drive off · end | 23 | 27 | 117 | 0 | 0 | 47 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 21 | 25 | 106 | 0 | 0 | 64 | ✅ |
| 224 S. · Seiten · Drive upload · end | 20 | 23 | 111 | 0 | 0 | 48 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 22 | 25 | 109 | 0 | 0 | 53 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 21 | 25 | 105 | 0 | 0 | 36 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 23 | 24 | 118 | 0 | 0 | 38 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 20 | 23 | 99 | 0 | 0 | 29 | ✅ |

**Alle Grenzen eingehalten.**
