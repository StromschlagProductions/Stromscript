### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 317 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 90 | 285 | 1032 | 30 | 162 | 108 | ❌ längstes Zeichen, Eingabestau gesamt |
| 224 S. · Seiten · Drive off · end | 65 | 472 | 1230 | 24 | 277 | 125 | ❌ längstes Zeichen, Eingabestau gesamt, längste Blockade |
| 224 S. · fortlaufend · Drive off · middle | 44 | 243 | 518 | 3 | 414 | 465 | ❌ längstes Zeichen, längste Blockade, längster Befehl (Enter/Tab/Undo/Pfeile) |
| 224 S. · fortlaufend · Drive off · end | 108 | 317 | 1162 | 67 | 283 | 230 | ❌ längstes Zeichen, Eingabestau gesamt, längste Blockade |

**12 Grenzverletzung(en).**

::error title=Schreiblatenz web::224 S. · Seiten · Drive off · middle: längstes Zeichen 285 ms > Grenze 200 ms
::error title=Schreiblatenz web::224 S. · Seiten · Drive off · middle: Eingabestau gesamt 1032 ms > Grenze 600 ms
::error title=Schreiblatenz web::224 S. · Seiten · Drive off · end: längstes Zeichen 472 ms > Grenze 200 ms
::error title=Schreiblatenz web::224 S. · Seiten · Drive off · end: Eingabestau gesamt 1230 ms > Grenze 600 ms
::error title=Schreiblatenz web::224 S. · Seiten · Drive off · end: längste Blockade 277 ms > Grenze 250 ms
::error title=Schreiblatenz web::224 S. · fortlaufend · Drive off · middle: längstes Zeichen 243 ms > Grenze 200 ms
::error title=Schreiblatenz web::224 S. · fortlaufend · Drive off · middle: längste Blockade 414 ms > Grenze 250 ms
::error title=Schreiblatenz web::224 S. · fortlaufend · Drive off · middle: längster Befehl (Enter/Tab/Undo/Pfeile) 465 ms > Grenze 300 ms
::error title=Schreiblatenz web::224 S. · fortlaufend · Drive off · end: längstes Zeichen 317 ms > Grenze 200 ms
::error title=Schreiblatenz web::224 S. · fortlaufend · Drive off · end: Eingabestau gesamt 1162 ms > Grenze 600 ms
::error title=Schreiblatenz web::224 S. · fortlaufend · Drive off · end: längste Blockade 283 ms > Grenze 250 ms
::error title=Schreiblatenz web::Alle Fälle: P95 je Zeichen 317 ms > Grenze 120 ms
