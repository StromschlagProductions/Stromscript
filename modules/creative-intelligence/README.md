# GEORGE und STEVEN · eigenständiges Kreativmodul

**Windows-Testfenster:** `Start_GEORGE_STEVEN.cmd` doppelklicken.
[Kurzanleitung](WINDOWS_KURZANLEITUNG.md) · [Bewertungsbogen](BEWERTUNGSBOGEN.md) ·
[Prüfbericht zum Testfenster](WINDOWS_TEST_REPORT.md)

Python ab 3.10, nur Standardbibliothek. Keine Installation oder KI zum Start erforderlich.
In diesem Ordner ausführen (Windows: `py` statt `python`):

```sh
python -m george --text "Eine Fähre ruft nachts einen Namen." --task ideas
python -m george < examples/station.json
python -m unittest discover -s tests -v
```

Ohne Modell werden Arbeitsfragen und bei STEVEN eindeutig als ungesprochen markierte
Beschreibungen ausgegeben. Das ist eine Typprüfung, keine semantische Analyse.
Die Ausgabe ist JSON, damit derselbe Testzugang später als Prozessschnittstelle dient.
Es gibt keinen Server, keinen Schreibzugriff auf Skripte und keinen Hintergrundprozess.

Für einen bewusst gestarteten lokalen Modelllauf:

```sh
python -m george --model DEIN_BEREITS_INSTALLIERTES_MODELL < examples/station.json
python -m george --model DEIN_BEREITS_INSTALLIERTES_MODELL --timeout 300 < examples/ideas.json
python -m george --text "ADA: Ick bleib hier." --task dialogue --model DEIN_BEREITS_INSTALLIERTES_MODELL
```

Ollama muss auf demselben Computer unter `127.0.0.1:11434` laufen. Cloud-Python kann
nicht auf Ollama des persönlichen PCs zugreifen. Das Modul installiert, startet oder
lädt keine Modelle. `Strg+C` bricht ab; die Python-API nimmt ein `threading.Event` an.
Fehler liefern Exitcode 1, Abbruch 130, vollständige Antworten 0. Ohne Modell wird kein
Modellaufruf versucht. Ein Modellfehler wird nicht durch vermeintliche Analyse verdeckt.
Für detaillierte Integrationsfehler die typisierten Python-Ausnahmen verwenden.

GEORGE unterstützt `ideas`, `summary`, `continuity`, `structure`, `next`, `dialogue`;
STEVEN unterstützt `audibility`. Das sind spezialisierte Anweisungen und validierte
Antworten eines lokalen Sprachmodells, keine bewiesene narrative Simulation.
Nur für GEORGE optional: `--guide three-act`, `hero` oder `save-cat`.
Skripttext nur mit `--script` oder `allow_script: true`, zusätzlich zur konkreten Autorenaufgabe.
Individuelle Stimmen und Dialekt bleiben Teil der Vorgaben; es gibt keine Natürlichkeitsnote.
GEORGE und STEVEN sind Assistenznamen, keine Beteiligung oder Nachbildung realer Personen.

[Integrationsvertrag](INTEGRATION.md) · [STORYFORGE-Wiederverwendung](PROVENANCE.md) ·
[Prüfbericht und offene Punkte](REPORT.md)
