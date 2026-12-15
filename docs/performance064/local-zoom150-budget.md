### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 63 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 39 | 74 | 216 | 1 | 0 | 83 | ✅ |
| 224 S. · Seiten · Drive off · end | 29 | 34 | 174 | 1 | 0 | 39 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 36 | 63 | 187 | 5 | 68 | 110 | ✅ |
| 224 S. · Seiten · Drive upload · end | 27 | 32 | 210 | 0 | 124 | 33 | ✅ |

**Alle Grenzen eingehalten.**

