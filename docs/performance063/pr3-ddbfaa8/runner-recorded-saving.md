### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 55 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 30 | 63 | 154 | 0 | 56 | 104 | ✅ |
| 224 S. · Seiten · Drive off · end | 21 | 27 | 122 | 0 | 0 | 48 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 26 | 58 | 137 | 6 | 0 | 70 | ✅ |
| 224 S. · Seiten · Drive upload · end | 20 | 59 | 132 | 0 | 0 | 44 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 21 | 45 | 126 | 4 | 0 | 46 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 20 | 43 | 128 | 3 | 0 | 42 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 22 | 54 | 136 | 4 | 0 | 42 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 21 | 55 | 142 | 3 | 0 | 38 | ✅ |

**Alle Grenzen eingehalten.**

