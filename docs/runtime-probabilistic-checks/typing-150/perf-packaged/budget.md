### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 35 über 32 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive off · middle | 32 | 36 | 111 | 0 | 0 | 60 | ✅ |
| 224 S. · Seiten · Drive off · end | 22 | 28 | 104 | 0 | 0 | 42 | ✅ |
| 224 S. · fortlaufend · Drive off · middle | 23 | 33 | 99 | 0 | 0 | 52 | ✅ |
| 224 S. · fortlaufend · Drive off · end | 20 | 24 | 90 | 0 | 0 | 32 | ✅ |

**Alle Grenzen eingehalten.**
