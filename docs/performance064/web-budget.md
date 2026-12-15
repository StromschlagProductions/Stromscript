### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 34 über 432 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 2 S. · Seiten · Drive off · start | 17 | 22 | 32 | 0 | 0 | 33 | ✅ |
| 2 S. · Seiten · Drive off · middle | 16 | 32 | 23 | 0 | 0 | 31 | ✅ |
| 2 S. · Seiten · Drive off · end | 5 | 19 | 24 | 0 | 0 | 28 | ✅ |
| 2 S. · Seiten · Drive connected · start | 15 | 31 | 23 | 0 | 0 | 32 | ✅ |
| 2 S. · Seiten · Drive connected · middle | 5 | 32 | 21 | 0 | 0 | 28 | ✅ |
| 2 S. · Seiten · Drive connected · end | 5 | 32 | 22 | 0 | 0 | 33 | ✅ |
| 2 S. · Seiten · Drive upload · start | 16 | 31 | 21 | 0 | 0 | 26 | ✅ |
| 2 S. · Seiten · Drive upload · middle | 5 | 32 | 21 | 0 | 0 | 27 | ✅ |
| 2 S. · Seiten · Drive upload · end | 7 | 21 | 22 | 0 | 0 | 30 | ✅ |
| 2 S. · fortlaufend · Drive off · start | 15 | 31 | 21 | 0 | 0 | 28 | ✅ |
| 2 S. · fortlaufend · Drive off · middle | 5 | 32 | 22 | 0 | 0 | 27 | ✅ |
| 2 S. · fortlaufend · Drive off · end | 15 | 32 | 22 | 0 | 0 | 31 | ✅ |
| 2 S. · fortlaufend · Drive connected · start | 18 | 48 | 93 | 0 | 0 | 32 | ✅ |
| 2 S. · fortlaufend · Drive connected · middle | 6 | 32 | 20 | 0 | 0 | 27 | ✅ |
| 2 S. · fortlaufend · Drive connected · end | 5 | 31 | 21 | 0 | 0 | 33 | ✅ |
| 2 S. · fortlaufend · Drive upload · start | 15 | 31 | 21 | 0 | 0 | 27 | ✅ |
| 2 S. · fortlaufend · Drive upload · middle | 6 | 32 | 20 | 0 | 0 | 29 | ✅ |
| 2 S. · fortlaufend · Drive upload · end | 16 | 32 | 22 | 0 | 0 | 27 | ✅ |
| 131 S. · Seiten · Drive off · start | 20 | 22 | 87 | 0 | 0 | 44 | ✅ |
| 131 S. · Seiten · Drive off · middle | 20 | 29 | 93 | 0 | 0 | 45 | ✅ |
| 131 S. · Seiten · Drive off · end | 16 | 22 | 80 | 0 | 0 | 36 | ✅ |
| 131 S. · Seiten · Drive connected · start | 18 | 23 | 83 | 0 | 55 | 49 | ✅ |
| 131 S. · Seiten · Drive connected · middle | 17 | 37 | 87 | 0 | 58 | 40 | ✅ |
| 131 S. · Seiten · Drive connected · end | 18 | 32 | 224 | 3 | 68 | 33 | ✅ |
| 131 S. · Seiten · Drive upload · start | 17 | 20 | 76 | 0 | 53 | 48 | ✅ |
| 131 S. · Seiten · Drive upload · middle | 18 | 32 | 82 | 0 | 56 | 62 | ✅ |
| 131 S. · Seiten · Drive upload · end | 15 | 22 | 83 | 0 | 63 | 35 | ✅ |
| 131 S. · fortlaufend · Drive off · start | 17 | 26 | 78 | 0 | 54 | 40 | ✅ |
| 131 S. · fortlaufend · Drive off · middle | 15 | 33 | 74 | 0 | 56 | 32 | ✅ |
| 131 S. · fortlaufend · Drive off · end | 15 | 23 | 77 | 0 | 54 | 32 | ✅ |
| 131 S. · fortlaufend · Drive connected · start | 16 | 20 | 74 | 0 | 51 | 41 | ✅ |
| 131 S. · fortlaufend · Drive connected · middle | 16 | 22 | 75 | 0 | 52 | 33 | ✅ |
| 131 S. · fortlaufend · Drive connected · end | 16 | 25 | 91 | 3 | 62 | 41 | ✅ |
| 131 S. · fortlaufend · Drive upload · start | 16 | 19 | 69 | 0 | 58 | 45 | ✅ |
| 131 S. · fortlaufend · Drive upload · middle | 16 | 23 | 75 | 0 | 50 | 32 | ✅ |
| 131 S. · fortlaufend · Drive upload · end | 15 | 23 | 76 | 0 | 58 | 30 | ✅ |
| 224 S. · Seiten · Drive off · start | 29 | 37 | 149 | 0 | 51 | 67 | ✅ |
| 224 S. · Seiten · Drive off · middle | 34 | 50 | 157 | 0 | 57 | 109 | ✅ |
| 224 S. · Seiten · Drive off · end | 26 | 28 | 150 | 0 | 61 | 33 | ✅ |
| 224 S. · Seiten · Drive connected · start | 32 | 43 | 156 | 0 | 77 | 80 | ✅ |
| 224 S. · Seiten · Drive connected · middle | 35 | 61 | 382 | 10 | 104 | 100 | ✅ |
| 224 S. · Seiten · Drive connected · end | 26 | 36 | 234 | 10 | 77 | 42 | ✅ |
| 224 S. · Seiten · Drive upload · start | 30 | 32 | 144 | 0 | 81 | 80 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 33 | 55 | 163 | 0 | 81 | 101 | ✅ |
| 224 S. · Seiten · Drive upload · end | 26 | 29 | 151 | 0 | 81 | 38 | ✅ |
| 224 S. · fortlaufend · Drive off · start | 27 | 29 | 129 | 0 | 68 | 63 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 27 | 30 | 139 | 0 | 66 | 58 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 24 | 26 | 141 | 0 | 65 | 51 | ✅ |
| 224 S. · fortlaufend · Drive connected · start | 28 | 39 | 143 | 0 | 75 | 82 | ✅ |
| 224 S. · fortlaufend · Drive connected · middle | 26 | 30 | 139 | 0 | 78 | 61 | ✅ |
| 224 S. · fortlaufend · Drive connected · end | 23 | 25 | 133 | 0 | 66 | 46 | ✅ |
| 224 S. · fortlaufend · Drive upload · start | 28 | 34 | 144 | 0 | 83 | 80 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 27 | 32 | 138 | 0 | 69 | 60 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 23 | 26 | 136 | 0 | 81 | 34 | ✅ |

**Alle Grenzen eingehalten.**

