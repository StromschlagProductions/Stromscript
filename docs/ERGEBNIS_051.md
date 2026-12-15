# STROMSCRIPT 0.5.1 DEV

Dieser Auftrag umfasst ausschließlich die automatisch mitgelieferte Google-Picker-Konfiguration, den Wegfall manueller API-/Client-Eingaben sowie die Web-Icons und den Browser-Titel STROMSCRIPT. Keine anderen Funktionen oder Layoutänderungen.

Die gemeinsame Konfiguration wird beim Build aus `shared/drive-v1.json` und dem Actions-Secret `GOOGLE_PICKER_API_KEY` erzeugt. Web und Windows behalten ihre OAuth-IDs und `drive.file`. Windows verwendet die veröffentlichte Picker-Seite; ein Schlüssel steht nicht mehr in der Rückgabe-/Startadresse. Vorhandene Projekte, Drive-Zuordnungen, Warteschlangen, Speicherorte und Versionshistorien bleiben erhalten.

Der eingeschränkte Browser-Schlüssel ist im ausgelieferten Build technisch sichtbar. Er muss beim Betreiber auf die Picker API und die vorgesehene Website eingeschränkt sein. OAuth-Tokens und vertrauliche Anmeldedaten werden nicht in Repository oder Build-Protokolle geschrieben. [Technische Dokumentation](GOOGLE_DRIVE_05.md).

Favicon und Web-App-Icons verwenden die vorhandene Windows-Marke. Größen 16/32/48/180/192/512, Apple-Touch-Icon und Web-App-Manifest sind enthalten. Beide Browserseiten heißen STROMSCRIPT. Die private Google-Anmeldung und die tatsächliche Installation auf dem persönlichen iPad bleiben der persönlichen Abnahme vorbehalten.

Die abschließenden Build-, Veröffentlichungs- und Downloadnachweise werden nach erfolgreicher Prüfung ergänzt.
