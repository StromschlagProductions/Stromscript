### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 29 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 22 | 29 | 86 | 0 | 0 | 58 | ✅ |
| 224 S. · Seiten · Drive off · end | 16 | 33 | 78 | 0 | 0 | 34 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 16 | 20 | 64 | 0 | 0 | 37 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 17 | 27 | 79 | 0 | 0 | 32 | ✅ |

**Alle Grenzen eingehalten.**
