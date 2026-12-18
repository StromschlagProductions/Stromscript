# Audit33 A – Rollenidentität und einmalige Importnormalisierung

K2 und K3 sind implementiert und am eingefrorenen Programmstand
`6411c0b5c87fffc2d19e8fbda0ae15fd5b94259e` qualifiziert: **108 bestandene Prüfungen**,
zusätzlich sechs bestätigte rote Gegenproben am unveränderten Altprodukt.
Übergabe über [PR #35](https://github.com/StromschlagProductions/Stromscript/pull/35).
Keine Zusammenführung, Veröffentlichung oder Änderung der öffentlichen Anwendung.

## Grundlage und gezielte Commits

Auftrag: [Audit-Reparatur, A-Abschnitt](https://github.com/StromschlagProductions/Stromscript/blob/a51e0f0a26dad428555683f7ac370630bd7ee217/docs/AUDIT33_REPARATUR_20261218.md).
Aktuelle Regeln/Katalog auf `main` bis `e929c15ac5f0b0428307dcb15bc71db4dbf1d4bc`
berücksichtigt. Eigener Checkout und Branch `fix/audit33-role-identity-import`,
Basis `integration/browser-display-current` bei `af7db361cd4d3c64fb5ecd571ba2469e1d2c62f1`.
Fremde Arbeitszweige wurden nicht verändert. Der Auditbranch und PR #33 bleiben ungemergt.

| Commit | Inhalt |
| --- | --- |
| `9bcb7db` | Vollständige geprüfte Testdeltas aus PR #32 / `feebf053`, einschließlich Prüfhelfer, Workflow und Nachweisen. Keine alten zentralen Katalog-/Auftragsdateien zurückgeschrieben. Produktidentität zu `b995f90f` vor der Reparatur geprüft. |
| `e82b797` | K2: Kandidatenmengen, autoritative Bearbeitungsherkunft, native Absatzkopie und Identitätsregressionen. |
| `059e6c8` | K3: versionierter einmaliger Importübergang samt Undo-/Wiederöffnungsregressionen. |
| `0f056c0` | Reproduzierbare rote Originaltests, Datei-/Drive-Quittungen, echte PDF-Prüfung und eigener CI-Workflow. |
| `6411c0b` | K2: Herkunftsverwaltung ohne Serialisierung unbekannter Absatznutzdaten während des Tippens. Endgültiger geprüfter Programmstand. |

Die abschließenden Vertrags-/Berichtsdateien ändern diesen Programmstand nicht.

## K2 – Ursache und Verhalten

Die bisherige Map Name→eine UUID verlor Mehrdeutigkeit bereits beim Aufbau.
Nach Zwischenzeichen konnte der anschließende Name wieder auf eine andere bestehende
UUID zeigen. Jetzt hält jeder Schlüssel sämtliche Kandidaten. Eindeutige genaue
Namen bzw. eindeutige explizite Grundrollen bleiben für die vorhandene Vorschlags-/
Enter-/Tabbedienung nutzbar; eine Kandidatenkollision wird nicht durch Reihenfolge gelöst.

Der Editor indiziert die tatsächlich groß angezeigten Labels, auch bei nativen
`Groß`/`Gross`-Beständen. Gespeicherte Originaltexte werden dadurch nicht großgeschrieben.
Bekannte Sprechzusätze und gleiche sichtbare Grundnamen erhalten die bestehende UUID.
Für Bearbeitungen, die einen mehrdeutigen Grundnamen vorübergehend verlassen,
speichert der Absatz eine begrenzte, versionierte Herkunft aus seiner **beobachteten**
UUID und seinem Namen. Unbekannter anderer Text darf weiterhin eine neue Rollen-UUID
bekommen; Rückkehr zur vorherigen Grundrolle nimmt die beobachtete UUID statt eines
Namensgewinners. Das funktioniert auch bei kompletter Löschung, Undo/Redo und einem
Neustart mitten in der Korrektur. Globales Umbenennen bereinigt betroffene Herkunft
in derselben rückgängig machbaren Operation. Unbekannte belegte Metadaten bleiben erhalten.

Native Absatzkopien erhalten eine neue Absatz-UUID und übernehmen eine im Besitzerprojekt
bereits bekannte Rollen-UUID. Eine unbekannte fremde UUID wird nicht blind angebunden.
Eindeutiger tatsächlicher Rollenwechsel und neue Rolle sind getestet; Casting, Personen,
Bewerbungen, Koordination und direkte Sprecherzuordnungen bleiben erhalten.

**Keine Bestandsheilung:** Ein absichtlich als schon falsch zugeordnet gespeicherter
synthetischer Fall bleibt vor und nach Bearbeitung bei dieser gespeicherten UUID.
Der Patch rekonstruiert keine verlorenen historischen Zuordnungen aus Labels.

## K3 – Einmaliger Übergang

`sourceImport` ist Herkunft, kein dauernder Normalisierungsauftrag. Eine gültige
Kennung `sourceImport.stromscriptImportUppercase` mit Schema, Version, Abschluss,
passendem Format und Herkunft des Übergangs beendet jetzt die Migration. Auch ein
bereits vollständig großer frischer Import bekommt diese Kennung. Vollständig geprüfte,
nicht leere `stromscriptUppercaseV1`-Originalquittungen des früheren Produzenten gelten
als bereits abgearbeitet: neuere Autorenabsätze werden dabei nicht erneut umgeschrieben.
Fremde gleichnamige Werte werden weder überschrieben noch ungeprüft als Abschluss
akzeptiert; die eigene Kennung nutzt bei Bedarf einen freien `$n`-Zusatz.

Beim ersten unmarkierten Altübergang ist die Text-/Registerkorrektur ein Undo-Schritt.
Der Abschluss liegt außerhalb dieses Schritts. Undo wird so zur bewussten Textentscheidung;
Speichern, Neustart oder Tabwechsel starten dieselbe Korrektur nicht wieder.
Nach Abschluss ist die Installation ein No-op: keine neue Textänderung, kein neuer
Undo-Schritt und keine wiederkehrend ungültige Speicherquittung. Originalquelle,
unbekannte Felder, Absatz-/Rollen-UUIDs und Sprecherdaten bleiben erhalten.
Das optionale Dateiformat bleibt Version 1/2 ohne neue Autorenpflichtangaben;
die konkreten Felder stehen in [FILE_FORMAT.md](FILE_FORMAT.md).

Grenze historischer Daten: Fehlen einem früher fortgeschriebenen Altprojekt sowohl
eine Abschlusskennung als auch eine gültige Originalquittung, lässt sich aus einem
bloßen `sourceImport`-Feld nicht rückwirkend datieren, welche Absätze später verfasst
wurden. Es erhält den einmaligen rückgängig machbaren Altübergang; eine nachträgliche
Trennung solcher unmarkierten Alttexte wird nicht behauptet. Neue Importe bekommen
den Abschluss ausdrücklich auch ohne Zeichenänderung und erzeugen diese Lücke nicht mehr.

## Tatsächliche Nachweise

Endgültige [CI 50245602759](https://github.com/StromschlagProductions/Stromscript/actions/runs/50245602759),
Programmcommit `6411c0b5c87fffc2d19e8fbda0ae15fd5b94259e`, Ubuntu 24.04,
Chromium und WebKit mit regulär installierten Browserabhängigkeiten:

| Prüfung | Ergebnis |
| --- | --- |
| Originale Claude-Repros A1/A1b/A2 auf unverändertem `b995f90f` | 6 erwartete Assertion-Fehler, je Browser alle drei Fälle. Tatsächlicher falscher Wert für A1/A1b: Rolle 20 statt 21; A2: Autorenschreibweise geändert. |
| Audit33-Regressionen, Quittungen, echte Sprecher-/Szenen-PDFs | 32 bestanden |
| Bestehende Import-, Fountain-, Austausch-, Undo- und Datei-Lebensdauerverträge | 54 bestanden, unveränderte bestehende Assertions |
| Vorhandene Import-/Fortsetzungs-/Fontprüfungen am Produktionsbuild | 20 bestanden |
| Kalter Offlinebetrieb einschließlich Worker/erster PDF und Timeline | 2 bestanden |
| TypeScript und Produktionsbuild | bestanden |

Die roten Gegenproben laufen in einem eigenen unveränderten Worktree mit exakten
Kopien aus Auditcommit `185e578`. Sie sind keine Produktbasis. Die positiven A1/A1b/A2
sind gewöhnliche Regressionstests unter `web/tests/`. Weitere Fälle umfassen identische
Labels, native ß/ss-Schreibweisen, Sprechzusatzwechsel, Löschen/Neutippen, echte neue/
vorhandene Rollen, Kopieren, Undo/Redo, Neuladen während einer Korrektur, zweimaliges
Speichern/Wiederöffnen, fortgeschriebene Altquittungen, fremde Marker, separate Neuimporte,
Tabwechsel und K2/K3 zusammen.

Das [CI-Artefakt](https://github.com/StromschlagProductions/Stromscript/actions/runs/50245602759/artifacts/17204067986)
enthält die tatsächlichen roten Ergebnisse und 32 erzeugte PDFs aus den neuen und
bestehenden Prüfungen. ZIP-CRC und GitHub-SHA256 wurden nach Download geprüft:
`10e5442154bb12a6adbda986c7be623d00af113d7a579315ba53d6aa2bde9ca2`.
Dauerhafter kompakter Nachweis: [audit33-a/evidence.json](audit33-a/evidence.json).
Sprecher-PDF A hebt ausschließlich den ersten Dialog hervor, Sprecher-PDF B ausschließlich
den zweiten; PyMuPDF prüft echte durchsuchbare Texte, originale Bold/Regular-Schriften
und 12 pt. Szenenbericht und Skriptbesetzung behalten beide gleich beschrifteten Rollen.
Erzeugte PDF-Seiten wurden zusätzlich gerendert und angesehen. Ausschließlich synthetische Daten.

Datei- und Drive-Tests verwenden kontrollierte Ersatzdienste: erste Dateikorrektur
quittiert nicht fälschlich ungelesene Schreibdaten; erst explizites Speichern bestätigt
sie. Zwei Neustarts erhalten danach Text und Quittung ohne weiteren Schreibaufruf.
Zwei Drive-Wiederöffnungen/Abgleiche erzeugen keine weitere Revision oder ausstehenden
Upload. **Kein Nachweis eines echten Google-Geräteabgleichs oder echter Windows-Dateidialoge.**
Lokal bestanden ebenfalls 32 gezielte Fälle, 20 Paketprüfungen und 2 Offlineprüfungen
vor der abschließenden Änderung zur Vermeidung der Serialisierung unbekannter Absatzdaten. Die verbindliche Qualifikation
oben prüft den endgültigen Code; lokales WebKit benötigte eine Bibliotheks-/Host-Prüfausnahme,
die in der erfolgreichen Ubuntu-CI nicht verwendet wurde.

## Übernahme durch Haupt-Codex

PR #35 ist für die gezielte Übernahme auf dem aktuellen Integrationszweig vorbereitet.
Falls PR #32 dort bereits vollständig übernommen wurde, ist `9bcb7db` entbehrlich;
sonst zuerst dessen Testdelta, danach K2, K3, Prüfcommit und `6411c0b` in obiger Reihenfolge
übernehmen, zuletzt diese Vertrags-/Berichtsdateien. Keine alten Gesamtdateien aus `main`
oder dem Auditbranch zurückspielen. K1/K4 und B25 bleiben unabhängige Zuständigkeiten.

Berührt sind **B21 / K2 / K3**. Der zentrale Katalog wurde nicht eigenmächtig geschlossen;
der Haupt-Codex dokumentiert Integration und gemeinsame Endabnahme dort. **I01 und das
Spielzeitmodell sind unverändert**, ebenso Originalfonts, PDF-Engine, native Dienste,
Tauri-Berechtigungen, Qt, Skript-CSS und Veröffentlichungswege. Die CI erzwingt die
unveränderten Laufzeit-/Fontdateien. SHA256 des bisherigen Laufzeitkerns:
`32ce971af4bb104b3c80b61306824f56d0cea659de904db1ec555307d33c1cd0`.

Die echte Windows-Gesamtqualifikation einschließlich K1-Schärfe und ursprünglicher
Schreibbudgets sowie eine eventuelle gemeinsame Veröffentlichung liegen entsprechend
Auftrag beim Haupt-Codex. Dieser Branch veröffentlicht nichts und benötigt keine
zusätzlichen Anwenderprüfungen.

Für Entwickler sind sämtliche oben ausgeführten Schritte im Workflow
[Audit33 A](../.github/workflows/audit33-a.yml) konkret hinterlegt. Fokussierter Aufruf
nach den dortigen synthetischen Prüfvorbereitungen:

```sh
cd web
npm run build
npx playwright test -c playwright.audit33.config.ts --reporter=line
STROM_A_BUILT=1 npx playwright test -c playwright.import-output.config.ts --reporter=line
cd ..
node ci/audit33/reproduce-old.mjs
```

Der letzte Aufruf legt einen eigenen temporären Altstand-Worktree an und installiert
dessen Prüfabhängigkeiten; Erfolg bedeutet genau sechs erwartete rote Assertion-Fehler,
keine Freigabe dieses alten Produkts. Quellen, Testbefehle und Nachweise sind im Repository
für den Haupt-Codex zugänglich; eine automatische Benachrichtigung anderer Chats wird nicht behauptet.
