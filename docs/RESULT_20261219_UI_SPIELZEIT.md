# Ergebnis 19.12.2026 – Oberflächen-Grundgrößen, „Infos“, grüne Pfeile und Hörspieltempo

Ausgangsstand: gemeinsamer Programmstand `e1b24a13` mit PR #45 auf `integration/story-forge-current` (`99ec218`).
Arbeitsbranch: `release/ui-runtime-20261219`. PR #40 (Ollama) und neue Ideenpool- oder Zeitleistenplanung bleiben draußen.

## Commits

| Commit | Inhalt |
| --- | --- |
| `496cb31` | Oberfläche: Grundgrößen, Statuswähler „Infos“, beide Leistenpfeile dauerhaft grün und kräftiger |
| `04fc19a` | Spielzeit: Ebene `hoerspieltempo/1`; Geschichte endet bei THE END |
| `37e0af0` | Release-Hinweise |
| `75fd443`, `4e21056`, `09ea9c0` | Prüfungen: neue Oberflächenprüfung, Vorqualifikation, angepasste Erwartungswerte |

## Schriftgrößen – vorher und nachher (100 % Oberflächenskalierung, berechnete Werte)

Alle Werte multiplizieren weiterhin mit der gemeinsamen Oberflächenskalierung (`--ui-scale`). Es gibt keine Einzelregler.

| Bereich | Vorher | Nachher | Ziel |
| --- | --- | --- | --- |
| Textmenüleiste „Datei, Bearbeiten, Ansicht, Werkzeuge“ | 16 px | 14 px | ~85 % (13,6) |
| Geöffnete Menüeinträge | 16 px | 16 px | unverändert |
| Statusbereich unten rechts | 14 px | 13 px | ~90 % (12,6) |
| Statuswähler „Infos“ | 14 px | 13 px | ~90 % |
| Optionen im Statuswähler | 16 px | 14 px | ~90 % (14,4) |
| Linke Hauptnavigation | 16 px | 16 px | 100 % |
| Gedanken im rechten Ideenpool (auch beim Bearbeiten) | 14 px | 15 px | ~110 % (15,4) |
| Hilfe der Zeitleiste – Absatz / Überschrift | 15 / 17 px fest | 17 / 19 px × Skalierung | ~110 %, jetzt an die Skalierung gebunden |
| Szenenbeschriftung in den farbigen Balken | 14 px | 13 px | ~90 % (12,6) |
| Phasentitel, „Orientierung“, Minutenachse, Tabelle | unverändert | unverändert | nicht betroffen |

Gemessen bei 90 %: Hilfe 15,3 / 17,1 px. Bei 125 %: 21,25 / 23,75 px.
Abstände in der Hilfe laufen in `em` mit, der Unterschied zwischen Überschrift und Absatz bleibt.
Die Skriptschrift (Originalschriften, 12 pt, Profile, Umbruch, PDF, Druck, Skriptzoom) ist nicht berührt.

## „Anzeige“ heißt jetzt „Infos“

- Der Statuswähler heißt sichtbar „Infos“.
- Tooltip: „Infos im Statusbereich auswählen“.
- Zugängliche Beschriftung: „Infos im Statusbereich“, Statusbereich insgesamt „Speicherstatus und Infos“.
- Optionen und gespeicherte Auswahl (`stromscript-status-display`) bleiben gleich. Es gab kein globales Ersetzen.

## Pfeile

- Beide Leistenpfeile sind dauerhaft im vorhandenen Grün (`#77c4a2`) und haben Schriftgewicht 700. Der linke bleibt auch eingeklappt grün.
- Es gibt keinen Schatten, kein Leuchten und keinen Hintergrund.
- Position, Klickfläche, Umschalten, Tastatur und Fokus sind unverändert.

## Spielzeit – was sich an der Berechnung geändert hat

**Vorher:** Der Statusbereich und die Zeitleiste zeigten direkt das Ergebnis des Kernmodells `runtime-analysis/1`. Dort wurde jede Zeile mit festen Sekundenwerten pro Wort und Zeichen bewertet, dazu kamen Pausen nach Satzzeichen und Szenenübergänge mit Spannen.

**Jetzt:** Auf dieses unveränderte Kernergebnis setzt eine eigene, versionierte Ebene `hoerspieltempo/1` auf (`shared/runtime-analysis/tempo.js`).

- **Dauer einer Szene:** gesprochene Wörter × 60 / 122. Dazu kommen ausdrücklich ins Skript geschriebene, nacheinander liegende Dauern wie `[Dauer: 1 Min.]` oder eine ausgeschriebene Pause.
- **Was nicht zusätzlich zählt:** eine Atmo über der Szene verlängert sie nicht.
- **Szenen ohne Sprache und ohne ausdrückliche Zeit** behalten den Klangwert des Kernmodells als vorläufige Spanne.
- **Ende der Geschichte:** Eine alleinstehende Zeile THE END, ENDE, CREDITS oder ABSPANN beendet die Geschichte. Danach folgende Szenen erscheinen als „· Nachspann“. Sie gehen nicht in die Gesamtspielzeit ein und werden in der Zeitleiste nur in der Tabelle geführt.
- **Spanne:** gesamt ±3 %, je Szene ±10 %. Das sind Schätzspannen, keine Messfehler.
- **Cursor und Ereignisse:** Cursorposition, Ereignisse und Takes werden innerhalb jeder Szene linear auf die neue Dauer umgerechnet, damit Zeitleiste, Tabelle und Cursorposition zusammenpassen.

**Unverändert:**
- Der Kern `runtime-analysis/1` ist bytegleich.
- „Werkzeuge → Spielzeitmodelle vergleichen“ rechnet weiterhin mit dem alten Modell, seinen Profilen und seiner Kalibrierung.
- Es gab im normalen Anzeigeweg keine manuellen Laufzeiteinstellungen; er nutzte die Grundeinstellung des Kerns. Es wurde also keine bestehende manuelle Einstellung oder Kalibrierung verändert oder verworfen.
- Die Zielspielzeit der Erzählmodelle bleibt eine eigene Eingabe.

## Worauf die Verbesserung beruht

Grundlage sind zwei fertig produzierte Hörspiele des Hauptanwenders. Die Skripte bleiben privat und liegen weder im Repository noch in einer Prüfung.

| Produktion | Gesprochene Wörter bis zum letzten Satz vor THE END | Tatsächliche Laufzeit bis dorthin | Tempo |
| --- | --- | --- | --- |
| GARWINDEL | 11 151 | 92:25 | ≈ 121 Wörter/min |
| CALVARIA | 13 925 | 113:20 | ≈ 123 Wörter/min |

In diesen Zahlen stecken Pausen, Übergangsmusiken (16–20 s), Intro nach dem Cold Open und Atmos bereits mit.

Vergleich der Ansätze, wenn jeweils ein Stück aus dem anderen geschätzt wird:

| Ansatz | Abweichung |
| --- | --- |
| Reine Wörter pro Minute | ±1,8 % |
| Neu kalibriertes Kernmodell | ±5–6 % |
| Wahrscheinlichkeitsmodell | ±11–12 % |
| Seitenzahl | ±17–21 % |

Nachrechnung mit der neuen Ebene auf den privaten Skripten:
- GARWINDEL 91:24 (−1,1 %);
- CALVARIA 114:08 (+0,7 %), Nachspann 7:13 über 4 Szenen.

Diese Nachrechnung ist **innerhalb der Stichprobe**: Die 122 Wörter/min stammen aus genau diesen beiden Stücken.

## Verbleibende Genauigkeitsgrenzen

- **Kleine Basis:** Es sind nur zwei Produktionen desselben Autors, Regiestils und Sprecherkreises. Neue Stoffe, ein anderes Sprechtempo, viel Action ohne Dialog oder lange Musik- und Klangpassagen können deutlich abweichen.
- **Szenenwerte:** Die ±10 % je Szene sind eine Annahme. Gemessen wurden nur Gesamtzeiten; die Verteilung auf einzelne Szenen ist nicht gegen echte Schnittzeiten geprüft.
- **Szenen ohne Sprache:** Sie hängen weiter am alten Klangwert, solange keine Dauer im Skript steht.
- **Übergänge:** Kürzere Übergangsmusiken (geplant 50/50 bis etwa 10 s) sind im Tempo nicht gesondert berücksichtigt. Bei konsequent kürzeren Übergängen wird die Schätzung etwas zu lang.
- **Schätzung, keine Messung:** Alle Anzeigen sind Schätzungen; die Oberfläche schreibt durchgehend „geschätzt“ bzw. „≈“. Gemessene Laufzeiten gibt es erst nach dem Schnitt.
- **Markus' Vergleich:** 48:21,5 gegenüber 49:46 sind 2,8 % Abweichung, nicht 1,62 %.
- **Keine weitere Modellforschung:** Weiteres wurde nicht begonnen. Eine bessere Basis entsteht erst mit weiteren fertigen Produktionen (zum Beispiel KADAITCHA).

## Prüfungen

**Lokal (Chromium):**
- Oberflächenprüfung `ui-tuning-20261219` bei 90/100/125 % Oberflächenskalierung:
  - breit und schmal (1100 px);
  - beide Leisten offen und zu;
  - Ideenpool in Kurzansicht und beim Bearbeiten eines langen Gedankens;
  - geöffnete Textmenüs und „Infos“;
  - Hilfe mit langen Absätzen ohne Abschneiden;
  - Zeitleistenbeschriftung bei unveränderter Tabelle;
  - Skriptzoom 150 %.
- Laufzeitkern und neue Ebene: 81 Tests.
- Offizielle Prüfschritte für das gebaute Paket: Einpassung/Ideenpool/Forge, Zoom-Beschriftung, Navigation, Offlinepaket.

**CI-Vorqualifikation:**
- Chromium und WebKit;
- echte Windows-Anwendung (Tauri/WebView2), mit Aufnahmen auf einem Nachweisbranch.

Alle Aufnahmen aus Browser und Windows wurden angesehen.

Grenzen wurden nicht gelockert; geändert wurden nur Erwartungswerte, die die beauftragten Größen und das neue Tempo direkt betreffen.

Lokal bekannt und umgebungsbedingt, auch auf dem Ausgangsstand: Downloadname „download“ in casting-text/file-menu und fehlender Picker-Schlüssel in drive05. Die offiziellen CI-Läufe prüfen diese Punkte.

Eine erfolgreiche CI ersetzt keine gestalterische Freigabe durch den Hauptanwender.

## Veröffentlichung

Veröffentlicht wird genau dieser Programmstand über den bestehenden Weg: Push auf `feature/web-workplace-publication`, Workflow „STROMSCRIPT Web und Windows“, GitHub Pages und Vorabrelease `v0.6.4-DEV-common-display-<Commit>` mit portabler ZIP-Datei samt `STROMSCRIPT.exe`, ohne Installer. Laufnummer, öffentliche Webprüfung und endgültiger Windows-Download stehen im zugehörigen PR, damit dieser Bericht nicht nachträglich einen anderen Programmstand erzeugt. Kein Merge nach `main`.
