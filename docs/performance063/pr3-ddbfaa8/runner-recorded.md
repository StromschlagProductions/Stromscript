### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 33 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 30 | 57 | 146 | 0 | 54 | 97 | ✅ |
| 224 S. · Seiten · Drive off · end | 22 | 25 | 127 | 0 | 0 | 44 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 24 | 36 | 116 | 0 | 0 | 58 | ✅ |
| 224 S. · Seiten · Drive upload · end | 21 | 33 | 113 | 0 | 0 | 41 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 22 | 25 | 118 | 10 | 0 | 48 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 18 | 23 | 104 | 0 | 0 | 40 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 20 | 23 | 101 | 0 | 0 | 60 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 19 | 23 | 104 | 0 | 0 | 40 | ✅ |

**Alle Grenzen eingehalten.**

