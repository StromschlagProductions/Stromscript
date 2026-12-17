### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 39 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 34 | 41 | 241 | 1 | 0 | 40 | ✅ |
| 224 S. · Seiten · Drive off · end | 30 | 38 | 239 | 0 | 0 | 57 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 31 | 36 | 155 | 0 | 0 | 39 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 30 | 36 | 171 | 0 | 53 | 63 | ✅ |

**Alle Grenzen eingehalten.**
