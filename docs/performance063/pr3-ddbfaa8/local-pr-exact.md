### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 49 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 39 | 64 | 226 | 1 | 58 | 128 | ✅ |
| 224 S. · Seiten · Drive off · end | 30 | 35 | 192 | 0 | 0 | 52 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 33 | 62 | 199 | 1 | 0 | 93 | ✅ |
| 224 S. · Seiten · Drive upload · end | 28 | 32 | 185 | 0 | 0 | 49 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 30 | 37 | 167 | 1 | 0 | 60 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 26 | 50 | 177 | 2 | 0 | 54 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 31 | 34 | 153 | 0 | 92 | 50 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 24 | 29 | 158 | 1 | 0 | 42 | ✅ |

**Alle Grenzen eingehalten.**

