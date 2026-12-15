# Integration durch die Hauptentwicklung

Diese Entwicklung ändert weder Editor noch vorhandene Spielzeitanzeige, Google Drive, Verwaltungsfenster, Speicherformat, CMake oder Web-Abhängigkeiten. `docs/LIVE_TIMELINE.md` bleibt der Vertrag der bestehenden Anzeige; das neue Modell ist separat versioniert und noch kein Ersatz dieses Vertrags.

## Web

1. Bestehenden Dokument-Snapshot durch die Anwendung validieren. `analyze` direkt aus `shared/runtime-analysis/index.js` importieren, vorzugsweise in einem lokalen Web Worker.
2. Nur Snapshot, lokale Parameter und lokale Annotationen übergeben. Revision des Snapshots an Anfrage/Antwort hängen; veraltete Antworten beim Weiterschreiben verwerfen. Große Skripte nicht synchron pro Tastendruck auswerten. Keine Skripte an einen Server senden.
3. Später Gesamtdauer, Diagnosen und offene Grenzen auswerten. Null-Obergrenze nicht als 0 formatieren. Ein Szenenbett und eine angenommene Platzierung dürfen nicht als bestätigte Schnittentscheidung erscheinen.
4. Timeline aus `events` aufbauen, nach geschätztem Start sortieren, stabile Absatz-/Rollenreferenzen für Navigation verwenden. `speechDuration` ist bei Überlappungen größer als verstrichene Spielzeit möglich. Szenen-/Takedauern aus dem Ergebnis übernehmen, nicht nochmals addieren.
5. Alte Cursorzeit-/Nummernprojektionen zunächst getrennt lassen. Die neue API besitzt keine Cursorpräfixberechnung. Ein späterer Austausch benötigt eigene gemeinsame Tests und eine explizite Aktualisierung des Modellvertrags.

## Windows / Qt

Der JavaScript-Kern ist auch unter Windows mit Node.js 22/24 ausführbar. Ein unveränderter Qt/C++-Build kann ES-Module nicht direkt laden. Der vorliegende Branch fügt der Anwendung deshalb **keine heimliche neue Laufzeitabhängigkeit** hinzu.

Konkreter späterer Adapter: `QProcess` startet einen lokal mitgelieferten, versionierten Node-Runtimepfad mit `cli.js` als getrenntem Argument. UTF-8-JSON `{document,options}` auf stdin schreiben, Kanal schließen, stdout/stderr getrennt lesen und Exitcode/Schema prüfen. Kein Shellkommando aus Skripttext zusammensetzen, keine temporären Skriptdateien und keine vollständigen Antworten in Logs schreiben. Prozess asynchron verwalten, begrenzte Antwortgröße/Timeout vorsehen und bei neuer Revision abbrechen bzw. Ergebnis verwerfen. Kein lokaler HTTP-Server erforderlich. Windows-Paketierung und Runtime-Lizenz-/Updatepflege sind spätere explizite Integrationsaufgaben.

Falls die Hauptentwicklung keine Node-Laufzeit mitliefern möchte, ist ein Qt/C++-Port nach diesem Vertrag eine Alternative, aber noch nicht geliefert. Er muss dieselben synthetischen Eingaben, Unicode-Wörter, Regiegrammatik, Spannen, offene Grenzen und Zeitgraphen nachweisen. `QJSEngine` ist kein ungeprüfter Ersatz: ES-Module, Unicode-Property-Regex und verwendete Standardbibliotheksfunktionen müssen zum konkreten Qt-Kit passen. Noch keine native Integration oder Ausführungsprüfung unter Windows behaupten.

## Dokumentformat und parallele Entwicklung

Timing-Annotationen bleiben zunächst außerhalb der `.stromscript`-Datei. Persistenzschlüssel später: Dokument-/Projektidentität der Hauptentwicklung plus exakte Inhaltsrevision; Absatz-UUID und Rollen-UUID als Referenzen. Bei Löschen/Teilen/Importieren/Szenenverschieben Annotationen neu zuordnen oder als veraltet anzeigen. Der Kern weist fremde Absatzreferenzen ab; Revisionserkennung ist Aufgabe des aufrufenden Adapters.

Abgleich mit 0.5 DEV erfolgt durch die Hauptentwicklung. Es gibt keinen Rückschreiber, keine Migration und keine Drive-Anbindung. Die bestehende Struktur wurde am Ausgangscommit `135ad41416cdd053f1c572317ae7083fdc3108ab` untersucht; nach späteren Formatänderungen Adapter und Fixtures prüfen. IDs 0–10 niemals umnummerieren. Die explizite Benutzeranweisung zum isolierten Branch hat hier Vorrang vor der allgemeinen AGENTS.md-Regel „Auf main entwickeln“.

## Prüfungen bei späterer Zusammenführung

- Isolierte Tests unter Node 22/24 und Windows/Linux ausführen; optional Browser-Smoke-Test.
- Danach die bestehende Qt-/Playwright-Suite gemäß `docs/TESTING.md` für tatsächliche Anwendungsintegration ausführen. Die neue CI führt nur Modultests aus und veröffentlicht nichts.
- Gemeinsame Szenen-/Take-Nummerierung, verwaiste Dialoge, Null-Obergrenzen, Undo/Reorder, Snapshotrevisionen und große Skripte mit synthetischen Fällen absichern.
- Private Kalibrierungsdaten und Originalskripte niemals hinzufügen. Vor Merge die vollständige Dateiliste prüfen.
- Zusammenführung, öffentliche Bereitstellung und Releases bleiben ausdrücklich der Hauptentwicklung vorbehalten.
