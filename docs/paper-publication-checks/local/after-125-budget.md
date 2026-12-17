### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 89 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 58 | 89 | 359 | 18 | 94 | 104 | ✅ |
| 224 S. · Seiten · Drive off · end | 63 | 112 | 364 | 26 | 58 | 49 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 55 | 86 | 278 | 3 | 53 | 77 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 45 | 78 | 336 | 1 | 0 | 62 | ✅ |

**Alle Grenzen eingehalten.**

