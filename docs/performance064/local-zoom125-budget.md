### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 63 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 46 | 82 | 231 | 1 | 0 | 116 | ✅ |
| 224 S. · Seiten · Drive off · end | 33 | 40 | 188 | 1 | 0 | 39 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 29 | 43 | 157 | 0 | 54 | 98 | ✅ |
| 224 S. · Seiten · Drive upload · end | 27 | 31 | 156 | 1 | 115 | 52 | ✅ |

**Alle Grenzen eingehalten.**

