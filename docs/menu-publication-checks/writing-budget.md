### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 30 über 432 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 2 S. · Seiten · Drive off · start | 5 | 23 | 31 | 0 | 0 | 30 | ✅ |
| 2 S. · Seiten · Drive off · middle | 5 | 32 | 23 | 0 | 0 | 28 | ✅ |
| 2 S. · Seiten · Drive off · end | 17 | 32 | 25 | 0 | 0 | 33 | ✅ |
| 2 S. · Seiten · Drive connected · start | 13 | 29 | 24 | 0 | 0 | 33 | ✅ |
| 2 S. · Seiten · Drive connected · middle | 17 | 32 | 23 | 0 | 0 | 26 | ✅ |
| 2 S. · Seiten · Drive connected · end | 16 | 31 | 22 | 0 | 0 | 27 | ✅ |
| 2 S. · Seiten · Drive upload · start | 16 | 31 | 23 | 0 | 0 | 26 | ✅ |
| 2 S. · Seiten · Drive upload · middle | 16 | 32 | 23 | 0 | 0 | 27 | ✅ |
| 2 S. · Seiten · Drive upload · end | 16 | 32 | 23 | 0 | 0 | 28 | ✅ |
| 2 S. · fortlaufend · Drive off · start | 16 | 31 | 23 | 0 | 0 | 25 | ✅ |
| 2 S. · fortlaufend · Drive off · middle | 14 | 31 | 24 | 0 | 0 | 30 | ✅ |
| 2 S. · fortlaufend · Drive off · end | 16 | 32 | 23 | 0 | 0 | 27 | ✅ |
| 2 S. · fortlaufend · Drive connected · start | 14 | 32 | 111 | 3 | 0 | 31 | ✅ |
| 2 S. · fortlaufend · Drive connected · middle | 5 | 32 | 22 | 0 | 0 | 32 | ✅ |
| 2 S. · fortlaufend · Drive connected · end | 17 | 32 | 24 | 0 | 0 | 25 | ✅ |
| 2 S. · fortlaufend · Drive upload · start | 16 | 31 | 23 | 0 | 0 | 25 | ✅ |
| 2 S. · fortlaufend · Drive upload · middle | 6 | 32 | 21 | 0 | 0 | 29 | ✅ |
| 2 S. · fortlaufend · Drive upload · end | 5 | 32 | 23 | 0 | 0 | 27 | ✅ |
| 131 S. · Seiten · Drive off · start | 15 | 26 | 55 | 0 | 0 | 29 | ✅ |
| 131 S. · Seiten · Drive off · middle | 21 | 30 | 64 | 0 | 0 | 36 | ✅ |
| 131 S. · Seiten · Drive off · end | 14 | 24 | 65 | 0 | 0 | 28 | ✅ |
| 131 S. · Seiten · Drive connected · start | 13 | 23 | 53 | 0 | 0 | 32 | ✅ |
| 131 S. · Seiten · Drive connected · middle | 14 | 25 | 58 | 0 | 0 | 36 | ✅ |
| 131 S. · Seiten · Drive connected · end | 14 | 24 | 62 | 0 | 0 | 24 | ✅ |
| 131 S. · Seiten · Drive upload · start | 14 | 25 | 55 | 0 | 0 | 30 | ✅ |
| 131 S. · Seiten · Drive upload · middle | 15 | 25 | 65 | 0 | 0 | 35 | ✅ |
| 131 S. · Seiten · Drive upload · end | 14 | 26 | 59 | 0 | 0 | 29 | ✅ |
| 131 S. · fortlaufend · Drive off · start | 12 | 25 | 49 | 0 | 0 | 32 | ✅ |
| 131 S. · fortlaufend · Drive off · middle | 14 | 25 | 60 | 0 | 0 | 31 | ✅ |
| 131 S. · fortlaufend · Drive off · end | 12 | 24 | 57 | 0 | 0 | 32 | ✅ |
| 131 S. · fortlaufend · Drive connected · start | 12 | 24 | 51 | 0 | 0 | 31 | ✅ |
| 131 S. · fortlaufend · Drive connected · middle | 11 | 25 | 52 | 0 | 0 | 31 | ✅ |
| 131 S. · fortlaufend · Drive connected · end | 11 | 25 | 52 | 0 | 0 | 30 | ✅ |
| 131 S. · fortlaufend · Drive upload · start | 13 | 26 | 50 | 0 | 0 | 31 | ✅ |
| 131 S. · fortlaufend · Drive upload · middle | 11 | 33 | 51 | 0 | 0 | 30 | ✅ |
| 131 S. · fortlaufend · Drive upload · end | 11 | 25 | 56 | 0 | 0 | 32 | ✅ |
| 224 S. · Seiten · Drive off · start | 19 | 34 | 81 | 0 | 0 | 41 | ✅ |
| 224 S. · Seiten · Drive off · middle | 27 | 33 | 91 | 0 | 0 | 44 | ✅ |
| 224 S. · Seiten · Drive off · end | 17 | 25 | 66 | 0 | 0 | 38 | ✅ |
| 224 S. · Seiten · Drive connected · start | 17 | 20 | 60 | 0 | 0 | 68 | ✅ |
| 224 S. · Seiten · Drive connected · middle | 25 | 33 | 88 | 4 | 0 | 47 | ✅ |
| 224 S. · Seiten · Drive connected · end | 17 | 21 | 69 | 0 | 0 | 43 | ✅ |
| 224 S. · Seiten · Drive upload · start | 19 | 23 | 68 | 0 | 0 | 40 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 24 | 29 | 78 | 0 | 0 | 48 | ✅ |
| 224 S. · Seiten · Drive upload · end | 18 | 23 | 74 | 0 | 0 | 37 | ✅ |
| 224 S. · fortlaufend · Drive off · start | 18 | 22 | 66 | 0 | 0 | 39 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 17 | 23 | 62 | 0 | 0 | 34 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 14 | 22 | 60 | 0 | 0 | 32 | ✅ |
| 224 S. · fortlaufend · Drive connected · start | 16 | 19 | 60 | 0 | 0 | 38 | ✅ |
| 224 S. · fortlaufend · Drive connected · middle | 16 | 23 | 57 | 0 | 0 | 39 | ✅ |
| 224 S. · fortlaufend · Drive connected · end | 14 | 23 | 60 | 0 | 0 | 30 | ✅ |
| 224 S. · fortlaufend · Drive upload · start | 17 | 20 | 63 | 0 | 0 | 38 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 17 | 21 | 68 | 0 | 0 | 36 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 16 | 22 | 77 | 0 | 0 | 31 | ✅ |

**Alle Grenzen eingehalten.**
