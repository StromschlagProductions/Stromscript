# GEORGE und STEVEN · lokale Entwicklungsfassung

Grundlage: gemeinsamer Integrationsstand `29969eaa84658a6a74280fde6611b649c779d34a` auf `integration/navigation-current` (enthält den älteren Stand `0d24e4a`). Arbeitsbranch: `feature/george-steven-guided-development`. Berührte Katalogkennung: I03.

## Start und Benutzung

Den Windows-Testbuild vollständig in einen Ordner entpacken und `STROMSCRIPT.exe` öffnen. Im vorhandenen **Story Room** steht die freie Entwicklungseingabe vor der Timeline. GEORGE ist als Gesprächspartner vorausgewählt; über die kleinen Originalporträts kann STEVEN ausgewählt werden. Im gemeinsamen Nachrichtenfeld sendet **Enter** oder „Senden“; **Umschalt+Enter** erzeugt einen Zeilenumbruch. Entwürfe werden lokal automatisch gesichert. Bei Betriebsart **Aus** wird die Nachricht gespeichert und ausdrücklich keine Modellantwort angefordert. Technische Pfade und Endpunkt liegen unter „Verbindungseinstellungen“. Der Desktop verwendet ausschließlich den eingestellten lokalen Ollama-Endpunkt. Die Webfassung zeigt den Entwicklungsstand und eigene Notizen, startet aber keinen lokalen Prozess und bietet keine vorgetäuschte KI-Antwort.

Als freiwillige Gesprächsreferenz stehen Save the Cat und Voglers Heldenreise aus dem v3-Paket zur Auswahl; der gewählte Leitfaden wird mit dem Projekt gespeichert. Beide sind Fragenangebote, keine Pflichtschritte des Skripts.

Auf einem neuen Rechner ist die gerätebezogene Betriebsart **Aus**. Im Story Room können Betriebsart, lokaler Endpunkt, Ollama-Programmpfad und ein bereits lokal installiertes Modell eingestellt werden. Für den Studiorechner ist `gemma4:12b` vorhanden; nach einmaliger Einrichtung kann **Automatisch** gewählt werden. **Bei Bedarf** startet den lokalen Dienst erst bei einer ausdrücklich ausgelösten Antwort. Es werden weder Ollama noch Modelle installiert oder heruntergeladen. Die Geräteeinstellung liegt in der lokalen Anwendungs-Konfiguration außerhalb der portablen Programmdateien und enthält eine Rechnerbindung; sie ist kein Projektfeld und wird nicht über Drive übertragen.

Nach einem geladenen Modell werden Änderungen an Betriebsart, Endpunkt, Programmpfad oder Modell bis zum nächsten App-Start abgewiesen, damit das bisher verwendete Modell beim Schließen zuverlässig zugeordnet und aufgeräumt werden kann.

Entwicklungsgespräch, eigene Notizen und ausdrücklich übernommene Vorschläge liegen in `project.development` der `.stromscript`-Datei. Vorschläge tragen Nachrichtenquelle und Version. Eine neue Autorenangabe markiert bestehende abgeleitete Notizen prüfbedürftig. Bestätigung und Zurücknahme sind bewusste Autorenhandlungen. Antworten werden bei Projektwechsel oder veränderter Revision verworfen; laufende Anfragen können abgebrochen werden. `think=false` ist in den Modellanfragen gesetzt. Skriptabsätze werden nicht durch Modellantworten geändert.

## Desktop-Ressourcen

Der Desktop prüft vor einem Start den eingestellten Endpunkt und übernimmt einen erreichbaren Dienst. Nur ein selbst gestarteter Prozess wird beim Schließen als Dienstprozess beendet. Ein von STROMSCRIPT geladenes Modell wird über Ollamas `keep_alive: 0` freigegeben, sofern es vor der Nutzung nicht bereits geladen war. Bei einem eigenen Dienst bleiben fremde geladene Modelle ein Stoppsignal für dessen Beendigung. Aufräumfehler werden in der gerätelokalen Datei `ollama-device-v1.cleanup.log` festgehalten. Ein bestehender fremder Ollama-Dienst wird nicht pauschal beendet.

Ollama bietet keine verlässliche Kennung für **andere Anwendungen, die gleichzeitig dasselbe Modell verwenden**. Eine vollständige Freigabekoordination für diesen Fall benötigt eine gemeinsame Beteiligung dieser Anwendungen oder eine gesonderte Besitzervereinbarung. Das ist bei GIZMO derzeit nicht belegt; dieser Grenzfall darf nicht als bestanden ausgegeben werden.

## Prüfung

Der branchgebundene Workflow `guided-development-check.yml` baut den Web-Editor und die portable Windows-Fassung. Er prüft den freien Offline-Einstieg, Speichern und Neustart, Quellbindung und Zurücknahme sowie die EXE mit fehlendem, vorhandenem und selbst gestartetem synthetischem Ollama-Dienst. Ein echter kurzer Modellversuch mit `gemma4:12b` wurde gesondert ausgeführt; ein technisch vorhandener Modelltext ist keine fachliche Abnahme seiner Dramaturgie.

Am 18.12.2026 wurde die CI-EXE `e6813ff` am Studiorechner mit dem bereits laufenden Ollama-Dienst geprüft: `gemma4:12b` beantwortete einen George-Aufruf im Story Room. Nach „Verwerfen und beenden“ war der STROMSCRIPT-Prozess beendet, `/api/ps` meldete kein geladenes Modell mehr, und der vorher vorhandene Ollama-Prozess blieb bestehen. Im separaten Modus **Aus** ließ sich ein synthetisches `.stromscript`-Projekt in derselben EXE öffnen. Die spätere CI für `3c4b626` bestand alle Webprüfungen und alle drei Windows-Fälle auf derselben portablen EXE (ohne Dienst, eigener Dienst einschließlich Beenden beim Laden, vorhandener Dienst einschließlich Beenden während einer Antwort).

Mit der endgültigen EXE `3c4b626` wurde derselbe vorhandene Studiorechner-Dienst erneut verwendet. STEVEN beantwortete ein synthetisches Funkerin-Projekt unter dem gewählten Vogler-Leitfaden; die Antwort wurde in dessen `.stromscript`-Datei gespeichert. Danach waren STROMSCRIPT und das Modell nicht mehr aktiv, der vorher vorhandene Ollama-Prozess lief weiterhin. Die EXE `STROMSCRIPT.exe` in `dist/guided-3c4b626` hat SHA-256 `8957573A70701F0BD6F44E34FDE7B9B2CABB7D45FB86BA0A1E4A7E5961FAE1ED`, übereinstimmend mit `SHA256.txt` im CI-Paket.
