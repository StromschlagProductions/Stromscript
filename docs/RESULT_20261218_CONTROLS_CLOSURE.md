# Abschluss des Langskript-Bedienfalls · 18.12.2026

Bezug: B20, `controls064-long.spec.ts`, [aktualisierter Hauptauftrag 949c61b](https://github.com/StromschlagProductions/Stromscript/blob/949c61b76689472d95975649b97903dd9019e7d4/docs/AUFTRAG_20261217_HAUPTCODEX.md). Endgültiger Code-/Teststand der Korrektur: `772aa2580cc01d0159f4543b0a8db49dd58b10d7`. Keine Änderung des ausgelieferten Programms `b995f90f18c0501fddbfafcbd14516e8a39841d2`.

## Befund und tatsächliche Ursache

Der spätere [PR-Lauf 50167471919](https://github.com/StromschlagProductions/Stromscript/actions/runs/50167471919) war rot: 564 Browserfälle bestanden, 132 bedingt ausgenommen, derselbe Langskriptfall in Chromium und WebKit vor dem Mausklick an `point === null` gescheitert. Die Veröffentlichung und ihre frühere Qualifikation waren davon getrennt erfolgreich; der rote Lauf wird nicht nachträglich als bestanden ausgegeben.

Der unveränderte Originalfall wurde mit derselben regulären synthetischen Drive-Konfiguration und `writingFixture(16)` in [50222879457](https://github.com/StromschlagProductions/Stromscript/actions/runs/50222879457) und [50223350564](https://github.com/StromschlagProductions/Stromscript/actions/runs/50223350564) jeweils dreimal pro Engine an genau dieser Stelle reproduziert. Ein lokaler Durchgang konnte dagegen vollständig bestehen: Der Bildzeitpunkt erklärt das wechselnde Ergebnis.

Die lesende Frameprobe zeigt in beiden Engines denselben Aufrufweg: Zoomauswahl aktiviert den semantischen Textanker; `p.scrollIntoViewIfNeeded()` verschiebt den Hauptviewport ausschließlich programmgesteuert. Dessen Scrollereignis erreicht `ZoomAnchor.changed()` und `restore()` sowie die folgende RAF-Korrektur. Es gab noch kein Mausrad-/Pointer-/Tastaturereignis im Skript, das die bisherige Leseposition bewusst ablöst. Der Anker stellt deshalb seine bisherige Textstelle wieder her. Dieses Verhalten schützt gerade vor verspäteten Layout-/Fontantworten und wird erhalten.

| Originalansteuerung, Classic 125 % | Chromium | WebKit |
| --- | ---: | ---: |
| `main.scrollTop` vorher | 0 | 0 |
| unmittelbar nach DOM-Scroll | 212962 | 212963 |
| folgendes Bild und weitere sieben Bilder | 0 | 0 |
| Zielabsatz danach, Oberkante in CSS-Pixeln | 212903,20 | 212903,20 |
| geeignete sichtbare Textzeile danach | keine | keine |

Pagination war durchgehend `ready`, Fontstatus `loaded`, der Anker aktiv und die Dokumentfassung unverändert. Tatsächliche Absatz- und Zeichenrechtecke wurden gelesen, nicht aus Editor-Koordinaten als angebliche Sichtbarkeit abgeleitet. Unmittelbar nach dem DOM-Scroll existierte kurz ein geeignetes Textrechteck; nach der Wiederherstellung nicht mehr. Es fehlt also kein Text und keine Schriftdatei.

## Begrenzte Testkorrektur

`helpers/author-scroll.ts` navigiert mit tatsächlichen Playwright-Mausradereignissen zum Ziel. Ein Treffer muss eine sichtbare, nicht verdeckte originale Textzeile sein; generierte Take-/Fortsetzungslabels sind ausgeschlossen. Horizontaler und vertikaler Viewport werden berücksichtigt, `elementFromPoint()` prüft das tatsächliche Ziel. Anschließend erfolgen der reale Mausklick und eine zusätzliche Prüfung auf Editorfokus und die richtige Absatz-ID. Keine Editor-API setzt die Auswahl.

Die erste getrennte WebKit-Mausradprobe deckte zusätzlich einen Fehler in dieser neuen Prüfansteuerung auf: `mouse.wheel()` bestätigt den Versand, nicht das Ende der Browserbewegung. Zwei RAF-Bilder waren dort nicht ausreichend. Bei bereits freigegebenem Anker bewegte sich `scrollTop` nach dem vorschnell erfassten Punkt noch von 212622 auf 215421. Deshalb beobachtet der Helfer nun die wirklich erfolgte Scrollbewegung und drei unveränderte Folgeframes, bevor er den nächsten Schritt oder den Klickpunkt bestimmt. Er ändert weder Scrollpositionen direkt noch Produkteinstellungen. Die unabhängige Probe prüft außerdem acht weitere unveränderte Bilder, vertrauenswürdige Browserereignisse, Zielklick, Schreiben und Undo/Redo.

Sämtliche bisherigen Seiten-, Abstand-, Text-, Cursor-, Fokus- und exakten Undo-/Redo-Anforderungen bleiben erhalten: beide Profile, mindestens 200 Seiten und 125/150/200 %. Das 180-Sekunden-Budget, sämtliche Geometrietoleranzen und `ci/performance/budgets.json` bleiben unverändert. Keine Null-Akzeptanz, kein Skip, kein künstliches Freigabesignal und keine Abschaltung oder Zeitbegrenzung des Produkt-Zoomankers.

## Zusätzlich im ersten vollständigen Lauf: Bewegungsrecorder

Der erste vollständige Abschlusslauf [50224472476](https://github.com/StromschlagProductions/Stromscript/actions/runs/50224472476) auf `c27d105` lieferte **566 bestandene Browserfälle, 132 unveränderte bedingte Ausnahmen**, bestandene Originalfont-, Ressourcen- und PDF-Parallelprüfungen sowie die drei bestandenen Windows-/Latenzjobs. Er war trotzdem **rot**: Der zusätzliche frühe WebKit-Navigationslauf bei 125 % erfasste nur sieben verschiedene RAF-Positionen, gefordert bleiben mehr als acht. Die große Suite und die folgenden Diagnosen laufen in `pr-checks.yml` auch nach einem fehlgeschlagenen Vorschritt weiter (`!cancelled()`); ihr Bestehen allein ist deshalb keine grüne Jobkonklusion. Die abschließende Auswertung berücksichtigt sämtliche Pflichtschritte und alle vier Jobs. Der eigentliche Kaltpaginationstest war bestanden.

Die alte Prüfroutine plante den ersten RAF und betätigte den Umschalter noch im selben JavaScript-Aufruf. Ihre ersten tatsächlich aufgezeichneten Postlayout-Positionen waren 75, 35, 23, 11, 4, 1, 0 px; die sichtbare Ausgangslage bei 252 px fehlte. Die spätere Ausführung desselben Tests innerhalb der großen Suite bestand. Eine fehlende Anfangsaufzeichnung ist kein vollständiger Nachweis einer ruckelnden Bewegung.

`brand-navigation.spec.ts` richtet den passiven RAF-/ResizeObserver-Recorder nun vor der ersten Betätigung ein und erfasst die tatsächliche Ausgangslage in einem Browserframe. Anschließend erfolgen zwei echte, als vertrauenswürdig geprüfte Klicks. Der Recorder bleibt über beide Richtungen aktiv; tatsächliche RAF-Positionen und die bereits bestehenden Postlayout-Geometrien werden gemeinsam gespeichert. Zusätzlich muss die erste RAF-Position jeder Richtung exakt der beobachteten Ausgangslage entsprechen. Keine vorherige Probeanimation, keine erzeugten Zwischenpositionen und keine Änderung der Anwendung oder ihrer Animationsdauer. Die bisherige Mindestzahl **mehr als acht**, sämtliche Zentrierungs-, Blattgrößen-, Scroll-, Dokument-, Undo-/Auswahl-, Analyse- und Speicheranforderungen bleiben erhalten. Auch die bisherigen 550/80/90-ms-Nachbeobachtungen und der Testtimeout bleiben unverändert.

Der erneute frühe WebKit-Lauf auf `772aa25` besteht mit vier bestehenden Fällen × fünf Wiederholungen: **20 bestanden**, ohne Ausnahmen. In allen 28 zusätzlich aufgezeichneten Bewegungsrichtungen der kalten Wiederholungen und der bestehenden Verträge sind 11 bis 29 verschiedene echte RAF-Positionen vorhanden, gefordert bleiben mehr als acht; die Ausgangslage und vertrauenswürdige Klicks sind zusätzliche Anforderungen. Der erste vollständige rote Lauf wird trotz dieses Nachweises nicht nachträglich als grün ausgewiesen.

## Prüfungen

| Prüfung | Ergebnis |
| --- | --- |
| Unabhängige alte/neue Scrollprobe, Chromium und WebKit | bestanden; alte Wiederherstellung weiterhin sichtbar, realer Bedienweg in beiden Engines stabil und bearbeitbar |
| Vollständiger Langskriptfall, beide Profile und 125/150/200 % | je drei Durchgänge pro Engine, **6 bestanden** |
| Kalte WebKit-Navigation und Pagination | **20 bestanden**, vier bestehende Fälle jeweils fünfmal, keine Ausnahmen |
| Bestehende `zoom-anchor`, `controls064`, `brand-navigation`, `undo063` | **50 bestanden**, keine Ausnahmen |
| PR-Schreiblatenz, 224 Seiten, 125/150 % | beide bestanden; P95 **40/29 ms** über jeweils 64 Zeichen, sämtliche ursprünglichen Einzelgrenzen eingehalten |
| Vorgeschriebener PR-Windowsjob, Qt 6.8.3 | **51 Tests**, anschließend sechs vorhandene Latenzfälle bestanden; P95 41 ms über 48 Zeichen; kein neuer Tauri-/GDI-Produktversuch |
| Gesamte PR-Browserprüfung und weitere Abschlussverträge | **566 bestanden, 132 unverändert bedingt ausgenommen**; gebautes Offlinepaket, frühe WebKit-Navigation, sichtbare Originalfonts, echte UI-Aufnahmen, Ressourcenlauf und Schreiben/Undo während PDF bestanden. **Alle vier PR-Jobs erfolgreich.** |

[Erster gezielter erfolgreicher Lauf 50223744527 auf c27d105](https://github.com/StromschlagProductions/Stromscript/actions/runs/50223744527). [Erneuter gezielter Lauf 50228172266 auf 772aa25: 76 bestanden](https://github.com/StromschlagProductions/Stromscript/actions/runs/50228172266). [Endgültige vollständige PR-Matrix 50228593907](https://github.com/StromschlagProductions/Stromscript/actions/runs/50228593907). Die beiden endgültigen Läufe prüfen den eingefrorenen Code-/Teststand `772aa25`. Währenddessen wurden Code und Prüfanforderungen nicht mehr geändert; spätere Nachträge ergänzen ausschließlich diese Ergebnisdokumentation.

Mit dem realen Bedienweg haben beide Engines `scrollTop = 212397`, Absatzoberkante 506,20 px und eine sichtbare Textzeile bei 516,20 px. Alle acht Folgeframes bleiben unverändert, der Zoomanker ist durch das tatsächliche Navigationsereignis freigegeben. Der Zielklick trifft die richtige Absatz-ID; Eingabe und exaktes Undo/Redo bestehen. Die Zoom-Verträge mit absichtlich verspäteten Font-/Layoutantworten bestehen weiterhin.

Die erste neu geschriebene Diagnose verwendete irrtümlich Playwrights 5-Sekunden-Standard für Pagination; dieser reine Aufbaufehler in 50222618851 wurde auf die schon im Originalfall vorhandene 60-Sekunden-Bereitschaftsanforderung angeglichen. Der Originalfall und sein 180-Sekunden-Budget wurden dafür nicht geändert. Die roten Vorläufe mit der noch nicht korrekt abgewarteten WebKit-Mausradbewegung sind oben ausdrücklich dokumentiert.

## Unveränderte Lieferung und Grenzen

Die Produktverzeichnisse und Ressourcen einschließlich `web/src`, `web/public`, Originalschriften, `shared`, `desktop-tauri`, Markenassets, Buildkonfiguration und Offline-Skript sind gegenüber `b995f90f` objektgleich. Alle übrigen Änderungen seit der Veröffentlichung betreffen Prüf-/Publikationswerkzeuge oder Dokumentation. Die identischen Git-Objekte und Messwerte sind in [evidence.json](controls-closure/evidence.json) dokumentiert. Die Windows-ZIP bleibt 6735315 Byte groß, SHA256 `4c12175d12a82fa3480b481625be1a1caf54ce19a6585e651abe5de411513410`; der aktuelle GitHub-Release bestätigt denselben Asset-Hash. Keine erneute Veröffentlichung und kein Austausch von Release-Dateien oder Tags; die bestehenden Auslieferpakete bleiben erhalten.

Die gültigen Paket-, unabhängigen PDF-, Windows-Start- und öffentlichen Veröffentlichungsnachweise im [Gesamtbericht](RESULT_20261217_GESAMT.md) werden wegen dieser nachgewiesenen Produktgleichheit weiterverwendet. Der individuelle B08-Schärfebefund bleibt mangels gleichartiger Reproduktion offen; diese Scrollprüfung beweist keine universelle Schärfekorrektur. B23/B24, A4-/Millimeterfragen, Dual Dialog und Ollama bleiben gesonderte Folgearbeiten. A und B wurden nicht erneut beauftragt. Kein Merge nach main.
