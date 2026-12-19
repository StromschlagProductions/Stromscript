# Story Room: passende Zeitgrafik und transparente Porträts

PR #43, Kennungen B22 / I08, visuelle Porträteinbindung I03 und Vergleichsdaten I01. Grundlage ist `765e73d781b172ef22b80979a0a6bcb3e0914e07`, der gemeinsame Nachfolger des veröffentlichten `d137b010`. Die separate Ollama-/Assistenzentwicklung aus PR #40 ist nicht enthalten.

## Ergebnis

Genau ein beschriftetes Phasenband teilt seine unveränderten proportionalen Koordinaten mit Minutenachse und Szenenbalken. Die bisherige Mindestbreite und das innere Scrollen entfallen. Alle Felder verwenden dieselbe Schriftgröße und Höhe. Zuerst werden Wortumbrüche und kleinere Innenabstände genutzt, dann eine gemeinsame Schriftgröße zwischen 14 und 10 px. Reicht das nicht, stehen die vollständigen Titel innerhalb derselben Segmente senkrecht; dieser Ausweg wurde vom Anwender ausdrücklich für Platzmangel erlaubt. Es gibt keine zweite Legende und keine versteckten überstehenden Titel.

Die Achse endet exakt am Maximum aus tatsächlicher Schätzung und ausdrücklich gewählter Zielzeit. Runde Zwischenmarkierungen bleiben möglich; eine mit dem Endwert kollidierende Marke wird ausgelassen. Bei 121:26 bleibt 121:26 das sichtbare Ende. Ein überschrittenes Ziel verkürzt weder die Szenen noch die Achse; Zielzeit und geschätztes Szenenende erhalten getrennte Marken und eine direkte Textangabe. Die Modellreferenz richtet sich weiterhin nach der gewählten Zielzeit. Keine Obergrenze von 131 Minuten und keine Änderung der Laufzeitberechnung.

Die Szenentabelle wächst weiter mit allen Zeilen, ohne innere Höhenbegrenzung oder eigenen Scrollweg. Auswahl, Doppelklick und ausdrücklicher Szenensprung bleiben erhalten. Die Montage-Sicherheitskorrektur aus d137b010 bleibt erhalten: Komponenten dürfen vor dem Einhängen in einen gemeinsamen Plot erzeugt werden.

Beide Porträts stehen größer oberhalb der Grafik. Die verworfene CSS-Maske mit weißen Resten ist durch `assets/assistants/george-steven-transparent.png` mit echtem Alphakanal ersetzt. Nur das Bild verwendet 50 % Deckkraft; Namen und Bedienung bleiben voll deckend. Auf schmalen Fenstern wechseln die Porträts in eine eigene Kopfzeile. Das ursprüngliche WebP bleibt erhalten. Das private Photoshop-Gestaltungsbild wird nicht übernommen. Die Darstellung benötigt keine aktive Assistenzfunktion und kein Ollama.

Die vom Autor gemeldeten Handlungslaufzeiten stehen in [RUNTIME_COMPARISON_AUTHOR.md](RUNTIME_COMPARISON_AUTHOR.md). Keine Kalibrierung, kein pauschaler Faktor.

## Prüfung und echte Aufnahmen

Produktionsbuild einschließlich TypeScript erfolgreich. Browserlauf [50382652571](https://github.com/StromschlagProductions/Stromscript/actions/runs/50382652571): 42 Fälle in Chromium/WebKit erfolgreich; zusätzlich 6 Fälle im gebauten Offlinepaket erfolgreich. Lokal wurde der neue Aufnahmeweg zusätzlich mit drei erfolgreichen Fällen im Entwicklungsserver und drei im gebauten Offlinepaket geprüft. Die Offlineprüfung schaltet die Verbindung nach Übernahme durch den Service Worker ab.

Alle fünf vorhandenen Modelle, zwölf vollständige Heldenreise-Titel, breite/schmale Browserfenster mit 1600/900/420 px, Skriptzoom 125/150 sowie UI-Skalierung 100/125/150/200 sind abgedeckt. Messungen kontrollieren ganze Wörter, Zentrierung, gemeinsame Feldhöhe und Schriftgröße, passende Grafikbreite ohne inneres Scrollen sowie identische Ausrichtung von Phasen, Achse und Szenen. Kurze und 80-/100-zeilige Tabellen, Auswahl, Szenensprünge, Schreibauswahl, Undo und gespeicherte Modellpräferenzen sind geprüft. Zielzeit unter/über Materialende sowie Laufzeiten bis 300 Minuten sind abgedeckt.

Die folgenden PNGs sind unveränderte tatsächliche Browseraufnahmen mit ausschließlich synthetischen Inhalten. Für eine vollständige Aufnahme des Arbeitsbereichs wurde bei gleicher Breite ein ausreichend hohes Browserfenster verwendet; es wurden keine CSS-Regeln zur Aufnahme verändert. [Herkunft und SHA256](https://github.com/StromschlagProductions/Stromscript/blob/2fa60043806074cea319959658f6e92226a55a8d/docs/story-room-fit-evidence/provenance.json).

- [1600 px, 150 %](https://github.com/StromschlagProductions/Stromscript/blob/2fa60043806074cea319959658f6e92226a55a8d/docs/story-room-fit-evidence/Heldenreise-1600-z150-chromium.png)
- [900 px, 150 %](https://github.com/StromschlagProductions/Stromscript/blob/2fa60043806074cea319959658f6e92226a55a8d/docs/story-room-fit-evidence/Heldenreise-900-z150-chromium.png)
- [420 px, senkrechte Titel bei Platzmangel](https://github.com/StromschlagProductions/Stromscript/blob/2fa60043806074cea319959658f6e92226a55a8d/docs/story-room-fit-evidence/Heldenreise-420-z150-chromium.png)
- [Ganzes Material mit überschrittener Zielzeit](https://github.com/StromschlagProductions/Stromscript/blob/2fa60043806074cea319959658f6e92226a55a8d/docs/story-room-fit-evidence/Zielzeit-ueberschritten-chromium.png)

Echte Windows-Anwendung (Tauri/WebView2), derselbe Lauf: **11 Fälle erfolgreich**. Die neu gebaute `stromscript-desktop.exe` wurde tatsächlich gestartet; Größenänderungen betreffen das eigene native Fenster, nicht bloß eine emulierte Browserfläche. 1600/900 px Clientbreite, Skriptzoom 125/150, alle Modelle und UI-Skalierung 100/125/150/200 sowie Szenensprünge sind abgedeckt. Die 20 neuen Messdatensätze bestätigen die gemeinsame Ausrichtung aller drei Spuren. Unveränderte OS-Aufnahmen: [1600 px](https://github.com/StromschlagProductions/Stromscript/blob/417d23da1fc27037cf2061dddcbc9ec60c329ec5/docs/story-room-fit-evidence/Windows-Heldenreise-1600-z150-chromium-OS.png), [900 px](https://github.com/StromschlagProductions/Stromscript/blob/417d23da1fc27037cf2061dddcbc9ec60c329ec5/docs/story-room-fit-evidence/Windows-Heldenreise-900-z150-chromium-OS.png), [Herkunft/SHA256](https://github.com/StromschlagProductions/Stromscript/blob/417d23da1fc27037cf2061dddcbc9ec60c329ec5/docs/story-room-fit-evidence/windows-provenance.json). Das ist eine gezielte Darstellungsprüfung des gemeinsamen Produkts, keine neue allgemeine Schreib-/PDF-/GPU-Qualifikation und keine öffentliche Windowslieferung.

## Übernahme durch den Haupt-Codex

Das vollständige Delta von `fix/story-room-fit-exact-axis` gegen `integration/story-room-display-current` übernehmen. Keine älteren Menü-/Navigationscommits und keine PR-40-Dateien erneut übernehmen. Produktcommit: `b8cdd3b4c89f926304f349b3cc9ab98aeeecd343`; Folgecommits betreffen die Prüfansteuerung und echte Aufnahmen. Das Produkt bleibt dabei objektgleich.

Berührt werden ausschließlich die Timeline-Darstellung, Beschriftungsanpassung, das lokale Porträtasset und ihre gezielten Prüfungen/Dokumentation. Keine Änderungen an Skriptschrift, PDF-Layout, Manuskriptformat, Rollen-/Szenenidentitäten, Prognosemodell oder Speicherwegen; keine Datenmigration. Die aktuelle Menüumstellung und B23/B24 bleiben erhalten. Kritische Konfliktstellen bei späteren gemeinsamen Änderungen sind `timeline/view.ts`, `timeline/timeline.css`, `narrative-timeline/phase-labels.ts` und `story-assistants.ts`.

Prüfworkflow `.github/workflows/story-room-fit.yml` liefert Browser-/Offline- und echte Windows-WebView2-Nachweise als GitHub-Aktionsartefakte. Er veröffentlicht weder Webfassung noch Windows-Download. Zusammenführung und gemeinsame Veröffentlichung erfolgen durch den Haupt-Codex.
