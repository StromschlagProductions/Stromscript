# Entwicklungsbericht · Sprach- und Schreibwerkzeuge

## Übergabestand

Eigener Branch `feature/language-tools`, eigener Worktree `/workspace/work/language-tools`. Ausgangspunkt: `135ad41416cdd053f1c572317ae7083fdc3108ab`, damals aktueller Remote-main (0.4.4 DEV). Der vorhandene Branch `feature/runtime-analysis` mit Commit `8f2aae6d632562ac26bf1388f80038065dfee563` bleibt unverändert. Kein Merge, keine Anwendungsveröffentlichung und kein Release.

Die isolierte Grundlage liegt unter [shared/language-tools](../shared/language-tools/README.md). Änderungen betreffen ausschließlich dieses neue Modul, dessen Test-Workflow und diesen Bericht samt synthetischen Benchmarkmessungen. Die produktiven C++-/TypeScript-Editoren, Verwaltungsfenster, Google Drive, Spielzeit/Timeline, GEORGE/STEVEN/Whisper und das produktive Dokumentformat sind unverändert.

## Untersuchung und Entscheidung

Gelesen wurden Repository-Vorgaben, EDITOR_BEHAVIOR/FILE_FORMAT/SHARED_CONTRACTS/TESTING und die Dokument-/Analyse-/Textflussmodelle beider Anwendungen. Stabile Absatz-/Rollen-IDs, Typen 0–10 und Run-Tripel/-Vierer bilden die API-Grundlage. Bestehende Qt-Suche bietet eine einfache Textsuche mit Umlauf; Web verwendet den Browser-Spellchecker. Eine gemeinsame Wörterbuch-/Synonym-/Ersetzungsbasis war nicht vorhanden.

Hunspell nativ, hunspell-asm, hunspell-wasm und nspell wurden untersucht. Gewählt wurde **echter Hunspell über hunspell-wasm 0.3.0**, ohne transitive Laufzeitabhängigkeiten. Native Probe und WASM verwenden dieselben mitgelieferten C++-Quellen und vorbereiteten UTF-8-Daten. Keine zweite selbst entwickelte Rechtschreib-Engine. [Daten- und Lizenzübersicht](../shared/language-tools/DATA_LICENSES.md) begründet die Auswahl und die Abgrenzung zu LibreOffice-frami/MyThes.

## Gelieferte Funktionen

| Bereich | Ergebnis |
| --- | --- |
| Rechtschreibung | Reale deutsche Hunspell-Prüfung, Korrekturvorschläge auf Anfrage, Flexionen/Komposita, Umlaute/ß; transparente ẞ-Affixergänzung |
| Skriptsemantik | Elementtypen, Rollen-/Ortswissen, Szenenpräfixe, UTF-16-Offsets, keine stillen Dialogkorrekturen |
| Inkrementelle Prüfung | Absatzcache, begrenzter Wortcache, kontextabhängige Invalidierung, Dokument-/Snapshotidentität |
| Wörterbücher | Persönlich, Projekt, Serie; stabile IDs, mehrere aktive Listen, NFC/Großschreibung, Hinzufügen/Entfernen, deterministischer JSON-Import/-Export |
| Ignorieren | Einmalig pro Fundstelle oder flüchtig für ein Dokument, getrennt von Basis-/Benutzerwörterbüchern |
| Synonyme | Vollständiger gehashter OpenThesaurus-Snapshot, 48.648 Bedeutungsgruppen, Mehrwortbegriffe, Registerangaben, konservative Stamm-/Formbehandlung |
| Suche | Wörtlich/optional Regex, Großschreibung, ganze Wörter, Vorwärts/Rückwärts/Umlauf, Filter nach Typ/Rolle/Szene |
| Ersetzen | Separater prüfbarer Plan, Einzel-/Alle-Ersetzung, geschützte Rollenüberschriften, Erhalt von IDs/Stilen/Metadaten, atomare Stale-Prüfung |
| Hintergrund/Offline | Getesteter Module Worker, ausschaltbare Funktionen, keine externen Dienste oder Skriptübertragung |
| Native Grundlage | Separater C++-Probe-Build und WASM-Paritätsvektoren, ohne Eingriff ins Haupt-CMake/Qt-Projekt |

Die [API](../shared/language-tools/API.md) ist durch TypeScript-Deklarationen und einen typgeprüften Verbraucher dokumentiert. [Integrationsanleitung](../shared/language-tools/INTEGRATION.md) behandelt Web-Worker/Offlinecache, native Qt-Anbindung bzw. gemeinsame Laufzeit, private Sidecars, Revisionen, Undo, PDF-/Layout-Ausschluss und spätere Drive-Konflikte. Keine dieser Integrationen wurde unbemerkt in die Anwendung eingebaut.

## Daten, Datenschutz und Weitergabe

`dictionary-de@3.0.0` stellt den kompakten igerman98-Grundbestand bereit; Rohdatenstand gemäß Hinweis 1999–2016, nicht als vollständiges Lexikon aller neuen Wörter/der Regelwerksrevision 2024 ausgegeben. Ein gezielter Hunspell-ICONV-Zusatz akzeptiert das amtliche große ẞ in `STRAẞE`, ohne `Straẞe` oder `Strasse` freizugeben. Roh- und abgeleitete Affixdatei haben getrennte Prüfsummen; die Anpassung ist offengelegt und unter GPL-3.0 für **diese Daten** gekennzeichnet. Es wurde keine allgemeine Projektlizenz festgelegt.

OpenThesaurus-Snapshot: Exportkopf 2026-12-13 23:20, Copyright Daniel Naber, LGPL 2.1 oder später gewählt; originale Lizenztexte/Quellhinweise erhalten. Der Text wurde nur verlustfrei gzip-komprimiert, nicht inhaltlich umgeschrieben. Quellen, Lizenzen und Hashes stehen im Modulmanifest; Original-Hunspell-Quellen/Builddateien liegen zusätzlich als öffentliches Quellarchiv bei. Datenaufbereitung arbeitet nach `npm ci` ohne Netzwerk und überprüft die Hashes. Modulinterne Git-Attribute fixieren LF-Zeilenenden für plattformstabile Prüfsummen; der Browser-CI-Job verwendet das von Playwright unterstützte Ubuntu 24.04.

Keine privaten Originalskripte, persönlichen Wortlisten oder echten Produktionsdaten verwendet. Checker-Caches und Änderungspläne enthalten lokalen Text/Fragmente und dürfen später nicht protokolliert oder synchronisiert werden. Der Worker liefert bei Fehlern nur einen generischen Code.

## Tatsächlich ausgeführte Prüfungen

- **54 automatische Tests** unter Node v24.22.3/Linux: echte deutsche Wörter/Fehlerpaare, Umlaute/ß/ẞ, Komposita/Flexionen, Fantasienamen/Orte, Skripttypen, Umgangssprache, alle Wörterbuchscopes, Importkonflikte, Ignorieren, Cacheverhalten, Synonyme/Morphologiegrenzen, Suchoptionen, Regex/Nulltreffer, formatübergreifende Ersetzungen und unveränderte Identitäten/Metadaten.
- **Native C++-/WASM-Parität: 20 Vektoren bestanden**, lokal mit g++/C++17 aus exakt dem beiliegenden öffentlichen Quellarchiv gebaut. Kein Qt-Anwendungsbuild dafür nötig.
- **TypeScript 5.9.3**: `--strict`, `--noEmit`, `--module nodenext`, typisierter API-Verbraucher bestanden.
- **Chromium/Dedicated Worker bestanden**: identische synthetische Befunde, volle Synonym-/Such-/Planfunktion, Cachewiederverwendung, Deaktivierung. Nach Initialisierung alle HTTP-Anfragen gesperrt; weitere Prüfungen erfolgreich. Keine externen Anfragen beobachtet.
- Eigener CI-Workflow: Node 22/24 auf Linux und Windows einschließlich Typprüfung und nativem CMake-Paritätsprobe-Build; zusätzlicher Chromium-Workerjob. Nur Tests, `contents:read`, keine Deployment-/Release-Berechtigung. Ergebnis des bereitgestellten Commits ist im zugehörigen GitHub-Actions-Lauf nachvollziehbar.

Synthetische Quelle: `shared/language-tools/fixtures/synthetic.json`. Test-HTML und Loopback-Server sind ausschließlich Testharness, keine neue produktive Benutzeroberfläche.

## Performance · synthetische Messung

[Maschinenlesbarer Lauf](language-tools-benchmark.json): 12,001 Absätze, 6,000 Dialoge, 60,004 Tokens, sieben Durchläufe. Node v24.22.3, Linux x64, AMD EPYC 9V74 80-Core Processor; keine private Produktion. „Erste Prüfung“ verwendet je Durchlauf einen neuen Checker; WASM/Dateidaten sind bereits initialisiert.

| Vorgang | Median ms | P95 ms |
| --- | ---: | ---: |
| Erste Skriptprüfung (neuer Checker) | 108.55 | 374.28 |
| Unverändertes Skript | 17.72 | 28.20 |
| Ein geänderter Dialogabsatz | 19.40 | 36.97 |
| Suche in Dialogen | 12.44 | 23.86 |
| Ersetzungsplan und Anwendung | 48.58 | 77.58 |
| Synonymabfrage „Bank“ | 0.16 | 1.35 |

WASM/Grundwörterbuch-Erstinitialisierung: 126.22 ms; Thesaurus-Laden/Index: 730.07 ms. Bei einer Dialogänderung wurden **1 Absatz / 11 Tokens** neu geprüft, 12.000 Absätze wiederverwendet, ein neuer Engine-Aufruf. Die verbleibende Zeit umfasst Dokumentvalidierung/Metadatenprojektion. Keine harte Zeitbestehensgrenze; sieben Messungen und diese CPU belegen keine allgemeine Gerätegarantie. P95 entspricht bei dieser kleinen Stichprobe dem größten Einzelwert.

## Größen und technische Voraussetzungen

WASM 811.567 Bytes, Emscripten-Loader 67.406 Bytes; gesamter erzeugter Engine-Dateibaum 939.498 Bytes. Vorbereitete deutsche Affixdatei 19.445 Bytes, Wörterbuch 1.118.194 Bytes. OpenThesaurus 4.086.013 Bytes unkomprimiert bzw. 1.583.271 Bytes im Repository-Snapshot. Originalquellen/Lizenzen werden getrennt mitgeliefert; Entwicklungswerkzeuge kommen nicht in den Produktivbrowser.

Browser benötigt ES-Module, Module Worker, WebAssembly und lokale Offline-Assets. Native Qt-Anbindung kann dieselbe C++-Bibliothek/Daten ohne Node verwenden. Die gemeinsame JS-Projektion ist jedoch noch kein fertiger C++-Adapter; eine bewusste Laufzeit- oder vertragsgleiche Portierungsentscheidung der Hauptentwicklung bleibt erforderlich. Keine neue Laufzeitabhängigkeit wurde in die bestehende Anwendung eingebaut.

## Verbleibende Grenzen und Entwicklungsstopp

- Kein Grammatik-/Stilprüfer und kein Beleg vollständiger Abdeckung aller aktuellen Wörter. Umgangssprache/Eigennamen bleiben bewusste Autorenentscheidungen.
- Synonyme sind bedeutungsgruppiert, aber ohne automatische kontextuelle Bedeutungswahl. Komposita-Fragmente werden nicht als Stämme des ganzen Wortes benutzt; unzuverlässige Flexionen bleiben ausdrücklich nicht verfügbar.
- JavaScript-Regex ist nur mit kündbarem Worker sinnvoll; Qt-/PCRE2-Semantik darf später nicht ungeprüft gleichgesetzt werden.
- Benutzerwörterbücher haben noch keine produktive Speicher-/Drive-Anbindung; Importrevisionen sind kein automatischer Mehrgeräte-Merge.
- **Nicht durchgeführt:** produktive Windows-/Web-Editorintegration, PDF-/Seitenlayout-/Undo-Abnahme in den Hauptanwendungen, Windows-Dateipfade mit Nicht-ASCII-Zeichen, PWA-Coldstart über die bestehende öffentliche Anwendung und breite manuelle Sprachabnahme. Die isolierten Browser-/C++-Prüfungen ersetzen diese Nachweise nicht.

Nach Bereitstellung des Entwicklungsbranches endet die Arbeit. Zusammenführung, Integrationsentscheidungen und jede öffentliche Bereitstellung übernimmt ausschließlich die Hauptentwicklung.
