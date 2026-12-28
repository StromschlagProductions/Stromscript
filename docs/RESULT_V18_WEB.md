# STROMSCRIPT V1.8 und The Archives 1.0.0

**V1.8, The Archives 1.0.0, Katalog und Homepage sind veröffentlicht und öffentlich nachgeprüft.** Die abschließende öffentliche App-Abnahme endete am 28.12.2026 um **23:19:45 UTC** erfolgreich. Ausschließlich Web-App und installierte PWA wurden geliefert.

## Technischer Lieferstand

Integration: [PR #79](https://github.com/StromschlagProductions/Stromscript/pull/79), zusammengeführter Programmcommit `357ce8e0f6ffc65f7779803631ca8285da72402e`. Kandidat `0927e1eb5a307a367aeac8db13522d5b0623c7a1` besitzt denselben Dateibaum. Kanonischer serieller Veröffentlichungslauf: [52398365445](https://github.com/StromschlagProductions/Stromscript/actions/runs/52398365445), **erfolgreich abgeschlossen**. Genau eine App-Bereitstellung am 28.12.2026 von **22:55:29 bis 22:55:44 UTC**; der Katalog folgte erst nach bestätigter öffentlicher Host-Identität, danach die Homepage.

Alle 16 begleitenden PR-Prüfabläufe des identischen funktionalen Dateistands sind erfolgreich abgeschlossen. Die vollständigen Produktgates liefen zusätzlich auf dem tatsächlichen Programmcommit vor der öffentlichen Umschaltung.

## Lieferung und Installation

Öffentliche App: <https://larseickstaedt.de/Stromscript/>. Homepage: <https://larseickstaedt.de/#stromscript>; Produktseite: <https://larseickstaedt.de/stromscript.html>. Hostversion `1.8.0`, Kanal `stable`; eigenständiges optionales WASM-Modul **The Archives 1.0.0**, Plugin-API 2.

Installation: Falls die bestehende PWA noch V1.7 anzeigt, zuerst das angebotene Programmupdate übernehmen. Dann **Werkzeuge → Erweiterungen …** öffnen, bei **The Archives 1.0.0 → Installieren** wählen und die erläuterten Berechtigungen bestätigen. Anschließend erscheint das Archiv unter Story Forge beziehungsweise unter Skript, falls Story Forge ausgeschaltet ist. Kein geöffnetes Skript erforderlich. Deaktivieren oder Deinstallieren erhält die eigenen Archivdaten und Originalanhänge; erneute Installation desselben Moduls greift wieder darauf zu.

## Umgesetzter Umfang

- **B73/I07:** Neue diktierte Innen-/Außenszenen erben die aktuelle Rollentastenbelegung. Bereits gespeicherte szeneneigene Zuordnungen einschließlich bewusst leerer Belegungen haben Vorrang. Keine erfundenen Takes und keine Übernahme aus anderen Projekten.
- **I34/B58:** Die zehn bereitgestellten WAV-Dateien werden bytegleich und mit Originalgeschwindigkeit verwendet. Sechs normale Anschläge, Rücklauf C, eigene Leertaste, physische Umschalt-/Strg-/Alt-Tasten einmal je gedrückter Taste sowie Backspace/Delete nur bei tatsächlichem Löschen. Gemeinsamer Lautstärkeregler; bestehender Aus-/Einschalter und Offlineweg erhalten.
- **I29/I59:** Erweiterungen bleiben der letzte Werkzeuge-Eintrag, aktivierte Ideenberatung unmittelbar davor. Bestehende Forge-Zugänge und vier unabhängige Core-Schalter erhalten.
- **I42 / The Archives:** Mehrere unabhängige Welten, frei verschachtelte Kategorien, sofort sichtbare neue Einträge, Umbenennen, Duplizieren, Verschieben/Kopieren innerhalb und zwischen Welten, Sortieren, wiederherstellbares Gruppenlöschen. Maus-, Tastatur- und Menüwege, eigener gespeicherter Spaltentrenner und einklappbare Archivnavigation.
- Lesefassung mit einfacher sicherer Markdown-Darstellung, Courier-Prime-Schreibfläche mit automatischer lokaler Sicherung, stabiles Hauptbild rechts oben mit Vergrößerung und optionaler Bildunterschrift, weitere Originalbilder und PDF-Materialien.
- Ausdrückliche interne Verknüpfungen über markierten Text oder Wiki-Schreibweise, stabile Kennungen auch nach Umbenennen/Verschieben, Rückverweise und Zurück/Vorwärts mit Scrollposition.
- Bewusst zugeordnete mehrere tatsächliche Skriptprojekte, Fundstellen nach Projekt/Szene mit Zusammenhang, gegebenenfalls Take, Fundstellenart und frisch geprüftem Quellsprung. Alternative Namen werden berücksichtigt; gleichnamige beziehungsweise unabhängig importierte Projekte werden nicht vereinigt.
- Übernahme von Markierung beziehungsweise vollständigem Quellelement aus Skript, Idea Lab und Story Forge in einen neuen Eintrag oder ergänzend zu einem bestehenden. Quellen unverändert; Archivkopien bleiben unabhängig von ausgeschalteten Core-Modulen lesbar.
- Eigener zunächst leerer privater Website-Entwurf mit separatem Text, Vorschau und bewusst ausgewählten Materialien. Kein automatisches Kopieren des Hintergrunds und keine Veröffentlichung von Archivinhalt auf einer Website.
- Volltextsuche über Titel, alternative Namen und Texte der aktuellen oder aller Welten. Große Bestände werden schrittweise angezeigt; alle Einträge bleiben suchbar. Eingaben lesen und bauen nicht den gesamten Bestand pro Taste neu auf.
- Globale, projektunabhängige lokale Bibliothek mit separatem Binärspeicher. Mehrfachfassungen, Löschstände, Wiederherstellung und atomare Speicherbestätigungen. Unbekannte zukünftige Speicherformate werden erhalten und verständlich abgewiesen.
- Optionaler bestehender Google-Zugang mit eigenem privaten Archivbereich unter dem ausdrücklich gewählten STROMSCRIPT-Speicherort. Dauerhaft vorgemerkte Uploadpläne, Originale vor Metadaten, Rücklesen vor Bestätigung, Unterbrechungs-/Offlinewiederaufnahme und erhaltene konkurrierende Fassungen. Andere Konten und andere Speicherordner erhalten getrennte Bereiche. Deaktivieren beendet Modulübertragungen.
- Vollständige verlustfreie `.stromarchives`-Sicherung einschließlich Website-Texten, Originalen, Konflikt-/früheren Fassungen und Papierkorb; vor atomarer Wiederherstellung vollständige Prüfung. Getrennter Markdown-/Obsidian-Austausch mit Ordnern, Überschriften, Verknüpfungen und Medien; keine automatische Identitätszuordnung zu bestehenden Einträgen.

## Architektur und Schutz bestehender Daten

The Archives ist ein wirkliches separat installierbares `.stromplugin` aus Manifest und WASM. Es verwendet die weiterentwickelte generische Hostoberfläche für Bibliotheken; keine anhand einer besonderen Plugin-ID freigeschaltete eingebaute Sonderansicht. API 1 und bestehende Worker-/WASM-Grenzen bleiben erhalten. Module erhalten keinen freien JavaScript-/DOM-/Netzwerkzugriff und keine Google-Tokens.

Eigene IndexedDB `stromscript-plugin-libraries-v1`, getrennt nach Plugin/Bibliothek sowie lokalem oder Konto-/Root-Speicherbereich. Binärdaten liegen als rohe ArrayBuffer mit MIME-Typ separat; vorhandene Blob-Datensätze bleiben lesbar. Keine Base64-Anhänge im begrenzten API-1-JSON-Speicher. Bestätigtes Speichern bedeutet abgeschlossene Transaktion. Fehlgeschlagene Speicherungen behalten den Entwurf zur Wiederholung.

Textfelder merken die tatsächlich bekannten Fassungen. Eine zwischenzeitlich eingetroffene fremde Änderung wird beim Weiterschreiben nicht still als gesehen behandelt und überschrieben. Konfliktentscheidungen bewahren die anderen Texte zusätzlich als frühere Fassungen. Löschungen werden als eigene Zustände abgeglichen; alte Offlinebestände beleben sie nicht still wieder. Deinstallation bietet keine automatische Archivbereinigung.

## WAV-Nachweis

Quelle: Nutzer-ZIP `STROMSCRIPT_Schreibmaschinensounds_I34.zip`; SHA-256 `57dfb5ccbe96787dd81e3fc37e81e5f8561808dba06857a96f0b465ccb6632f9`.

Verwendet: `anschlag-a-1.wav` bis `anschlag-a-6.wav`, `ruecklauf-C.wav`, `typew-space.wav`, `typew-shift.wav`, `typew-backspace.wav`. Einzeldateigrößen und Prüfsummen stehen in [Audio-Manifest](../assets/audio/typewriter-approved/manifest.json). Keine individuelle Normalisierung, kein Pitch-/Tempo-Jitter; `playbackRate = 1`, gemeinsamer Gain. Tatsächliche Klangwirkung und persönliche Lautstärke auf eigenen Geräten bleiben individuell zu beurteilen.

## Prüfung und tatsächlich behobene Befunde

Lokal bestanden: dreizehn neue Archivfälle in Chromium (53,6 s), die Bedienabläufe im gebauten Offlinepaket, drei gezielte Diktierregressionen, die bestehenden Klangfälle und die neuen Sondertastenfälle, TypeScript und Produktionsbuild. Zwei gezielte Nachprüfungen bestätigen den Obsidian-Materialsonderfall sowie die Fundstellenansicht. Homepage-Unittests und bestehende Release-Link-Prüfung bestanden.

Die Archivfälle verwenden echte IndexedDB-Transaktionen, tatsächliche WASM-Pakete und synthetische Bild-/PDF-Dateien. Der zusammenhängende Ablauf enthält Figur Nora, Gegenstand Sonnenrad/Messingrad, Ort Turm, Dokument Chronik, zwei Skriptidentitäten, alle drei Übernahmequellen, Quellsprung, getrennte Website, Neuinstallation sowie vollständige Wiederherstellung in einem frischen Browserprofil. Ein zusätzlicher tatsächlicher Chromium-Ablauf schloss sämtliche Skripttabs, installierte das echte WASM-Modul, erstellte Welt und Eintrag und bestätigte nach Neustart sowohl den Text als auch weiterhin null geöffnete Skripttabs. Zusätzliche Fälle prüfen Quota-Abbruch, unbekanntes Schema, Eigentümertrennung, konkurrierende Fenster, 5.000 Einträge, Eingabelatenz und einen bereits geöffneten Text während einer fremden Änderung.

Die Drive-Prüfungen simulieren getrennte Geräte und echte Host-Transportgrenzen, eingefrorene Uploadpläne, verlorene Antworten, Unterbrechungen, beschädigte/fehlende Medien und Konto-/Root-Wechsel. Bereits vorhandene Originale werden bei bloßen Textänderungen nicht erneut hochgeladen. Reparatur erzeugt neue eigene Ressourcen und überschreibt beschädigte fremde Bytes nicht.

Die abschließende gezielte Archivqualifikation auf `0927e1e` ([CI 52398309071](https://github.com/StromschlagProductions/Stromscript/actions/runs/52398309071)) bestand mit **26 Fällen in Chromium/WebKit**, dazu **sechs echten Bedienabläufen im gebauten Offlinepaket**. Dort wurden 20 quellgebundene Speicher-/Transport-/Großbestandsfälle bewusst separat in der Quellsuite ausgeführt; sie sind keine übersprungenen öffentlichen Installationsabläufe. Bestehende Erweiterungs-/API-1-Prüfung: 60 bestanden, zwei ausschließlich öffentliche Katalogfälle vor Veröffentlichung nicht ausgeführt; gebaute Hilfe: 22 bestanden. Die installierte Chrome-PWA bestätigte tatsächliche WASM-Installation, native Eingabe, Offline-Neustart und unveränderte Skriptdaten.

Der erste CI-Kandidat scheiterte in drei WebKit-Fällen an nativer Blob-Serialisierung in IndexedDB. Der separate Binärstore wurde daraufhin auf rohe ArrayBuffer umgestellt. Die echten WebKit-Aufnahmen zeigten anschließend zusätzlich ein dunkles natives Welt-Auswahlfeld mit schwarzer Schrift. Sein eigenes helles Farbschema wurde vor Veröffentlichung korrigiert; die betroffenen Chromium-Bedienabläufe bestanden danach erneut. Die neuen Aufnahmen aus dem gebauten WebKit-Paket bestätigen die helle, lesbare Auswahl auch bei UI 125 % und schmaler Ansicht. Weitere gezielt behobene Befunde: unnötiges Neuladen des Gesamtbestands beim Schreiben, Schutz des sichtbaren Feldstands bei fremden Änderungen, wiederaufnehmbarer modulweiter Abgleich sowie unterschiedlich benannte Materialien mit identischen Bytes im Obsidian-Export. Keine bestehenden Prüfgrenzen wurden angehoben.

Der kanonische Produktlauf bestätigt bereits die installierte Chrome-PWA auf Programm `357ce8e` sowie zwei echte wartende Service-Worker-Updates vom unverändert erfassten öffentlichen V1.7-Paket `92db767` auf `357ce8e` (Chromium/WebKit). Bestehende Ideen, unbekannte Felder, Notizen und Annahmebestätigungen bleiben erhalten; ein neuer Offline-Prozess startet mit erhaltenem Stand. Dies verwendet synthetische Projekte auf dem Abnahmeserver und ersetzt keine persönliche Geräteabnahme. Die vollständige Quellsuite besteht: Chromium 789 Fälle / 76 bestehende bedingte Ausnahmen, WebKit 755 Fälle / 110 bedingte Ausnahmen. Alle sechs angebotenen Zoomstufen (50/75/100/125/150/200 %) bestehen mit unveränderten Schreibbudgets. Die drei neuen Diktierfälle sind Teil der Chromium-Abnahme; die bestehende WebKit-Grenze ohne entsprechende Spracherkennungs-/Mikrofonumgebung bleibt ausgewiesen.

**Die abschließende öffentliche App-Abnahme ist bestanden.** 515 Playwright-Fälle bestanden, 35 bedingte Fälle wurden in den dafür vorgesehenen getrennten Läufen abgedeckt beziehungsweise gelten nur für bestimmte Browser. Vier zusätzliche native Chrome-/PWA-Prüfschritte bestanden. Insbesondere bestanden sechs Archiv-Bedienabläufe in Chromium/WebKit direkt gegen die tatsächliche öffentliche App mit Installation aus dem wirklichen Katalog, ohne Paket-/Katalogmock. Auch die öffentliche installierte Chrome-PWA installierte The Archives aus diesem Katalog, schrieb mit nativen Tastatureingaben und startete offline mit erhaltenen Texten; das bestehende Skript blieb unverändert.

Die 35 öffentlichen Ausnahmen umfassen 20 ausschließlich an der Quelle ausgeführte Archiv-Speicher-/Transport-/Großbestandsfälle (dort alle bestanden) und die 15 unveränderten bisherigen bedingten Fälle: zehn Entwicklungsmodul-/Auditfälle, zwei Legacy-Verträge der Forge-Berichte, zwei separat gebaut geprüfte Hilfefälle und einen Chromium-spezifischen nativen IME-Fall in WebKit. Die drei öffentlichen Archiv-Bedienabläufe je Browser wurden vollständig ausgeführt.

| Prüfbereich | Endgültiges Ergebnis |
|---|---|
| Vollständige Chromium-Quellsuite | 789 bestanden, 76 bestehende bedingte Ausnahmen |
| Vollständige WebKit-Quellsuite | 755 bestanden, 110 bedingte Ausnahmen |
| Archivverträge an der Quelle, beide Engines | 26 bestanden |
| Archivbedienung im Produktionspaket, beide Engines | 6 bestanden; 20 reine Quellverträge separat abgedeckt |
| Vorhandene Erweiterungs-/API-1-Prüfung | je 60 bestanden vor und nach dem Build; je zwei ausschließlich öffentliche Katalogfälle dort nicht ausgeführt |
| Programmhilfe gebaut / öffentlich | 22 / 20 bestanden; zwei gebaute Hilfefälle öffentlich nicht wiederholt |
| Alle angebotenen Skriptzoomstufen | 50/75/100/125/150/200 %, unveränderte Schreibbudgets bestanden |
| Tatsächliches wartendes V1.7→V1.8-PWA-Update | beide Engines bestanden; alte Daten und Offline-Prozessneustart erhalten |
| Gesamte öffentliche Playwright-Abnahme | 515 bestanden, 35 erklärte bedingte Ausnahmen |
| Öffentliche native Chrome-/PWA-Abnahme | vier zusätzliche Prüfschritte bestanden, einschließlich echter Archives-Kataloginstallation |
| Homepage / öffentliche Identität | Startseite, Produktseite und Build-Identität HTTP 200, V1.8 und Commit korrekt |

Der maschinenlesbare [öffentliche Abnahmenachweis](archives-evidence/archives-public-acceptance.json) enthält die tatsächlichen GitHub-Prüfergebnisse und Zusammenfassungen. Weitere Belege: [V1.7-Upgrade](archives-evidence/v17-upgrade-proof.json), [installierte PWA vor Umschaltung](archives-evidence/archives-built-pwa-proof.json) und [öffentliche Homepage](archives-evidence/homepage-public-proof.json). Vollständige öffentliche Aufnahmen/Artefakte stehen im [Veröffentlichungslauf](https://github.com/StromschlagProductions/Stromscript/actions/runs/52398365445), Artefakt **Web-064-public**.

Der Katalog ist seit Commit `8110dbbceaaec27f73a94d485c671115d5eca1d9` ([PR #80](https://github.com/StromschlagProductions/Stromscript/pull/80)) veröffentlicht; reales Paket: 1.318 Byte, SHA-256 `af633c22d07a16b252bd6ed37f69b5e8c9a31b916a76a60c71ed6e57e81ec2cd`, Manifest und Paketinhalt öffentlich heruntergeladen und abgeglichen. Die Homepage ist mit Commit `b3b3f4b42ad6c43996fe3a9b08fd0d4e08702b25` ([PR #6](https://github.com/StromschlagProductions/StromschlagProductions.github.io/pull/6)) bereitgestellt. Homepageprüfungen [52404038825](https://github.com/StromschlagProductions/StromschlagProductions.github.io/actions/runs/52404038825), Pages-Bereitstellung [52404037022](https://github.com/StromschlagProductions/StromschlagProductions.github.io/actions/runs/52404037022) und zusätzliche öffentliche HTTPS-Abnahme [52404344193](https://github.com/StromschlagProductions/StromschlagProductions.github.io/actions/runs/52404344193) erfolgreich: beide Versionsangaben und The Archives kontrolliert, alle drei Ziele HTTP 200, tatsächlicher Appcommit `357ce8e` bestätigt.

## Tatsächliche Ansichtsaufnahmen

Synthetische Inhalte, tatsächlich gerenderte Oberfläche; alle vier Aufnahmen visuell kontrolliert:

- [Navigation und bebilderte Lesefassung](archives-evidence/archives-reader.png).
- [Courier-Prime-Bearbeitung](archives-evidence/archives-edit.png).
- [Fundstellen aus zwei Projekten und Quellsprünge](archives-evidence/archives-references.png).
- [Getrennter privater Website-Entwurf](archives-evidence/archives-website.png).

Zusätzlich kontrolliert: [gebaute WebKit-Lesefassung](archives-evidence/archives-webkit-reader.png) und [Archiv ohne geöffnetes Skript](archives-evidence/archives-no-script.png).

Weitere automatisierte Aufnahmen decken schmale/breite Fenster sowie UI 85/100/125 % ab. Die bestehende Skriptprüfung behält ihre Zoom- und Layoutbudgets; Archivtypografie und Skriptzoom sind unabhängig.

## Hilfe und Dokumentation

Neue integrierte Anleitung `docs/hilfe/19-the-archives.md` mit Installation, Welten, Einträgen, Verknüpfungen, mehreren Skripten, Quellenübernahme, privaten Website-Entwürfen, Sicherung und optionalem Drive. Aktualisiert: Kapitel 02 (Schreibmaschinensound), 17 (Diktieren), 18 (Erweiterungen), Suchsynonyme, Was-ist-neu-Verlauf, Katalog, API-/Pluginbeschreibung, Speicher-/Dateiformat, Editorvertrag und Testdokumentation. API-Vertrag `docs/plugins/LIBRARY_API2.md` wurde vor erster Archivdatenmutation festgelegt.

## Praktische Grenzen

Persönliche Abnahmen mit echtem Google-Konto, zwei eigenen Geräten, echtem iPad und privater Bohemian-Originalschrift stehen aus. Mikrofon-/Spracherkennungsprüfungen verwenden kontrollierte Erkennungsereignisse; Browser und Betriebssystem bestimmen die tatsächliche Mikrofonverfügbarkeit. Native Chrome-PWA-Abnahme auf dem CI-Linuxdesktop ist getrennt von einer persönlichen Geräteabnahme.

Lokaler Browserspeicher bleibt an Browserprofil und origin gebunden und ist kein unabhängiges Backup. Eine heruntergeladene vollständige Sicherung außerhalb dieses Speichers aufbewahren. Text- und Metadatenfelder besitzen feste Schutzgrenzen; die genauen Werte stehen im [API-/Speichervertrag](plugins/LIBRARY_API2.md). Überschreitungen werden vor dem Commit abgewiesen, sodass der vorherige Bestand lesbar bleibt. Originalanhänge sind auf 128 MiB je Datei begrenzt; der tatsächlich verfügbare Browserspeicher kann geringer sein. Für Importcontainer gelten zusätzlich 512 MiB komprimiert und 1 GiB entpackt; Markdown-Austausch und vollständige Sicherung sind entsprechend begrenzte Containerformate. Google Drive ist optional und verwendet nur einen privaten beschreibbaren STROMSCRIPT-Root; geteilte Ordner/Shared Drives sind für den Archivabgleich ausgeschlossen.

Markdown-Austausch ersetzt keine vollständige Sicherung: separate Website-Entwürfe und vollständige Fassungs-/Löschstände gehören in `.stromarchives`. V1.8 veröffentlicht keine Archivtexte im Internet und enthält keine neue KI-, Windows-, Qt- oder Tauri-Funktion.
