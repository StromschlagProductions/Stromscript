# I02 – Abschluss der Web-Integration und Veröffentlichung

**Historischer Liefernachweis für Programm `7b2781f`.** Die aktuellen Menü-/Tastenkürzelkorrekturen und ihre eigene Veröffentlichung sind im [Folgebericht](RESULT_20261220_RECHTSCHREIBUNG_MENUE.md) dokumentiert; aktuelle Bedienung: [RECHTSCHREIBUNG.md](RECHTSCHREIBUNG.md).

**Geliefert am 20.12.2026:** [Öffentliche Web-App](https://larseickstaedt.de/Stromscript/), tatsächlicher Programmcommit **`7b2781f61a489164976dea8f18dee1ecb37c5ca9`**. Produktintegration, Web-Veröffentlichung und öffentliche Abnahme sind abgeschlossen. [Maschinenlesbarer öffentlicher Nachweis](spelling-evidence/public-delivery.json).

Der Anwender hat nach dem ursprünglichen Reviewstand ausdrücklich beauftragt: laufende Prüfungen auswerten, relevante Fehler beheben, in den aktuellen Produktzweig integrieren, die Web-App veröffentlichen und öffentlich nachprüfen. Die frühere Einschränkung „kein Produktmerge/Deployment“ ist aufgehoben. Windows-Builds, `main` als alte Produktgrundlage und Ollama/PR #40 bleiben ausgeschlossen.

## Ausgang und Übernahme

- Produktzweig bei Wiederaufnahme: `feature/web-workplace-publication`, `9fc9989342594480d19d755385adf409d61da8ec`, Remote erneut geprüft.
- Eigenes Feature: `feature/web-spellcheck`, Reviewkopf `a442767c6f2c2c2502426416c5e0862e75fed085`, letzter Anwendungscode `2b6e7c991c56820ce2a91d54389121cffb187953`, [PR #49](https://github.com/StromschlagProductions/Stromscript/pull/49).
- Lokaler Worktree bei Wiederaufnahme unverändert; offene PRs und laufende Arbeiten erneut geprüft. Keine fremden Änderungen überschrieben und kein erzwungener Push.
- Der zuvor laufende allgemeine PR-Lauf [50609225586](https://github.com/StromschlagProductions/Stromscript/actions/runs/50609225586) endete mit 711 bestandenen, sechs fehlgeschlagenen und 141 planmäßig ausgelassenen Browserfällen. Ressourcen-/PDF-Konkurrenztests und beide 224-Seiten-Schreibjobs bestanden; P95 33/39 ms bei unveränderter 120-ms-Grenze.
- Während der Wiederaufnahme ergänzte eine andere Sitzung nur Lieferregeln/Dokumentation: Produkt `ca9ce758d808c471411c4353a34fb920de811d0f`, Feature `5f95ef42c7c45cf6abf894b2a26bc2f68dbb24e6`. Diese Änderungen wurden gelesen und verlustfrei erhalten. Keine Änderung des Anwendungscodes in diesen Zwischenständen.

## Befunde und begrenzte Korrekturen

Die sechs Fehler betreffen drei Fälle, jeweils in Chromium und WebKit. Alle drei wurden lokal in Chromium reproduziert. Dieselben unveränderten Prüfungen bestehen auf dem aktuellen Produkt-Ausgangsstand `ca9ce75` (drei bestanden, 44,7 s):

- Das durch neue Wortbefehle verlängerte Hauptmenü wurde am unteren Fensterrand nach oben über seine Menüüberschriften geschoben. Hauptmenüs nutzen jetzt die verfügbare Höhe unter ihrer Überschrift und scrollen dort; verschachtelte Menüs behalten ihren vorhandenen Positionierungsweg.
- Die zusätzliche permanente Rechtschreibstatuszeile vergrößerte den Navigator über die bestehende Grenze. Der Status steht jetzt im vorhandenen **Infos**-Menü; Initialisierungsfehler bleiben zusätzlich sichtbare Meldungen. Die bisherigen Höhenprüfungen bleiben unverändert.
- Der unabhängige Bildschirm-/PDF-Leser interpretierte flüchtige rote Prüfwellen als vom Autor gespeicherte Unterstreichung. Nur der Testleser überspringt diese Eigenschaft an `span.spelling-error`; tatsächliche Unterstreichungen an inneren/äußeren `u`-Elementen und Absätzen werden weiterhin erfasst und durch einen eigenen Fall abgesichert. PDF-Code, Schriftmaße und 0,4-pt-Geometriegrenze bleiben unverändert.

Der gezielte Lauf [50613327566](https://github.com/StromschlagProductions/Stromscript/actions/runs/50613327566) auf dem vorherigen Kopf `92509bd` bestand bereits: 26 Funktions-/Protokollfälle, zwei Offline-Neustarts, 20 Fälle der neuen gebauten öffentlichen Abnahme in beiden Engines, Hunspell-/12.001-Absatz-Kernprüfung sowie tatsächliche Projekt-/Fountain-/PDF-Ausgaben. Acht Eingaben bei 6.000 Fundstellen blieben erhalten, maximal 67,4 ms bei unveränderter 200-ms-Grenze. Dieser Lauf belegt noch nicht die anschließend behobenen drei Regressionen.

## Öffentliche Abnahme der neuen Funktion

Der bestehende Veröffentlichungsworkflow erhält zusätzlich eine Rechtschreibabnahme gegen die tatsächliche HTTPS-Fassung. Sie verwendet die bestehenden UI-Tests für Korrektur/Undo/Redo, Ignore-Zuordnung, persönliches Lernen/Neuladen/Import/Export, zwei Tabs, Touch, Rollen, verzögerte Workerantworten und reine Dekorationen sowie den echten Offline-Neustart. Ein Setup prüft vorab den exakten veröffentlichten Quellcommit und Produktionsmodus. Es werden ausschließlich isolierte synthetische Browserdaten verwendet, keine echten Google-Konten oder Nutzerskripte.

Dieselbe Abnahme wird vor der Veröffentlichung gegen das gebaute Produktionspaket in Chromium und WebKit geprüft. Der eine ausschließlich über ein Entwicklungsmodul prüfende Fokusfall bleibt in der regulären CI enthalten; der öffentliche Testzugang verwendet die Benutzeroberfläche.

## Abschlusswerte

- Korrigierter Featurekopf: `10eed6994ef7184709b0a4b98569843c85ba82d6`.
- Die beiden 224-Seiten-Schreibjobs des korrigierten PR-Laufs [50614182080](https://github.com/StromschlagProductions/Stromscript/actions/runs/50614182080) bestanden: P95 45 ms bei 125 % und 38 ms bei 150 %, jeweils über 64 Zeichen. Sämtliche ursprünglichen Einzelzeichen-, Stau-, Wartezeit-, Blockade- und Befehlsgrenzen bleiben erhalten.
- [Gezielter finaler CI-Lauf 50614182092](https://github.com/StromschlagProductions/Stromscript/actions/runs/50614182092): erfolgreich; acht Fälle zu Bildschirm/PDF, echten Unterstreichungen, Menü-Hover und kompakter Navigatorhöhe, 26 Rechtschreib-/Protokollfälle, zwei Offline-Neustarts und 20 Fälle gegen das gebaute Produktionspaket in Chromium/WebKit. Projekt-/Fountain-/PDF-Ausgaben sauber; 6.000 Fundstellen mit acht erhaltenen Eingaben, maximal 51,5 ms bei unveränderter 200-ms-Grenze. CI prüfte den synthetischen PR-Merge `13cfc7cc993d8fc3865dcd7830d26dfa92dd3c3a`.
- Lokaler Produktionsbuild `10eed69` erfolgreich; tatsächliche Bildschirmaufnahmen geprüft. **Infos** zeigt den Prüfstatus im bestehenden Menü, **Bearbeiten** bleibt unter seiner Überschrift, Hoverwechsel zu **Datei** funktioniert. Dazu 16 lokale Chromium-Fälle bestanden, einschließlich schmaler Menüs bei UI 100/150/200 % und sämtlicher Wortabläufe.
- Eine zusätzliche strenge TypeScript-Prüfung des reinen Bildschirm-Testhelfers fand die Typinferenz `boolean | ""` an der neuen Pseudoelement-Bedingung. Explizites `!!pseudo` erhält das Verhalten und macht den Wert eindeutig boolesch; dieselbe strenge Prüfung besteht anschließend. Diese reine Test-/Dokumentationsnachpflege ändert kein veröffentlichtes Anwendungsasset.
- Produktintegration über [PR #49](https://github.com/StromschlagProductions/Stromscript/pull/49) erfolgt: `7b2781f61a489164976dea8f18dee1ecb37c5ca9`, Eltern `ca9ce758d808c471411c4353a34fb920de811d0f` und `10eed6994ef7184709b0a4b98569843c85ba82d6`. Der resultierende Quellbaum ist mit dem geprüften Featurekopf identisch; keine fremden Deltas verloren.
- Auch der in der CI geprüfte synthetische Merge `13cfc7c` und der tatsächliche Produktmerge `7b2781f` haben dieselben Eltern und denselben Git-Baum `95adbaa56e30127013f38acd0a0c53c65e076976`. [Fokussierter maschinenlesbarer Nachweis](spelling-evidence/delivery-focused.json).
- [Web-Veröffentlichungslauf 50614654551](https://github.com/StromschlagProductions/Stromscript/actions/runs/50614654551), **alle vorgesehenen Jobs erfolgreich**: vollständige Matrix **719 bestanden, 141 unveränderte bedingte Ausnahmen, null Fehler**; vier gebaute Start-/Neuladefälle, sechs Offlinepaketfälle, 14 Navigationsfälle, sechs Phasenbandfälle sowie 37 Story-Forge-/Planungsfälle (fünf bedingte Ausnahmen) bestanden. Die ursprüngliche vollständige Schreibmatrix besteht mit P95 **32 ms über 432 Zeichen** bei unveränderter 120-ms-Grenze; alle übrigen Budgets ebenfalls eingehalten. Vorherigen öffentlichen Stand gesichert; kompatibler Rückweg mit Integritätsprüfung und drei tatsächlichen Speicher-/Updatefällen bestanden.
- Alle angebotenen Zoomstufen am gebauten Paket bestanden: 125/150/100/200/50/75 %, P95 36/38/40/34/41/38 ms bei unveränderter 120-ms-Grenze; sämtliche übrigen Schreibbudgets eingehalten.
- Deployment erfolgt. Die tatsächliche HTTPS-Fassung liefert HTTP 200, Produktionsmodus und exakt `7b2781f`; **79 Dateien** gegen die Hashliste geprüft, keine Browserfehler. Lokales/Offline-Schreiben, Speichern und Neuladen, Ideen/Modelle/Hilfe und PDFs mit eingebetteten Schriften in beiden Layoutprofilen bestanden. Danach **zwei öffentliche Papierstartfälle, acht Menü-/Exportfälle und 20 Rechtschreib-/Wörterbuch-/Offlinefälle in Chromium und WebKit** bestanden. Die neue Funktionsabnahme prüfte erneut ausdrücklich dieselbe öffentliche Programmidentität. Kein Windows-Build oder Windows-Release wurde erstellt.

## Getrennte Befunde des PR-Nebenlaufs

Der vollständige PR-Lauf `50614182080` endet mit 717 bestandenen, zwei fehlgeschlagenen und 141 bedingten Browserfällen. Ressourcenprüfung (drei große Dokumente/Spielzeitworker), Schreiben während PDF-Ausgabe, gemeinsame Originalschrift und beide 224-Seiten-Schreibjobs bestehen. Die beiden roten Fälle wurden zusätzlich zum vollständig grünen Produktlauf ausgewertet:

- `dark-shell.spec.ts:35`, Chromium: Dokument, CSS-Farben und Geometrie stimmen überein; der strikte PNG-Bytevergleich scheitert. Ein zusätzlicher Timingpfad ist die erste Workerantwort, die zwischen den Theme-Aufnahmen rote Prüfwellen ergänzen kann. Der Test wartet jetzt vor den Aufnahmen zusätzlich auf den abgeschlossenen Rechtschreibstatus. **Der ursprüngliche vollständige Pixel-, Dokument-, Geometrie- und Druckvergleich bleibt unverändert.** Drei lokale Chromium-Wiederholungen mit Trace-Aufzeichnung bestehen danach (17,7 s). Diese reine Prüfstandsynchronisierung ändert kein Anwendungsasset.
- `forge-planning.spec.ts:104`, WebKit, Ziehen eines Gedankens auf die Zeitleiste: derselbe vorbestehende Trace-Befund ist bereits vor I02 belegt ([Rollen-Solo-Bericht](RESULT_20261220_ROLLEN_SOLO.md), dort Lauf `50509918946`, Programm `d90c1603`, sowie `50591792249`). In I02 bestehen derselbe Fall sowohl in der vollständigen Produktmatrix als auch im tatsächlichen gebauten Offlinepaket. Keine neue Behebung dieses bestehenden Trace-Problems behauptet; keine Drag-/Story-Forge-Anwendungsänderung und keine Prüfgrenze geändert.

Der PR-Nebenlauf wird damit ausdrücklich **nicht** als vollständig grün ausgegeben. Maßgebliche vollständige Produktqualifikation ist der erfolgreiche Veröffentlichungsbuild auf `7b2781f`; die abschließende reine Test-/Dokumentationspflege verändert das veröffentlichte Programm nicht.

## Bedienung und verbleibende praktische Grenzen

**Bearbeiten → Rechtschreibung und Wörterbuch …** enthält Abschalter und persönliche Wörterbuchverwaltung. **Strg+Umschalt+F7** lernt, **Strg+Umschalt+F8** springt zur nächsten Fundstelle; auf dem Mac Control, gegebenenfalls zusätzlich Fn. Rechtsklick oder **Bearbeiten → Wortaktionen …** bietet Vorschläge, einmaliges Ignorieren und Lernen auch auf Touchgeräten. [Vollständiger Bedien-/Speichervertrag](RECHTSCHREIBUNG.md).

Genau ein persönliches Wörterbuch liegt lokal projektübergreifend in IndexedDB; der private Drive-Sidecar ist ausdrücklich optional und an Konto/Speicherort gebunden. Die Protokollfälle sind simuliert. Eine echte autorisierte Google-Konto-/Zweitgeräteprüfung und persönliche iPad-/Safari-Abnahme bleiben offen und werden durch diese Browser-/Touchprüfungen nicht ersetzt. Bestehende Browsererweiterungen und die Wörterbuchabdeckung bleiben die dokumentierten Grenzen. Diese persönlichen Prüfungen sind kein nachträglicher allgemeiner Veröffentlichungsstopp.
