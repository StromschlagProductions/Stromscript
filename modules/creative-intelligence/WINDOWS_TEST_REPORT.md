# Ergebnis · Lokaler Windows-Testzugang

Ausgangsstand: `feature/creative-intelligence`,
`543568745988c911b1779c8a2f21572929d6b01d`, vor Änderungen lokal und remote geprüft.
Der Arbeitsbereich war sauber. Keine fremden Änderungen wurden überschrieben.
Der Abschlusscommit ist im Aufgabenabschluss verlinkt; alle Änderungen liegen unter
`modules/creative-intelligence/`. Kein Merge, Release oder STROMSCRIPT-Deployment.

## Gelieferter Zugang

`Start_GEORGE_STEVEN.cmd` startet `start_test.py` ohne Paketinstallation. Python ab 3.10
und Tk werden geprüft; deutsche Fehlermeldungen bleiben bei fehlenden Voraussetzungen
sichtbar. Kein GIZMO notwendig. Das skalierbare native Tk-Fenster enthält großes Textfeld,
optionale Autorenfrage, drei direkt erreichbare Aufgaben, installierte Modelle,
Aktualisieren, Prüfen, Abbrechen und lesbare Antwortfelder ohne JSON.
Drei synthetische Beispiele sind sofort auswählbar. Kein Projekt-/Metadatenformular.

Der Modellzugriff verwendet weiterhin `core.run` und den bestehenden OllamaProvider.
Die neue Modellabfrage liest ausschließlich `GET /api/tags` von Loopback. Text wird nur
mit Prüfen an `POST /api/chat` gesendet. Hintergrundaufträge geben Ergebnisse über eine
Queue an den UI-Hauptthread; keine Tk-Aufrufe aus Workern. Abgebrochene und späte Antworten
werden verworfen. Eingaben bleiben unverändert, Antworten unbestätigt.
Eine beim Test gefundene nicht geschlossene HTTP-Antwort wurde korrigiert; im Provider
werden vollständige Antworten explizit geschlossen, bei Abbruch/Timeout wird die aktive
Socketverbindung unterbrochen und vom besitzenden Worker geschlossen.

Startanleitung: [WINDOWS_KURZANLEITUNG.md](WINDOWS_KURZANLEITUNG.md).
Kreative Abnahme: [BEWERTUNGSBOGEN.md](BEWERTUNGSBOGEN.md).

## Tatsächlich ausgeführte technische Prüfungen

**27 Tests bestanden**, darunter fünf echte Tk-Fenstertests auf einem virtuellen
Linux-Xorg-Bildschirm. Komplette Suite mit Python 3.12/Tk 9.0 und zusätzlich mit dem
System-Python/Tk 8.6 ausgeführt:

```sh
DISPLAY=:99 python -m unittest discover -s tests -v
DISPLAY=:99 /usr/bin/python3 -m unittest discover -s tests -v
```

Die 18 bisherigen Tests bleiben enthalten. Neue Tests prüfen drei sofort benutzbare
Beispiele, Anfrage ohne Pflichtmetadaten, Modellliste/gewähltes Modell, lesbare Ausgabe,
Fehlermeldungen ohne Antwort-/Eingabetextleck und Hintergrundabbruch mit verworfener
später Antwort. Fensterprüfungen decken Start, Texteingabe, alle Beispiele, optionale
leere Frage, Modellwechsel, Antwortanzeige, unveränderte Eingabe, Verbindungsfehler,
leere Modelle, Wiederverbindung, ungültige Modellantwort, HTTP-Fehler, Abbruch, erneute
Prüfung und Schließen/Neustart ohne wiederhergestellte Inhalte ab. Ein Timer sowie
Größenänderung während einer verzögerten Anfrage prüfen die lebendige Ereignisschleife.

Alle Modellantworten und Modellnamen in diesen Tests sind **HTTP-Simulationen**;
kein echtes Modell wurde dafür ausgeführt. Die Testserver protokollieren ausschließlich
synthetische Requests im Prozessspeicher, keine Texte auf Platte.
Auf einem System ohne Bildschirm überspringt unittest die fünf Tk-Tests ausdrücklich;
diese fünf wurden hier mit tatsächlichem Bildschirm ausgeführt.

Der tatsächliche Python-Startweg `start_test.main()` wurde unter Linux mit automatisch
geschlossenem Fenster erfolgreich ausgeführt. Fenster zusätzlich bei 1080 × 850 und
760 × 640 angesehen. Die Aufnahme unter
[test-proof/window-linux-simulation.png](test-proof/window-linux-simulation.png) enthält
nur das synthetische Hörbarkeitsbeispiel und ist sichtbar als Simulation gekennzeichnet.
Tk 8.6 stellt dabei auch typografische Zeichen korrekt dar. Die hier vorhandene
Tk-9-Linux-Schriftdarstellung zeigte bei einzelnen typografischen Zeichen fehlerhafte
Glyphen; native Windows-Darstellung und Skalierung bleiben separat zu prüfen.

## Grenzen und persönliche Prüfung

**Kein echter Ollama-Lauf** und **kein nativer Windows-/CMD-Lauf** wurden ausgeführt.
Ollama ist hier nicht installiert. Der Windows-Starter ist quellengeprüft, nicht auf
Windows erprobt. Die Python-Fensterbedienung wurde unter Linux tatsächlich ausgeführt;
das ersetzt keine Windows-/DPI-Abnahme. Fehlende Python-/Tk-Voraussetzungen sind im
Starter geprüft, ihre tatsächliche Windows-Installationssituation bleibt offen.
Kein Modell automatisch heruntergeladen. Keine Behauptung kreativer Qualität aus Tests.

Ausgaben hängen von Modell und dessen Unterstützung strukturierter Antworten ab.
Die vorhandene Schema-/Zitatprüfung bleibt strikt; unvollständige oder falsche
Textbelege führen zu sichtbaren Fehlern statt ungeprüfter Prosa. Ein lokaler Abbruch
kann die bereits laufende Berechnung in Ollama nicht garantiert stoppen.
Ein HTTP-Worker kann bis zu seiner Zeitgrenze auslaufen, ohne das Fenster zu blockieren.
Lange Eingaben werden vor dem Senden anhand der bisherigen Kontextgrenze abgewiesen.

Keine Dateiablage, Telemetrie, externe Adresse oder automatische Textprotokollierung
hinzugefügt. Die CMD-Datei deaktiviert optionale Provider-Metadatendiagnose. Keine
Änderung an Editor, Drive, produktivem Dateiformat oder Veröffentlichungsworkflows.
Nach Bereitstellung des Feature-Branches: Pause zur persönlichen Prüfung.
