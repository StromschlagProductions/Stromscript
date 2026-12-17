# Freigegebene Webbereitstellung aus PR #18

> Aktuell: Papier-Startkorrektur am 17.12.2026 öffentlich auf `7afb399` ausgeliefert und geprüft; siehe [PAPER_WEB_PUBLICATION.md](PAPER_WEB_PUBLICATION.md). Die nachfolgenden Angaben dokumentieren die frühere Erstveröffentlichung.

**Veröffentlicht und öffentlich geprüft:** `3b1950a` unter
https://larseickstaedt.de/Stromscript/. [Abschlussbericht](WEB_PUBLICATION_RESULT.md).
Die unten dokumentierte Branchsperre wurde nach der Administrationsänderung
des Anwenders aufgehoben; historische Vorbereitungsnachweise bleiben erhalten.

Der Anwender hat die Veröffentlichung unter https://larseickstaedt.de/Stromscript/
einschließlich Story Room ausdrücklich freigegeben. Dieser Branch stammt unverändert
vom geprüften PR #18 (`ef4f9d9`, Programm-/Prüfstand `055bb9c`). Änderungen dieser
Übergabe betreffen ausschließlich Bereitstellung, öffentliche Abnahme und Nachweise.
`web/src`, gemeinsame Module, Schriften und Tauri bleiben gegenüber PR #18 unverändert.
Kein Merge von PR #15 oder laufender Schriftentwicklung; kein Merge nach main.

## Vor der Umschaltung

Der bestehende Pages-Workflow baut mit der produktiven Konfiguration aus
`shared/drive-v1.json` und dem bereits vorhandenen Picker-Secret. Kein Prüf-Badge,
keine synthetische OAuth-ID. Vor Deployment werden die bestehenden Browser- und
Schreibprüfungen ausgeführt. Danach baut derselbe Job eine kompatible Rückfallfassung
mit derselben produktiven Konfiguration und prüft Kandidat → Rückfall einschließlich
wartendem Worker, dauerhaftem Text, gehaltenem Upload und echtem Browserprofilneustart.

Rückfallquelle: `78a6167a1bcfd712ce6b6504b34cad7e1f422653` auf
`feature/web-workplace-rollback`: gemeinsamer PR-17-Stand `3412eee` mit ausschließlich
dem integritätsprüfenden, wartenden Offline-Worker aus PR #18. Die geteilte Ablage
bleibt kompatibel. Kein Zurücksetzen von IndexedDB, Browserprojekten oder Uploadabsichten.
Die frühere öffentliche 0.6.4-Ausgabe wird lesend gesichert, aber wegen ihres alten
Workers und älteren Ablageschemas nicht blind zurückgespielt.

Das Artefakt `STROMSCRIPT-compatible-rollback` hält die geprüfte statische Fassung,
Quellidentität und Manifestprüfung für 90 Tage bereit. Zusätzlich bleibt die Quelle
im eigenen Branch erhalten. Programm-Caches sind keine Sicherung der Projekte.

## Konkrete Aufrufe für Betreiber

Veröffentlichung des freigegebenen Zweigs über den bestehenden Workflow:

```sh
gh workflow run web-pages.yml --ref feature/web-workplace-publication -f qa_only=false -f publish_proof=false --repo StromschlagProductions/Stromscript
```

Falls die tatsächlich veröffentlichte Fassung einen Rückfall erfordert, denselben
Workflow mit der ID des abgeschlossenen Veröffentlichungslaufs starten:

```sh
gh workflow run web-pages.yml --ref feature/web-workplace-publication -f qa_only=false -f publish_proof=false -f restore_from_run=VEROEFFENTLICHUNGSLAUF --repo StromschlagProductions/Stromscript
```

Der Rückweg akzeptiert nur ein abgeschlossenes Laufartefakt dieses eigenen
Veröffentlichungszweigs, den festgelegten kompatiblen Quellcommit, Produktionsmodus
und passende Prüfsummen sämtlicher Programmdateien. Er baut nichts aus main nach,
ändert keine Projekte und veröffentlicht keine Desktop-Schriftänderungen. Die
öffentliche Prüfung läuft anschließend auch für die Rückfallfassung. Ein bereits
offener Editor wird nicht zwangsweise übernommen: normale Worker-Aktivierung nach
Schließen aller STROMSCRIPT-Tabs, ohne Browserdaten zu löschen.

## Öffentliche Abnahme

`web/scripts/check-public.mjs` prüft die wirkliche HTTPS-Adresse, Quellcommit,
Einstieg und sämtliche Manifest-Hashes, produktive öffentliche OAuth-Konfiguration,
Schreiben/Speichern/Neuladen, Offline-Schreiben/Neuladen, alle fünf Story-Room-Modelle,
Offline-Hilfe und erstmals offline erzeugtes PDF für beide Profile einschließlich
Schrifteinbettung und Projektdateiname. Es verwendet ausschließlich isolierte,
synthetische Browserdaten. Aufnahmen und PDF liegen im öffentlichen Prüfarbeitsartefakt.

```sh
cd web
STROM_PUBLIC_URL=https://larseickstaedt.de/Stromscript/ STROM_EXPECTED_COMMIT=QUELLCOMMIT node scripts/check-public.mjs
```

Die Drive-Konfiguration ist kein Beweis erfolgreichen Geräteabgleichs. Simulierte
Google-Prüfungen werden weiterhin als solche ausgewiesen. Ohne tatsächlichen
Nachweis in autorisierten STROMSCRIPT-Sitzungen wird kein echter Windows-/Google-
Geräteabgleich bestätigt. Keine Zugangsdaten, privaten Skripte oder Referenzdaten
werden veröffentlicht. Laufzeitprognose bleibt unkalibriert.

Berührte Katalogpunkte: B15, B16, I01, I08, I19, I22. Der aktuelle main-Katalog wurde
gelesen; seine parallelen Windows-Integrationshinweise bleiben unberührt. Der
Bereitstellungsnachweis wird nach tatsächlicher öffentlicher Prüfung ergänzt.

## Historischer Zwischenstand vor Umschaltung

**Noch nicht veröffentlicht.** GitHub antwortet beim Ergänzen der exakten
Deployment-Branchregel mit `HTTP 403: Resource not accessible by integration`.
Die Umgebung `github-pages` erlaubt unverändert nur `main` und `dev/web-0.1`.
Benötigt ist ausschließlich die zusätzliche Branchfreigabe
`feature/web-workplace-publication`; keine gelockerte globale Regel. Der Anwender
wurde um diese konkrete Administrationshandlung gebeten. Kein Workflow wurde zur
öffentlichen Umschaltung gestartet, kein main-/Altbranch wurde verändert.

[PR #19](https://github.com/StromschlagProductions/Stromscript/pull/19) hält die
Bereitstellungsänderungen getrennt von PR #18 und der Schriftarbeit. Lokaler
Produktions-Vorprüfstand ist `ad4626f`; nachfolgende Berichts-/Ignore-Dateien ändern
den Anwendungscode nicht. [Maschinenlesbarer Vorbereitungsnachweis](publication-checks/preparation.json).
Sechs Paketfälle in Chromium/WebKit bestanden. Kandidat → kompatible Rückfallfassung:
zwei weitere Fälle bestanden, einschließlich echtem Profilneustart und ausstehendem
Upload. Der Rückfallvalidator akzeptiert das passende Paket und verwirft QA-Modus,
falschen Quellcommit und beschädigte Dateien. Produktionsabnahme am lokalen
Prüfserver: [Kandidat](publication-checks/local-production-preflight.json),
[Rückfallfassung](publication-checks/local-compatible-fallback.json).
Diese lokalen Nachweise sind ausdrücklich keine Abnahme einer neuen öffentlichen
Fassung und kein echter Google-Geräteabgleich. Öffentliche Aufnahmen folgen erst
nach tatsächlich erfolgreicher Bereitstellung.
