### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 39 über 432 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 2 S. · Seiten · Drive off · start | 10 | 17 | 54 | 1 | 0 | 31 | ✅ |
| 2 S. · Seiten · Drive off · middle | 9 | 28 | 44 | 1 | 0 | 29 | ✅ |
| 2 S. · Seiten · Drive off · end | 9 | 31 | 40 | 1 | 0 | 33 | ✅ |
| 2 S. · Seiten · Drive connected · start | 8 | 23 | 48 | 1 | 56 | 33 | ✅ |
| 2 S. · Seiten · Drive connected · middle | 12 | 31 | 77 | 2 | 73 | 31 | ✅ |
| 2 S. · Seiten · Drive connected · end | 11 | 32 | 53 | 1 | 0 | 33 | ✅ |
| 2 S. · Seiten · Drive upload · start | 11 | 31 | 34 | 0 | 0 | 33 | ✅ |
| 2 S. · Seiten · Drive upload · middle | 9 | 16 | 40 | 0 | 0 | 32 | ✅ |
| 2 S. · Seiten · Drive upload · end | 9 | 30 | 38 | 0 | 0 | 29 | ✅ |
| 2 S. · fortlaufend · Drive off · start | 6 | 22 | 33 | 0 | 0 | 30 | ✅ |
| 2 S. · fortlaufend · Drive off · middle | 12 | 31 | 42 | 1 | 0 | 30 | ✅ |
| 2 S. · fortlaufend · Drive off · end | 13 | 31 | 48 | 1 | 0 | 30 | ✅ |
| 2 S. · fortlaufend · Drive connected · start | 12 | 30 | 96 | 62 | 92 | 32 | ✅ |
| 2 S. · fortlaufend · Drive connected · middle | 10 | 30 | 38 | 1 | 0 | 33 | ✅ |
| 2 S. · fortlaufend · Drive connected · end | 14 | 31 | 45 | 0 | 0 | 33 | ✅ |
| 2 S. · fortlaufend · Drive upload · start | 11 | 31 | 35 | 0 | 0 | 32 | ✅ |
| 2 S. · fortlaufend · Drive upload · middle | 11 | 31 | 35 | 1 | 0 | 31 | ✅ |
| 2 S. · fortlaufend · Drive upload · end | 12 | 31 | 35 | 0 | 0 | 33 | ✅ |
| 131 S. · Seiten · Drive off · start | 28 | 34 | 110 | 0 | 69 | 43 | ✅ |
| 131 S. · Seiten · Drive off · middle | 26 | 36 | 108 | 0 | 77 | 39 | ✅ |
| 131 S. · Seiten · Drive off · end | 20 | 24 | 111 | 0 | 69 | 32 | ✅ |
| 131 S. · Seiten · Drive connected · start | 25 | 44 | 127 | 2 | 51 | 56 | ✅ |
| 131 S. · Seiten · Drive connected · middle | 21 | 47 | 181 | 5 | 122 | 46 | ✅ |
| 131 S. · Seiten · Drive connected · end | 18 | 24 | 155 | 3 | 116 | 33 | ✅ |
| 131 S. · Seiten · Drive upload · start | 21 | 33 | 97 | 0 | 71 | 50 | ✅ |
| 131 S. · Seiten · Drive upload · middle | 20 | 35 | 106 | 1 | 55 | 75 | ✅ |
| 131 S. · Seiten · Drive upload · end | 18 | 24 | 110 | 1 | 93 | 37 | ✅ |
| 131 S. · fortlaufend · Drive off · start | 19 | 33 | 87 | 0 | 75 | 40 | ✅ |
| 131 S. · fortlaufend · Drive off · middle | 18 | 28 | 97 | 0 | 69 | 39 | ✅ |
| 131 S. · fortlaufend · Drive off · end | 18 | 23 | 114 | 1 | 144 | 32 | ✅ |
| 131 S. · fortlaufend · Drive connected · start | 17 | 32 | 88 | 1 | 0 | 44 | ✅ |
| 131 S. · fortlaufend · Drive connected · middle | 17 | 34 | 146 | 5 | 0 | 33 | ✅ |
| 131 S. · fortlaufend · Drive connected · end | 19 | 33 | 312 | 2 | 99 | 42 | ✅ |
| 131 S. · fortlaufend · Drive upload · start | 19 | 23 | 94 | 1 | 69 | 41 | ✅ |
| 131 S. · fortlaufend · Drive upload · middle | 17 | 20 | 100 | 5 | 0 | 34 | ✅ |
| 131 S. · fortlaufend · Drive upload · end | 15 | 20 | 84 | 0 | 80 | 31 | ✅ |
| 224 S. · Seiten · Drive off · start | 34 | 56 | 155 | 1 | 50 | 110 | ✅ |
| 224 S. · Seiten · Drive off · middle | 36 | 56 | 175 | 0 | 54 | 89 | ✅ |
| 224 S. · Seiten · Drive off · end | 29 | 43 | 174 | 0 | 0 | 34 | ✅ |
| 224 S. · Seiten · Drive connected · start | 34 | 38 | 167 | 1 | 107 | 100 | ✅ |
| 224 S. · Seiten · Drive connected · middle | 45 | 77 | 422 | 102 | 196 | 88 | ❌ Wartezeit vor Verarbeitung |
| 224 S. · Seiten · Drive connected · end | 27 | 35 | 166 | 0 | 122 | 45 | ✅ |
| 224 S. · Seiten · Drive upload · start | 35 | 42 | 165 | 0 | 65 | 82 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 35 | 87 | 226 | 1 | 87 | 72 | ✅ |
| 224 S. · Seiten · Drive upload · end | 29 | 118 | 242 | 1 | 92 | 39 | ✅ |
| 224 S. · fortlaufend · Drive off · start | 30 | 64 | 171 | 0 | 57 | 71 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 28 | 32 | 146 | 0 | 70 | 60 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 25 | 28 | 145 | 0 | 95 | 37 | ✅ |
| 224 S. · fortlaufend · Drive connected · start | 35 | 40 | 323 | 1 | 59 | 87 | ✅ |
| 224 S. · fortlaufend · Drive connected · middle | 30 | 32 | 152 | 0 | 86 | 55 | ✅ |
| 224 S. · fortlaufend · Drive connected · end | 27 | 51 | 184 | 1 | 84 | 36 | ✅ |
| 224 S. · fortlaufend · Drive upload · start | 35 | 39 | 168 | 1 | 74 | 56 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 33 | 54 | 242 | 4 | 203 | 67 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 28 | 31 | 182 | 0 | 176 | 40 | ✅ |

**1 Grenzverletzung(en).**

::error title=Schreiblatenz web::224 S. · Seiten · Drive connected · middle: Wartezeit vor Verarbeitung 102 ms > Grenze 100 ms
