# STROMSCRIPT 0.6.2 DEV · Drive-Speicherkorrektur

0.6.2 behebt die Abhängigkeit von einem im Browser fehlenden v3-ETag-Header. Bestehende aktuelle Dateien werden mit dem dokumentierten v2-JSON-ETag und einem einzelnen bedingten Multipart-PUT aktualisiert. Der Konfliktschutz bleibt bestehen. Projektidentitäten, Drive-Zuordnungen, lokale Sicherungen, ausstehende Uploads und Fassungen bleiben erhalten. Die Laufzeitintegration bleibt zurückgestellt; keine zusätzlichen Funktionen oder Layoutänderungen.

[Technische Ursache, Schnittstellen, Ablauf und Testgrenzen](DRIVE_CONDITIONAL_062.md) · [Gelesene Discovery-Verträge mit Prüfsummen](drive-contract-062.json).

## Bereitstellung

[Web öffnen](https://larseickstaedt.de/Stromscript/) · [Windows-x64-ZIP](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.6.2-DEV/STROMSCRIPT-v0.6.2-DEV-Windows-x64.zip) · [Release](https://github.com/StromschlagProductions/Stromscript/releases/tag/v0.6.2-DEV).

Release-Quellstand: [`a2d4379`](https://github.com/StromschlagProductions/Stromscript/commit/a2d43798bd21cd6de8e1b4a3ca3fdfa9b434c67c). [Web-CI 49528015828](https://github.com/StromschlagProductions/Stromscript/actions/runs/49528015828) und [Windows-CI 49528030821](https://github.com/StromschlagProductions/Stromscript/actions/runs/49528030821) sind erfolgreich. Frühere Releases bleiben erhalten.

## Prüfergebnisse

- 176 bestandene Browserfälle: 88 Chromium und 88 WebKit. Dazu zwei bestandene Build-Konfigurationsprüfungen. Lokal: 88 Chromium-Fälle und 49 Qt-Prüfungen erfolgreich.
- 49 bestandene Qt-Prüfungen im Windows-Build auf Windows Server 2022. Portable EXE aus entpacktem Paket gestartet. Tatsächliche App-Aufnahmen im System-Hell-/Dunkelmodus und mit Qt-Geräteskalierung 125/150/200 % erfolgreich. 70 von 71 Hell-/Dunkel-Bildpaaren sind innerhalb der Anwendung identisch; nur der gesamte Desktop unterscheidet sich.
- Erstanlage und drei weitere Aktualisierungen derselben Datei ohne v3-ETag-Header. Private unbekannte Eigenschaften bleiben erhalten.
- Fehlende sowie schwache, unquotierte, leere und Wildcard-Kennungen lösen keine Ersetzung aus.
- Änderung unmittelbar vor dem Commit: 412 ohne Mutation von Inhalt oder Metadaten. Externe Inhalte und divergierende Revisionszweige bleiben unangetastet.
- Verlorene Commit-Antwort: erneuter Versuch bestätigt den bereits geschriebenen Stand ohne zweite Änderung oder neue Historienrevision.
- Web und Qt: lokaler Stand nach gescheiterter Veröffentlichung und Neustart erhalten; erneutes Speichern ohne Neuimport bestätigt dieselbe aktuelle Datei- und Projekt-ID. Bereits gesicherte Fassungen und die vorab gespeicherten IDs ausstehender Uploads bleiben erhalten.
- Öffentliche Web-Version: HTTP 200, Titel STROMSCRIPT, geprüfter Einstieg `/Stromscript/assets/main-Di8FuxbM.js`. Bisherige Seiten-/Schreibfluss-/Verwaltungsprüfungen bleiben erfolgreich.

[Web-Aufnahme](bilder062/Web-Live.png) · [Windows-App](bilder062/Windows-Light-Editor.png) · [Synthetisches verbundenes Konto](bilder062/Windows-Light-Google-Verbunden.png) · [Getrenntes Konto](bilder062/Windows-Dark-Google-Getrennt.png) · [Öffentlicher Web-Nachweis](bilder062/evidence.json) · [CI-Nachweise](bilder062/ci-evidence.json).

Windows-ZIP: 14248027 Bytes; SHA-256 `e61b0c098d597cb264161daa8196be555f1e84181ba6a6a8c50330cc6ad72829`. ZIP-CRC, x64-PE, Laufzeitdateien und Lizenzen geprüft. Nach Freigabe wurde das ZIP ohne Anmeldung erneut heruntergeladen und bytegleich bestätigt: [Paketprüfung](bilder062/package-evidence.json), [öffentlicher Download](bilder062/public-download-evidence.json).

## Offene echte Google-Abnahme

Die offiziellen API-Beschreibungen wurden gelesen; die Speicher- und Konkurrenzfälle verwenden simulierte Antworten und ausschließlich synthetische Inhalte. Dies ist **kein authentifizierter End-to-End-Nachweis gegen Google**. Der konkrete CORS-Header des betroffenen Kontos und Googles tatsächlicher v2-If-Match-Commit wurden ohne private Anmeldung nicht getestet. Im privaten Konto stehen Erstanlage, wiederholte Aktualisierung, Wiederaufnahme und Konkurrenzprüfung mit zwei angemeldeten Geräten weiterhin aus. Die reale iPad-/Arbeitsplatzabnahme und physische Geräte-/Netzbedingungen werden durch Chromium/WebKit/Qt-Tests ebenfalls nicht ersetzt.

Bei weiterhin fehlender JSON-Kennung oder einer abgelehnten Bedingung wird sicher angehalten. Es gibt keine automatische ungeschützte Ersatzüberschreibung. Private Skripte und Zugangstoken wurden nicht protokolliert. Nach dieser Korrektur folgt die persönliche Abnahme.
