> Historischer Nachweis zu PR #41. Der Folgeauftrag in [RESULT_STORY_ROOM_FIT.md](RESULT_STORY_ROOM_FIT.md) ersetzt die horizontale Scrolllösung und die starre Schriftgröße; die durchgehende Szenentabelle bleibt erhalten.

# Story Room – gemeinsame beschriftete Phasenleiste und wachsende Tabelle

Umsetzung auf `integration/navigation-current`, Basis `29969eaa84658a6a74280fde6611b649c779d34a` (gemeinsam ausgelieferter Navigations-/Logo-/Audit-/Speicherstand). PR #41 gegen denselben gemeinsamen Zweig. B22/I08 wird entsprechend dem neuen Anwenderauftrag präzisiert: keine separate Beschriftungslegende mit Miniaturband mehr.

## Änderung

Die vorhandenen Phasenbuttons sind jetzt die einzige Phasenleiste. Ihre unveränderten Prozentpositionen liegen weiterhin auf demselben Plot wie Minutenachse und Szenen. Aus der breitesten untrennbaren Wortgruppe je Segment und dessen Zeitanteil wird eine gemeinsame Mindestbreite berechnet. Bei Platzmangel scrollt der gesamte Plot gemeinsam horizontal. Alle Phasen behalten 14 px, dieselbe Höhe und zentrierten vollständigen Text mit Innenabstand. Zeilenwechsel erfolgen zwischen Wörtern. Die zusätzliche dünne Leiste und das unabhängige Beschriftungsraster sind entfernt. Ausgeschaltete Modelle geben die zusätzliche Mindestbreite wieder frei.

Der Tabellencontainer besitzt weder Höhenlimit noch eigenen vertikalen Overflow. Auch 80 beziehungsweise die bestehenden 101 Testszenen bleiben vollständig enthalten und über den Story-Room-Scroll erreichbar. Der vorhandene Tabellenkopf bleibt sticky; schmale Spalten umbrechen lesbar. Szenenauswahl, Doppelklick und expliziter Skriptsprung verwenden unverändert die vorhandenen stabilen Szenen-IDs.

Keine Änderungen an Modellen, Projektion, Laufzeitberechnung, Zuordnungen, Projektformat, Skriptschrift oder PDF-Regeln. Die Anpassungen liegen ausschließlich in der Story-Room-Darstellung und ihren gezielten Prüfungen. Die vorherige Prüfung absolut gleicher Pixelbreiten bei Modellwechsel wurde auf gleiche Anteile an der gemeinsamen Plotbreite umgestellt: Die gemeinsame Verbreiterung ist ausdrücklich Teil dieses Auftrags.

## Prüfung und Grenzen

Lokaler TypeScript-/Produktionsbuild bestanden. Alle Modelle (Save the Cat, zwölfteilige Heldenreise, Drei-Akt, Story Circle und eigenes/Mystery-Schema) auf 1600/900/420 px und UI 100/150/200 geprüft: vollständige Wörter, 14 px, gleiche Höhe, zentrierter Text und Abstand zu Markierungen. Eigener 100-Zeichen-Phasentitel in einem 1-Prozent-Segment zusätzlich geprüft. Gemeinsame Ausrichtung und gemeinsames horizontales Scrollen bei Skriptzoom 125/150 geprüft. Kurze und 80-zeilige Tabelle ohne inneren Scrollbereich sowie Auswahl und Szenensprung bestanden.

CI [50338079138](https://github.com/StromschlagProductions/Stromscript/actions/runs/50338079138) ist auf dem finalen Programmstand `025979203ec67672218e5eef91b6af3495860bff` vollständig grün: **22 Prüfungen in Chromium/WebKit**, anschließend **6 Prüfungen am gebauten Offline-Paket**. Enthalten sind die bestehenden Story-Room-Analyse-/Modellprojektionstests und die neue Darstellungsmatrix. Der letzte Übergabecommit ändert nur Dokumentation. Die Oberfläche verwendet denselben gemeinsamen Renderer in Browser und Tauri. Eine neue Windows-EXE-/OS-Aufnahme wurde hier nicht erzeugt; die Bilder sind echte Browseraufnahmen und werden nicht als Windowsbilder bezeichnet. Die gemeinsame Desktop-Schlussqualifikation bleibt beim Haupt-Codex; keine Veröffentlichung durch B.

## Integration

Fachcommit `172695b0`, gezielte Prüfungen `fd975afd`, Freigabe der Mindestbreite bei deaktiviertem Modell `02597920`. Als vollständiges PR-Delta übernehmen; keine alten B23/B24-/Logo-Commits erneut übernehmen. Mögliche Konfliktstellen sind ausschließlich `narrative-timeline/phase-labels.ts`, `view.ts`, `narrative.css` und `timeline/timeline.css`. Keine Modell-, Berechnungs- oder Speicheränderung übernehmen oder migrieren. Erhaltene Funktionen und der gemeinsame Produktstand werden durch diese Darstellungskorrektur nicht ersetzt.


## Echte Bildschirmaufnahmen

[Originalbilder und Herkunfts-/SHA256-Nachweis](https://github.com/StromschlagProductions/Stromscript/tree/f7dc54aa9bdf49887168c8a22dc30d719610a023/docs/story-room-display-evidence) sind getrennt vom kleinen Produktdelta gesichert. Ausschließlich synthetische Fixtures; unveränderte PNGs aus dem tatsächlichen Browserlauf. Die Phasenbilder zeigen Skriptzoom 150, UI 100; die Tests prüfen zusätzlich Skriptzoom 125 und UI 150/200. Die beiden horizontalen Ausschnitte ergeben gemeinsam alle zwölf vollständigen Namen, keine zweite Phasenleiste.

| Ansicht | Anfang | Ende |
| --- | --- | --- |
| Heldenreise, 1600 px | [Bild](https://github.com/StromschlagProductions/Stromscript/blob/f7dc54aa9bdf49887168c8a22dc30d719610a023/docs/story-room-display-evidence/Heldenreise-1600-UI100-chromium-Anfang.png) | [Bild](https://github.com/StromschlagProductions/Stromscript/blob/f7dc54aa9bdf49887168c8a22dc30d719610a023/docs/story-room-display-evidence/Heldenreise-1600-UI100-chromium-Ende.png) |
| Heldenreise, 420 px | [Bild](https://github.com/StromschlagProductions/Stromscript/blob/f7dc54aa9bdf49887168c8a22dc30d719610a023/docs/story-room-display-evidence/Heldenreise-420-UI100-chromium-Anfang.png) | [Bild](https://github.com/StromschlagProductions/Stromscript/blob/f7dc54aa9bdf49887168c8a22dc30d719610a023/docs/story-room-display-evidence/Heldenreise-420-UI100-chromium-Ende.png) |
| 80 Szenen, normaler Story-Room-Scroll | [Bild](https://github.com/StromschlagProductions/Stromscript/blob/f7dc54aa9bdf49887168c8a22dc30d719610a023/docs/story-room-display-evidence/Tabelle-80-Anfang.png) | [Bild](https://github.com/StromschlagProductions/Stromscript/blob/f7dc54aa9bdf49887168c8a22dc30d719610a023/docs/story-room-display-evidence/Tabelle-80-Ende.png) |

Die vollständigen Messprotokolle und alle weiteren UI-Skalen/Browseraufnahmen sind im CI-Artefakt `Story-Room-Display-Proof` desselben Laufs verfügbar. Keine Veröffentlichung oder Änderung an den laufenden gemeinsamen Downloads.
