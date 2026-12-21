# Ideen mit George & Steven besprechen · I03 / I23 / I24

In Story Forge steht bei den vorhandenen Porträts der gemeinsame Zugang „George & Steven fragen …“. Die Aufgaben „Ideen besprechen“, „Weiterdenken“ und „Aufbau prüfen“ bleiben im selben Dialog wählbar. George und Steven sind fiktionale Beraterrollen. STROMSCRIPT stellt Text zusammen und prüft Rückgaben; es analysiert keine Ideen und ruft keine KI auf. Der separate Ollama-Versuch / PR #40 bleibt pausiert.

## Vom Ideenpool zum Auftrag

„Auswählen“ schaltet Kästchen im vorhandenen Ideenpool des Forge-Hauptbereichs ein. Die schmale Seitenleiste bleibt reine Schreibhilfe mit Kurzansicht, Text, Griffen und Kontextmenü. Einzelwahl, Umschalt-Klick für Bereiche, „Alle auswählen“, „Auswahl aufheben“ und „Fertig“ funktionieren ohne Strg. Schreiben, Umsortieren und vorhandene Griffe bleiben nutzbar. Auswahl ist flüchtig, keine neue Projektpflicht.

Der gemeinsame Auftragsdialog übernimmt die Auswahl, lässt sie korrigieren und zeigt die Übergabereihenfolge: ausgewählte Ideen in ihrer Poolreihenfolge. Ohne Auswahl wird nichts übergeben. Standard ist eine lose Sammlung, keine behauptete Handlungsabfolge. Eine geplante Abfolge muss ausdrücklich angekreuzt werden. Kategorien und Planungsangaben sind getrennter Kontext; eine Zeitposition begründet keine Modellzuordnung.

Drei hinterlegte Aufgaben oder ausschließlich eine eigene Frage, ein ausdrücklich gewähltes vorhandenes Erzählmodell (Standard „Ohne Modell“) und kurz/normal/ausführlich bestimmen den Prompt. Normal wünscht 250–400 Wörter Beratung insgesamt, höchstens vier Vorschläge und zwei Rückfragen; kurz 100–180 / zwei / eine, ausführlich 500–800 / acht / vier. Das sind Wünsche an die externe KI, keine garantierte Qualität.

Die vollständige Vorschau ist bearbeitbar. Nach manuellen Änderungen ersetzt ein Optionswechsel sie nicht stillschweigend; „Vorschau neu erstellen“ ist erforderlich. „Prompt kopieren“ speichert zuerst den Auftrag mit eindeutiger Kennung, Versionen, Projektzuordnung, tatsächlichem Prompt und vollständigen damaligen Ideen/Snapshots. Danach bleibt dieser Auftrag unveränderlich. Bei gesperrter Clipboard-API wird die Vorschau zum manuellen Kopieren markiert. Du übergibst sie selbst an eine externe KI und entscheidest dort über deren Datenschutzbedingungen.

## Antworten und bewusste Übernahme

„Antwort mitbringen …“ ordnet die vollständige Rückgabe dem gespeicherten Auftrag zu. Eine optionale Quellenbezeichnung ist frei editierbar; Modellnamen werden nicht geraten. Reines JSON oder genau ein klarer JSON-Codeblock mit umgebendem Chattext sind möglich. Der gesamte Originaltext einschließlich Begleittext bleibt gespeichert. Fehler werden vor jedem Übernehmen gemeldet; keine Teilannahme.

Das helle Notizbuch zeigt beide vollständigen Stimmen, Rückfragen, Vorschläge und Begründungen in einer gemeinsamen Lesefläche. Mehrere Antworten können gemeinsam oder einzeln angezeigt werden. Vorschläge beginnen abgewählt. „Ausgewählte Änderungen übernehmen“ erzeugt neue Ideen, ersetzt genau eine überprüfte Ausgangsidee oder hinterlegt eine Anmerkung mit Herkunft. Es löscht und sortiert keine bestehenden Ideen. Bei Revision stehen ursprüngliche, aktuelle und vorgeschlagene Fassung nebeneinander. Gründe, Vorbehalte und Recherche bleiben erhalten und sind über „Anmerkungen & Herkunft“ erreichbar.

Vor Übernahme wird der aktuelle Text einschließlich Metadaten gegen den gespeicherten Snapshot geprüft. Geänderte oder fehlende Ziele blockieren die normale Übernahme vollständig. „Als neue alternative Idee anlegen“ erhält aktuelle Autorenfassungen. Zwei ausgewählte Revisionen desselben Ziels werden nicht automatisch vereinigt. Eine Auswahl ist ein Undo-/Redo-Schritt der Ideenliste einschließlich Übernahmemarkierungen; das Skript hat seine eigene Historie. Historie selbst ist wie bisher sitzungsgebunden, gespeicherte Ergebnisse/Markierungen bleiben dauerhaft. Bereits übernommene Vorschläge sind gesperrt.

Wiederholte identische Rückgaben werden erkannt. Standardmäßig entsteht keine zweite Antwort; der neue Originaltext bleibt im Einfügefeld. Nur eine ausdrücklich gewählte weitere Speicherung legt eine getrennte Antwort mit eigener Kennung und Duplikatverweis an. Es gibt keine automatische inhaltliche Zusammenführung verschiedener KIs.

Bewusst markierter Beratungstext kann mit „Als eigene Idee übernehmen …“ nach bearbeitbarer Vorschau als neue Idee gespeichert werden. Das ist keine automatische Extraktion. Autorenhinweise im Skript und Szenentextanalyse bleiben Folgeumfang.

## Rückgabevertrag Version 1

Der Prompt erklärt alle Felder und enthält ein vollständiges Beispiel. Folgendes Beispiel passt zu einem Auftrag mit den Aliasen I1 und I2; die tatsächliche `request_id` muss ersetzt werden:

```json
{
  "format": "stromscript.feedback",
  "version": 1,
  "request_id": "KENNUNG-AUS-DEM-AUFTRAG",
  "consultation": {
    "George": "Die Grundidee bietet eine offene Frage. Die Herkunft des Signals ist noch unbekannt.",
    "Steven": "Die Verzögerung könnte akustisch Spannung erzeugen. Das ist eine mögliche Richtung, keine Autorenentscheidung."
  },
  "suggestions": [
    {"id":"S1","advisor":"George","type":"add","target_ids":[],"text":"Mara findet eine beschädigte Aufzeichnung.","reason":"Eine mögliche neue Frage; technische Plausibilität recherchieren."},
    {"id":"S2","advisor":"Steven","type":"revise","target_ids":["I1"],"text":"Mara hört am Leuchtturm zwei verzögerte Signale.","reason":"Der Unterschied wird hörbar. Dies ist eine Alternative."},
    {"id":"S3","advisor":"Gemeinsam","type":"comment","target_ids":["I2"],"text":"Ist die Aufnahme eine Beobachtung oder bereits eine Erklärung?","reason":"Eine offene Notiz sollte nicht als beschlossene Handlung gelten."}
  ],
  "questions": ["Wer kann das Signal außer Mara hören?"]
}
```

Alle obersten Felder sind verpflichtend. `consultation.George` und `.Steven` enthalten vollständige Texte, `questions` Textfragen. Jede Vorschlags-ID ist innerhalb einer Antwort eindeutig; die Antwortkennung trennt gleiche IDs verschiedener Quellen. `advisor` ist genau George, Steven oder Gemeinsam. `add` erlaubt null oder mehrere bekannte Zielaliasen, `revise` genau einen, `comment` mindestens einen. `text` und `reason` sind getrennte, nicht leere Texte. Unbekannte externe Schemafelder, falsche Kennungen/Versionen/Bezüge, gefährliche Objektschlüssel, mehrere JSON-Blöcke und übergroße Inhalte werden verständlich abgewiesen. Nur Datenverarbeitung und sichere Textausgabe, kein eval oder Antwort-HTML.

Technische Grenzen: 240.000 UTF-8-Bytes pro Originalantwort, 100 Vorschläge pro Antwort, 100 ausgewählte Ideen, 80 Aufträge und 40 Antworten je Auftrag, 2.500.000 Bytes Beratungsablage. Stimme je 90.000 Zeichen, Vorschlag 12.000, Begründung 16.000, maximal 20 Rückfragen à 5.000 Zeichen. Diese Größen erlauben längere Rückgaben; sie prüfen keine inhaltliche Vollständigkeit.

## Speicherung und Offline

Native Dateien bleiben `stromscript` Version 2. Optionales `project.ideaConsultation` ist die private Projektablage `stromscript.idea-consultation`, Version 1, mit eigenen Vorlagen-/Rückgabeversionen und stabilen IDs. Snapshots erhalten Text, relevante Metadaten und Poolreihenfolge. An Ideen liegt Herkunft in einem versionierten `stromscriptFeedback`-Feld; fremde belegte Felder bleiben erhalten, gegebenenfalls wird ein freier `$n`-Slot verwendet. Unbekannte zulässige Felder bleiben erhalten. Fremde/zukünftige Beratungsformate werden unverändert mitgespeichert und nicht bearbeitet; erkannte beschädigte Version-1-Daten werden abgewiesen.

Es gelten die bestehenden lokalen, Datei-, Wiederherstellungs- und bewusst aktivierten Drive-Projektspeicherwege. Beratung wird bei Projektsynchronisierung Teil dieses Projekts. Keine zusätzliche Cloudpflicht oder automatische KI-Übertragung. Auftragszusammenstellung, gespeicherte Antworten und Übernahme funktionieren offline; die externe KI benutzt du eigenständig. PDF, Fountain und Produktionsausgaben enthalten die privaten Beratungsdaten nicht. Skriptschrift, PDF-Geometrie und Spielzeitkern werden durch diese Funktion nicht geändert.


## Aktuelle Forge-/Notizüberarbeitung

Überarbeitung am 21.12.2026 als Programm `facb6abb134fee0463d95d17b604fc3d31b03e20` vollständig Web/PWA geliefert und öffentlich nachgeprüft; [aktueller Liefernachweis](RESULT_20261221_FORGE_NOTIZEN_B33_B34_WEB.md). Frühere Liefernachweise bleiben historische Belege ihrer jeweiligen Programmstände.
