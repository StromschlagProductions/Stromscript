# I02 – Abschluss der Web-Integration und Veröffentlichung

Der Anwender hat nach dem ursprünglichen Reviewstand ausdrücklich beauftragt: laufende Prüfungen auswerten, relevante Fehler beheben, in den aktuellen Produktzweig integrieren, die Web-App veröffentlichen und öffentlich nachprüfen. Die frühere Einschränkung „kein Produktmerge/Deployment“ ist aufgehoben. Windows-Builds, `main` als alte Produktgrundlage und Ollama/PR #40 bleiben ausgeschlossen.

## Ausgang und Übernahme

- Produktzweig bei Wiederaufnahme: `feature/web-workplace-publication`, `9fc9989342594480d19d755385adf409d61da8ec`, Remote erneut geprüft.
- Eigenes Feature: `feature/web-spellcheck`, Reviewkopf `a442767c6f2c2c2502426416c5e0862e75fed085`, letzter Anwendungscode `2b6e7c991c56820ce2a91d54389121cffb187953`, [PR #49](https://github.com/StromschlagProductions/Stromscript/pull/49).
- Lokaler Worktree bei Wiederaufnahme unverändert; offene PRs und laufende Arbeiten erneut geprüft. Keine fremden Deltas übernommen und kein erzwungener Push.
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

Prüfergebnisse, Integrationscommit, Veröffentlichungslauf und öffentliche tatsächliche Programmidentität werden hier nach deren Abschluss festgehalten. Kein Windows-Build ist Teil dieses Auftrags.
