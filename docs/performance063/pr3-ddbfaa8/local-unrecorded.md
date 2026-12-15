### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 41 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 40 | 76 | 264 | 20 | 59 | 91 | ✅ |
| 224 S. · Seiten · Drive off · end | 27 | 32 | 171 | 1 | 0 | 59 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 33 | 35 | 158 | 0 | 0 | 76 | ✅ |
| 224 S. · Seiten · Drive upload · end | 29 | 32 | 175 | 1 | 59 | 33 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 28 | 34 | 140 | 0 | 0 | 56 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 24 | 33 | 143 | 0 | 0 | 38 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 28 | 30 | 137 | 0 | 0 | 64 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 24 | 29 | 139 | 0 | 91 | 54 | ✅ |

**Alle Grenzen eingehalten.**

