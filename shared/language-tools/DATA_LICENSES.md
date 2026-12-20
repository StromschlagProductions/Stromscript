# Daten, Bibliotheken und Lizenzen

Dieses Modul legt **keine allgemeine Lizenz für STROMSCRIPT** fest. Die folgenden Angaben betreffen konkrete fremde Komponenten und Datensätze. Private Originalskripte/persönliche Wörterbücher sind nicht enthalten. Sämtliche Datenstände und Prüfsummen stehen in [data/manifest.json](data/manifest.json); npm-Pakete sind zusätzlich mit Version und Integrität in `package-lock.json` festgelegt.

## Entscheidung und untersuchte Alternativen

| Komponente | Bewertung |
| --- | --- |
| Native Hunspell-Bibliothek | Bewährter C++-Kern mit Affixen, Komposita, Großschreibung, Vorschlägen und Morphologie; geeignet für Qt ohne neue JavaScript-Laufzeit |
| hunspell-wasm 0.3.0 | Gewählt: derselbe C++-Ansatz als ES-Modul, kein natives npm-Addon und keine transitiven Laufzeitpakete; WASM separat ladbar; Morphologie-API vorhanden |
| hunspell-asm 4.0.2 | Praktisch getestet; deutsche Flexionen/Komposita funktionieren. Älteres eingebettetes WASM-Paket mit zusätzlichen Loader-/ID-Abhängigkeiten; schmalere öffentliche Morphologie-API. Nicht übernommen |
| nspell 2.1.5 | Sehr kleiner JavaScript-Hunspell-kompatibler Ansatz (MIT); bildet jedoch nicht dieselbe native C++-Engine ab. Für nachvollziehbare Windows-/WASM-Parität nicht gewählt |
| dictionary-de 3.0.0 | Gewählt: kompaktes UTF-8-igerman98-Basiswörterbuch, reproduzierbar aus npm. Datenhinweise nennen 1999–2016; Paketversion ist kein Beleg für neue Wortlisten |
| LibreOffice de_DE_frami | Untersucht: dieselbe igerman98-Basis, zusätzliche laut README ungeprüfte Wörter; Stand 20161207+frami20170109, ISO-8859-1, ca. 4,36 MB statt 1,12 MB Wörterbuch. Keine bessere Garantie aktueller Abdeckung, daher nicht als zusätzliche Fehlertoleranz zugemischt |
| OpenThesaurus-Textversion | Gewählt: reale, nach Bedeutungen gruppierte deutsche Synonyme, Registerangaben und Mehrwortbegriffe; kompakter als expandierte MyThes-Tabellen, kein API-/Online-Zwang |
| LibreOffice/MyThes-Thesaurus | Geeignete alternative Verpackung derselben OpenThesaurus-Daten; de_DE-DAT ca. 31,7 MB. Für diese Grundlage ist der Text-Export mit ca. 4,09 MB ausreichend |

Aktuelle Grundregeln wie „dass“, „Straße“, „Schifffahrt“ werden gegen fehlerhafte historische/anderssprachige Varianten getestet. Das Basislexikon deckt nicht automatisch jede neue Fremdwortaufnahme oder die komplette Regelwerksrevision 2024 ab. Insbesondere Dialogumgangssprache bleibt eine mögliche Beanstandung, bis der Autor sie ignoriert oder zum passenden Wörterbuch hinzufügt. Keine eigene Flexions-/Rechtschreib-Engine und keine stillen Korrekturen.

## Hunspell/WASM

Quelle: <https://github.com/rotemdan/hunspell-wasm>, exakter Paket-Quellcommit `8f755ef64e8b047b77b676f9698b3dfa5cb1887d`. Enthält den Hunspell-C++-Quellbestand, TypeScript-Wrapper und Build-Anleitung. Paketdateien: insgesamt 1.049.352 Bytes laut Registry, WASM **811.567 Bytes**, Emscripten-Loader **67.406 Bytes**. Im eigenen Adapter wird keine Binärdatei verändert.

Paketmetadaten nennen `(LGPL-2.0 OR GPL-2.0 OR MPL-1.1)`, tatsächliche Hunspell-Quellköpfe und `COPYING.LESSER` nennen **MPL 1.1 / GPL 2 oder später / LGPL 2.1 oder später**. Diese Abweichung wird nicht zu einer MIT-Freigabe umgedeutet. Originale Texte und Copyright-/MySpell-Hinweise liegen unter `licenses/hunspell-*`; für die Planung ist LGPL 2.1 oder später die passende angebotene Variante. Vor einer späteren Paketveröffentlichung die tatsächlich verwendete Lizenzvariante und die zugehörigen Austausch-/Relink-Möglichkeiten im Produktpaket festhalten.

Der korrespondierende Quellstand ist als `data/hunspell-source.tar.gz` enthalten (nur öffentlicher Library-/Wrapper-/Build-Quellcode). Die SHA-256-Prüfung ist Teil der Datenaufbereitung; das Quellarchiv wird in `generated/` übernommen. Der eigenständige native Probe-Build nutzt exakt diesen C++-Quellbestand. Damit hängt Quellbereitstellung nicht nur an einem veränderlichen Weblink. Ein bitidentischer WASM-Neubau ist mangels vom Upstream festgehaltener vollständiger Emscripten-Toolchain nicht zugesichert; das verwendete npm-Artefakt selbst ist per Lockfile/Hash reproduzierbar.

## Deutsches Basiswörterbuch

Quelle: <https://github.com/wooorm/dictionaries/tree/main/dictionaries/de>, Paket `dictionary-de@3.0.0`, igerman98 von Björn Jacke. Rohdaten: `index.aff` **19.199 Bytes**, `index.dic` **1.118.194 Bytes**, beide UTF-8. Lizenzwahl GPL Version 2 oder 3; Originalhinweis unter `licenses/dictionary-de-notice.txt`. Die vorhandene vollständige GPL-3 unter `licenses/GPL-3` im Repository wird in das erzeugte Datenpaket kopiert; GPL-2-Text ist ebenfalls mit den Hunspell-Lizenzdateien vorhanden.

**Dokumentierte Datenanpassung:** Das Grundpaket/der unveränderte Kern erkennen `STRASSE`, beanstanden aber das amtlich zulässige `STRAẞE`. `data/capital-sharp-s.aff.txt` ergänzt deshalb die vorhandene Affixdatei mittels Hunspells eigener **ICONV-Regel `ẞ → SS`**. Das ist eine Prüfeingabekonversion innerhalb der etablierten Engine und keine Veränderung des Skripttexts. Unzulässige gemischte Schreibungen wie `Straẞe` bleiben beanstandet. Die ursprüngliche Rohdatei bleibt über das npm-Paket unverändert verfügbar; ursprünglicher Hash, Ergänzungshash und abgeleiteter Hash sind getrennt festgelegt. Die abgeleitete Affixdatei wird als **GPL-3.0** gekennzeichnet. Bei späteren Wörterbuchaktualisierungen wird ein vorhandener ICONV-Block absichtlich nicht automatisch überschrieben; die Regel ist dann neu zu prüfen.

Die vorbereitete Datei hat **19.445 Bytes**. Browser, Node und native Probe verwenden dasselbe vorbereitete Paar. Andere lokale UTF-8-Hunspell-Daten sind über dieselbe API möglich; ihre Sprachvariante und Lizenz müssen eigenständig passen. Keine Schweizer ss-Regel als automatische deutsche Korrektur.

## OpenThesaurus

Quelle/Download: <https://www.openthesaurus.de/about/download>, <https://www.openthesaurus.de/export/OpenThesaurus-Textversion.zip>. Snapshot aus dem Exportkopf: **2026-12-13 23:20**. Copyright (C) 2003–2025 Daniel Naber. Der Download nennt wahlweise LGPL 2.1 oder später bzw. CC BY-SA 4.0; gewählt ist **LGPL 2.1 oder später**. Beide mitgelieferten Lizenztexte bleiben unverändert in `licenses/OpenThesaurus-LICENSE.txt` erhalten.

Der Text ist **4.086.013 Bytes**, **48.648 Bedeutungsgruppen**. `data/openthesaurus.txt.gz` ist lediglich eine verlustfrei komprimierte, im Inhalt unveränderte Textfassung (1.583.271 Bytes). Kein Repacking als eigene proprietäre Wortliste und keine künstlichen Daten. Exportdatum, Quellenlink, Copyright, Lizenz und alle Hashes sind dokumentiert. Die Original-Export-URL ändert ihren Inhalt täglich; Reproduktion dieses Standes erfolgt daher aus dem mitgelieferten, gehashten Snapshot, nicht aus einem erneuten unversionierten Download.

Bei Datenupdates einen neuen öffentlichen Export bewusst übernehmen, Lizenz/Quellkopf prüfen, Gruppen-/Formattests ausführen und Manifest/Quellstand aktualisieren. Die ursprünglichen unkomprimierten Daten und Hinweise bleiben im erzeugten Offline-Paket verfügbar. Persönliche Ergänzungen gehören in eigene private Wörterbuchobjekte, nicht in diesen öffentlichen Snapshot.

## Entwicklungswerkzeuge und Paketierung

`playwright-core@1.57.0`: Apache-2.0, ausschließlich Testwerkzeug. `typescript@5.9.3`: Apache-2.0, ausschließlich Typprüfung. `dictionary-de` wird bei der Aufbereitung benötigt, nicht zur Wortprüfung im Browser. Ein normaler Produktivbrowser braucht weder Node noch Playwright/TypeScript. `hunspell-wasm` ist die einzige npm-Laufzeitabhängigkeit dieses Moduls.

Das Paketieren einer späteren Anwendung ist nicht Bestandteil dieses Branches. Dann Engine, unveränderte/abgeleitete Daten, Hinweise, vollständige Lizenzen und korrespondierende Quellen gemeinsam berücksichtigen. Dies ist keine Freigabe zur Umlizenzierung des übrigen Produkts. Die Daten- und Quellarchive im Branch sind ausdrücklich öffentliche Drittbestände; Testskripte sind vollständig synthetisch.
