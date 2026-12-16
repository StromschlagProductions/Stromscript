### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 91 über 64 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 37 | 64 | 197 | 1 | 51 | 94 | ✅ |
| 224 S. · Seiten · Drive off · end | 31 | 48 | 183 | 2 | 0 | 43 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 40 | 238 | 614 | 9 | 192 | 60 | ❌ längstes Zeichen, Eingabestau gesamt |
| 224 S. · Seiten · Drive upload · end | 54 | 178 | 434 | 8 | 157 | 39 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 49 | 134 | 372 | 17 | 128 | 62 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 27 | 55 | 169 | 5 | 0 | 43 | ✅ |
| 224 S. · fortlaufend · Drive upload · middle | 32 | 37 | 130 | 0 | 0 | 59 | ✅ |
| 224 S. · fortlaufend · Drive upload · end | 28 | 39 | 144 | 2 | 0 | 51 | ✅ |

**2 Grenzverletzung(en).**

::error title=Schreiblatenz web::224 S. · Seiten · Drive upload · middle: längstes Zeichen 238 ms > Grenze 200 ms
::error title=Schreiblatenz web::224 S. · Seiten · Drive upload · middle: Eingabestau gesamt 614 ms > Grenze 600 ms
