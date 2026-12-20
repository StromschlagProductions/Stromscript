# Aktuelle Plattformvorgabe – 20.12.2026

**Ausschließlich Web/PWA weiterentwickeln und veröffentlichen. Windows/Qt/Tauri sind eingefroren.** [Verbindliche Regeln und Archivstand](WEB_ONLY.md). Ältere Desktop-, gemeinsame Liefer- und Windows-Abnahmeanweisungen im folgenden historischen Text sind damit überholt. Die abgestimmte Spielzeitberechnung bleibt unverändert; Ollama ist pausiert.

---

# Einstieg in die aktuelle Planung

Der aktuelle, versionierte [Produktkatalog und die Sammelliste](BACKLOG.md) bewahren die konkreten Ideen, Beobachtungen und offenen Entscheidungen. Vor einer neuen Aufgabe dort und in [AGENTS.md](../AGENTS.md) nachlesen. [Issue #6](https://github.com/StromschlagProductions/Stromscript/issues/6) ist die Eingangsstelle.

Die folgenden versionsbezogenen Planungen bleiben als Historie erhalten. Ihre Versionsnummern und Reihenfolgen sind keine automatische Freigabe zur Umsetzung. Maßgeblich für den Arbeitsumfang ist der aktuelle ausdrückliche Auftrag des Anwenders.

---

# Aktueller Auftrag 0.5 DEV

Der ausdrückliche Auftrag 0.5 ersetzt die folgenden historischen Modulstopps: Google Drive und die kompaktere Schreibumgebung sind jetzt Entwicklungsumfang. [Verbindlicher Auftrag](AUFTRAG_05.md) · [Drive-Protokoll](GOOGLE_DRIVE_05.md). Anschließend persönliche Abnahme.

Geplante Folgeversionen: 0.6 Schreibwerkzeuge; 0.7 Spielzeit/Live-Timeline; 0.8 GEORGE; 0.9 STEVEN; 0.10 Creative Room; 0.11 STORYFORGE; 0.12 Casting-Aufruf/Hörproben; 0.13 Produktionsvorbereitung; 0.14 Lektorat/Versionsvergleich/private Git-Sicherung; 0.15 KOKOPELLI; 0.16 Whisper; 1.0 Konsolidierung. Nummerierung vorläufig.

Keine verpflichtenden manuellen Index Cards/Corkboards. Spätere Navigatoransichten leiten Handlung, Dramaturgie und Inszenierung aus vorhandenen Texten ab. Geplante Ereignisse bleiben von geschriebenen Szenen unterscheidbar. Diese Ansichten sind noch keine 0.5-Funktionen.

---

# Vorrangige Korrektur 0.4.3

Die persönliche Abnahme von 0.4.2 hat globale Kontrast- und Lesbarkeitsfehler offengelegt. 0.4.3 korrigiert diese samt UI-Skalierung, Programmbranding, kräftigeren Formatfarben, mehrzeiliger Fade-In-Erkennung und sofortiger Take-Nummerierung. Keine weiteren Großmodule beginnen. Nach Veröffentlichung wieder Entwicklungsstopp zur persönlichen Abnahme. Die folgenden älteren Prioritäten bleiben historisch erhalten.

# Abnahme nach 0.4.2 DEV

Nach erfolgreicher Veröffentlichung von Web und Windows gilt Entwicklungsstopp zur persönlichen Abnahme. Zuerst Schreibgefühl, Szenenverschiebung und die kompakten Verwaltungsregister mit realen Projekten praktisch beurteilen. Keine weiteren Module vor dieser Abnahme beginnen. Die echte Bohemian-Typewriter-Datei und die privaten Originalskripte werden weiterhin separat für abschließende Font-/Importtests benötigt; der Hauptanwender hat einen umfangreichen Fade-In-Import in 0.4.1 bereits erfolgreich erprobt.

Drive, Casting-Aufruf-Generator, Rechtschreibung/Synonyme, KI, Live-Timeline, Spielzeitberechnung und Control-Room-Integration bleiben spätere Roadmap. Die historische Priorisierung folgt unten.

# Prioritäten nach 0.4.1

Zuerst den verfeinerten Editor mit umfangreichen Originalskripten testen: Fade-In-Varianten, unbekannte Stildefinitionen, Zwischenablage, Vorschläge und Besetzungskasten mit vielen Rollen. Die private Formatforschung bleibt außerhalb des Repositorys. Originaldateitests stehen getrennt von synthetischen Testbelegen.

Google Drive, Casting-Aufruf-Generator, Sprachwerkzeuge und eine empirisch kalibrierte Live-Timeline folgen später. Keine dieser Funktionen wird durch leere Menüpunkte vorgetäuscht.

# Roadmap ab 0.4

Zuerst die neuen Schreibabläufe, Register und Web-Seitenansicht praktisch erproben. Die neuen Desktop- und Web-Oberflächen für Titelblatt, Casting, Koordination und Berichte gemeinsam gestalterisch abstimmen. Umbrüche mit langen Dialogen und Gruppen weiter zwischen Qt, Browser und PDF vergleichen.

Google Drive ist die nächste Integrationspriorität. Dokument-IDs, lokale Commit-Marken und Datenformat sind vorbereitet. Anmeldung, Berechtigungen, Offline-Konflikte und Versionierung werden als zusammenhängende Funktion entwickelt.

Die Spielzeitengine folgt einer separaten empirischen Entwicklung. GARWINDEL umfasst 68 Seiten bei 100 Minuten, CALVARIA 117 Seiten bei 132 Minuten. Ein Seitenfaktor erklärt diese Unterschiede nicht. Der spätere Ansatz berücksichtigt tatsächliche Dialoginhalte, Tempo, Pausen, parallele Ereignisse und Sounddesign unabhängig vom Layout. Das bisherige Modell ist nur eine unkalibrierte Vergleichsbasis.

XLSX-Berichte, benannte Titelblattvorlagen und tatsächliche Control-Room-Importtests folgen bei verfügbarer Parserreferenz. KI, Whisper, GEORGE, STEVEN und Lektoratsmodule bleiben spätere Arbeit.

# Gemeinsame Roadmap

## Aktuelle Priorität

0.3 konzentriert Desktop und Web auf STUDIO GREY, Lesbarkeit, klassisches Layout, Tastaturfluss, Zoom, Navigation und zuverlässige Ausgabe. Große neue Module sind eingefroren. Weitere Entwicklung folgt Praxistests mit dem Hauptanwender.

## Erhaltene Produktperspektive

| Bereich | Geplante Inhalte |
|---|---|
| CLASSIC WRITING | Fade-In-Import, Fountain, FDX, deutsche Offline-Rechtschreibprüfung, persönliche und Projektwörterbücher, Thesaurus und konfigurierbare Nachschlagewerke, Titelblattgestaltung, Typewriter-Modus |
| CONNECTED WRITING | Optionale Google-Drive-Synchronisation, private GitHub-Sicherung, Versionshistorie, Konflikterkennung und lokale Offline-Kopie |
| PRODUCTION TOOLS | Sprecherunterlagen und Sammelausgabe, Besetzungsmatrix, Dialog-Editor, Nachaufnahme-Berichte, fixierbare Take-Nummern, Begleitblätter und rollenbezogene Szenenauswahl |
| LIVE TIMELINE | Empirische Kalibrierung anhand realer Produktionen, unabhängige Testdaten, kumulierte Zwischenpositionen und Stilunterschiede |
| DRAMATURGY | Optionale Erzählmodelle und zeitliche oder rein inhaltliche Orientierung, ohne Beat-Pflicht oder manuelle Spannungsbewertung |
| SCRIPT REVIEW | Private Lektoratsfreigaben, Kommentare, Änderungsvorschläge und Fassungsvergleich |
| LIVE DICTATION | Lokale deutsche Spracherkennung, vorzugsweise Whisper/whisper.cpp, Rollenwechsel per Zifferntasten aus der bestehenden Szene |
| CO-AUTHOR | GEORGE für Stoff, Geschichte, Figuren, Mythologie und Mystery. STEVEN für Regie, Inszenierung, akustisches Erzählen und Produktion |

GEORGE und STEVEN sollen auf eigener STORYFORGE-Forschung und einer gemeinsamen narrativen Wissensbibliothek aufbauen. Web bietet später regelbasierte Funktionen und vorbereitete Wissensimpulse ohne Sprachmodell. Desktop kann optional lokale Ollama-Modelle nutzen. Keine kostenpflichtige KI-Abhängigkeit, keine Voraussetzung für das Schreiben und keine ungefragte Übermittlung privater Texte.

Die bestehende Vision für Rollenverwaltung, Szenenbesetzung, Skriptausgabe, Titelblatt, Austauschformate und persönliche Layoutprofile bleibt in MASTERPLAN.md erhalten. Künftige Module werden erst nach ausreichender Erprobung des Schreibgefühls wieder aufgenommen.
