# Weißes Papier beim Wiederherstellen nach Browser-Neuladen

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

Lokaler negativer Vorherlauf: beide Zoomfälle scheitern exakt an fehlender weißer Abdeckung. Danach derselbe natürliche Neuladeablauf bei 125/150 % bestanden, **keine dunklen Zwischenbilder**. Typprüfung und Produktionsbuild bestanden. Gebaute Browser-, Pixel-, Geometrie-/Tab- und Schreibprüfungen in CI folgen; Ergebnisse werden hier ergänzt.

`paper-reload.spec.ts` prüft den noch unvollständigen Anfangszustand explizit, erfasst in den Aufnahmen echte weiße Bildpunkte und kontrolliert danach dunkle reale Seitenzwischenräume, vollständigen Text, Schreiben und Undo. Beim bloßen Weiterschreiben darf kein erneuter Hintergrund-Zustandswechsel auftreten. `presentation-state.spec.ts` bleibt unverändert und prüft zusätzlich warmes Tabwechseln und begrenzte Darstellungsarbeit. Die Schreibgrenzen bei 125/150 % bleiben unverändert.

Der Produktcommit lässt sich unabhängig von den nativen Schrift-/Story-Room-Erweiterungen auf den Webstand übernehmen: Änderungen betreffen nur `web/src/page-presentation.ts`, die Startstelle von `web/src/pagination.ts` und eine eng begrenzte CSS-Regel in `web/src/style.css`. Die öffentlich betreute Webbereitstellung wird hier nicht umgeschaltet. Kein main-Merge, Release, keine Hosting-Suche und kein neuer Windows-Gesamtbuild für diesen Browserauftrag. Das vorige Windows-ZIP enthält diese neue Korrektur noch nicht. Bestehende offene Schrift-, Live-Drive- und PDF-/Löschleistungsabnahmen sind davon getrennt.
