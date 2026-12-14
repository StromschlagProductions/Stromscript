# Spätere Integration für Web und Windows

Ausgangscommit `78cf427882767cd46c3ad5a9707fe292664ec1f5` enthält bereits 0.5-Projekt-UUID und Absatz-Alignment. Geprüft wurden AGENTS.md, FILE_FORMAT/EDITOR_BEHAVIOR/TESTING und gemeinsame Dokument-/Analysemodelle. Die ausdrückliche Worktree-/Branch-Anweisung dieses Auftrags hat Vorrang vor der allgemeinen Regel „Auf main entwickeln“. Keine bestehenden Produktions-/Release-/Drive-Verfahren wurden verändert.

## Host-Grenze

Editor schreibt weiterhin in sein bestehendes natives Modell. Vor benanntem Checkpoint validierten Snapshot und tatsächliches lokales Layoutprofil an das Modul geben. Titelblatt/Grafiken sind im nativen Projekt bereits enthalten. Historische Ansicht/Export muss das erfasste Layoutprofil verwenden, nicht unbesehen die heutige Geräteeinstellung. Lokale Drive-Sitzungs-/Credential-/Queue-Zustände bleiben außerhalb historischer Skripte und werden beim Fassungswechsel nicht aus alten Rootfeldern reaktiviert. Keine historischen Versionen pro Tastendruck klonen. Große Capture-/Vergleichs-/Importvorgänge entprellen bzw. im Hintergrund ausführen; Antwort nur bei passender Editorrevision verwenden.

Produktion muss **eine gemeinsame aktive Projektion** verwenden: `productionProjection(state).document` an PDF, Sprecherskripte, Casting-/Produktionsberichte und spätere Spielzeit-/Timelineanalyse geben. Inaktive Fassungen, Geistertext und separate Anmerkungen dürfen keine parallelen eigenen Sonderregeln in jedem Export erhalten. Automatische Casting-Anforderungen aus `requiredRoleIds` ableiten, nicht aus dem vollständigen historischen Rollenregister. Vorhandene native private Projektmetadaten bleiben Sache der vorhandenen Exportfilter; die Projektion ist kein allgemeiner öffentlicher JSON-Redaktor.

Wiederherstellungsplan erst auf ausdrücklichen Anwenderbefehl übernehmen. Ausgangsrevision/Plan-Hashes erneut prüfen, vollständige Änderung inklusive Varianten-/Deaktivierungs-/Rollenmetadaten als **eine Undo-Transaktion** abbilden. Nicht Absatz für Absatz mit vielen Undo-Schritten ersetzen. Nebenwirkungsfreie APIs erleichtern Vorschau/Abbruch; aktueller und historischer Zustand bleiben getrennte Objekte.

## Web

Kernmodule sind direkt importierbare ES-Module ohne npm-Laufzeitpakete. Web Crypto erfordert sichere Origin, wie bestehende PWA/localhost. Für größere Fassungen Worker einsetzen, reine JSON-Zustände/Request-ID/Editorrevision übertragen; keine Skripte oder Reviewtexte an Dienste senden. Worker kann Snapshot- und IndexedDB-Verarbeitung übernehmen; noch kein produktiver Worker-/Editorcontroller geliefert. Der Browserharness testet die Module direkt und echte IndexedDB-Transaktionen.

IDB-Adapter benutzt eigene Datenbank-/Store-Namen; nicht die produktive Register-/Drive-Queue-DB eigenmächtig ersetzen. Bei Integration Arbeitsstand, History-Head und die dafür maßgebliche lokale Editorrevision atomar verbinden. Sonst könnten History und wiederhergestellte Autosave-Fassung nach Absturz auseinanderlaufen. Für das bestehende 0.5-Queue-/Commit-Protokoll ist dies eine ausdrücklich zu prüfende spätere Integration, keine versteckte Formatänderung.

Browserquota, Speicherdauer/Persistenzrechte und private Bundle-Backups behandeln. Ein `TransactionAbort` ist kein erfolgreicher Speichervorgang. Veralteter Head darf nicht durch LWW überschrieben werden. Der Testharness prüft Konflikte, beschädigte immutable Objekte mit Rollback und Trennung zweier Projekte. Produktive PWA-Offline-/Reload-/Autosave-/UI-Integrationen bleiben offen.

## Windows / Qt

Ein unveränderter Qt-Widgets-Build führt diese ES-Module nicht direkt aus. Es wurde keine Node-, Qt-WebEngine- oder andere zusätzliche Laufzeit in die Anwendung eingebaut. Zwei konkrete spätere Wege:

1. Eine bewusst gewählte lokale JS-Laufzeit nutzen und dieselben Kernmodule ausführen. ESM, Web Crypto, `structuredClone`, private Klassenfelder und Unicode-Funktionen des konkreten Kits prüfen; QJSEngine ist kein ungeprüfter Ersatz. IPC muss UTF-8, Revisionen, Grenzen, Abbruch und vertrauliche Fehlerausgabe abdecken. Noch kein fertiger Node-Prozessdienst mitgeliefert.
2. Dünnen Qt/C++-Adapter nach demselben Datenvertrag implementieren und dieselben synthetischen Archive/Vektoren prüfen. SHA-256 mit QCryptographicHash; Payloadbytes vor JSON-Parsing hashen, beim Lesen nicht über anders formatierte QJsonDocument-Ausgabe verifizieren. Für Schreiben eine zu ECMAScript/JCS passende kanonische Serialisierung verwenden, insbesondere Zahlendarstellung, Integer-Schlüssel und Unicode. Bereits gespeicherte Payloadstrings können bytegetreu erhalten bleiben.

Ein nativer SQLite-Objektstore ist für große Bestände sinnvoller als Tausende kleine Dateien: unveränderliche Hash-Payloads plus atomare Head-/Arbeitsstandtransaktion, keine Full-Delta-Replaykette. QtSql/SQLite-Paketierung muss die Hauptentwicklung bewusst entscheiden. Der Node-Dateisystemadapter zeigt die Commit-/Konfliktlogik, ist keine behauptete native Qt-Integration. Die CI prüft die isolierte Node-Schnittstelle unter Windows/Linux; das ersetzt keinen Qt-/Windows-Anwendungstest oder Stromausfalltest.

## Ansichten und Nummern

Versionsauswahl/nebeneinanderliegender Vergleich verwenden stabile Fassungs-IDs und semantische Diffdaten. Anmerkungssymbole und Filter sind flüchtige Randdekorationen ohne Textlauf, Pagination, PDF-Inhalt oder breite Kommentarflächen. Historische Ansicht ausdrücklich schreibgeschützt; Kopie als neue Arbeitsgrundlage zulässig. Keine Annotationstexte in Undo-Logs/Telemetrie ausgeben.

Take-Identität ist die Rollenabsatz-ID. Normale Nummern bleiben Ableitungen der aktiven Produktionsreihenfolge. Deaktivierte Takes verschwinden aus regulärer Zählung, Alternativwechsel behält den Take-Rollenabsatz. Historische Nummern können aus der damaligen Projektion gelesen werden. Der Ausgangsstand hat laut Vertrag **keine explizite Produktionsnummernsperre**. Das Modul erfindet keine. Vor einer späteren Sperrfunktion muss ein eigener Vertrag festlegen, ob archivierte Nummern als Lücken reserviert werden und Wiederherstellung Duplikate blockiert. Unbekannte vorhandene Nummernfelder werden archiviert, aber nicht heimlich umgedeutet.

## Drive und Datenschutz

Diese Projektgeschichte ist kein Ersatz des 0.5-Drive-Protokolls. Projekt-UUID wiederverwenden, History-Heads/Versions-IDs nicht als Drive-Revisionen ausgeben. Später könnten unveränderliche CAS-Objekte transportiert und Katalogköpfe mit erwartetem Basisstand abgeglichen werden. Unterschiedliche Katalogköpfe benötigen sichtbare Verzweigung/Auswahl, kein stilles Überschreiben oder automatischer Skriptmerge. Lokale Queue und natives Dokument bleiben beim bestehenden Owner; kein Drive-Zugriff in diesem Auftrag.

Private Notizen, erledigte/gelöschte Audittexte, alle Fassungen, Originalimportcontainer und Grafiken gehören ins private Projektarchiv. Bundle-Export ist **kein Sprecherskript** und nicht für öffentliche Weitergabe gedacht. Hashes anonymisieren Inhalte nicht und bieten keine Verschlüsselung. Dateipfade/OS-Fehler im Host nur angemessen redigiert protokollieren. Es wurden ausschließlich synthetische Skripte, Personenhinweise und Grafiken verwendet.

## Integrationsprüfungen durch die Hauptentwicklung

Bestehende Qt-/Playwright-Suiten gemäß TESTING ausführen, sobald echte Hooks/Undo/Persistenz/Export verändert werden. Zusätzlich: aktuelle 0.5-Revision/Commitmarken, Fassungswechsel, Szene-/Take-DnD, Undo/Redo, Konfliktanzeigen, Quota/Crash-Recovery, klare historische Anmerkungsherkunft und Ausschluss aus PDF/Casting/Spielzeit. Weitere PDF-Anforderungen stehen in PDF_IMPORT.md. Keine dieser produktiven Prüfungen wurde durch den isolierten Testharness vorweggenommen.
