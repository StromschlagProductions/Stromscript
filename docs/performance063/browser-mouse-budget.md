### Schreiblatenz Web (Chromium)

Grenzen (ms): P95 aller Zeichen ≤ 120 (gemessen 68 über 24 Zeichen) · längstes Zeichen ≤ 200 · Eingabestau ≤ 600 · Wartezeit ≤ 100 · längste Blockade ≤ 250 · Befehl ≤ 300. Eingabestau = Wandzeit der acht Zeichen minus 640 ms vorgegebene Tippabstände. Begründung: `ci/performance/budgets.json`.

| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 224 S. · Seiten · Drive upload · quarter | 44 | 59 | 241 | 9 | 78 | 109 | ✅ |
| 224 S. · Seiten · Drive upload · middle | 34 | 81 | 236 | 7 | 103 | 92 | ✅ |
| 224 S. · Seiten · Drive upload · threequarters | 45 | 68 | 191 | 8 | 0 | 78 | ✅ |

**Alle Grenzen eingehalten.**

