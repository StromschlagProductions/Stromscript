# Gemeinsamer Windows-Stand – Integration in Prüfung

Verbindlich ist der [Integrationsauftrag auf main 4c47474](https://github.com/StromschlagProductions/Stromscript/blob/4c474744e9707c01e1a0b3834d9ce5eb55752241/docs/BACKLOG.md#L569). Eigene Arbeitskopie und Branch `integration/current-web-native`; weder main noch die beiden Quellbranches werden zusammengeführt oder ersetzt. Keine Webbereitstellung und kein Release.

## Tatsächlich zusammengeführte Quellen

- PR #15: `acb741b1d143f20670d1cdebfe8816412d93e96e`, geprüftes Programm `4d612336c4585d9aa48d8f89cb40dea87dd07b01`.
- PR #18: `ef4f9d977c8f08c05654942230946b4997a5aff8`, geprüftes Programm `055bb9c84b34908dea32e0c0dccc9b8f1d9e5e1b`; enthält #17 und #16.
- Gemeinsamer Vorfahr: `1dd4741981b15b76a0a05e6cae131104ac7ba65e`.
- Echte Zusammenführung der Historien in `30423ce`, danach aktuelle main-Vorgaben bis `4c47474` in `8c248d2`. Keine doppelte Übernahme der Timeline.

`main.ts` initialisiert den gemeinsamen Runtime-Dienst genau einmal und reicht ihn an die Werkstatt. Native GDI-Ausgabe bleibt erhalten. Service Worker und Webupdates sind auf den Browser beschränkt; der native Stage entfernt sw.js. Tauri-Prüfauswahl ist die Vereinigung beider Stände. Drive-Testoptionen behalten sowohl native Aufrufe ohne Browserrouting als auch die WebKit-/Worker-Simulation. Die Performance-Fassade behält den nativen GDI-Parameter sowie die gebaute Browservariante. Browserkorrektur der Seitenschatten bleibt ausdrücklich auf nicht-native Fenster begrenzt. Aktuelle Anforderungen und ältere Nachweise aus beiden Backlogs bleiben erhalten.

## Prüfungen am gemeinsamen Stand

- Typprüfung und Produktionsbuild bestanden.
- 21 gezielte lokale Chromium-Fälle bestanden: Story Room, fünf Modelle, vollständige Hilfe, Szene 01–100 mit Vorspann, Projektidentität, Auswahl/Undo, native Projekt-/Drive-Verträge, konkurrierende und unterbrochene Cloudantworten sowie GDI-/Framebuffer-/Versionsschutz.
- Der tatsächliche gebaute Windows-Nachweis steht noch aus. Alte Leistungswerte qualifizieren diese Zusammenführung nicht.

Der neue native Integrationstest verzögert ausschließlich das Absenden eines echten nativen Zeichenauftrags. Danach laufen echter GDI-Dienst, Originalfonts und echte Antwort; keine simulierte Glyphengrafik. Der Weg Schreiben → Story Room → Modell/Hilfe → Skript und ein schneller Projektwechsel werden bei ausstehendem Auftrag geprüft, einschließlich sichtbarer Fläche, Text, Auswahl, Scroll und Undo. Er zählt außerdem Runtime-Worker und native Service-Worker-Registrierungen. Bestehende native Schrift-/Dichte-/PDF-/Takt-/Datei-/18-Projekt-Prüfungen laufen am selben Paket. Sechs Zoomstufen mit unveränderten Grenzen, 125/150 % vorrangig.

Windows-Paket soll `STROMSCRIPT.exe` samt `gdi` und den mitgelieferten Qt-/MSVC-Bibliotheken enthalten. Der Testprozess erhält ausschließlich den Windows-Systempfad; installierte Qt-Werkzeuge dürfen fehlende Paketdateien nicht verdecken. Eine Wiederprüfung reiner Teständerungen kann das eindeutig gepinnte vorhandene Paket mit VERSION-/EXE-SHA256-Prüfung verwenden.

Die gebaute Browserprüfung erfolgt getrennt mit synthetischem Google-Dienst und bestehenden Prüfwegen, ohne Veröffentlichung. Öffentliches Altprogramm wird für die vorhandene Updateprobe ausschließlich gelesen. Reale private Google-Anmeldung oder persönlicher Gerätewechsel sind dadurch nicht nachgewiesen.

## Erhaltene Grenzen

Die auf main dokumentierte Meldung SetThreadDescription am Bürorechner bleibt erhalten. Qt 6.8 setzt Windows 10 ab 1809 beziehungsweise Windows 11 voraus; die konkrete betroffene Sitzung ist nicht bekannt. Die native Anwendung nutzt Microsoft WebView2. Kein automatischer Wechsel auf eine Ersatzschrift und keine neue Legacy-Windows-Forschung. Das ist laut Auftrag kein Hindernis für die Integration; am Arbeitsplatz ist die Webversion vorgesehen, deren Bereitstellung Codex A getrennt betreut.

Persönliche Schriftbildabnahme bleibt offen. Original-Bohemian fehlt weiterhin. Spielzeitkern bleibt unverändert und unkalibriert; Modelle sind optionale Orientierung, keine behauptete Erkennung von Dramaturgie. Frühere fachliche und gestalterische Abnahmen bleiben erhalten. Ausschließlich synthetische Daten für Nachweise und Bilder.
