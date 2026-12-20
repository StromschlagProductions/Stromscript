# I02 – Rechtschreib-Kontextmenü und Tastenkürzel

**Vollständig geliefert am 20.12.2026:** [Öffentliche Web-App/PWA](https://larseickstaedt.de/Stromscript/), tatsächlicher Programmcommit **`fea880db488b8765cc1636f812eef8e2084c7bb7`**. Im Produktzweig `feature/web-workplace-publication` integriert, veröffentlicht und direkt an der öffentlichen HTTPS-Fassung einschließlich installierter PWA nachgeprüft. [Maschinenlesbarer Abschlussnachweis](spelling-menu-evidence/public-delivery.json).

## Geliefertes Verhalten

Rechtsklick auf ein beanstandetes Wort zeigt die tatsächlichen Korrekturvorschläge ganz oben, je eine normale Menüzeile, ohne Überschrift oder Untermenü. Danach folgen sichtbare Linie, **Wort lernen · Alt+L**, **Einmal ignorieren**, sichtbare Linie und die erhaltenen Befehle ab Ausschneiden/Kopieren/Einfügen. Ohne Vorschläge entfallen erste Gruppe und führende Linie. Ein korrektes Wort erhält das normale Menü.

Die Aktionen verwenden das rechts angeklickte Wort, auch bei einer anderen bestehenden Auswahl. Asynchrone Antworten bleiben oben und prüfen Dokument, Revision und Wort. Schließen sowie Text-/Dokument-/Wörterbuchwechsel verwerfen das Kontextmenü. Fensterbegrenzung, kleine Fenster, Untermenüs, Pos1/Ende, Pfeiltasten, Escape und Fokus wurden geprüft. Die zusätzliche Bereinigung ist auf offene Kontextmenüs begrenzt; gewöhnliche Tastendrücke schließen keine unbeteiligten Hauptmenüs.

**Endgültige Tastenkürzel:** **Alt+L** lernt eine aktuelle Fundstelle im fokussierten bearbeitbaren Skripteditor. **Strg+M** wählt die nächste Fundstelle. Die alten Funktionstastenbelegungen sind entfernt. AltGr/Strg+Alt, zusätzliche Modifikatoren, IME/Composition und fremde Eingabefelder lösen keine Lernaktion aus. Erkannte gehaltene Kürzel werden konsumiert und wiederholen die Aktion nicht, auch nachdem das erste Lernen die Fundstelle entfernt hat. Menü, Touch und Hilfe bleiben erreichbar.

Keine neue Engine, keine Wörterbuchdatenänderung und keine Änderung an Speicherung/Synchronisierung, Skriptschrift, PDF-Geometrie, Solo/Mute oder `hoerspieltempo/1`. Ausschließlich Web/PWA; keine Windows-Builds oder -Releases.

## Integration und erhaltene parallele Arbeit

Ausgangspunkt war der tatsächlich aktuelle Produktstand `59c4f57`, einschließlich Seitenübersicht und einheitlicher Produktionsnavigation. Die fremde Selektorkorrektur `8843a8a` wurde regulär übernommen. [PR #51](https://github.com/StromschlagProductions/Stromscript/pull/51) integrierte die Menü-/Shortcutkorrektur mit `b252daf`.

Ein vor dem Deployment fehlgeschlagener Bestandsvergleich wurde gezielt korrigiert: WebKit meldet die native Auswahländerung nach Umschalt+Links separat. Der Erzählmodelltest wartete bisher nicht auf den tatsächlichen Ausgangszustand. Jetzt müssen sichtbare Auswahl und Editor exakt dieselben zwei Zeichen „ST“ sowie dieselben Anker-/Kopfpositionen haben. Die ursprüngliche strikte Gleichheit für Dokument, Auswahl und Scrollposition bleibt bestehen; nach Rückkehr wird zusätzlich die sichtbare Auswahl geprüft. Keine Anwendungscodeänderung und keine gelockerten Kriterien. Zehn lokale Chromium-Wiederholungen bestanden; die Veröffentlichung prüfte den Fall zunächst zehnmal je Engine und anschließend in der vollständigen Matrix.

Diese Prüfkorrektur `e36a762` wurde mit dem inzwischen vorliegenden fremden Seitenübersicht-Liefernachweis `9357565` normal zu **`fea880d`** zusammengeführt. Keine erzwungenen Pushes, kein Rücksetzen anderer Worktrees, keine Veröffentlichung des älteren `main`. Der vorangehende Produktlauf blieb erhalten; erst nach dessen erfolgreicher öffentlicher Abnahme begann der eigene Veröffentlichungsweg.

## Bestandene Prüfungen

| Nachweis | Tatsächliches Ergebnis |
| --- | --- |
| Lokale Menü-/Rechtschreibprüfung | 20 Chromium-Fälle; nach begrenzter Kontextbereinigung nochmals sieben betroffene Fälle. Zusätzliche Live-Fenstergrößenprüfung und zwei 800-Take-/PDF-Nummerierungsfälle bestanden. Gerenderte große und kleine Menüaufnahmen angesehen. |
| [Fokussierter PR-Lauf 50626781080](https://github.com/StromschlagProductions/Stromscript/actions/runs/50626781080) | 8 Bestandsregressionen, 40 Fach-/Protokollfälle, 2 Offline-Neustarts, 34 gebaute Abnahmefälle; Hunspell/Absatzcache, echte Projekt-/Fountain-/PDF-Ausgaben und 6.000 Fundstellen. Eingaben erhalten; maximal 56,5 ms bei unveränderter 200-ms-Grenze. |
| [Allgemeiner PR-Lauf 50626781101](https://github.com/StromschlagProductions/Stromscript/actions/runs/50626781101) | 749 Browserfälle bestanden, 143 bestehende bedingte Ausnahmen, null Fehler. Ressourcenfreigabe, mehrere große Dokumente, Spielzeitworker, Schreiben/Undo/Redo während PDF-Ausgabe bestanden. P95 bei 125 % / 150 %: 36 / 40 ms über jeweils 64 Zeichen. |
| [Tatsächliche Veröffentlichung 50637788496](https://github.com/StromschlagProductions/Stromscript/actions/runs/50637788496), Quelle `fea880d` | 20 Auswahl-Wiederholungen, vollständige Matrix 749 bestanden / 143 bedingte Ausnahmen / null Fehler; 4 gebaute Start-/Neuladefälle. Offline: Paket 6, Seitenübersicht 2, Navigation 14, Phasenband 6, Story-Forge/Planung 37 bestanden mit 5 bestehenden bedingten Ausnahmen. |
| Schreiben, Zoom und Rückweg | Vollständige Schreibmatrix: P95 **36 ms über 432 Zeichen**, Grenze 120 ms. Alle sechs angebotenen Zoomstufen bestanden: 125/150/100/200/50/75 %, P95 37/37/40/32/39/37 ms. Sämtliche ursprünglichen Einzelzeichen-, Stau-, Wartezeit-, Blockade- und Befehlsgrenzen erhalten. Vorherigen öffentlichen Stand gesichert; kompatibler Rückweg mit Integritätsprüfung und drei tatsächlichen Fällen bestanden. |
| Tatsächliche öffentliche HTTPS-Fassung | HTTP 200, Produktionsmodus, exakter Programmcommit und Einstieg `/Stromscript/assets/main-lcxIPmXt.js`; **83 Dateien** gegen ausgelieferte Integritätsliste geprüft. Produktive Drive-Konfiguration im Paket, keine Zugangsdaten protokolliert. Schreiben/Speichern/Neuladen lokal und offline, Ideen, stabile Block-IDs sowie eingebettete Originalschriften in beiden PDF-Profilen bestanden. |
| Öffentliche UI, Chromium und WebKit | **2 Papierfälle, 8 Menü-/Exportfälle, 2 Seitenübersicht-/Produktionsnavigationsfälle und 34 Rechtschreib-/Wörterbuch-/Offlinefälle**, null Fehler im vollständigen abschließenden öffentlichen Nachlauf. |

Vorqualifikation: [Fach-/Native-Nachweis](spelling-menu-evidence/prepublication.json), [allgemeine CI](spelling-menu-evidence/general-ci.json). Der PR prüfte den synthetischen Merge `39df412` auf Featurestand `d31ef0b`; danach wurden Hilfe und eine zusätzliche Fenstergrößenprüfung ergänzt. Die tatsächliche Veröffentlichung prüfte den integrierten Stand `fea880d` erneut vollständig.

## Echte Chrome-/PWA-Tasten und sichtbare öffentliche Menüs

An der **öffentlichen HTTPS-Adresse**, in **Google Chrome 158.0.8127.88**, Ubuntu 24.04/X11, wurden die Tasten mit `xdotool` tatsächlich nativ ausgelöst. Die PWA wurde über Chromes `PWA.install` / `PWA.launch` installiert und gestartet; tatsächlicher `display-mode: standalone` ist nachgewiesen. Kein `--app`-Fenster und keine Medienemulation werden als installierte PWA ausgegeben.

Im Browser und in dieser installierten PWA bleiben beim ungebundenen Strg+M-Vergleich Inhalt und Fokus erhalten. Strg+M wählt die nächste Fundstelle, Alt+L lernt genau einmal und aktualisiert beide Vorkommen. Gedrückthalten wurde mit X11-Auto-Repeat ausgeführt und anhand tatsächlicher `repeat: true`-Ereignisse geprüft. AltGr/Strg+Alt lernt nicht; Dokumenttext, IDs und Auszeichnungen bleiben durch die Wortaktionen identisch.

Die folgenden echten öffentlichen Menüaufnahmen wurden aus demselben erfolgreichen nativen Abnahmejob gespeichert und **tatsächlich angesehen**: Vorschläge zuerst ohne Überschrift, zwei sichtbare Linien, Lernen vor Ignorieren, danach die erhaltenen Befehle. Ausschließlich synthetische Wörter und Dokumente.

- [Öffentliches Chrome-Menü](spelling-menu-evidence/public-browser-menu.png)
- [Menü der tatsächlich installierten öffentlichen PWA](spelling-menu-evidence/public-pwa-menu.png)

## Rote Zwischenläufe und ihre Auswertung

Der erste eigene Veröffentlichungsversuch `50628313478` stoppte vor dem Deployment: 748 Browserfälle bestanden, 143 bedingte Ausnahmen, ein WebKit-Auswahlvergleich fehlgeschlagen. Dokument und Scrollposition waren identisch; die oben beschriebene Auswahl-Ausgangsprüfung beseitigt den veralteten Vergleich. Ein anschließend fehlender Schreibmessbericht war Folge dieses Matrixabbruchs und wurde nicht als erfolgreiche Messung ausgegeben.

Im tatsächlichen Veröffentlichungsrun `50637788496` blieben Build, Zoomprüfungen und Deployment erfolgreich. Der erste öffentliche Job hing nach dem Dateiabgleich im früher unbegrenzten Service-Worker-Bereitschaftswarten. Eine begrenzte getrennte Diagnose bestätigte zunächst alle 83 Dateien und denselben Stillstand; eine weitere isolierte öffentliche Diagnose zeigte aktivierten und steuernden Worker und bestand den vollständigen Basischeck. Die Ursache des zeitweiligen Bereitschafts-Stillstands ist nicht eindeutig belegt. Nur der öffentliche Job wurde beendet und erneut angefordert; die erfolgreichen vorherigen Ausführungen wurden wiederverwendet.

Im zweiten öffentlichen Versuch bestand die Basisprüfung; ein WebKit-Kaltstart stoppte an der vorhandenen Originalschrift-Sperre, während sieben weitere Menüfälle bestanden. Der identische öffentliche Fall bestand danach fünfmal in frischen instrumentierten WebKit-Kontexten: 20 originale Font-Ladevorgänge, ausschließlich HTTP 200, keine Font-/Netzfehler. Der erste Auslöser ist nicht abschließend belegt. Schriften, Ersatzschrift-Sperre und PDF-Geometrie wurden nicht verändert. Der **dritte vollständige öffentliche Versuch** besteht anschließend einschließlich aller UI-Fälle und der nativen installierten PWA; der kanonische Veröffentlichungslauf ist insgesamt erfolgreich.

Das unbegrenzte Warten im reinen Abnahmeskript `web/scripts/check-public.mjs` ist zusätzlich auf 60 Sekunden begrenzt und meldet Registrierungs-/Workerzustand und Seitenfehler. Aktive Registrierung und echte Steuerung bleiben erforderlich. Diese reine Prüfkorrektur wurde in `50645784472` separat am tatsächlichen Programm `fea880d` vollständig geprüft. Sie verändert kein ausgeliefertes Anwendungsmodul und erzwingt weder Aktivierung noch Neuladen oder Löschen von Browserdaten. Der Nachweisnachtrag veröffentlicht deshalb kein neues Programmpaket.

Frühere rote native Treiberläufe `50624168234` und `50625076620` wurden durch korrekten CDP-Besitzer und beobachtbare Zuordnung der tatsächlich gestarteten Standalone-PWA behoben. Sie werden nicht als grüne Gesamtläufe gezählt. Der spätere vollständige fokussierte Lauf und der endgültige öffentliche native Nachweis bestehen. [Einzelheiten zu den öffentlichen Startdiagnosen](spelling-menu-evidence/public-start-diagnostics.json).

## Konkrete Grenzen

Die native Tastaturabnahme gilt für die genannte Chrome-/Ubuntu-/X11-Kombination. Andere Betriebssysteme wurden nicht nativ geprüft. Die zeitweiligen ersten öffentlichen Worker-/Fontstart-Aussetzer sind oben dokumentiert; ihre ursprünglichen Ursachen werden nicht als nachgewiesen behoben ausgegeben. Der abschließende tatsächliche öffentliche Nachlauf ist vollständig erfolgreich.

Die bereits getrennt offenen echte Google-Konto-/Zweitgeräteprüfung und persönliche iPad-/Safari-Abnahme bleiben bestehen. Simulierte Drive-Protokollfälle, WebKit und Touch ersetzen diese persönlichen Geräte-/Kontoprüfungen nicht. Wörterbuch-/Speicher-/Synchronisierungslogik wurde in dieser Menü-Folgelieferung nicht verändert.
