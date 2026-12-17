### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 32 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 28 | 34 | 116 | 1 | 0 | 64 | ✅ |
| 224 S. · Seiten · Drive off · end | 21 | 24 | 107 | 4 | 0 | 39 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 20 | 23 | 86 | 0 | 0 | 42 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 18 | 25 | 86 | 0 | 0 | 36 | ✅ |

**Alle Grenzen eingehalten.**
