# Freigegebene Veröffentlichung · Story Room und Dateimenü

Der Anwender hat nach der geprüften B19-Umsetzung ausdrücklich die Veröffentlichung
der **Webversion und des Windows-Downloads** beauftragt. Diese Freigabe ersetzt
für diesen Anschluss die frühere reine Vergleichs-/PR-Lieferung.

Grundlage ist der geprüfte Menüstand aus PR #25 (`65ba86d`, Programm `3a938c6`)
mit dem bisherigen gemeinsamen Windows-/Story-Room-/Modellvergleichsstand.
Der bereits öffentliche Zweig `feature/web-workplace-publication` auf `b9e54aa`
wird vollständig einbezogen. So bleiben die schon ausgelieferte Papierkorrektur,
die reguläre Drive-Konfiguration und der kompatible Produktionsrückweg erhalten.
Der Produktdiff gegenüber dem Menüstand besteht ausschließlich aus den 14 bereits
veröffentlichten Papierzeilen in PagePresenter, Pagination und CSS.

Veröffentlichung über den vorhandenen freigegebenen Pages-Zweig und dieselbe
Adresse https://larseickstaedt.de/Stromscript/. Kein Merge nach main oder Wechsel
der Hosting-/Kontoeinstellungen. Normale vollständige Browser- und Schreibprüfungen,
gebaute Papierprüfung und Rückwegprüfung gehen der Umschaltung voraus. Danach
werden exakte öffentliche Quelle, Manifest-Hashes, Schreiben, Offlinebetrieb,
PDFs, Papierstart und die neuen Menüwege geprüft.

Das Windows-Paket wird mit derselben regulären Drive-Konfiguration neu gebaut.
Die unveränderten nativen Komponenten aus `0363e40` werden übernommen, Menüs,
Dateien, Szenensprünge und Papierstart im tatsächlichen Programm geprüft und
anschließend sämtliche aus dem ZIP entpackten Dateien verglichen. Eine erneute
Menü-/Exportprobe startet die entpackte App mit bereinigtem PATH.

Der öffentliche Download erscheint als neue DEV-Vorabversion mit eigenem Tag;
vorhandene Releases werden nicht überschrieben. Die dokumentierten offenen
GDI-Leistungsgrenzen, ausstehender echter Google-Geräteabgleich und die fehlende
empirische Kalibrierung werden in den Veröffentlichungshinweisen erhalten.
Keine weiteren Änderungen an Schriftzeichnung oder Zeitmodell.

Vorabprüfung der zusammengeführten Produktdateien: TypeScript/Vite-Build,
zwei echte Menü-/Exportfälle und beide gebauten Papier-Neuladefälle in Chromium
bestanden. Die nachfolgenden Workflow- und öffentlichen Auslieferungsnachweise
werden hier nach dem tatsächlichen Abschluss ergänzt. Kein Prüfauftrag an den Autor.
