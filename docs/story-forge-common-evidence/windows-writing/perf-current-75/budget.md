### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 55 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 40 | 67 | 167 | 1 | 0 | 63 | ✅ |
| 224 S. · Seiten · Drive off · end | 39 | 43 | 219 | 6 | 0 | 42 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 32 | 53 | 144 | 0 | 0 | 50 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 30 | 37 | 214 | 6 | 0 | 43 | ✅ |

**Alle Grenzen eingehalten.**

