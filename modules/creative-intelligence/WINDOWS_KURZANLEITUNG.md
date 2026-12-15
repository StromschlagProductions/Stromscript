# GEORGE / STEVEN lokal unter Windows prüfen

## Voraussetzungen

- Windows-Desktop und Python **3.10 oder neuer** mit **Tcl/Tk**. Die normale Python-
  Installation von python.org kann Tcl/Tk mitinstallieren; Python 3.12 mit Tk 8.6 ist
  ein geeigneter Einstieg. GIZMO, Qt, Node und zusätzliche Python-Pakete werden nicht benötigt.
- Ollama für Windows ist installiert und gestartet. Mindestens ein geeignetes Textmodell
  muss bereits lokal installiert sein. Der Testzugang lädt oder startet kein Modellpaket.
- Der vollständige Ordner `modules/creative-intelligence/` vom Branch
  `feature/creative-intelligence` liegt entpackt vor. Nicht nur die CMD-Datei kopieren.

## Start und erster Versuch

1. `Start_GEORGE_STEVEN.cmd` doppelklicken. Der Starter prüft Python und öffnet das Fenster.
   Fehlt Python oder Tcl/Tk, bleibt die verständliche Meldung im Startfenster lesbar.
2. Die Statuszeile zeigt die Verbindung zu Ollama auf **diesem Computer**,
   `127.0.0.1:11434`. Die Liste enthält ausschließlich von Ollama gemeldete installierte Modelle.
   Nach einem Ollama-Neustart **Modelle aktualisieren** wählen.
3. Oben ein synthetisches Beispiel auswählen oder eigenen Szenen-/Dialogtext einfügen.
   Eine eigene Autorenfrage ist optional. Das Beispiel wählt eine passende Aufgabe vor;
   alle drei Aufgaben sind direkt anwählbar.
4. Installiertes Modell wählen und **Prüfen** anklicken. Erst jetzt werden Text und Frage
   an das lokale Ollama gesendet. Ohne Modell ist die Prüfung deaktiviert.
5. Unten die Antwort lesen und bei Bedarf scrollen. Hinweise zeigen Textbeleg, Beobachtung,
   Begründung, Unsicherheit und gegebenenfalls eine Alternative. Der Eingabetext wird nicht
   umgeschrieben. Es erscheinen keine JSON-Felder.
6. **Abbrechen** oder Escape verwirft die laufende Antwort. Danach kann erneut geprüft werden.
   Strg+Enter startet eine Prüfung. Fenstergröße und Scrollposition bleiben bedienbar.

Während einer Anfrage sind Text und Modellwahl vorübergehend gesperrt, damit die Antwort
zum sichtbaren Text passt. Das Fenster reagiert weiter auf Größenänderung, Scrollen,
Abbruch und Schließen. Maximal eine Prüfung läuft im Fenster. Die Zeitgrenze beträgt
fünf Minuten. Eine Modellabfrage hat eine kurze Verbindungszeitgrenze von drei Sekunden.
Ein serverseitig begonnenes Modell kann nach lokalem Abbruch noch intern fertig rechnen;
seine Antwort wird verworfen. Ein HTTP-Hintergrundthread kann bis zu seiner Zeitgrenze
auslaufen. Das Schließen beendet das Fenster ohne Warten und verändert Ollama nicht.

Der Starter öffnet eventuell zusätzlich ein Konsolenfenster; es dient nur sichtbaren
Startfehlern. Er legt keine Textprotokolle an. Eingaben, Antworten und die Modellauswahl
werden nicht gespeichert und sind nach einem Neustart leer. Antworttext lässt sich zum
persönlichen Prüfen markieren und kopieren; ein Speichern/Export ist nicht eingebaut.

## Wenn etwas fehlt oder fehlschlägt

| Anzeige | Nächster Schritt |
| --- | --- |
| Python nicht gefunden | Python 3.10+ installieren; Python-Launcher oder PATH-Zuordnung aktivieren. Dann Starter erneut öffnen. |
| Tcl/Tk fehlt | Python-Installer erneut öffnen → Modify/Ändern → Tcl/Tk aktivieren. |
| Ollama nicht erreichbar | Ollama-App starten. Standardadresse `127.0.0.1:11434` verwenden und Modelle aktualisieren. |
| Keine Modelle installiert | Ein Modell bewusst selbst in Ollama einrichten; danach Liste aktualisieren. Kein automatischer Download. |
| Zeitüberschreitung | Kleinen Ausschnitt oder ein kleineres bereits installiertes Modell versuchen. |
| Antwortvertrag/Textbelege ungültig | Keine Teilantwort wurde übernommen. Nochmals versuchen oder anderes Modell wählen. Nicht jedes Modell liefert zuverlässig strukturierte Antworten. |
| Anfrage zu groß | Kürzeren Ausschnitt verwenden. Es wird nichts heimlich gekürzt; insgesamt maximal 30.000 Zeichen einschließlich interner Vorgaben. |

Alternativ im Modulordner: `py -3 -B start_test.py`.
Beim manuellen Start `STORYFORGE_MODEL_DIAGNOSTICS` nicht aktivieren; der CMD-Starter
schaltet die optionale Metadatendiagnose für seinen Prozess ausdrücklich aus.
Keine externe Modelladresse oder Cloud-Anbindung wird angeboten. Nur die automatisch
angefragte Modellliste und bewusst gestartete Prüfungen kommunizieren lokal mit Ollama.

[Persönlicher Bewertungsbogen](BEWERTUNGSBOGEN.md) · [Prüfbericht](WINDOWS_TEST_REPORT.md)
