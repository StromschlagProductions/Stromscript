### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 33 über 432 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 2 S. · Seiten · Drive off · start | 11 | 17 | 36 | 1 | 0 | 33 | ✅ |
| 2 S. · Seiten · Drive off · middle | 6 | 31 | 36 | 1 | 0 | 29 | ✅ |
| 2 S. · Seiten · Drive off · end | 16 | 31 | 25 | 0 | 0 | 30 | ✅ |
| 2 S. · Seiten · Drive connected · start | 17 | 32 | 24 | 0 | 0 | 25 | ✅ |
| 2 S. · Seiten · Drive connected · middle | 16 | 31 | 25 | 0 | 0 | 33 | ✅ |
| 2 S. · Seiten · Drive connected · end | 17 | 32 | 24 | 0 | 0 | 25 | ✅ |
| 2 S. · Seiten · Drive upload · start | 16 | 31 | 24 | 0 | 0 | 32 | ✅ |
| 2 S. · Seiten · Drive upload · middle | 5 | 24 | 39 | 0 | 0 | 26 | ✅ |
| 2 S. · Seiten · Drive upload · end | 17 | 32 | 24 | 0 | 0 | 25 | ✅ |
| 2 S. · fortlaufend · Drive off · start | 16 | 31 | 24 | 0 | 0 | 31 | ✅ |
| 2 S. · fortlaufend · Drive off · middle | 17 | 32 | 25 | 0 | 0 | 33 | ✅ |
| 2 S. · fortlaufend · Drive off · end | 15 | 31 | 25 | 0 | 0 | 23 | ✅ |
| 2 S. · fortlaufend · Drive connected · start | 16 | 32 | 24 | 0 | 0 | 25 | ✅ |
| 2 S. · fortlaufend · Drive connected · middle | 17 | 32 | 24 | 0 | 0 | 25 | ✅ |
| 2 S. · fortlaufend · Drive connected · end | 15 | 31 | 25 | 0 | 0 | 33 | ✅ |
| 2 S. · fortlaufend · Drive upload · start | 16 | 31 | 30 | 0 | 0 | 30 | ✅ |
| 2 S. · fortlaufend · Drive upload · middle | 15 | 31 | 26 | 0 | 0 | 32 | ✅ |
| 2 S. · fortlaufend · Drive upload · end | 15 | 31 | 30 | 0 | 0 | 31 | ✅ |
| 131 S. · Seiten · Drive off · start | 18 | 30 | 68 | 3 | 0 | 43 | ✅ |
| 131 S. · Seiten · Drive off · middle | 17 | 36 | 73 | 1 | 0 | 32 | ✅ |
| 131 S. · Seiten · Drive off · end | 16 | 24 | 68 | 0 | 0 | 27 | ✅ |
| 131 S. · Seiten · Drive connected · start | 21 | 30 | 142 | 6 | 0 | 52 | ✅ |
| 131 S. · Seiten · Drive connected · middle | 19 | 26 | 69 | 0 | 0 | 37 | ✅ |
| 131 S. · Seiten · Drive connected · end | 16 | 23 | 67 | 0 | 0 | 27 | ✅ |
| 131 S. · Seiten · Drive upload · start | 15 | 17 | 59 | 0 | 0 | 51 | ✅ |
| 131 S. · Seiten · Drive upload · middle | 21 | 36 | 72 | 1 | 0 | 36 | ✅ |
| 131 S. · Seiten · Drive upload · end | 15 | 23 | 60 | 0 | 0 | 26 | ✅ |
| 131 S. · fortlaufend · Drive off · start | 13 | 22 | 50 | 0 | 0 | 30 | ✅ |
| 131 S. · fortlaufend · Drive off · middle | 12 | 23 | 53 | 0 | 0 | 29 | ✅ |
| 131 S. · fortlaufend · Drive off · end | 14 | 21 | 60 | 0 | 0 | 30 | ✅ |
| 131 S. · fortlaufend · Drive connected · start | 14 | 34 | 52 | 0 | 0 | 31 | ✅ |
| 131 S. · fortlaufend · Drive connected · middle | 12 | 17 | 54 | 0 | 0 | 30 | ✅ |
| 131 S. · fortlaufend · Drive connected · end | 11 | 32 | 54 | 0 | 0 | 29 | ✅ |
| 131 S. · fortlaufend · Drive upload · start | 13 | 24 | 52 | 0 | 0 | 35 | ✅ |
| 131 S. · fortlaufend · Drive upload · middle | 12 | 23 | 55 | 0 | 0 | 37 | ✅ |
| 131 S. · fortlaufend · Drive upload · end | 13 | 24 | 58 | 0 | 0 | 32 | ✅ |
| 224 S. · Seiten · Drive off · start | 22 | 23 | 82 | 0 | 0 | 55 | ✅ |
| 224 S. · Seiten · Drive off · middle | 31 | 37 | 97 | 2 | 0 | 55 | ✅ |
| 224 S. · Seiten · Drive off · end | 23 | 27 | 90 | 0 | 0 | 41 | ✅ |
| 224 S. · Seiten · Drive connected · start | 28 | 41 | 140 | 6 | 0 | 50 | ✅ |
| 224 S. · Seiten · Drive connected · middle | 38 | 84 | 180 | 8 | 0 | 60 | ✅ |
| 224 S. · Seiten · Drive connected · end | 23 | 25 | 87 | 0 | 0 | 37 | ✅ |
| 224 S. · Seiten · Drive upload · start | 21 | 21 | 75 | 0 | 0 | 47 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 30 | 38 | 98 | 0 | 0 | 59 | ✅ |
| 224 S. · Seiten · Drive upload · end | 23 | 24 | 88 | 0 | 0 | 35 | ✅ |
| 224 S. · fortlaufend · Drive off · start | 19 | 41 | 88 | 1 | 0 | 55 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 18 | 21 | 74 | 0 | 0 | 41 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 17 | 20 | 80 | 0 | 0 | 46 | ✅ |
| 224 S. · fortlaufend · Drive connected · start | 32 | 56 | 97 | 5 | 0 | 49 | ✅ |
| 224 S. · fortlaufend · Drive connected · middle | 25 | 34 | 121 | 0 | 0 | 51 | ✅ |
| 224 S. · fortlaufend · Drive connected · end | 17 | 22 | 84 | 0 | 0 | 37 | ✅ |
| 224 S. · fortlaufend · Drive upload · start | 20 | 21 | 72 | 0 | 0 | 45 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 19 | 24 | 74 | 0 | 0 | 36 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 17 | 19 | 81 | 0 | 0 | 36 | ✅ |

**Alle Grenzen eingehalten.**

