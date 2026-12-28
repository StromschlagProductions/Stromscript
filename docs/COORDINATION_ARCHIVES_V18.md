# V1.8 / The Archives 1.0.0 – vollständig geliefert

Ausgangsbasis: `b8cd9463563e5d4c5841da17b95bb219a3274991`, aktueller Produktzweig `feature/web-workplace-publication`. Eigene Arbeitskopie/Branch: `feature/archives-v1-8`. Kein Rücksprung nach main, keine Windows-/Qt-/Tauri-Arbeit und keine parallele App-Veröffentlichung.

## Geliefert

- B73/I07: aktuelle Rollentasten in neuen diktierten Innen-/Außenszenen erhalten; bestehende szenenbezogene Entscheidungen und Projektgrenzen bleiben erhalten.
- I34/B58: die zehn WAV-Dateien aus dem bestätigten ZIP bytegleich, Originalgeschwindigkeit, eigene Leertaste/physische Modifikatoren/tatsächliche Löschung und gemeinsamer Gain. ZIP-SHA-256 `57dfb5ccbe96787dd81e3fc37e81e5f8561808dba06857a96f0b465ccb6632f9`.
- I29/I59: Erweiterungen dauerhaft letzter Werkzeuge-Eintrag, aktivierte Beratung unmittelbar davor; vorhandener Forge-Zugang bleibt.
- I42: eigenständig installierbares echtes WASM-Modul The Archives 1.0.0; wiederverwendbare API 2, eigene lokale Bibliothek und rohe Originalblobs, Weltenbaum, Texte/Lesefassung, Wiki-Links/Rückverweise, Bilder/PDF, alle drei Kontextquellen, tatsächliche Skriptzuordnungen/Fundstellen/Sprünge, eigenständiger privater Website-Entwurf, vollständige Sicherung und Markdown-Austausch, optionaler privater Drive-Abgleich mit erhaltenen konkurrierenden Fassungen.

Vertrag: [API 2 und Speicherung](plugins/LIBRARY_API2.md). Bedienung: [The Archives](hilfe/19-the-archives.md). Quellen: `plugins/the-archives/`, `web/src/plugin-library/`.

## Lokale Nachweise

Dreizehn neue Archivfälle in Chromium bestanden: echte Transaktionen/Blobs, zwei Tabs, Quota-Abbruch, Sicherung/Wiederherstellung, simulierte getrennte Drive-Geräte und unterbrochene Uploads, alle Kontextquellen, zwei Skripte und Quellsprung, getrennte Website, Installation/Deinstallation/Neuinstallation, alle 16 Core-Kombinationen sowie UI85/100/125 und eigener Splitter. Drei Bedienabläufe zusätzlich im gebauten Offlinepaket bestanden. Synthetische Originalbilder/PDFs; Screenshots tatsächlich angesehen. Die gezielte Quellenprüfung verlangt zusätzlich echte sichtbare Hunspell-Fundstellen im Skript.

Die vorherigen Diktier-/Klangprüfungen stehen im selben Arbeitsstand; vollständige bestehende Matrix, beide Engines, installierte Chrome-PWA und öffentliche Nachprüfung bleiben erforderlich. Zusätzlich prüfen 5.000 synthetische Einträge Sucherreichbarkeit, schrittweise Listen, Eingabe ohne Gesamtbestand-Lesezugriffe sowie erhaltene fremde Fassungen in einem bereits geöffneten Textfeld. Eine vollständige Sicherung wird außerdem über die echte Oberfläche in ein frisches Browserprofil wiederhergestellt; Umbenennen/Verschieben erhält dort die Links. Der Obsidian-Rundweg erhält Kategorien, Überschriften, Links und Originalmaterialien bei getrenntem privatem Website-Text. Der gezielte Nachlauf bestätigt außerdem zwei unterschiedlich benannte Materialien mit identischen Originalbytes und klar getrennte Skriptfundstellen.

Der erste CI-Lauf deckte in WebKit fehlgeschlagene Blob-Schreibtransaktionen auf. Der separate Binärstore verwendet deshalb rohe ArrayBuffer statt nativer Blob-Serialisierung; vorhandene Blob-Datensätze bleiben lesbar. Die 24 Archivfälle des vorausgehenden Kandidaten ffdcd6c bestanden anschließend in Chromium und WebKit (CI 52395352017, Schritt API 2 archives). Die aktuelle Ergänzung zur Formatgrenze besteht mit allen 13 Fällen lokal in Chromium (53,6 s); abschließende CI 52398309071 und der kanonische Produktlauf 52398365445 sind vollständig erfolgreich. Die Quota-/Atomizitätsprüfungen bleiben unverändert. Auch die 256-MiB-Metadatenformatgrenze wird vor jedem Schreib-Commit atomar geprüft, ohne den Gesamtbestand je Taste zu lesen. Ältere lokale Bereiche erhalten die Größenbuchführung beim nächsten Schreiben, ohne Autorentext umzuschreiben. Der Drive-Abgleich verlangt einen privaten Stamm und private Originale, nutzt bestätigte Prüfsummen für unveränderte Dateien, überträgt vorhandene Medien bei Textänderungen nicht erneut und repariert fehlende/beschädigte Originale mit neuen Dateien. Lokale Daten bleiben dabei erhalten. Der Abgleich lebt mit dem aktiven Modul statt nur mit dessen geöffneter Ansicht; Deaktivieren beendet seine Übertragungen.

Zwei neue Hilfebefunde (wörtliche Markdown-Sternchen und überbreite neue Suchsynonyme) wurden korrigiert; die beiden gezielten Hilfefälle bestehen danach.

## Durchgeführter serieller Veröffentlichungsablauf

1. Geprüften Kandidaten mit dem dann aktuellen Produktzweig zusammenführen und genau den bestehenden `web-pages.yml`-Ablauf ausführen. Dessen ursprüngliche Gates und Budgets bleiben bestehen.
2. Reales Releasepaket und Katalogangebot sind im getrennten Katalogarbeitszweig vorbereitet. Den API-2-Katalog erst nach erfolgreicher kompatibler Host-Bereitstellung veröffentlichen; dieser Infrastrukturbranch erzeugt keine zweite App-Bereitstellung.
3. Die neue öffentliche Archivprüfung installiert ausdrücklich aus dem wirklichen Katalog ohne Paketmock. Bestehende öffentliche Prüfungen und tatsächliche installierte PWA bleiben zusätzlich erhalten.
4. Homepage-Version und kurze Produktbeschreibung sind in einer getrennten Website-Arbeitskopie vorbereitet; erst nach erfolgreicher App-/Kataloglieferung veröffentlichen.
5. Abschließenden Lieferbericht um tatsächliche Commit-IDs, Läufe, öffentliche Installations-/Upgradebelege und verbleibende echte Geräte-/Google-Grenzen ergänzen.

Öffentliche App-Abnahme am 28.12.2026 um 23:19:45 UTC erfolgreich: Programm `357ce8e`, Katalog `8110dbb`, Homepage `b3b3f4b`. Alle 16 begleitenden PR-Abläufe, vollständige Quellmatrix, sämtliche Produktgates, 515 öffentliche Playwright-Fälle sowie vier native Chrome-/PWA-Schritte bestanden. [Vollständiger Lieferbericht](RESULT_V18_WEB.md). Simulierte Google-Transporte sind keine persönliche Konto-/Zweitgeräteabnahme. Private Originalschriften und Skripttexte wurden nicht veröffentlicht.
