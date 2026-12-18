### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 28 über 432 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 2 S. · Seiten · Drive off · start | 10 | 25 | 19 | 0 | 0 | 31 | ✅ |
| 2 S. · Seiten · Drive off · middle | 11 | 23 | 14 | 0 | 0 | 29 | ✅ |
| 2 S. · Seiten · Drive off · end | 7 | 32 | 13 | 0 | 0 | 31 | ✅ |
| 2 S. · Seiten · Drive connected · start | 7 | 32 | 11 | 0 | 0 | 33 | ✅ |
| 2 S. · Seiten · Drive connected · middle | 6 | 32 | 12 | 0 | 0 | 31 | ✅ |
| 2 S. · Seiten · Drive connected · end | 6 | 32 | 13 | 0 | 0 | 33 | ✅ |
| 2 S. · Seiten · Drive upload · start | 7 | 32 | 12 | 0 | 0 | 31 | ✅ |
| 2 S. · Seiten · Drive upload · middle | 6 | 33 | 21 | 0 | 0 | 33 | ✅ |
| 2 S. · Seiten · Drive upload · end | 8 | 32 | 13 | 0 | 0 | 22 | ✅ |
| 2 S. · fortlaufend · Drive off · start | 7 | 31 | 12 | 0 | 0 | 33 | ✅ |
| 2 S. · fortlaufend · Drive off · middle | 7 | 19 | 15 | 0 | 0 | 23 | ✅ |
| 2 S. · fortlaufend · Drive off · end | 6 | 32 | 12 | 0 | 0 | 32 | ✅ |
| 2 S. · fortlaufend · Drive connected · start | 17 | 31 | 80 | 3 | 0 | 32 | ✅ |
| 2 S. · fortlaufend · Drive connected · middle | 6 | 32 | 12 | 0 | 0 | 29 | ✅ |
| 2 S. · fortlaufend · Drive connected · end | 5 | 32 | 17 | 1 | 0 | 33 | ✅ |
| 2 S. · fortlaufend · Drive upload · start | 10 | 32 | 12 | 0 | 0 | 33 | ✅ |
| 2 S. · fortlaufend · Drive upload · middle | 11 | 30 | 11 | 0 | 0 | 33 | ✅ |
| 2 S. · fortlaufend · Drive upload · end | 8 | 32 | 12 | 0 | 0 | 32 | ✅ |
| 131 S. · Seiten · Drive off · start | 13 | 27 | 42 | 0 | 0 | 38 | ✅ |
| 131 S. · Seiten · Drive off · middle | 16 | 29 | 55 | 0 | 0 | 34 | ✅ |
| 131 S. · Seiten · Drive off · end | 10 | 21 | 41 | 0 | 0 | 32 | ✅ |
| 131 S. · Seiten · Drive connected · start | 10 | 25 | 36 | 0 | 0 | 33 | ✅ |
| 131 S. · Seiten · Drive connected · middle | 18 | 35 | 45 | 0 | 0 | 33 | ✅ |
| 131 S. · Seiten · Drive connected · end | 14 | 26 | 40 | 0 | 0 | 26 | ✅ |
| 131 S. · Seiten · Drive upload · start | 9 | 25 | 36 | 0 | 0 | 30 | ✅ |
| 131 S. · Seiten · Drive upload · middle | 18 | 21 | 46 | 0 | 0 | 32 | ✅ |
| 131 S. · Seiten · Drive upload · end | 10 | 25 | 46 | 0 | 0 | 28 | ✅ |
| 131 S. · fortlaufend · Drive off · start | 8 | 26 | 31 | 0 | 0 | 28 | ✅ |
| 131 S. · fortlaufend · Drive off · middle | 7 | 26 | 33 | 0 | 0 | 32 | ✅ |
| 131 S. · fortlaufend · Drive off · end | 6 | 25 | 34 | 0 | 0 | 28 | ✅ |
| 131 S. · fortlaufend · Drive connected · start | 19 | 39 | 177 | 44 | 0 | 31 | ✅ |
| 131 S. · fortlaufend · Drive connected · middle | 7 | 23 | 31 | 0 | 0 | 31 | ✅ |
| 131 S. · fortlaufend · Drive connected · end | 8 | 26 | 36 | 0 | 0 | 30 | ✅ |
| 131 S. · fortlaufend · Drive upload · start | 8 | 26 | 32 | 0 | 0 | 27 | ✅ |
| 131 S. · fortlaufend · Drive upload · middle | 7 | 26 | 32 | 0 | 0 | 28 | ✅ |
| 131 S. · fortlaufend · Drive upload · end | 8 | 27 | 32 | 0 | 0 | 32 | ✅ |
| 224 S. · Seiten · Drive off · start | 18 | 21 | 64 | 0 | 0 | 34 | ✅ |
| 224 S. · Seiten · Drive off · middle | 21 | 30 | 79 | 0 | 0 | 41 | ✅ |
| 224 S. · Seiten · Drive off · end | 16 | 22 | 59 | 0 | 0 | 32 | ✅ |
| 224 S. · Seiten · Drive connected · start | 15 | 16 | 53 | 0 | 0 | 38 | ✅ |
| 224 S. · Seiten · Drive connected · middle | 22 | 28 | 78 | 4 | 0 | 45 | ✅ |
| 224 S. · Seiten · Drive connected · end | 16 | 22 | 60 | 0 | 0 | 30 | ✅ |
| 224 S. · Seiten · Drive upload · start | 17 | 31 | 60 | 0 | 0 | 45 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 23 | 26 | 75 | 0 | 0 | 43 | ✅ |
| 224 S. · Seiten · Drive upload · end | 16 | 22 | 62 | 0 | 0 | 32 | ✅ |
| 224 S. · fortlaufend · Drive off · start | 14 | 23 | 48 | 0 | 0 | 39 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 13 | 23 | 51 | 0 | 0 | 39 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 11 | 23 | 51 | 0 | 0 | 30 | ✅ |
| 224 S. · fortlaufend · Drive connected · start | 18 | 28 | 82 | 5 | 0 | 36 | ✅ |
| 224 S. · fortlaufend · Drive connected · middle | 15 | 26 | 156 | 50 | 0 | 32 | ✅ |
| 224 S. · fortlaufend · Drive connected · end | 14 | 19 | 53 | 0 | 0 | 28 | ✅ |
| 224 S. · fortlaufend · Drive upload · start | 16 | 22 | 54 | 0 | 0 | 38 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 13 | 23 | 54 | 0 | 0 | 32 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 12 | 22 | 54 | 0 | 0 | 32 | ✅ |

**Alle Grenzen eingehalten.**

