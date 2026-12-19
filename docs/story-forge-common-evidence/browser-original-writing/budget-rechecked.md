### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 31 über 432 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 2 S. · Seiten · Drive off · start | 5 | 22 | 30 | 0 | 0 | 30 | ✅ |
| 2 S. · Seiten · Drive off · middle | 15 | 32 | 27 | 0 | 0 | 32 | ✅ |
| 2 S. · Seiten · Drive off · end | 5 | 32 | 24 | 0 | 0 | 31 | ✅ |
| 2 S. · Seiten · Drive connected · start | 4 | 31 | 20 | 0 | 0 | 29 | ✅ |
| 2 S. · Seiten · Drive connected · middle | 16 | 31 | 22 | 0 | 0 | 33 | ✅ |
| 2 S. · Seiten · Drive connected · end | 16 | 32 | 26 | 0 | 0 | 32 | ✅ |
| 2 S. · Seiten · Drive upload · start | 17 | 31 | 24 | 0 | 0 | 33 | ✅ |
| 2 S. · Seiten · Drive upload · middle | 13 | 29 | 29 | 3 | 0 | 33 | ✅ |
| 2 S. · Seiten · Drive upload · end | 4 | 32 | 21 | 0 | 0 | 28 | ✅ |
| 2 S. · fortlaufend · Drive off · start | 16 | 31 | 22 | 0 | 0 | 26 | ✅ |
| 2 S. · fortlaufend · Drive off · middle | 4 | 32 | 22 | 0 | 0 | 28 | ✅ |
| 2 S. · fortlaufend · Drive off · end | 8 | 23 | 23 | 0 | 0 | 30 | ✅ |
| 2 S. · fortlaufend · Drive connected · start | 10 | 32 | 62 | 4 | 0 | 28 | ✅ |
| 2 S. · fortlaufend · Drive connected · middle | 4 | 32 | 19 | 0 | 0 | 30 | ✅ |
| 2 S. · fortlaufend · Drive connected · end | 4 | 32 | 20 | 0 | 0 | 30 | ✅ |
| 2 S. · fortlaufend · Drive upload · start | 3 | 31 | 20 | 0 | 0 | 29 | ✅ |
| 2 S. · fortlaufend · Drive upload · middle | 5 | 32 | 19 | 0 | 0 | 30 | ✅ |
| 2 S. · fortlaufend · Drive upload · end | 4 | 31 | 22 | 0 | 0 | 26 | ✅ |
| 131 S. · Seiten · Drive off · start | 14 | 21 | 56 | 0 | 0 | 35 | ✅ |
| 131 S. · Seiten · Drive off · middle | 20 | 30 | 56 | 1 | 0 | 37 | ✅ |
| 131 S. · Seiten · Drive off · end | 13 | 15 | 56 | 0 | 0 | 31 | ✅ |
| 131 S. · Seiten · Drive connected · start | 14 | 21 | 53 | 0 | 0 | 33 | ✅ |
| 131 S. · Seiten · Drive connected · middle | 14 | 27 | 55 | 0 | 0 | 29 | ✅ |
| 131 S. · Seiten · Drive connected · end | 15 | 24 | 66 | 0 | 0 | 32 | ✅ |
| 131 S. · Seiten · Drive upload · start | 14 | 22 | 50 | 0 | 0 | 40 | ✅ |
| 131 S. · Seiten · Drive upload · middle | 20 | 24 | 53 | 0 | 0 | 35 | ✅ |
| 131 S. · Seiten · Drive upload · end | 14 | 23 | 55 | 0 | 0 | 31 | ✅ |
| 131 S. · fortlaufend · Drive off · start | 12 | 21 | 49 | 0 | 0 | 37 | ✅ |
| 131 S. · fortlaufend · Drive off · middle | 12 | 24 | 52 | 0 | 0 | 29 | ✅ |
| 131 S. · fortlaufend · Drive off · end | 12 | 33 | 58 | 0 | 0 | 32 | ✅ |
| 131 S. · fortlaufend · Drive connected · start | 12 | 24 | 40 | 0 | 0 | 29 | ✅ |
| 131 S. · fortlaufend · Drive connected · middle | 11 | 24 | 50 | 0 | 0 | 31 | ✅ |
| 131 S. · fortlaufend · Drive connected · end | 10 | 26 | 44 | 0 | 0 | 31 | ✅ |
| 131 S. · fortlaufend · Drive upload · start | 12 | 21 | 41 | 0 | 0 | 36 | ✅ |
| 131 S. · fortlaufend · Drive upload · middle | 9 | 26 | 40 | 0 | 0 | 30 | ✅ |
| 131 S. · fortlaufend · Drive upload · end | 8 | 26 | 41 | 0 | 0 | 33 | ✅ |
| 224 S. · Seiten · Drive off · start | 17 | 20 | 65 | 0 | 0 | 48 | ✅ |
| 224 S. · Seiten · Drive off · middle | 21 | 33 | 61 | 0 | 0 | 41 | ✅ |
| 224 S. · Seiten · Drive off · end | 18 | 28 | 64 | 0 | 0 | 31 | ✅ |
| 224 S. · Seiten · Drive connected · start | 17 | 29 | 61 | 0 | 0 | 41 | ✅ |
| 224 S. · Seiten · Drive connected · middle | 22 | 31 | 72 | 5 | 0 | 41 | ✅ |
| 224 S. · Seiten · Drive connected · end | 17 | 26 | 68 | 0 | 0 | 34 | ✅ |
| 224 S. · Seiten · Drive upload · start | 18 | 24 | 63 | 0 | 0 | 42 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 25 | 33 | 71 | 0 | 0 | 39 | ✅ |
| 224 S. · Seiten · Drive upload · end | 17 | 21 | 64 | 0 | 0 | 36 | ✅ |
| 224 S. · fortlaufend · Drive off · start | 14 | 17 | 56 | 0 | 0 | 43 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 15 | 22 | 59 | 0 | 0 | 45 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 13 | 23 | 58 | 0 | 0 | 30 | ✅ |
| 224 S. · fortlaufend · Drive connected · start | 20 | 39 | 112 | 6 | 0 | 47 | ✅ |
| 224 S. · fortlaufend · Drive connected · middle | 16 | 31 | 167 | 49 | 0 | 34 | ✅ |
| 224 S. · fortlaufend · Drive connected · end | 13 | 22 | 57 | 0 | 0 | 32 | ✅ |
| 224 S. · fortlaufend · Drive upload · start | 15 | 20 | 59 | 0 | 0 | 42 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 14 | 24 | 57 | 0 | 0 | 36 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 13 | 33 | 61 | 0 | 0 | 32 | ✅ |

**Alle Grenzen eingehalten.**

