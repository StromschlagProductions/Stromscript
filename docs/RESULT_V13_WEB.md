# V1.3 · Dual Dialog, Synonyme, ruhigeres Schreiben und verlässliche Klicks – Lieferbericht

Kennungen I11, I15, I50, I51 und B47 bis B50 · ausschließlich Web/PWA · auf Wunsch des Anwenders vom 25.12.2026 in einer gemeinsamen Fassung.

- Öffentliche App: <https://larseickstaedt.de/Stromscript/>
- Sichtbare Version: **V1.3**
- Programmcommit: `b659e158b331d19925f1bc45f15446403de84b65` ([PR #77](https://github.com/StromschlagProductions/Stromscript/pull/77))
- Veröffentlichung einschließlich öffentlicher Nachprüfung: [Lauf 51909402684](https://github.com/StromschlagProductions/Stromscript/actions/runs/51909402684), erfolgreich am 26.12.2026

## Geliefert

- **I11 Dual Dialog:** zwei aufeinanderfolgende Takes nebeneinander, in Editor, Seitenaufteilung und PDF gleich. Die gelbe Sprechermarkierung bleibt in der eigenen Spalte. Fountain in beide Richtungen, Import aus Final Draft.
- **I50 Synonyme:** Rechtsklick auf ein Wort, offline, nach Bedeutung gruppiert, mit Hinweisen wie „ugs.“.
- **I15 Schreibzeile in der Mitte / Rest abdunkeln:** zwei getrennte Schalter unter Ansicht, anfangs aus.
- **I51 Skriptnotizen im PDF:** wählbar bei Export und Druck, anfangs aus. Sprecher-PDFs bleiben immer ohne.
- **B47 Klicks gehen nicht mehr verloren:** Listen und Knöpfe bauen sich bei Statusmeldungen nicht mehr neu auf, siehe Katalog.
- **B48 Story Forge:** Ideenzeilen bleiben beim Anklicken einer Station stehen.
- **B49 Drive und Sicherung:** in jedem Bereich sichtbar, links oder oben; bestätigte Zustände grün.
- **B50 Story Forge:** Stationsnamen, Zahlen und Erklärtexte 16 px.

## Nachweise

- Vollständige Prüfung in Chromium und WebKit: [Lauf 51870351162](https://github.com/StromschlagProductions/Stromscript/actions/runs/51870351162), erfolgreich. Spätere Änderungen (Beschriftungen aus B47 und angepasste Prüfungen) hat der Veröffentlichungslauf vollständig in beiden Browsern geprüft.
- `web/tests/stable-controls.spec.ts` öffnet alle Bereiche, Fenster und Menüs und nennt jedes Bedienelement, das ohne Grund ausgetauscht wird. Ein zweiter Teil hält die Maustaste, während Text gesichert und berechnet wird.
- Schreibgeschwindigkeit an 224 Seiten bei 125 und 150 % innerhalb der unveränderten Grenzen.
- Aufnahmen mit erfundenem Text: [Dual Dialog im Sprecher-PDF](v1-evidence/07-dual-dialog-synthetisch.png), [Drive-Stand links](v1-evidence/08-drive-stand-links-synthetisch.png), [Drive-Stand oben](v1-evidence/09-drive-stand-oben-synthetisch.png), [Story Forge](v1-evidence/10-story-forge-stationen-synthetisch.png).
- Vergleich der PDF-Ausgabe und Bildschirmumbrüche dreier privater Originale mit V1.2 ausschließlich lokal: unverändert. Kein Inhalt daraus liegt in diesem Repository.

## Frühere Anläufe

Vier Läufe endeten vor der Veröffentlichung; öffentlich blieb solange V1.2.

- [51872401695](https://github.com/StromschlagProductions/Stromscript/actions/runs/51872401695), [51880318182](https://github.com/StromschlagProductions/Stromscript/actions/runs/51880318182) und [51900638991](https://github.com/StromschlagProductions/Stromscript/actions/runs/51900638991): vier Prüfungen handelten schneller, als der Browser Umbruch, Cursorposition oder ein neu geöffnetes Fenster gemeldet hatte. Sie warten jetzt darauf; ihre Grenzen sind unverändert.
- [51889124920](https://github.com/StromschlagProductions/Stromscript/actions/runs/51889124920): In WebKit blieb ein Klick im Schriftfenster wirkungslos. Der Knopf bekam dort jede Sekunde dieselbe Beschriftung neu. Das führte zur Ergänzung von B47: Beschriftungen werden nur noch bei einer Änderung geschrieben, und die Dauerprüfung erkennt auch das.

## Grenzen

- Synonyme: Das Ersatzwort wird nicht gebeugt. Der Wortschatz hat laut Quelle den Stand Januar 2017.
- Ein in Fade In angelegter Dual Dialog kommt untereinander an, weil keine Beispieldatei vorliegt. Der Text ist vollständig.
- Die Spielzeit zählt beide Takes nacheinander.
- Skriptnotizen erscheinen nicht in der PDF-Vorschau.
- Im Fokusmodus erscheinen zum Speicherstand nur Fehler.
- Handy und iPad nachgestellt, nicht an echten Geräten geprüft.
