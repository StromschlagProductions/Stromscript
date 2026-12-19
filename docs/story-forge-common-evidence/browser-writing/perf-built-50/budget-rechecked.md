### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 42 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 38 | 45 | 135 | 1 | 0 | 73 | ✅ |
| 224 S. · Seiten · Drive off · end | 30 | 36 | 109 | 0 | 0 | 36 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 23 | 29 | 87 | 0 | 0 | 29 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 20 | 35 | 92 | 0 | 0 | 43 | ✅ |

**Alle Grenzen eingehalten.**

