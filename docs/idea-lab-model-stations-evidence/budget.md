### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 73 über 432 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 1 S. · Seiten · Drive off · start | 9 | 14 | 33 | 1 | 0 | 29 | ✅ |
| 1 S. · Seiten · Drive off · middle | 15 | 31 | 25 | 0 | 0 | 33 | ✅ |
| 1 S. · Seiten · Drive off · end | 15 | 31 | 24 | 0 | 0 | 31 | ✅ |
| 1 S. · Seiten · Drive connected · start | 15 | 31 | 26 | 0 | 0 | 30 | ✅ |
| 1 S. · Seiten · Drive connected · middle | 14 | 31 | 27 | 0 | 0 | 30 | ✅ |
| 1 S. · Seiten · Drive connected · end | 14 | 31 | 27 | 0 | 0 | 32 | ✅ |
| 1 S. · Seiten · Drive upload · start | 14 | 29 | 25 | 0 | 0 | 31 | ✅ |
| 1 S. · Seiten · Drive upload · middle | 16 | 31 | 23 | 0 | 0 | 31 | ✅ |
| 1 S. · Seiten · Drive upload · end | 16 | 31 | 23 | 0 | 0 | 33 | ✅ |
| 1 S. · fortlaufend · Drive off · start | 13 | 30 | 27 | 0 | 0 | 29 | ✅ |
| 1 S. · fortlaufend · Drive off · middle | 15 | 31 | 26 | 0 | 0 | 28 | ✅ |
| 1 S. · fortlaufend · Drive off · end | 14 | 31 | 26 | 0 | 0 | 30 | ✅ |
| 1 S. · fortlaufend · Drive connected · start | 13 | 27 | 143 | 7 | 0 | 32 | ✅ |
| 1 S. · fortlaufend · Drive connected · middle | 17 | 31 | 24 | 0 | 0 | 31 | ✅ |
| 1 S. · fortlaufend · Drive connected · end | 16 | 31 | 22 | 0 | 0 | 31 | ✅ |
| 1 S. · fortlaufend · Drive upload · start | 11 | 29 | 27 | 0 | 0 | 30 | ✅ |
| 1 S. · fortlaufend · Drive upload · middle | 8 | 24 | 26 | 0 | 0 | 28 | ✅ |
| 1 S. · fortlaufend · Drive upload · end | 13 | 29 | 26 | 0 | 0 | 31 | ✅ |
| 131 S. · Seiten · Drive off · start | 21 | 26 | 80 | 0 | 0 | 86 | ✅ |
| 131 S. · Seiten · Drive off · middle | 21 | 72 | 95 | 0 | 0 | 91 | ✅ |
| 131 S. · Seiten · Drive off · end | 40 | 42 | 87 | 0 | 0 | 39 | ✅ |
| 131 S. · Seiten · Drive connected · start | 19 | 21 | 76 | 0 | 0 | 81 | ✅ |
| 131 S. · Seiten · Drive connected · middle | 19 | 62 | 89 | 0 | 0 | 93 | ✅ |
| 131 S. · Seiten · Drive connected · end | 40 | 40 | 88 | 0 | 0 | 43 | ✅ |
| 131 S. · Seiten · Drive upload · start | 20 | 21 | 77 | 0 | 0 | 86 | ✅ |
| 131 S. · Seiten · Drive upload · middle | 19 | 73 | 90 | 5 | 51 | 98 | ✅ |
| 131 S. · Seiten · Drive upload · end | 39 | 46 | 106 | 0 | 0 | 56 | ✅ |
| 131 S. · fortlaufend · Drive off · start | 17 | 20 | 67 | 0 | 0 | 71 | ✅ |
| 131 S. · fortlaufend · Drive off · middle | 16 | 20 | 72 | 0 | 0 | 63 | ✅ |
| 131 S. · fortlaufend · Drive off · end | 16 | 26 | 89 | 0 | 0 | 42 | ✅ |
| 131 S. · fortlaufend · Drive connected · start | 17 | 19 | 66 | 0 | 0 | 62 | ✅ |
| 131 S. · fortlaufend · Drive connected · middle | 16 | 34 | 74 | 0 | 0 | 56 | ✅ |
| 131 S. · fortlaufend · Drive connected · end | 15 | 27 | 87 | 0 | 0 | 41 | ✅ |
| 131 S. · fortlaufend · Drive upload · start | 18 | 20 | 68 | 0 | 0 | 57 | ✅ |
| 131 S. · fortlaufend · Drive upload · middle | 15 | 20 | 69 | 1 | 0 | 58 | ✅ |
| 131 S. · fortlaufend · Drive upload · end | 15 | 24 | 84 | 0 | 0 | 42 | ✅ |
| 224 S. · Seiten · Drive off · start | 29 | 48 | 122 | 0 | 68 | 156 | ✅ |
| 224 S. · Seiten · Drive off · middle | 34 | 92 | 134 | 2 | 76 | 169 | ✅ |
| 224 S. · Seiten · Drive off · end | 74 | 77 | 131 | 1 | 83 | 90 | ✅ |
| 224 S. · Seiten · Drive connected · start | 31 | 49 | 170 | 9 | 66 | 154 | ✅ |
| 224 S. · Seiten · Drive connected · middle | 40 | 97 | 225 | 7 | 85 | 169 | ✅ |
| 224 S. · Seiten · Drive connected · end | 77 | 123 | 268 | 14 | 69 | 77 | ✅ |
| 224 S. · Seiten · Drive upload · start | 29 | 30 | 109 | 0 | 65 | 156 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 33 | 107 | 146 | 9 | 73 | 169 | ✅ |
| 224 S. · Seiten · Drive upload · end | 71 | 80 | 170 | 0 | 65 | 82 | ✅ |
| 224 S. · fortlaufend · Drive off · start | 26 | 30 | 97 | 0 | 0 | 110 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 26 | 28 | 108 | 0 | 0 | 101 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 22 | 42 | 135 | 0 | 0 | 63 | ✅ |
| 224 S. · fortlaufend · Drive connected · start | 29 | 46 | 161 | 7 | 75 | 121 | ✅ |
| 224 S. · fortlaufend · Drive connected · middle | 31 | 36 | 224 | 7 | 0 | 98 | ✅ |
| 224 S. · fortlaufend · Drive connected · end | 27 | 54 | 442 | 10 | 0 | 60 | ✅ |
| 224 S. · fortlaufend · Drive upload · start | 26 | 27 | 97 | 0 | 0 | 108 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 26 | 31 | 111 | 0 | 0 | 107 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 23 | 41 | 134 | 0 | 0 | 56 | ✅ |

**Alle Grenzen eingehalten.**

