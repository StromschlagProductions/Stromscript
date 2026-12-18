# GEORGE und STEVEN · lokale Entwicklungsfassung

Grundlage: gemeinsamer Integrationsstand `29969eaa84658a6a74280fde6611b649c779d34a` auf `integration/navigation-current` (enthält den älteren Stand `0d24e4a`). Arbeitsbranch: `feature/george-steven-guided-development`. Berührte Katalogkennung: I03.

## Start und Benutzung

Den Windows-Testbuild vollständig in einen Ordner entpacken und `STROMSCRIPT.exe` öffnen. Im vorhandenen **Story Room** steht die freie Entwicklungseingabe vor der Timeline. „Idee festhalten“ speichert Autorentext ohne KI. GEORGE antwortet auf Wunsch; STEVEN wird gezielt hinzugezogen. Der Desktop verwendet ausschließlich den eingestellten lokalen Ollama-Endpunkt. Die Webfassung zeigt den Entwicklungsstand und eigene Notizen, startet aber keinen lokalen Prozess und bietet keine vorgetäuschte KI-Antwort.

Auf einem neuen Rechner ist die gerätebezogene Betriebsart **Aus**. Im Story Room können Betriebsart, lokaler Endpunkt, Ollama-Programmpfad und ein bereits lokal installiertes Modell eingestellt werden. Für den Studiorechner ist `gemma4:12b` vorhanden; nach einmaliger Einrichtung kann **Automatisch** gewählt werden. **Bei Bedarf** startet den lokalen Dienst erst bei einer ausdrücklich ausgelösten Antwort. Es werden weder Ollama noch Modelle installiert oder heruntergeladen. Die Geräteeinstellung liegt in der lokalen Anwendungs-Konfiguration außerhalb der portablen Programmdateien und enthält eine Rechnerbindung; sie ist kein Projektfeld und wird nicht über Drive übertragen.

Nach einem geladenen Modell werden Änderungen an Betriebsart, Endpunkt, Programmpfad oder Modell bis zum nächsten App-Start abgewiesen, damit das bisher verwendete Modell beim Schließen zuverlässig zugeordnet und aufgeräumt werden kann.

Entwicklungsgespräch, eigene Notizen und ausdrücklich übernommene Vorschläge liegen in `project.development` der `.stromscript`-Datei. Vorschläge tragen Nachrichtenquelle und Version. Eine neue Autorenangabe markiert bestehende abgeleitete Notizen prüfbedürftig. Bestätigung und Zurücknahme sind bewusste Autorenhandlungen. Antworten werden bei Projektwechsel oder veränderter Revision verworfen; laufende Anfragen können abgebrochen werden. `think=false` ist in den Modellanfragen gesetzt. Skriptabsätze werden nicht durch Modellantworten geändert.

## Desktop-Ressourcen

Der Desktop prüft vor einem Start den eingestellten Endpunkt und übernimmt einen erreichbaren Dienst. Nur ein selbst gestarteter Prozess wird beim Schließen als Dienstprozess beendet. Ein von STROMSCRIPT geladenes Modell wird über Ollamas `keep_alive: 0` freigegeben, sofern es vor der Nutzung nicht bereits geladen war. Bei einem eigenen Dienst bleiben fremde geladene Modelle ein Stoppsignal für dessen Beendigung. Aufräumfehler werden in der gerätelokalen Datei `ollama-device-v1.cleanup.log` festgehalten. Ein bestehender fremder Ollama-Dienst wird nicht pauschal beendet.

Ollama bietet keine verlässliche Kennung für **andere Anwendungen, die gleichzeitig dasselbe Modell verwenden**. Eine vollständige Freigabekoordination für diesen Fall benötigt eine gemeinsame Beteiligung dieser Anwendungen oder eine gesonderte Besitzervereinbarung. Das ist bei GIZMO derzeit nicht belegt; dieser Grenzfall darf nicht als bestanden ausgegeben werden.

## Prüfung

Der branchgebundene Workflow `guided-development-check.yml` baut den Web-Editor und die portable Windows-Fassung. Er prüft den freien Offline-Einstieg, Speichern und Neustart, Quellbindung und Zurücknahme sowie die EXE mit fehlendem, vorhandenem und selbst gestartetem synthetischem Ollama-Dienst. Ein echter kurzer Modellversuch mit `gemma4:12b` wurde gesondert ausgeführt; ein technisch vorhandener Modelltext ist keine fachliche Abnahme seiner Dramaturgie.
