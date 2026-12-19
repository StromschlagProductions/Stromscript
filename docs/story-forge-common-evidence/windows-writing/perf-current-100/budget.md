### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 53 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 44 | 53 | 172 | 1 | 0 | 73 | ✅ |
| 224 S. · Seiten · Drive off · end | 41 | 45 | 200 | 7 | 0 | 43 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 35 | 53 | 199 | 1 | 0 | 54 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 30 | 35 | 224 | 0 | 0 | 39 | ✅ |

**Alle Grenzen eingehalten.**

