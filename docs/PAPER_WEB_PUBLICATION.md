# Öffentliche Übernahme der Papier-Startkorrektur

**Veröffentlicht und direkt öffentlich geprüft:** https://larseickstaedt.de/Stromscript/ · Programmstand **`7afb39951ec8c1aa0e560aab7e7bf19d88b7180d`** · Einstieg `/Stromscript/assets/main-rHNa-4mE.js` · Produktionsmodus. Die folgenden Vorbereitungsangaben sind abgeschlossen.

Der Anwender hat am 17.12.2026 nach dem abgeschlossenen Fix ausdrücklich **„veröffentlichen!“** angewiesen. Diese Freigabe ersetzt für diesen begrenzten Hotfix die bisherige Trennung von Umsetzung und öffentlicher Umschaltung. Kein Merge nach main und kein Desktop-/GitHub-Release beauftragt.

## Konkreter Veröffentlichungsumfang

Bisherige öffentliche Quelle `3b1950a57a0a9a23580d8cd290ed2f10381116fc`, veröffentlichter Branch zuletzt Nachweisstand `daa808fca376fc8f7a94933e021d18f8ee7fa6a0`. Anwendung beider Stände identisch. Auf diesem bestehenden, bereits für GitHub Pages freigegebenen Zweig wird ausschließlich der Produktfix aus [PR #24](https://github.com/StromschlagProductions/Stromscript/pull/24), Quelle `3b27572`, übernommen; lokaler Übernahmecommit `417e1f0`.

Produktdiff gegenüber dem bisherigen öffentlichen Anwendungscode: genau 14 ergänzte Zeilen in `web/src/page-presentation.ts`, `web/src/pagination.ts` und `web/src/style.css`. Die vorläufige Papierfläche ist ab dem ersten sichtbaren Text weiß, bis der erste vollständige Seitenplan übernimmt. Keine Änderung von Fonts, Zoom, Umbrüchen, PDF, Dokumentformat oder Drive. Insbesondere keine Übernahme der weiteren Windows-/Story-Room-/Prognoseentwicklung aus #20–#23 durch diesen Hotfix.

Der gemeinsame Fix besteht bereits im vollständig grünen Lauf [50072571726](https://github.com/StromschlagProductions/Stromscript/actions/runs/50072571726): gebaute Chromium-/WebKit-Neuladefälle bei 125/150 %, echte weiße Bildpunkte schon im noch nicht fertig umbrochenen Skript, Text/Undo und finale Seitengaps; vier Geometrie-/Tabwechselverträge; ursprüngliche Schreibgrenzen unverändert, P95 28/28 ms. Die konkrete öffentliche Basis wird vor Veröffentlichung zusätzlich gebaut und geprüft.

## Bestehender sicherer Ablauf

Der vorhandene Workflow `web-pages.yml` verwendet weiterhin ausschließlich die bestehende produktive Drive-/Picker-Konfiguration. Vollständige Browser-/Schreibprüfungen und kompatibler Rückweg bleiben erhalten. Ergänzt sind eine integritätsgeprüfte Kopie der vorherigen öffentlichen Programmdateien, die vier neuen gebauten Erststartfälle und nach tatsächlichem Deployment zwei entsprechende direkte HTTPS-Prüfungen mit exakter Quellkennung. Kein `publish_proof`, daher kein GitHub-Release.

Öffentliche URL bleibt https://larseickstaedt.de/Stromscript/. Projektablage, IndexedDB, Sicherungen und ausstehende Uploads werden nicht gelöscht. Der bestehende wartende Service Worker bleibt erhalten; offene Schreibsitzungen werden nicht zwangsweise übernommen. Der vorhandene Updatehinweis erklärt den einmaligen Versionswechsel nach Schließen aller STROMSCRIPT-Tabs. Dies ist kein dauernder Tab-/Neulade-Workaround für den behobenen Papierfehler.

Die Bereitstellung und öffentliche Prüfung sind abgeschlossen; Ergebnis und genaue Kennung stehen nachfolgend. Private Skripte oder Zugangsdaten werden nicht als Prüfmaterial verwendet; der Eingabetest arbeitet nur in isolierten synthetischen Browserprofilen.

## Tatsächlich erfolgte Umschaltung und Prüf-Infrastruktur

[Veröffentlichungslauf 50076758579](https://github.com/StromschlagProductions/Stromscript/actions/runs/50076758579) hat die konkrete Fassung `7afb39951ec8c1aa0e560aab7e7bf19d88b7180d` erfolgreich ausgeliefert. Vorher bestanden vier neue gebaute Erststart-/Pixelfälle, die vollständige Suite mit **473 bestandenen/117 vorgesehenen übersprungenen Fällen**, die reguläre 432-Zeichen-Schreibmatrix mit **P95 30 ms und allen unveränderten Grenzen** und zwei kompatible Rückwegfälle. Die vorherige öffentliche Anwendung wurde zusätzlich vollständig gesichert.

Die erste öffentliche Nachprüfung scheiterte **vor dem Browserstart**: GitHubs frischer Prüfrunner erhielt vom zusätzlichen Microsoft-Ubuntu-Paketserver HTTP 403. Das ist keine negative Anwendungsprüfung. Der schon im Build verwendete bereinigte offizielle Ubuntu-Paketweg wird nun auch im öffentlichen Prüfschritt verwendet. Ein eigener ausschließlich lesender Prüfworkflow kontrolliert dieselbe schon ausgelieferte Quelle direkt per HTTPS; keine erneute Bereitstellung oder Quelländerung dafür. Die zusätzlichen Papier-Hotfix-Fälle werden bei einem absichtlichen Rückfall auf die alte kompatible Fassung übersprungen; deren bestehende allgemeine öffentliche Abnahme bleibt erhalten.

## Abschließende direkte öffentliche Prüfung

Der ausschließlich lesende [Prüflauf 50081130597](https://github.com/StromschlagProductions/Stromscript/actions/runs/50081130597) ist **vollständig erfolgreich**. Die Infrastrukturkorrektur wurde ohne erneutes Deployment ausgeführt. Die öffentliche Anwendung blieb auf `7afb399`; spätere Branchcommits ändern ausschließlich Prüfinfrastruktur und Dokumentation.

- Direkter HTTPS-Aufruf: HTTP 200, erwartete Quelle und Einstieg, 33 Programmdateien integritätsgeprüft, tatsächliche produktive Drive-/Picker-Konfiguration bestätigt.
- Beide öffentlichen natürlichen Kalt-Neuladefälle bei 125/150 % bestanden: 59/61 noch unvollständige Zwischenbilder, **kein dunkles Papierbild**. Echte PNG-Papierpunkte RGB **255/255/255**, jeweils vor und nach der Aufnahme noch ausstehender Umbruch. Finale dunkle Blattzwischenräume, vollständiger Text, Schreiben und Undo erhalten.
- Öffentliches Schreiben/Speichern/Neuladen, Offline-Schreiben/Speichern/Neuladen und stabile Blockidentitäten bestanden; fünf vorhandene Story-Room-Modelle und Offline-Hilfe vorhanden. Beide PDF-Profile mit eingebetteten Schriften bestanden. Eine echte Google-Anmeldung beziehungsweise geräteübergreifende Synchronisation wurde mangels autorisierter echter Testsitzung **nicht nachgewiesen**.
- [Frühes tatsächliches öffentliches Bild, 125 %](paper-publication-shots/Papier-Start-public-125.png) und [fertige Seiten, 150 %](paper-publication-shots/Papier-Seiten-public-150.png); ausschließlich synthetischer Text. [Herkunft/Prüfsummen](paper-publication-shots/provenance.json), [öffentliche Messergebnisse](paper-publication-checks/public-evidence.json), [vollständiges Prüfartefakt](https://github.com/StromschlagProductions/Stromscript/actions/runs/50081130597/artifacts/17129316645).

## Ergänzende lokale Leistungsdaten und Grenzen

Die zusätzlichen lokalen Messungen werden einschließlich des negativen Ergebnisses aufbewahrt: korrigierte Fassung bei 125 % P95 89 ms, alle Grenzen bestanden; erster 150-%-Lauf P95 317 ms mit zwölf Budgetverletzungen; unveränderte vorherige öffentliche Fassung als 150-%-Kontrolle P95 66 ms, bestanden; erneute unveränderte korrigierte Fassung bei 150 % P95 99 ms, bestanden. Zwischen den letzten Läufen wurden weder Produktcode noch Protokoll oder Grenzen angepasst. Die Ursache der Sitzungsschwankung ist nicht abschließend belegt; das negative Ergebnis wird nicht als Messfehler verworfen. [Rohdaten und Budgetberichte](paper-publication-checks/local/) bleiben erhalten. Die lokale Buildkennung bezieht sich auf den synthetischen Vorabtest und ist kein Nachweis produktiver OAuth-Konfiguration. Maßgeblicher vollständiger Produktionslauf: ursprüngliche 432-Zeichen-Matrix, P95 30 ms, sämtliche unveränderten Grenzen bestanden.

Der Fix beseitigt die dunkle Zwischenfläche; er verspricht keine beschleunigte initiale Pagination und keine allgemeine Fehlerfreiheit. Native Schrift-, echte Drive-/Geräteabgleich- und sonstige Integrationsabnahmen bleiben getrennt.

## Rückweg und Versionswechsel

Die [unmittelbar vorherige öffentliche Anwendung](https://github.com/StromschlagProductions/Stromscript/actions/runs/50076758579/artifacts/17127766550) sowie der [geprüfte kompatible Rückweg](https://github.com/StromschlagProductions/Stromscript/actions/runs/50076758579/artifacts/17128124063) sind als 90-Tage-Artefakte gesichert. Kein main-Merge, kein GitHub-/Desktop-Release.

Für bereits geöffnete alte Sitzungen: nach dem Sichern einmal **alle STROMSCRIPT-Tabs schließen und neu öffnen**. Der wartende Service Worker verhindert absichtliche Unterbrechungen laufender Schreibarbeit. **Keine Browserdaten löschen.** Dies aktiviert einmalig die neue Version; Tabwechsel oder erzwungenes Neuladen sind kein dauerhafter Lösungsweg für den Papierfehler.
