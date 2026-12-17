# Öffentliche Übernahme der Papier-Startkorrektur

Der Anwender hat am 17.12.2026 nach dem abgeschlossenen Fix ausdrücklich **„veröffentlichen!“** angewiesen. Diese Freigabe ersetzt für diesen begrenzten Hotfix die bisherige Trennung von Umsetzung und öffentlicher Umschaltung. Kein Merge nach main und kein Desktop-/GitHub-Release beauftragt.

## Konkreter Veröffentlichungsumfang

Bisherige öffentliche Quelle `3b1950a57a0a9a23580d8cd290ed2f10381116fc`, veröffentlichter Branch zuletzt Nachweisstand `daa808fca376fc8f7a94933e021d18f8ee7fa6a0`. Anwendung beider Stände identisch. Auf diesem bestehenden, bereits für GitHub Pages freigegebenen Zweig wird ausschließlich der Produktfix aus [PR #24](https://github.com/StromschlagProductions/Stromscript/pull/24), Quelle `3b27572`, übernommen; lokaler Übernahmecommit `417e1f0`.

Produktdiff gegenüber dem bisherigen öffentlichen Anwendungscode: genau 14 ergänzte Zeilen in `web/src/page-presentation.ts`, `web/src/pagination.ts` und `web/src/style.css`. Die vorläufige Papierfläche ist ab dem ersten sichtbaren Text weiß, bis der erste vollständige Seitenplan übernimmt. Keine Änderung von Fonts, Zoom, Umbrüchen, PDF, Dokumentformat oder Drive. Insbesondere keine Übernahme der weiteren Windows-/Story-Room-/Prognoseentwicklung aus #20–#23 durch diesen Hotfix.

Der gemeinsame Fix besteht bereits im vollständig grünen Lauf [50072571726](https://github.com/StromschlagProductions/Stromscript/actions/runs/50072571726): gebaute Chromium-/WebKit-Neuladefälle bei 125/150 %, echte weiße Bildpunkte schon im noch nicht fertig umbrochenen Skript, Text/Undo und finale Seitengaps; vier Geometrie-/Tabwechselverträge; ursprüngliche Schreibgrenzen unverändert, P95 28/28 ms. Die konkrete öffentliche Basis wird vor Veröffentlichung zusätzlich gebaut und geprüft.

## Bestehender sicherer Ablauf

Der vorhandene Workflow `web-pages.yml` verwendet weiterhin ausschließlich die bestehende produktive Drive-/Picker-Konfiguration. Vollständige Browser-/Schreibprüfungen und kompatibler Rückweg bleiben erhalten. Ergänzt sind eine integritätsgeprüfte Kopie der vorherigen öffentlichen Programmdateien, die vier neuen gebauten Erststartfälle und nach tatsächlichem Deployment zwei entsprechende direkte HTTPS-Prüfungen mit exakter Quellkennung. Kein `publish_proof`, daher kein GitHub-Release.

Öffentliche URL bleibt https://larseickstaedt.de/Stromscript/. Projektablage, IndexedDB, Sicherungen und ausstehende Uploads werden nicht gelöscht. Der bestehende wartende Service Worker bleibt erhalten; offene Schreibsitzungen werden nicht zwangsweise übernommen. Der vorhandene Updatehinweis erklärt den einmaligen Versionswechsel nach Schließen aller STROMSCRIPT-Tabs. Dies ist kein dauernder Tab-/Neulade-Workaround für den behobenen Papierfehler.

Die Bereitstellung und öffentliche Prüfung laufen nach Abschluss der konkreten Vorbereitung. Tatsächlich veröffentlichter Quellstand, Lauf, öffentliche Kennung und Ergebnis werden nach erfolgreicher Umschaltung ergänzt. Private Skripte oder Zugangsdaten werden nicht als Prüfmaterial verwendet; der Eingabetest arbeitet nur in isolierten synthetischen Browserprofilen.
