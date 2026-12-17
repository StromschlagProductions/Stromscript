# Weißes Papier beim Wiederherstellen nach Browser-Neuladen

**Nachträgliche ausdrückliche Veröffentlichungsfreigabe umgesetzt:** Der kleine Produktfix ist seit 17.12.2026 öffentlich unter https://larseickstaedt.de/Stromscript/ als Programmstand `7afb39951ec8c1aa0e560aab7e7bf19d88b7180d` verfügbar. [Abschließender Veröffentlichungsbericht](https://github.com/StromschlagProductions/Stromscript/blob/b9e54aa/docs/PAPER_WEB_PUBLICATION.md), [erfolgreiche direkte öffentliche Prüfung](https://github.com/StromschlagProductions/Stromscript/actions/runs/50081130597). Nur die 14 Produktzeilen auf die bestehende öffentliche Basis übernommen; keine Veröffentlichung der übrigen Windows-/Story-Room-/Prognoseentwicklung.

Aktueller gemeinsamer Anschluss auf `fix/paper-reload-white`, Basis Gesamtstand `3fbf9db` aus PR #23 (Produktquellen identisch mit Windowsprogramm `0363e40`). Neue Nutzerbeobachtung: Nach Browser-Neuladen steht der schon sichtbare schwarze/farbige Skripttext mehrere Sekunden auf dunklem Hintergrund. Das private Nutzerbild und sein Skript wurden nicht in Repository, Tests oder Aufnahmen übernommen.

## Reproduktion und Ursache

Eine regulär importierte synthetische 224-Seiten-Datei speichern, bei 125/150 % bis ans Ende gehen, schreiben und nach bestätigter lokaler Speicherung neu laden. Der neue Test zeichnet **ab Erstaktivierung vor dem ersten abgeschlossenen Umbruch** jeden sichtbaren RAF-Zustand auf. Kein vorheriger Tabwechsel und keine künstliche Verzögerung oder ersetzte Analyse.

Am unveränderten Ausgangsstand: 125 % **166 fehlerhafte Zwischenbilder**, Text auf durchsichtigem Papier, von 1,012 bis 4,224 Sekunden nach Navigation; 150 % **130 fehlerhafte Zwischenbilder**, von 0,625 bis 3,002 Sekunden. Die einzelne anfängliche Papierseite deckt eine wiederhergestellte tiefe Scrollposition nicht ab. Beim Erststart beziehungsweise einer neu angelegten Editor-State-Instanz stellt `bootstrap()` zwar synchron eine einzelne vorläufige Seite bereit. Das genügt für tiefe wiederhergestellte Scrollpositionen unterhalb dieser ersten Seite nicht. Die Standardregel macht `#paper` transparent, bis echte `.page-surface`-Flächen vollständig erzeugt sind. Das ergibt genau dunklen Hintergrund hinter vorhandenem Text.

## Begrenzte Korrektur

Produktcommit **`3b27572e3754a90104d934e968ca723c60ec06ce`**, ausschließlich drei gemeinsame Dateien:

- `PagePresenter.prepare()` kennzeichnet einen noch nicht vollständig dargestellten Dokumentstart synchron. Bootstrap erhält dieselbe Kennzeichnung; Schließen/Leeren entfernt sie.
- `pagination.schedule()` sichert diesen Anfangszustand auch direkt vor einer angesetzten Messung ab, solange noch kein vollständiger Plan vorliegt.
- Genau während dieses Anfangszustands erhält die gesamte bereits sichtbare Papierfläche weiß `#fff`. Das erste reale vollständige Seitenlayout ersetzt sie atomar; danach bleibt der Hintergrund zwischen den echten Seiten wie bisher transparent/dunkel.

Keine Schrift-, Größen-, Zoom-, Umbruch-, Druck-/PDF- oder Compositingänderung; keine neue Wartezeit, kein Ausblenden des Textes, keine zusätzliche Analyse, kein documentweiter Cache. Normales Schreiben mit vorhandenem Seitenplan schaltet diesen Anfangszustand nicht erneut ein. Die Korrektur behauptet **keine Beschleunigung der initialen Pagination**: Sie behebt deren unlesbaren Zwischenzustand, statt Text bis zur Fertigstellung zurückzuhalten.

## Nachweise und Übergabe

Lokaler negativer Vorherlauf: beide Zoomfälle scheitern exakt an fehlender weißer Abdeckung. Danach derselbe natürliche Neuladeablauf bei 125/150 % bestanden, **keine dunklen Zwischenbilder**. Typprüfung und Produktionsbuild bestanden. [Abschließender Lauf 50072571726](https://github.com/StromschlagProductions/Stromscript/actions/runs/50072571726) **vollständig grün**, gebauter Prüfstand `5cc2638` (Produktquellen gegenüber `3b27572` unverändert):

- Vier natürliche Erststart-/Pixel-/Text-/Undo-Fälle im gebauten Chromium und WebKit, je 125/150 %, bestanden. Unfertige Startbilder: Chromium 35/40, WebKit 149/147; **kein dunkles Text-Zwischenbild**. In allen vier echten PNG-Aufnahmen liegt der kontrollierte Papierpunkt bei RGB **255/255/255**, während der Umbruch vor und nach der Aufnahme noch ausstand.
- Vier bestehende Geometrie-/Aktivierungsfälle bestanden, einschließlich warmer Tabwechsel ohne erneute dokumentweite Absatzmessung und ohne Änderung der finalen Seitengeometrie.
- Die vier langen Schreibfälle je 125/150 % halten sämtliche ursprünglichen Grenzen ein; P95 **28/28 ms**, Grenze unverändert 120 ms. Keine Lockerung von Verzögerungs-, Blockade-, Stau- oder Befehlsgrenzen.

Der erste CI-Lauf 50071696074 war bei beiden Chromium-Pixeltests negativ, obwohl die tatsächlichen Bilder bereits weißes Papier zeigen. Die Probe verwendete alte RAF-Koordinaten, bevor die anfängliche Zentrierung den Papierkasten verschob. Dieser Testaufbau wurde korrigiert: Der echte Bildpunkt liegt nun im gemeinsamen Innenbereich der unmittelbar vor und nach der Aufnahme gemessenen Blattpositionen. Die ursprüngliche Weiß-Behauptung, alle RAF-Prüfungen und alle Leistungsgrenzen bleiben unverändert. WebKit, Geometrie und Leistung bestanden schon im ersten Lauf. Der zusätzlich separat geprüfte **unveränderte gebaute Ausgangsstand** liefert am geometrisch korrekt bestimmten Papierpunkt RGB **21/25/30** und die erwartete negative Pixelprüfung. Die Anwendungskorrektur wird somit durch eine tatsächlich scheiternde Vorherprobe und passende echte Aufnahmen gestützt.

`paper-reload.spec.ts` prüft den noch unvollständigen Anfangszustand explizit, erfasst in den Aufnahmen echte weiße Bildpunkte und kontrolliert danach dunkle reale Seitenzwischenräume, vollständigen Text, Schreiben und Undo. Beim bloßen Weiterschreiben darf kein erneuter Hintergrund-Zustandswechsel auftreten. `presentation-state.spec.ts` bleibt unverändert und prüft zusätzlich warmes Tabwechseln und begrenzte Darstellungsarbeit. Die Schreibgrenzen bei 125/150 % bleiben unverändert.

Der Produktcommit lässt sich unabhängig von den nativen Schrift-/Story-Room-Erweiterungen auf den Webstand übernehmen: Änderungen betreffen nur `web/src/page-presentation.ts`, die Startstelle von `web/src/pagination.ts` und eine eng begrenzte CSS-Regel in `web/src/style.css`. Dieser gemeinsame Fixzweig selbst schaltet keine Bereitstellung um; die anschließend ausdrücklich freigegebene separate Webübernahme ist oben dokumentiert. Kein main-Merge, Release, keine Hosting-Suche und kein neuer Windows-Gesamtbuild für diesen Browserauftrag. Das vorige Windows-ZIP enthält diese neue Korrektur noch nicht. Bestehende offene Schrift-, Live-Drive- und PDF-/Löschleistungsabnahmen sind davon getrennt.

## Echte Vorher-/Nachher-Aufnahmen

| Zustand | Aufnahme |
| --- | --- |
| Unveränderter Ausgangsstand, 125 %, Text sichtbar und erster Umbruch noch ausstehend | [Vorher: dunkles Papier](paper-reload-media/Vorher-Start-125.png) |
| Korrigierter gebauter Stand, gleicher natürlicher Neuladeablauf bei 125 % | [Nachher: weiß ab Erstaktivierung](paper-reload-media/Nachher-Start-125.png) |
| Fertige 224-Seiten-Geometrie bei 150 %, normale dunkle Seitenzwischenräume erhalten | [Nachher: fertige Seiten](paper-reload-media/Nachher-Seiten-150.png) |

Die beginnende Navigationsbewegung ist in frühen Aufnahmen ebenfalls sichtbar; sie ist kein neuer Gestaltungsstand. [Medienherkunft/Prüfsummen](paper-reload-checks/media-provenance.json), [Vorhermessung](paper-reload-checks/before.json), [vollständige Zusammenfassung der CI-Frame-/Pixelwerte und ursprünglichen Budgetauswertung](paper-reload-checks/ci-result.json).

**Öffentliche Webversion inzwischen ausdrücklich freigegeben und aktualisiert:** Produktfix `3b27572` separat auf die vorherige öffentliche Basis übernommen und als `7afb399` ausgeliefert; 125/150 % direkt per HTTPS ohne dunkle Anfangsbilder geprüft. Der zuvor dokumentierte `git apply --check` gegen Webstand `ef4f9d9` war lediglich die frühere Übernahmevorbereitung. Der Folge-[PR #24](https://github.com/StromschlagProductions/Stromscript/pull/24) enthält den nachvollziehbaren gemeinsamen Fix und die Prüfungen.
