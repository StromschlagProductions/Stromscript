### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 33 über 432 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 2 S. · Seiten · Drive off · start | 15 | 18 | 31 | 1 | 0 | 31 | ✅ |
| 2 S. · Seiten · Drive off · middle | 15 | 31 | 25 | 0 | 0 | 32 | ✅ |
| 2 S. · Seiten · Drive off · end | 16 | 31 | 24 | 0 | 0 | 30 | ✅ |
| 2 S. · Seiten · Drive connected · start | 16 | 31 | 23 | 0 | 0 | 25 | ✅ |
| 2 S. · Seiten · Drive connected · middle | 16 | 32 | 22 | 0 | 0 | 26 | ✅ |
| 2 S. · Seiten · Drive connected · end | 16 | 32 | 22 | 0 | 0 | 30 | ✅ |
| 2 S. · Seiten · Drive upload · start | 16 | 31 | 23 | 0 | 0 | 26 | ✅ |
| 2 S. · Seiten · Drive upload · middle | 5 | 32 | 22 | 0 | 0 | 27 | ✅ |
| 2 S. · Seiten · Drive upload · end | 16 | 32 | 22 | 0 | 0 | 31 | ✅ |
| 2 S. · fortlaufend · Drive off · start | 16 | 31 | 23 | 0 | 0 | 25 | ✅ |
| 2 S. · fortlaufend · Drive off · middle | 16 | 32 | 22 | 0 | 0 | 28 | ✅ |
| 2 S. · fortlaufend · Drive off · end | 16 | 31 | 23 | 0 | 0 | 26 | ✅ |
| 2 S. · fortlaufend · Drive connected · start | 16 | 31 | 23 | 0 | 0 | 33 | ✅ |
| 2 S. · fortlaufend · Drive connected · middle | 15 | 31 | 23 | 0 | 0 | 25 | ✅ |
| 2 S. · fortlaufend · Drive connected · end | 16 | 32 | 23 | 0 | 0 | 26 | ✅ |
| 2 S. · fortlaufend · Drive upload · start | 15 | 31 | 22 | 0 | 0 | 26 | ✅ |
| 2 S. · fortlaufend · Drive upload · middle | 16 | 32 | 22 | 0 | 0 | 27 | ✅ |
| 2 S. · fortlaufend · Drive upload · end | 16 | 31 | 23 | 0 | 0 | 25 | ✅ |
| 131 S. · Seiten · Drive off · start | 19 | 24 | 67 | 0 | 0 | 59 | ✅ |
| 131 S. · Seiten · Drive off · middle | 23 | 37 | 77 | 3 | 0 | 29 | ✅ |
| 131 S. · Seiten · Drive off · end | 17 | 30 | 68 | 0 | 0 | 29 | ✅ |
| 131 S. · Seiten · Drive connected · start | 18 | 30 | 142 | 5 | 0 | 34 | ✅ |
| 131 S. · Seiten · Drive connected · middle | 22 | 32 | 64 | 0 | 0 | 39 | ✅ |
| 131 S. · Seiten · Drive connected · end | 19 | 56 | 116 | 1 | 0 | 31 | ✅ |
| 131 S. · Seiten · Drive upload · start | 16 | 17 | 60 | 0 | 0 | 34 | ✅ |
| 131 S. · Seiten · Drive upload · middle | 21 | 32 | 71 | 0 | 0 | 35 | ✅ |
| 131 S. · Seiten · Drive upload · end | 16 | 21 | 65 | 0 | 0 | 28 | ✅ |
| 131 S. · fortlaufend · Drive off · start | 15 | 18 | 55 | 0 | 0 | 33 | ✅ |
| 131 S. · fortlaufend · Drive off · middle | 13 | 16 | 58 | 0 | 0 | 28 | ✅ |
| 131 S. · fortlaufend · Drive off · end | 12 | 17 | 58 | 0 | 0 | 26 | ✅ |
| 131 S. · fortlaufend · Drive connected · start | 15 | 19 | 54 | 0 | 0 | 34 | ✅ |
| 131 S. · fortlaufend · Drive connected · middle | 13 | 20 | 60 | 0 | 0 | 43 | ✅ |
| 131 S. · fortlaufend · Drive connected · end | 13 | 18 | 62 | 0 | 0 | 30 | ✅ |
| 131 S. · fortlaufend · Drive upload · start | 15 | 17 | 57 | 0 | 0 | 33 | ✅ |
| 131 S. · fortlaufend · Drive upload · middle | 13 | 17 | 58 | 0 | 0 | 27 | ✅ |
| 131 S. · fortlaufend · Drive upload · end | 12 | 15 | 66 | 2 | 0 | 32 | ✅ |
| 224 S. · Seiten · Drive off · start | 24 | 33 | 87 | 0 | 0 | 50 | ✅ |
| 224 S. · Seiten · Drive off · middle | 29 | 35 | 96 | 2 | 0 | 50 | ✅ |
| 224 S. · Seiten · Drive off · end | 26 | 28 | 95 | 0 | 0 | 41 | ✅ |
| 224 S. · Seiten · Drive connected · start | 29 | 49 | 311 | 8 | 0 | 54 | ✅ |
| 224 S. · Seiten · Drive connected · middle | 37 | 51 | 258 | 8 | 0 | 67 | ✅ |
| 224 S. · Seiten · Drive connected · end | 26 | 29 | 97 | 0 | 0 | 37 | ✅ |
| 224 S. · Seiten · Drive upload · start | 24 | 25 | 84 | 0 | 0 | 57 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 32 | 40 | 107 | 6 | 0 | 39 | ✅ |
| 224 S. · Seiten · Drive upload · end | 25 | 26 | 93 | 0 | 0 | 37 | ✅ |
| 224 S. · fortlaufend · Drive off · start | 21 | 22 | 75 | 0 | 0 | 51 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 20 | 22 | 80 | 0 | 0 | 42 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 18 | 21 | 84 | 0 | 0 | 39 | ✅ |
| 224 S. · fortlaufend · Drive connected · start | 26 | 35 | 122 | 0 | 0 | 60 | ✅ |
| 224 S. · fortlaufend · Drive connected · middle | 24 | 39 | 213 | 9 | 0 | 51 | ✅ |
| 224 S. · fortlaufend · Drive connected · end | 18 | 22 | 85 | 0 | 0 | 39 | ✅ |
| 224 S. · fortlaufend · Drive upload · start | 23 | 26 | 81 | 0 | 0 | 51 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 21 | 24 | 84 | 0 | 0 | 48 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 18 | 21 | 86 | 0 | 0 | 40 | ✅ |

**Alle Grenzen eingehalten.**

