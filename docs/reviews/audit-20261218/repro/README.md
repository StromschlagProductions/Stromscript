# Reproduktionen zum Audit vom 18.12.2026

Nur synthetische Daten. Die Dateien liegen bewusst außerhalb von `web/tests`, damit
sie nicht in die reguläre PR-Matrix geraten (A1 und A2 schlagen absichtlich fehl,
solange die Befunde bestehen).

Ausführen (Linux, Chromium aus Playwright oder `CHROMIUM_PATH`):

```
cd web
npm ci
mkdir -p tests/audit && cp ../docs/reviews/audit-20261218/repro/*.spec.ts tests/audit/
npx playwright test tests/audit --project=chromium --workers=1 --reporter=line
```

| Datei | Zweck | Ergebnis am Prüfstand b995f90f |
| --- | --- | --- |
| `a1-role-collision.spec.ts` | Bearbeiten eines Rollenabsatzes, dessen sichtbarer Name mit einer anderen Rollen-UUID übereinstimmt | **schlägt fehl** (Befund K2) |
| `a2-reimport-normalize.spec.ts` | Nach dem Import geschriebene Szene wird beim nächsten Öffnen umgeschrieben | **schlägt fehl** (Befund K3) |
| `a3-screen-pdf.spec.ts` | Bildschirmzeilen/-seiten gegen tatsächlich exportiertes PDF (poppler) | besteht, 4/4 |
| `a4-zoom-anchor-programmatic.spec.ts` | Zoomanker gegen Suchsprung über die Werkzeugleiste | besteht, 2/2 (Verdacht widerlegt) |
| `a5-tab-switch.spec.ts` | Dauer des Dokumentwechsels zwischen zwei 224-Seiten-Skripten | Messung, keine Zusicherung |

Die Windows-Prüfung der ausgelieferten EXE steht in
`.github/workflows/audit-b08-delivered.yml` (Lauf 50237752384).
