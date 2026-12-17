### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 31 über 432 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 2 S. · Seiten · Drive off · start | 13 | 18 | 34 | 1 | 0 | 33 | ✅ |
| 2 S. · Seiten · Drive off · middle | 15 | 32 | 27 | 0 | 0 | 32 | ✅ |
| 2 S. · Seiten · Drive off · end | 6 | 19 | 26 | 0 | 0 | 31 | ✅ |
| 2 S. · Seiten · Drive connected · start | 9 | 24 | 23 | 0 | 0 | 31 | ✅ |
| 2 S. · Seiten · Drive connected · middle | 5 | 20 | 24 | 0 | 0 | 29 | ✅ |
| 2 S. · Seiten · Drive connected · end | 6 | 20 | 24 | 0 | 0 | 28 | ✅ |
| 2 S. · Seiten · Drive upload · start | 15 | 31 | 26 | 0 | 0 | 33 | ✅ |
| 2 S. · Seiten · Drive upload · middle | 16 | 31 | 24 | 0 | 0 | 31 | ✅ |
| 2 S. · Seiten · Drive upload · end | 16 | 31 | 24 | 0 | 0 | 31 | ✅ |
| 2 S. · fortlaufend · Drive off · start | 15 | 30 | 24 | 0 | 0 | 33 | ✅ |
| 2 S. · fortlaufend · Drive off · middle | 16 | 31 | 24 | 0 | 0 | 33 | ✅ |
| 2 S. · fortlaufend · Drive off · end | 15 | 31 | 26 | 0 | 0 | 31 | ✅ |
| 2 S. · fortlaufend · Drive connected · start | 14 | 31 | 24 | 0 | 0 | 32 | ✅ |
| 2 S. · fortlaufend · Drive connected · middle | 17 | 31 | 25 | 0 | 0 | 31 | ✅ |
| 2 S. · fortlaufend · Drive connected · end | 16 | 31 | 25 | 0 | 0 | 32 | ✅ |
| 2 S. · fortlaufend · Drive upload · start | 15 | 31 | 23 | 0 | 0 | 31 | ✅ |
| 2 S. · fortlaufend · Drive upload · middle | 16 | 31 | 25 | 0 | 0 | 31 | ✅ |
| 2 S. · fortlaufend · Drive upload · end | 16 | 31 | 22 | 0 | 0 | 33 | ✅ |
| 131 S. · Seiten · Drive off · start | 21 | 24 | 71 | 0 | 0 | 34 | ✅ |
| 131 S. · Seiten · Drive off · middle | 22 | 29 | 74 | 0 | 0 | 45 | ✅ |
| 131 S. · Seiten · Drive off · end | 14 | 23 | 68 | 0 | 0 | 27 | ✅ |
| 131 S. · Seiten · Drive connected · start | 16 | 18 | 63 | 0 | 0 | 40 | ✅ |
| 131 S. · Seiten · Drive connected · middle | 16 | 27 | 68 | 0 | 0 | 36 | ✅ |
| 131 S. · Seiten · Drive connected · end | 16 | 20 | 75 | 0 | 0 | 33 | ✅ |
| 131 S. · Seiten · Drive upload · start | 16 | 18 | 63 | 0 | 0 | 50 | ✅ |
| 131 S. · Seiten · Drive upload · middle | 19 | 28 | 73 | 0 | 0 | 55 | ✅ |
| 131 S. · Seiten · Drive upload · end | 16 | 22 | 70 | 0 | 0 | 38 | ✅ |
| 131 S. · fortlaufend · Drive off · start | 16 | 18 | 61 | 0 | 0 | 33 | ✅ |
| 131 S. · fortlaufend · Drive off · middle | 14 | 19 | 63 | 0 | 0 | 30 | ✅ |
| 131 S. · fortlaufend · Drive off · end | 13 | 21 | 64 | 0 | 0 | 29 | ✅ |
| 131 S. · fortlaufend · Drive connected · start | 16 | 20 | 56 | 0 | 0 | 34 | ✅ |
| 131 S. · fortlaufend · Drive connected · middle | 14 | 18 | 63 | 0 | 0 | 36 | ✅ |
| 131 S. · fortlaufend · Drive connected · end | 13 | 21 | 64 | 0 | 0 | 30 | ✅ |
| 131 S. · fortlaufend · Drive upload · start | 17 | 19 | 63 | 0 | 0 | 42 | ✅ |
| 131 S. · fortlaufend · Drive upload · middle | 15 | 19 | 68 | 0 | 0 | 34 | ✅ |
| 131 S. · fortlaufend · Drive upload · end | 14 | 21 | 66 | 0 | 0 | 30 | ✅ |
| 224 S. · Seiten · Drive off · start | 27 | 33 | 97 | 0 | 0 | 61 | ✅ |
| 224 S. · Seiten · Drive off · middle | 29 | 33 | 110 | 0 | 53 | 72 | ✅ |
| 224 S. · Seiten · Drive off · end | 23 | 25 | 110 | 0 | 0 | 34 | ✅ |
| 224 S. · Seiten · Drive connected · start | 27 | 37 | 105 | 0 | 0 | 34 | ✅ |
| 224 S. · Seiten · Drive connected · middle | 27 | 40 | 112 | 0 | 0 | 51 | ✅ |
| 224 S. · Seiten · Drive connected · end | 21 | 23 | 102 | 0 | 0 | 41 | ✅ |
| 224 S. · Seiten · Drive upload · start | 24 | 25 | 84 | 0 | 0 | 57 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 27 | 39 | 108 | 0 | 0 | 72 | ✅ |
| 224 S. · Seiten · Drive upload · end | 21 | 23 | 98 | 0 | 0 | 41 | ✅ |
| 224 S. · fortlaufend · Drive off · start | 22 | 24 | 77 | 0 | 0 | 54 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 21 | 23 | 82 | 0 | 0 | 47 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 19 | 22 | 91 | 0 | 0 | 35 | ✅ |
| 224 S. · fortlaufend · Drive connected · start | 23 | 29 | 82 | 0 | 0 | 47 | ✅ |
| 224 S. · fortlaufend · Drive connected · middle | 22 | 24 | 85 | 0 | 0 | 47 | ✅ |
| 224 S. · fortlaufend · Drive connected · end | 19 | 22 | 91 | 0 | 0 | 42 | ✅ |
| 224 S. · fortlaufend · Drive upload · start | 21 | 25 | 74 | 0 | 0 | 53 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 21 | 23 | 80 | 0 | 0 | 47 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 19 | 21 | 93 | 0 | 0 | 42 | ✅ |

**Alle Grenzen eingehalten.**
