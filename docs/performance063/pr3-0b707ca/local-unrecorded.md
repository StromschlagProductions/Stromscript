### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 38 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 35 | 38 | 184 | 1 | 0 | 81 | ✅ |
| 224 S. · Seiten · Drive off · end | 33 | 40 | 205 | 1 | 0 | 33 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 29 | 36 | 148 | 0 | 91 | 84 | ✅ |
| 224 S. · Seiten · Drive upload · end | 26 | 27 | 148 | 3 | 154 | 52 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 29 | 31 | 147 | 1 | 109 | 59 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 25 | 28 | 144 | 0 | 106 | 49 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 27 | 28 | 135 | 1 | 0 | 62 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 25 | 34 | 155 | 0 | 54 | 43 | ✅ |

**Alle Grenzen eingehalten.**

