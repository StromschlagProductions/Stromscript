### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 44 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 41 | 79 | 238 | 1 | 56 | 101 | ✅ |
| 224 S. · Seiten · Drive off · end | 28 | 37 | 164 | 0 | 0 | 51 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 34 | 60 | 159 | 0 | 0 | 86 | ✅ |
| 224 S. · Seiten · Drive upload · end | 27 | 29 | 151 | 0 | 0 | 31 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 28 | 32 | 134 | 0 | 122 | 65 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 25 | 28 | 145 | 0 | 0 | 52 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 28 | 31 | 143 | 0 | 136 | 58 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 26 | 32 | 148 | 0 | 92 | 51 | ✅ |

**Alle Grenzen eingehalten.**

