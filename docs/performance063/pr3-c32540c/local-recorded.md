### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 45 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 41 | 75 | 206 | 1 | 0 | 81 | ✅ |
| 224 S. · Seiten · Drive off · end | 28 | 30 | 162 | 1 | 0 | 33 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 34 | 51 | 170 | 0 | 61 | 85 | ✅ |
| 224 S. · Seiten · Drive upload · end | 28 | 30 | 158 | 0 | 0 | 39 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 30 | 34 | 149 | 0 | 57 | 66 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 28 | 48 | 167 | 0 | 0 | 43 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 29 | 33 | 153 | 1 | 0 | 60 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 26 | 33 | 163 | 1 | 0 | 40 | ✅ |

**Alle Grenzen eingehalten.**

