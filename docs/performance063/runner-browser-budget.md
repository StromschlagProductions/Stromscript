### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 31 über 432 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 2 S. · Seiten · Drive off · start | 6 | 25 | 29 | 0 | 0 | 31 | ✅ |
| 2 S. · Seiten · Drive off · middle | 16 | 32 | 23 | 0 | 0 | 31 | ✅ |
| 2 S. · Seiten · Drive off · end | 5 | 32 | 21 | 0 | 0 | 28 | ✅ |
| 2 S. · Seiten · Drive connected · start | 16 | 31 | 23 | 0 | 0 | 33 | ✅ |
| 2 S. · Seiten · Drive connected · middle | 4 | 32 | 21 | 0 | 0 | 28 | ✅ |
| 2 S. · Seiten · Drive connected · end | 4 | 32 | 23 | 0 | 0 | 27 | ✅ |
| 2 S. · Seiten · Drive upload · start | 15 | 31 | 26 | 1 | 0 | 31 | ✅ |
| 2 S. · Seiten · Drive upload · middle | 17 | 32 | 24 | 0 | 0 | 26 | ✅ |
| 2 S. · Seiten · Drive upload · end | 16 | 32 | 22 | 0 | 0 | 27 | ✅ |
| 2 S. · fortlaufend · Drive off · start | 16 | 31 | 22 | 0 | 0 | 26 | ✅ |
| 2 S. · fortlaufend · Drive off · middle | 5 | 32 | 23 | 0 | 0 | 31 | ✅ |
| 2 S. · fortlaufend · Drive off · end | 16 | 32 | 24 | 0 | 0 | 25 | ✅ |
| 2 S. · fortlaufend · Drive connected · start | 17 | 31 | 23 | 0 | 0 | 41 | ✅ |
| 2 S. · fortlaufend · Drive connected · middle | 4 | 32 | 22 | 0 | 0 | 31 | ✅ |
| 2 S. · fortlaufend · Drive connected · end | 17 | 32 | 23 | 0 | 0 | 26 | ✅ |
| 2 S. · fortlaufend · Drive upload · start | 17 | 31 | 24 | 0 | 0 | 29 | ✅ |
| 2 S. · fortlaufend · Drive upload · middle | 17 | 32 | 24 | 0 | 0 | 26 | ✅ |
| 2 S. · fortlaufend · Drive upload · end | 16 | 32 | 22 | 0 | 0 | 26 | ✅ |
| 131 S. · Seiten · Drive off · start | 16 | 27 | 67 | 0 | 0 | 34 | ✅ |
| 131 S. · Seiten · Drive off · middle | 13 | 26 | 67 | 0 | 0 | 38 | ✅ |
| 131 S. · Seiten · Drive off · end | 14 | 26 | 69 | 0 | 0 | 34 | ✅ |
| 131 S. · Seiten · Drive connected · start | 14 | 24 | 65 | 0 | 0 | 34 | ✅ |
| 131 S. · Seiten · Drive connected · middle | 22 | 24 | 63 | 0 | 0 | 37 | ✅ |
| 131 S. · Seiten · Drive connected · end | 13 | 16 | 66 | 0 | 0 | 26 | ✅ |
| 131 S. · Seiten · Drive upload · start | 13 | 25 | 58 | 0 | 0 | 36 | ✅ |
| 131 S. · Seiten · Drive upload · middle | 16 | 25 | 69 | 0 | 0 | 29 | ✅ |
| 131 S. · Seiten · Drive upload · end | 12 | 25 | 65 | 0 | 0 | 32 | ✅ |
| 131 S. · fortlaufend · Drive off · start | 12 | 27 | 54 | 0 | 0 | 31 | ✅ |
| 131 S. · fortlaufend · Drive off · middle | 10 | 26 | 52 | 0 | 0 | 32 | ✅ |
| 131 S. · fortlaufend · Drive off · end | 11 | 26 | 57 | 0 | 0 | 32 | ✅ |
| 131 S. · fortlaufend · Drive connected · start | 12 | 25 | 56 | 0 | 0 | 30 | ✅ |
| 131 S. · fortlaufend · Drive connected · middle | 13 | 26 | 59 | 0 | 0 | 30 | ✅ |
| 131 S. · fortlaufend · Drive connected · end | 10 | 32 | 58 | 1 | 0 | 31 | ✅ |
| 131 S. · fortlaufend · Drive upload · start | 12 | 26 | 55 | 0 | 0 | 33 | ✅ |
| 131 S. · fortlaufend · Drive upload · middle | 12 | 26 | 56 | 0 | 0 | 31 | ✅ |
| 131 S. · fortlaufend · Drive upload · end | 11 | 26 | 59 | 0 | 0 | 32 | ✅ |
| 224 S. · Seiten · Drive off · start | 24 | 26 | 116 | 0 | 0 | 66 | ✅ |
| 224 S. · Seiten · Drive off · middle | 24 | 37 | 116 | 0 | 0 | 78 | ✅ |
| 224 S. · Seiten · Drive off · end | 21 | 32 | 119 | 0 | 0 | 45 | ✅ |
| 224 S. · Seiten · Drive connected · start | 25 | 29 | 124 | 0 | 56 | 66 | ✅ |
| 224 S. · Seiten · Drive connected · middle | 24 | 34 | 119 | 0 | 59 | 61 | ✅ |
| 224 S. · Seiten · Drive connected · end | 22 | 23 | 125 | 0 | 66 | 44 | ✅ |
| 224 S. · Seiten · Drive upload · start | 26 | 27 | 123 | 0 | 64 | 63 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 26 | 39 | 120 | 0 | 62 | 81 | ✅ |
| 224 S. · Seiten · Drive upload · end | 23 | 23 | 124 | 0 | 65 | 45 | ✅ |
| 224 S. · fortlaufend · Drive off · start | 22 | 23 | 119 | 10 | 53 | 52 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 21 | 22 | 104 | 0 | 52 | 47 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 19 | 22 | 109 | 0 | 51 | 41 | ✅ |
| 224 S. · fortlaufend · Drive connected · start | 21 | 25 | 105 | 0 | 67 | 44 | ✅ |
| 224 S. · fortlaufend · Drive connected · middle | 21 | 25 | 111 | 0 | 58 | 42 | ✅ |
| 224 S. · fortlaufend · Drive connected · end | 19 | 23 | 106 | 0 | 53 | 38 | ✅ |
| 224 S. · fortlaufend · Drive upload · start | 20 | 22 | 104 | 0 | 57 | 53 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 20 | 22 | 99 | 0 | 62 | 47 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 19 | 22 | 106 | 0 | 54 | 35 | ✅ |

**Alle Grenzen eingehalten.**

