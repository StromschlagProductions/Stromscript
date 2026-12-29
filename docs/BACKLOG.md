# STROMSCRIPT – Produktkatalog und Sammelliste

## I42 – Ordner, Einträge und Schreibbereich in The Archives erkennbar machen · 29.12.2026

**Vorgabe zur Archivseitenleiste vom 29.12.2026.** Als direkte Referenz die linke Sammlungs- und Notizspalte im Idea Lab verwenden (`web/src/idea-lab/view.css`). Bei 100 % Oberflächenskalierung durchgehend mindestens 16 px für Weltwahl, Suche, Beschriftungen, Aktionen, Kategorien und Einträge statt bislang 14 px. Mit der Oberflächenskalierung mitgehen. Kategorien wie Sammlungen mit Gewicht 600 und goldbeigem Ordnersymbol (#D6BD8E), Einträge normal in #E1E5E8 mit Dokumentensymbol (#B7C0C6). Referenzgrößen 18 px für SVG-Symbole, 24 px Einzug je Ebene und mindestens 34 px Zeilenhöhe. Auswahl klar erkennbar halten. Bei schmaler Spalte, langen Namen und Unterordnern Umbruch und Erreichbarkeit prüfen. Lesefassung und Schreibtext bleiben unverändert.

**Offen · Bedienbefund zur V1.0.** Welt, Kategorie und Eintrag sind auf den ersten Blick schwer zu unterscheiden. Die leere Leseansicht lässt offen, wo der Text geschrieben wird. Die wichtigsten Aktionen müssen auch ohne Hover verständlich sein.

- Welt, aufklappbare Ordner und Dokumente durch klar unterscheidbare Symbole, Schriftgewicht, Einrückung und dezente Baumlinien unterscheiden. Lose Einträge auf Weltebene von Ordnerinhalten absetzen. Aktuellen Pfad und Ablageziel für neue Einträge anzeigen.
- Beim Ziehen „in diesen Ordner“ durch hervorgehobenen Ordner und „vor diesem Element“ durch Einfügelinie unterscheiden. Die aktuelle Unterscheidung nach oberer und unterer Zeilenhälfte ist kaum erkennbar.
- Vorschlag zur Abstimmung: In leeren Einträgen direkt anklickbare Schreibaufforderung mit Fokus ins Textfeld. Bei gefüllten Einträgen Lesen und Bearbeiten klar unterscheiden. Materialien optisch nachordnen, doppelten Speicherstatus vermeiden.

## I42 – Verständliche Tooltips in The Archives · 29.12.2026

**Offen · nächste Überarbeitung.** Beim Überfahren mit der Maus und beim Tastaturfokus kurze deutsche Hinweise anzeigen. In der Kopfzeile sind die drei Symbole bisher nur über ihre zugänglichen Namen erklärt.

- ☰ je nach Zustand „Archivnavigation ausblenden“ oder „Archivnavigation einblenden“.
- ← „Zurück zum zuvor besuchten Eintrag“ und → „Vorwärts zum nächsten besuchten Eintrag“. Bei verfügbarem Ziel möglichst dessen Titel nennen. Die Pfeile folgen dem Besuchsverlauf im Archiv.
- Weitere unbeschriftete oder mehrdeutige Bedienelemente im Archiv prüfen, besonders in der Baumansicht. Bei „Neuer Eintrag“ die Zielwelt bzw. Kategorie im Hinweis nennen.
- Bei der Gelegenheit programmweit nach vergleichbaren Symbolen ohne verständliche Hinweise sehen. Bestehende Tooltips beibehalten, doppelte Hinweise vermeiden. Zugängliche Namen erhalten.

## V1.8 / I42 – The Archives und B73/I07, I34/B58, I29/I59 vollständig geliefert

**Veröffentlicht und öffentlich nachgeprüft am 28.12.2026 (UTC).** STROMSCRIPT **V1.8**, Programmcommit `357ce8e0f6ffc65f7779803631ca8285da72402e`, [erfolgreicher serieller Veröffentlichungslauf 52398365445](https://github.com/StromschlagProductions/Stromscript/actions/runs/52398365445). The Archives **1.0.0** ist aus dem wirklichen öffentlichen Katalog installierbar; Katalogcommit `8110dbb`, Homepagecommit `b3b3f4b`. B73/I07, die zehn Original-WAVs (I34/B58) und die letzte Erweiterungs-Menüposition (I29/I59) sind enthalten. Vollständige Browsermatrix, gebautes Paket, alle Zoomstufen, V1.7-Update, 515 öffentliche Playwright-Fälle und vier zusätzliche native Chrome-/PWA-Prüfschritte erfolgreich. [Lieferbericht mit Aufnahmen und tatsächlichen Grenzen](RESULT_V18_WEB.md), [API-/Speichervertrag](plugins/LIBRARY_API2.md), [Bedienung](hilfe/19-the-archives.md). Persönliche Google-/Geräteabnahmen bleiben ausgewiesen; historische Lieferungen und unabhängige Folgeideen bleiben erhalten.

## B73 / I07 – Diktieren verliert Rollentasten bei neuer Szene mit I oder E

**Mit V1.8 vollständig Web/PWA geliefert und öffentlich nachgeprüft.** Programm `357ce8e`, [Lieferbericht mit Prüfungen und Aufnahmen](RESULT_V18_WEB.md).

Ursprünglicher Befund und Abnahmepunkte:

1. Diktieren starten. Vor der ersten Szenenüberschrift zwei Rollen anlegen oder per Plus zuweisen. Darius liegt auf 1, Elmar auf 2.
2. Mit I „Aufnahmestudio, abends“ diktieren. Sobald die Überschrift eingefügt ist, sind beide Tasten leer. 1 startet keinen Take für Darius.
3. Beide Rollen wieder per Plus zuweisen. Mit E „Auf der Straße, nachts“ eine weitere Szene anlegen. Die Belegung verschwindet erneut.

**Erwartet** Beim Anlegen einer Szene mit I oder E bleibt die aktuelle Belegung der Tasten 1–9 in derselben Reihenfolge bestehen, auch vor der ersten Szene und für Rollen ohne bisherigen Take. Der Autor entscheidet selbst, wann er Rollen hinzufügt, entfernt oder umsortiert. Eine Tastenzuordnung allein darf keine gesprochenen Takes oder falschen Besetzungsangaben erzeugen.

**Befund** In `web/src/dictation/panel.ts` speichert `keepCast()` die Belegung pro Dokument und Szene. Nach dem Einfügen liest `readCast()` nur die gespeicherte Belegung der Zielszene und die dort bereits sprechenden Rollen. Beides ist in einer neuen Szene leer. Die Projektrollen bleiben erhalten. „Wie in der Szene davor“ erfasst nur bereits im Text vorkommende Rollen. Der isolierte Test der Belegungslogik ergab bei I und E leere Tasten, bei A, S, M und N blieb die Belegung erhalten. Ein zusätzlicher Fehler der Einfügeposition ist bisher unbestätigt.

**Abnahme im Diktiermodus** In `web/tests/dictation.spec.ts` beide Reihenfolgen prüfen, auch mehrere Szenenwechsel hintereinander. Direkt nach I und E mit 1 bzw. 2 einen Take starten, auch bei noch laufender Erkennung. Rollenname, Text und Einfügeposition in der richtigen Szene prüfen. Manuelle Änderungen und die Belegung bestehender Szenen respektieren. Rückgängig, Projektwechsel, Atmo, SFX, Musik und Notiz mitprüfen.

## I29 / I59 – „Erweiterungen …“ im Menü „Werkzeuge“ immer zuletzt, 28.12.2026

**Mit V1.8 vollständig Web/PWA geliefert und öffentlich nachgeprüft.** Programm `357ce8e`, [Lieferbericht mit Prüfungen und Aufnahmen](RESULT_V18_WEB.md). „Erweiterungen …“ steht immer am unteren Ende von „Werkzeuge“. „George & Steven fragen …“ bleibt bei aktivierter Beratung als eigener Zugang erhalten und steht direkt darüber. Der bisherige Zugang in Story Forge bleibt unverändert. Bei deaktivierter Beratung entfällt der Beratungsbefehl wie bisher.

- In V1.7 hängt `web/src/extensions/ui.ts` den Beratungsbefehl nach der Erweiterungsverwaltung an. Die Reihenfolge auch beim erneuten Aktivieren und beim Laden weiterer Plugins stabil halten.
- Mit und ohne aktivierte Beratung, nach mehrfachem Umschalten und nach Neustart prüfen. „Erweiterungen …“ bleibt genau einmal als letzter Menüpunkt erreichbar, auch per Tastatur.

## I34 / B58 – Eigene Schreibmaschinenklänge für Sondertasten, 28.12.2026

**Mit V1.8 vollständig Web/PWA geliefert und öffentlich nachgeprüft.** Programm `357ce8e`, [Lieferbericht mit Prüfungen und Aufnahmen](RESULT_V18_WEB.md). Die zehn WAV-Dateien des abgestimmten ZIP wurden bytegleich übernommen. Die ursprünglichen Aufnahmen und Anforderungen bleiben nachfolgend dokumentiert.

| Taste | Aufnahme | Dauer |
| --- | --- | --- |
| Leertaste | `typew-space.wav` | 163 ms |
| Umschalt (Shift), Strg, Alt | `typew-shift.wav` | 189 ms |
| Rücktaste (Backspace) und Entf (Del) | `typew-backspace.wav` | 248 ms |

- Im Skripteditor bei aktiviertem Schreibmaschinensound den passenden Klang einmal je Anschlag spielen. Für Umschalt, Strg und Alt den Tastendruck selbst berücksichtigen. Keine Wiederholung beim Halten. Tastenkürzel müssen weiter funktionieren.
- Bei Leerzeichen den gewöhnlichen Anschlag ersetzen. Beim tatsächlichen Löschen den bisherigen tieferen Ersatzklang aus B58 ersetzen. Normale Anschläge und Enter beibehalten.
- **Pegelabgleich für den Einbau vorbereitet.** In der STROMSCRIPT-Bibliothek liegen `STROMSCRIPT_Schreibmaschinensounds_I34.zip` mit allen zehn abgestimmten WAV-Dateien (Mono, 48 kHz, 16 Bit) und `STROMSCRIPT_Tippfolge.wav` zum Vergleich. Für die nächste Runde diesen Satz verwenden. Die Tabelle nennt die ursprünglichen Uploads.
- Die sechs Standardanschläge sind behutsam angeglichen. Der Rücklauf C bleibt unverändert. Die drei Sonderklänge sind auf die übrigen Anschläge abgestimmt, Umschalt etwas zurückhaltender für schnelle Kombinationen. Keine erneute Einzel-Normalisierung. Den bisherigen Ersatzklang für Löschen samt Tempo- und Pegelabsenkung ablösen.
- Alle Klänge über denselben Lautstärkeregler führen. Beim Einbau schnelles Tippen, Kombinationen, Stummschaltung und Offlinebetrieb prüfen.

## V1.7 – Erweiterungen, Projektlisten und Szenenunterstreichung, 28.12.2026

**Veröffentlicht und öffentlich geprüft am 28.12.2026** · [Web-App](https://larseickstaedt.de/Stromscript/) · [Programmcommit 92db767](https://github.com/StromschlagProductions/Stromscript/commit/92db76747cd6a2ccc8427843c0505227dd7654c7) · [Veröffentlichungslauf 52320194533](https://github.com/StromschlagProductions/Stromscript/actions/runs/52320194533) · [Lieferbericht](RESULT_V17_WEB.md).

I59, I60 und B72 sind geliefert. Alle 16 Core-Kombinationen sowie Paket-, Listen- und Darstellungsfälle bestanden in beiden Engines, offline und öffentlich; die installierte Chrome-PWA ist mit nativen Eingaben geprüft. Eigener Katalog und `.stromplugin`-Entwicklung: [Plugin-Dokumentation](plugins/README.md). Die privaten Originalschrift-/Gerätegrenzen und einzelne nicht ursächlich geklärte, anschließend unverändert bestandene CI-Ausfälle sind im Lieferbericht ausgewiesen. Start- und Produktseite tragen ebenfalls Version 1.7.

## V1.6 – Eigene Layoutprofile und drei Korrekturen, 28.12.2026

**Veröffentlicht und öffentlich geprüft am 28.12.2026** · [Web-App](https://larseickstaedt.de/Stromscript/) · [Programmcommit 6b67d17](https://github.com/StromschlagProductions/Stromscript/commit/6b67d1790c09f05e2453ebb712637a990e3d010f) · [Veröffentlichungslauf 52261067207](https://github.com/StromschlagProductions/Stromscript/actions/runs/52261067207) · [Versionsangaben auf Start- und Produktseite](https://github.com/StromschlagProductions/StromschlagProductions.github.io/commit/7bd4c957d8b784f12093c5b2f6c78832be173350).

Die vier Browsergruppen meldeten 1.451 bestandene und 181 übersprungene Tests. Der erste Lauf war an zwei Prüfungen der früheren Nummernposition gescheitert. Jetzt prüfen sie die genauen Koordinaten für beide Vorlagen, auch im Umbruchtest mit 80 Takes. Alle Zoomstufen, Schreibtempo, PWA-Update und Rückweg bestanden.

Alle 114 öffentlichen Pfade im Offline-Verzeichnis stimmten mit den Prüfsummen des Service Workers überein. An einer lokalen Kopie der ausgelieferten Dateien bestanden 16 gezielte Tests und sechs Paketprüfungen in Chromium und WebKit. Der Wechsel von V1.5.3 erhielt offenen Text und einen wartenden Upload in beiden Browsern. Die Prüfungen verwendeten synthetische Projekte, eine Testschrift für Bohemian Typewriter und simuliertes Google Drive. Die optische Beurteilung mit der privaten Originalschrift bleibt beim Autor.

- **I13 / I29** Unter Ansicht → Layoutprofil gibt es neben den unveränderlichen Vorlagen Custom 1, Custom 2 und „Layout bearbeiten …“. Änderungen gelten pro Projekt. Das Fenster zeigt eine Beispielseite und erlaubt den Wechsel der Ausgangsvorlage und das Zurücksetzen je Platz. Szenenschrift, Position und Gewicht des Rollennamens, Dialogposition und -breite, automatische oder individuelle Position der Spielanweisung und Absatzabstände sind einstellbar. Seitenränder und die beiden Spalten im Dual Dialog bleiben fest. Formatfarben und Take-Nummern behalten ihre eigenen Bedienelemente.
- **I57** In CALVARIA Classic beginnen linke Take-Nummern an der Textkante der Szene, bei „Links“ und „Beidseitig“. Die Szenennummer bleibt weiter außen. Bei nebeneinanderstehenden Takes bleiben die Spaltenränder für die Nummern frei.
- **I58 / I56** Hilfe → STROMSCRIPT-Homepage öffnet die [Produktseite](https://larseickstaedt.de/stromscript.html) im eigenen Tab.
- **B71 / B38** Im Editor blieb bei importierten Szenen der Fettdruck erhalten, wenn das Fettelement die Textmarkierung umschloss. KADAITCHA Compact und eigene Profile mit Bohemian Typewriter zeigen auch teilweise fett importierte Titel in normaler Stärke an. Bei verfügbarer Schrift stehen Titel und Nummer in 14 pt auf derselben Grundlinie, nur der Titel ist unterstrichen. Die ursprünglichen Zeichenformate bleiben im Projekt erhalten.
- **B36 / I44** Versionsanzeige, „Was ist neu?“, Hilfekapitel 3 und 10 sowie Suchbegriffe aktualisiert. Synthetische Prüfungen in `web/tests/layout16.spec.ts` für Editor, PDF, Import, Profilwechsel, Rückgängig, Projektbindung, kleine Fenster, Seitenübersicht und Wiederöffnen.

## V1.5.3 – Tiefencheck von Schreiben, Filtern und Ausgabe, 28.12.2026

**Veröffentlicht und öffentlich geprüft am 28.12.2026** · [Web-App](https://larseickstaedt.de/Stromscript/) · [Programmcommit baab539](https://github.com/StromschlagProductions/Stromscript/commit/baab539a4099db56e5768a39b49a9e115d718942) · [Veröffentlichungslauf 52191519297](https://github.com/StromschlagProductions/Stromscript/actions/runs/52191519297).

Die vier Browsergruppen meldeten 1.441 bestandene und 181 übersprungene Tests. Die sieben Fälle aus dem Tiefencheck sind in `web/tests/regression153.spec.ts` nachgestellt. Die Prüfungen für Zoom, Schreibgeschwindigkeit, PWA-Update und Rückweg bestanden.

Alle 114 öffentlichen Pfade im Offline-Verzeichnis stimmten mit den Prüfsummen des Service Workers überein. An einer lokalen Kopie der ausgelieferten Dateien bestanden 53 gezielte Tests und sechs Paketprüfungen in Chromium und WebKit. Der Wechsel von V1.5.2 erhielt offenen Text und einen wartenden Upload in beiden Browsern. Die Prüfungen verwendeten synthetische Projekte und simulierten Google Drive sowie die Mikrofoneingabe und Erkennung. Der simulierte Diktierfall lief nur in Chromium.

In einem zusätzlichen lokalen WebKit-Lauf verdeckte der schließbare Update-Hinweis die Aktion „Erledigte ausblenden“. Der Test bestand bei drei direkten Wiederholungen, im vorgesehenen Notizentest und mit dem öffentlichen Paket. Die Ursache des einmaligen Hinweises blieb offen.

- **B64 / I26** Eine leere Filteransicht schützt verborgenen Text. Enter entfernt keine Markierung, wenn der Formatwechsel gesperrt ist.
- **B65** Enter mit Auswahl ist ein eigener, vollständiger Rückgängig-Schritt.
- **B66** Eine Übernahme aus den Skriptnotizen trennt keinen Take von seiner Rolle.
- **B67 / I07** Die Diktierposition berücksichtigt vorhandene Folgezeilen auch bei leeren Spielanweisungen und beachtet Dual Dialog.
- **B68 / I26** Kopieren und Zeichenformatierung berücksichtigen die sichtbaren Zeilen. Skriptweite Ersetzungen bleiben möglich.
- **B69** Beim Umsortieren folgen platzierte Notizen ihrer Szene. Rückgängig und Wiederholen betreffen die Szene auch dann, wenn zuletzt der Notiztext bearbeitet wurde.
- **B70** Fountain behält gesprochene Wörter vor dem Doppelpunkt im Dialog. Explizite Tonanweisungen bleiben erhalten.
- **B36 / I44** Produktversion, Änderungshistorie und Hilfe in den Kapiteln 2, 3, 4, 9, 11 und 17 aktualisiert.

## V1.5.2 – Korrekturen am Diktieren und Suchen, 27.12.2026

**Status: veröffentlicht und öffentlich geprüft am 27.12.2026.** [Programmcommit ad03469](https://github.com/StromschlagProductions/Stromscript/commit/ad034692826e6d9fc7ff7b28ead6b03fc57f3558) · [Veröffentlichungslauf 52162233374](https://github.com/StromschlagProductions/Stromscript/actions/runs/52162233374). Der erste Lauf stoppte vor der Veröffentlichung wegen des leeren Abschnitts „Neu“. Nach Zuordnung des Schutzhinweises bestanden die Versionskontrolle, beide Browserprüfungen, die Zoomprüfung und die öffentliche Abnahme. In den vier Browsergruppen bestanden 1.400 Fälle, 180 wurden übersprungen. Elf gezielte Prüfungen bestanden zusätzlich an einer lokalen Kopie der ausgelieferten Programmdateien. Mikrofon und Erkennung wurden simuliert. Die Seitenleistenanimation erfüllte in der Einzelprüfung bei 125 und 150 Prozent in beiden Browsern die bisherigen Vorgaben.

- **B59 / I07** Minus und Strg+Z prüfen vor dem Entfernen die Absatzgrenzen. Vorbereitete Zeilen und die zugehörigen Notizpositionen werden wiederhergestellt.
- **B60 / I07** Ein neuer Tastendruck schließt den Nachlauf des vorigen Takes sofort ab. Geprüfte Abstände 50, 150 und 240 ms.
- **B61 / I07** Verspätete Mikrofonfreigaben nach Abbruch, Skript- oder Gerätewechsel und Neustart geben nur den veralteten Stream frei.
- **B62 / I07** Fällt die endgültige Erkennung aus, weist die App auf die möglicherweise unvollständige Vorschau hin.
- **B63 / I55** Suche und Projektsuche behandeln ß, ẞ und SS bei ignorierter Großschreibung gleich. Ersetzen verwendet die ursprünglichen Textgrenzen.
- Prüfungen mit synthetischen Daten in `web/tests/dictation.spec.ts` und `web/tests/script-tools.spec.ts`. Die Navigationsmessung bleibt unverändert. Hilfe in den Kapiteln 11, 14 und 17, Versionsanzeige und Änderungshistorie gemäß B36/I44.

## V1.5.1 – Ganze Szenen diktieren (I07), Homepage (I56), Seitenspalten (B57) und Löschton (B58), 27.12.2026

**Status: geliefert mit V1.5.1, Web/PWA, veröffentlicht und öffentlich nachgeprüft am 27.12.2026.** Programmcommit `5058e26`, Veröffentlichungslauf 52139580952. In der ersten öffentlichen Nachprüfung fehlte einmal der Ton bei einem von sieben schnell getippten Buchstaben direkt nach einem Offline-Neustart; Ursache nicht eindeutig belegt, lokal in acht Durchläufen und im zweiten öffentlichen Durchlauf nicht aufgetreten. Praktische Abnahme mit echter Stimme offen. Mit dem Anwender am 27.12.2026 Punkt für Punkt abgestimmt; Auftrag: „Ja, scheint alles rund zu sein. Dann leg bitte los.“, danach „das mit der Homepage … bau dann bitte noch ein“.

- **I07 Szene:** I halten für INT., E für EXT.; gesprochen werden nur Ort und Tageszeit. Eine erkannte Tageszeit am Ende steht nach dem Bindestrich.
- **I07 Spielanweisung:** Plus halten (Ziffernblock oder Haupttastatur). Sie wartet außerhalb des Skripts auf die nächste Rolle. Spricht dieselbe Rolle weiter, bleibt es ein Take. Beim Beenden kommt eine wartende Spielanweisung ans Ende des letzten Takes. Alt beim Sprechen wurde als zu klapperig verworfen, P durch Plus ersetzt (Vorbild TalkingDraft).
- **I07 Zurücknehmen:** Minus oder Strg+Z, immer genau ein Schritt. Die Spielanweisung eines zurückgenommenen Takes wartet danach wieder.
- **I07 Notiz:** N halten legt eine normale Skriptnotiz an (Skript, Ideenpool, Story Forge). Die Reihenfolge zu später diktierten Takes bleibt erhalten.
- **I07 Taste 0:** bewusst frei. „Gleiche Rollen wie in der Szene davor“ auf der 0 hat der Anwender abgelehnt; „Erzähler“ war nur eine Idee.
- **I07 Mikrofonauswahl:** rechts unten in der Spalte Rollen statt in der unteren Leiste. Dort bleibt der Pegel. Die Umrandung der wahrscheinlich nächsten Rolle war in V1.5 nicht sichtbar und erscheint jetzt.
- **I07 Untere Leiste (Anwender, 27.12.2026, 16:27):** erste Reihe die Rollen, zweite Reihe die festen Tasten I, E, Plus, A, S, M, N. Zurücknehmen und Beenden stehen rechts in der Statuszeile. Bei neun Rollen im schmalen Fenster werden zuerst lange Namen gekürzt.
- **I56 Homepage:** Hilfe → Homepage öffnet https://larseickstaedt.de/ in einem neuen Tab.
- **B57 Schriftgrößen der Seitenspalten bei 100 %, vom Anwender festgelegt:** 14 für Reiter, Rollennamen, Kennzahlen, „mit Stichwort“, Knöpfe und S/M; 13 für Drive-/Sicherungsangaben, Infos, Hinweise und die kleinen Schalter; 12 für die Großbuchstaben-Überschriften „Rollen“ und „Geräusche und Musik“. Beim Diktieren Spalte 14, Erklärtexte 13, untere Leiste 16. Ersetzt für diese Stellen die 14 px vom 24.12.2026.
- **B58 Schreibmaschinensound:** Rücktaste und Entf hatten keinen Klang. Jetzt ein vorhandener Anschlag, tiefer und leiser, einmal je Tastendruck und nur, wenn etwas verschwindet.

## V1.5 – Diktieren (I07) und sichtbare Hinweise (B56), 27.12.2026

**Status: geliefert mit V1.5, Web/PWA, veröffentlicht und öffentlich nachgeprüft am 27.12.2026.** Programmcommit `ea4ffc4`, Veröffentlichungslauf 52097909869. Offen ist die praktische Abnahme mit echter Stimme in STROMSCRIPT selbst; ohne Grafikkarte und Mikrofon lässt sie sich hier nicht prüfen. Auftrag vom 27.12.2026: „von mir aus kannst du das da sehr, sehr gerne einbauen und als 1.5 veröffentlichen. Das ist echt ein großer Zugewinn“. Prüfung in `web/tests/dictation.spec.ts` mit synthetischem Ton und ersetzter Erkennung; die echte Erkennung hat der Anwender am Studiorechner im Entwurf erprobt.

- **I07 Bedienung:** Werkzeuge → Diktieren oder Alt+M. Taste halten und sprechen, loslassen beendet den Take. 1 bis 9 Rollen, A Atmo, S SFX, M Musik. Der Text erscheint schon beim Sprechen an der Schreibstelle auf fester Höhe. Beenden mit Leertaste, Esc oder Knopf; das Mikrofon wird freigegeben.
- **I07 Rollen:** nur die Rollen des Projekts; wer in der Szene spricht, liegt von selbst auf einer Taste. Auswahl, Reihenfolge und neue Rollen im Reiter Rollen der rechten Leiste. Die Tastenbelegung wird nicht im Dokument gespeichert.
- **I07 Text:** ein Rückgängig-Schritt je Take. Die Vorschau ist kein Dokumentinhalt. Rollen- und Ortsnamen werden nur für Wörter angeglichen, die das Wörterbuch nicht kennt; umschließende Anführungszeichen entfallen.
- **I07 Technik:** Whisper Large v3 Turbo über Transformers.js 4.3.2 auf der Grafikkarte, in eigenem Worker (`web/src/dictation/`). Bibliothek und Laufzeit liegen mit Prüfsummen auf der eigenen Adresse. Nur das Modell kommt nach „Laden und starten“ von Hugging Face und liegt danach im Browserspeicher `transformers-cache`. „Whisper entfernen“ löscht nur diesen. Keine Aufnahme wird gespeichert oder übertragen.
- **Offen:** Füllwort- und Versprecherbehandlung (nicht beauftragt).
- **B56:** Kurze Hinweise zu Dual Dialog, Rechtschreibung und Zwischenablage lagen seit V1.3 unsichtbar hinter dem Skript. Alle erscheinen jetzt unten im Fenster. Bei Dual Dialog nennt der Hinweis, was zwischen den Takes steht, zum Beispiel ein SFX. Als V1.4.3 vorbereitet, nicht einzeln veröffentlicht.

## V1.4.2 – Gründliche Prüfung von V1.4.1 (B51 bis B55), 26.12.2026

**Status: geliefert mit V1.4.2, Web/PWA, veröffentlicht und öffentlich nachgeprüft am 26.12.2026.** Programmcommit `62d2f5e`, Veröffentlichungslauf 51994907211. Auftrag: „Willst du noch mal die neue App auf Funktionalität und Fehler checken?“ Prüfung in `web/tests/corrections142.spec.ts`.

- **B51 Projektsuche (seit V1.4):** Die Eingabetaste sprang zum Treffer und wirkte danach noch im Skript. Der gefundene Text wurde gelöscht und der Absatz geteilt; beide Teile trugen dieselbe Kennung. Die Taste gehört jetzt nur noch der Suche, auch wenn sie vor dem ersten Treffer gedrückt wird. Geteilte Absätze erhalten in jedem Fall eigene Kennungen.
- **B52 Alle Skripte gesperrt (Folge von B51):** Eine doppelte Kennung machte beim nächsten Start die ganze lokale Ablage unlesbar. Doppelte Kennungen werden beim Laden, Öffnen und Abgleichen einheitlich repariert. Ein unlesbares Skript wird einzeln ausgelassen, sein Datensatz bleibt unverändert liegen. Aus dem Wiederherstellungsbereich führt der nächste Start zurück, dort Geschriebenes kommt als eigener Tab mit.
- **B53 Unterlagen & Berichte → Springen:** endete auf einer leeren Fläche. Führt jetzt ins Skript zur Stelle.
- **B54 Seitenleisten:** Bei offener linker und geschlossener rechter Leiste war das Skript um die linke Leiste zu breit. Seitenrand und Bildlaufleiste lagen außerhalb des Fensters.
- **B55 Alt+Z:** Die Schreibstelle stand ganz oben ohne Text davor. Sie steht jetzt im oberen Drittel, mit „Schreibzeile in der Mitte“ in der Mitte.

## V1.4.1 – Dateimenü, Berichte und Notizansicht, 26.12.2026

- **I29 / I53** Die Offline-Prüfung folgt direkt auf „Lokale Sicherungen …“. Google Drive schließt das Dateimenü ab. Die frühere Zuordnung unter Datei → Projekt entfällt.
- **I29 / B34** Die separate Liste „Schauplätze“ und der gleichnamige doppelte Szenenbericht entfallen auf ausdrücklichen Wunsch. Der Bericht „Szenen“ behält die einzelnen Szenen und Takezahlen. Keine Änderung an gespeicherten Projekten oder Vorschlägen für Szenenüberschriften.
- **I33** Unter Skriptnotizen markiert ein Häkchen die aktive Ansicht, ein weiteres den unabhängigen Filter „Erledigte ausblenden“. Der Maushinweis nennt die gewählte Ansicht.

## V1.4 – Schreibablauf, 26.12.2026

- **I52** Letzte Schreibstelle pro geöffnetem Skript über Bearbeiten oder Alt+Z. Lesen, Markieren und Suchen lassen die Stelle stehen.
- **I53** Offline-Bereitschaft auf Wunsch prüfen. App-Paket und lokaler Projektstand werden getrennt von Drive bestätigt.
- **I54** Optionaler Skriptzoom Textbreite folgt dem Platz zwischen den Seitenleisten. PDF und Satz bleiben unverändert.
- **I55** Projektsuche im aktuellen oder in allen geöffneten Skripten mit Bereichsauswahl für Skripttext, Skriptnotizen, Ideen und Gedanken sowie Rollen. Keine projektübergreifende Ersetzung.

Web/PWA umgesetzt. Abnahme über die Web-Freigabekette, siehe [Prüfung](TESTING.md).

## V1.3 – Dual Dialog (I11), Synonyme (I50), Schreibzeile in der Mitte (I15) und Notizen im PDF (I51), vorgemerkt am 25.12.2026

**Status: am 25.12.2026 beauftragt, geliefert mit [V1.3](RESULT_V13_WEB.md), Web/PWA, veröffentlicht und öffentlich nachgeprüft am 26.12.2026.** Programmcommit `b659e15`. Alle Punkte gemeinsam in einer Fassung, weil jede Veröffentlichung lange dauert.

- **I11 Dual Dialog:** verbindlicher Bedienablauf und Abnahme im Abschnitt I11 unten.
- **I50 Synonyme:** eigener Abschnitt unten.
- **I15 Schreibzeile in der Mitte / Rest abdunkeln:** eigener Abschnitt unten.
- **I51 Skriptnotizen im PDF:** eigener Abschnitt unten.
- **B47 bis B50:** während der Umsetzung am Abend des 25.12.2026 gemeldet und in dieselbe Fassung aufgenommen; eigene Abschnitte unten.

## B47 – Klicks gehen verloren, weil Listen sich neu aufbauen, 25.12.2026

**Status: geliefert mit [V1.3](RESULT_V13_WEB.md), Web/PWA, veröffentlicht und öffentlich nachgeprüft am 26.12.2026.** Programmcommit `b659e15`. Gemeldet im Idea Lab: Ein Klick auf eine Notiz wählte sie oft erst beim dritten Versuch aus.

- **Ursache:** Die Drive-Anzeige meldet jede Sekunde ihren Stand. Die Notizliste wurde daraufhin jedes Mal gelöscht und neu gebaut. Fiel das zwischen Drücken und Loslassen der Maustaste, gab es den gedrückten Knopf nicht mehr und der Klick verfiel. Zusätzlich konnte nach einem Ziehvorgang der nächste Klick verschluckt werden.
- **Auftrag des Anwenders:** das ganze Programm darauf durchsuchen. Betroffen waren außerdem nach jeder gesicherten Texteingabe: Dokument-Tabs, Solo/Mute-Zeilen, Knöpfe am aktuellen Gedanken, Ideenauswahl, Zeitleistenbalken und Szenentabelle.
- **Regel ab jetzt:** Eine Meldung ohne Änderung baut nichts neu. Zeilen und Knöpfe behalten ihre Elemente; muss wirklich neu gebaut werden, wartet das, solange der Autor darin drückt (`web/src/pointer-hold.ts`).
- In Safari/WebKit genügt es schon, dass die Beschriftung des gedrückten Knopfs mit demselben Text neu geschrieben wird. Betroffen waren „Einrichtung speichern“ im Schriftfenster (jede Sekunde), der Speicherstatus, Stationen und Planungspunkte in Story Forge sowie die Bereichsknöpfe des Dialogdoktors. Beschriftungen werden nur noch bei einer Änderung geschrieben; die Dauerprüfung erkennt auch das.
- Beim Neuberechnen der Spielzeit leerte sich die Zeitleiste kurz und die Seite konnte unter der Maus wegrutschen. Ihr Platz bleibt jetzt stehen.
- **Dauerprüfung:** `web/tests/stable-controls.spec.ts` öffnet alle Bereiche, Fenster und Menüs, lässt sichern, abgleichen, umbrechen und rechnen und nennt jedes ohne Grund ausgetauschte Bedienelement.

## B48 – Story Forge: Ideenzeilen verschwinden beim Anklicken einer Station, 25.12.2026

**Status: geliefert mit [V1.3](RESULT_V13_WEB.md), Web/PWA, veröffentlicht und öffentlich nachgeprüft am 26.12.2026.** Programmcommit `b659e15`.

- **Ursache:** Der Klick auf eine Station blendete alle nicht zugeordneten Gedanken aus, auch die leere Eingabezeile. Gelöscht wurde nichts.
- **Vom Anwender festgelegt:** Die Zeilen bleiben immer stehen. Die Gedanken der gewählten Station bleiben hell, andere treten zurück und bleiben bearbeitbar. Ersetzt den bisherigen Auswahlfilter aus I45.
- Der Hinweis „Ersten Gedanken schreiben …“ in der leeren Zeile war nie sichtbar und erscheint jetzt.

## B49 – Drive-Verbindung und Sicherungsstand in jedem Bereich sichtbar, 25.12.2026

**Status: geliefert mit [V1.3](RESULT_V13_WEB.md), Web/PWA, veröffentlicht und öffentlich nachgeprüft am 26.12.2026.** Programmcommit `b659e15`.

- **Vom Anwender festgelegt:** Alles zu Google Drive und Sicherung steht in der linken Seitenleiste, bei eingeklappter linker Leiste oben in der Menüzeile. „✓ Drive verbunden“ ist an beiden Stellen grün. Rechts bleiben nur die Infos zum Skript.
- Im Fokusmodus erscheinen wie bisher nur Fehler.
- Aus „Nicht verbunden“ wird „Drive nicht verbunden“, weil die Angabe jetzt für sich allein steht.

## B50 – Story Forge: Stationsnamen und Erklärtexte 16 Pixel, 25.12.2026

**Status: geliefert mit [V1.3](RESULT_V13_WEB.md), Web/PWA, veröffentlicht und öffentlich nachgeprüft am 26.12.2026.** Programmcommit `b659e15`. Vorher 14 Pixel, vom Anwender als zu klein gemeldet. Gilt auch für die Zahlen hinter den Stationen; der Erklärkasten ist entsprechend höher.

## I15 – Schreibzeile in der Bildschirmmitte und Rest abdunkeln, 25.12.2026

**Status: geliefert mit [V1.3](RESULT_V13_WEB.md), Web/PWA, veröffentlicht und öffentlich nachgeprüft am 26.12.2026.** Programmcommit `b659e15`. Konkretisiert den offenen Typewriter-Modus aus I15. Vorbild sind zwei Funktionen in Fade In.

- **Schreibzeile in der Mitte:** Beim Schreiben bleibt die aktuelle Zeile ungefähr in der Bildschirmmitte, das Skript wandert darunter durch.
- **Rest abdunkeln:** Alles außer der aktuellen Stelle tritt zurück.
- Der Anwender nannte beides mit „oder“. Vorschlag: zwei getrennte Schalter unter Ansicht, einzeln oder zusammen nutzbar, anfangs beide aus. Vorschlag für „aktuelle Stelle“: der ganze Take beziehungsweise Absatz am Cursor.
- Nur Ansicht: Text, Seitenaufteilung, PDF und Spielzeit bleiben unverändert. Blättern mit Mausrad und Klicks darf nicht zurückspringen; mit Fokusmodus, Szenenfokus und Solo/Mute zusammen prüfen. Unabhängig vom Schreibmaschinensound.

## I51 – Skriptnotizen auf Wunsch mit ins PDF, 25.12.2026

**Status: geliefert mit [V1.3](RESULT_V13_WEB.md), Web/PWA, veröffentlicht und öffentlich nachgeprüft am 26.12.2026.** Programmcommit `b659e15`. Bisher erscheinen Skriptnotizen nie im PDF; das bleibt die Voreinstellung.

- **Vom Anwender am 25.12.2026 bestätigt:** beim PDF-Export und beim Drucken frei wählbar. Vorschlag für die Beschriftung: „Skriptnotizen mitdrucken“. Offene Notizen stehen dann abgesetzt an ihrer Stelle im Skript, erledigte bleiben weg.
- Notizen brauchen Platz. Seitenzahlen können deshalb vom normalen PDF abweichen; Szenen- und Take-Nummern bleiben gleich. Für den Anwender selbstverständlich und in Ordnung; kein zusätzlicher Warnhinweis nötig.
- **Sprecher-PDFs und Sammelausgabe bleiben immer ohne Notizen** (vom Anwender am 25.12.2026 klargestellt). Gemeint ist eine Auswahl beim normalen Export und Druck, vergleichbar mit der Auswahl der Sprecher.
- Fountain und Spielzeit bleiben ohne Notizen.
- Hilfe an allen Stellen anpassen, die „nie im PDF“ sagen.

## I50 – Synonyme nachschlagen, 25.12.2026

**Status: geliefert mit [V1.3](RESULT_V13_WEB.md), Web/PWA, veröffentlicht und öffentlich nachgeprüft am 26.12.2026.** Programmcommit `b659e15`. Löst den Synonymwunsch aus I02 heraus. Grammatik- und Stilprüfung sind nicht enthalten.

- Vorschlag zur Bedienung: Rechtsklick auf ein Wort → **Synonyme**, Vorschläge nach Bedeutung gruppiert, ein Klick ersetzt das Wort. `Strg+Z` nimmt es zurück.
- Angaben wie umgangssprachlich, salopp, derb oder Amtsdeutsch sichtbar lassen; sie helfen, das passende Wort für eine Figur zu finden.
- Datenquelle: [OpenThesaurus](https://www.openthesaurus.de/about/download), wahlweise CC BY-SA 4.0 oder LGPL. Lizenz und Quelle im Programm nennen; Lizenzbedingungen vor der Umsetzung im Original prüfen. Textfassung gepackt etwa 1,6 MB (Stand 24.12.2026).
- Vollständig offline und ohne KI; kein Text verlässt das Gerät.
- Bekannte Grenze: Der Wortschatz enthält vor allem Grundformen. Gebeugte Wörter („flüsterte“) werden auf eine Grundform zurückgeführt, die im Wortschatz wirklich vorkommt. Hunspell-Grundformen werden dafür nicht benutzt: Aus „unheimlichen“ wird dort „heimlich“, also das Gegenteil. Verwendeter Stand des Wortschatzes laut Quelle: Januar 2017. Das Ersatzwort wird nicht automatisch gebeugt.

## B46 – Dialogdoktor: Knopf „✓ So lassen“, größeres Fenster, 25.12.2026

**Status: geliefert mit [V1.2](RESULT_V12_WEB.md), Web/PWA, veröffentlicht und öffentlich nachgeprüft am 25.12.2026.** Programmcommit `d81537f`, [Lauf 51809901285](https://github.com/StromschlagProductions/Stromscript/actions/runs/51809901285). Der Anwender möchte wegen der langen Veröffentlichungsläufe keine getrennte V1.1.1. Anlass: „Gewollt“ wurde als „Gewalt“ gelesen und sah aus wie die Blätterknöpfe daneben.

- [x] „Gewollt“ und „Gehört zur Figur“ durch einen einheitlichen Knopf **✓ So lassen** ersetzen; die Frage „Gehört das zur Figur?“ bleibt im Text.
- [x] Knopf in Grün, mit deutlichem Abstand rechts von **‹ Vorherige** und **Nächste ›**, damit klar ist: Blättern links, Entscheiden rechts.
- [x] Nach dem Klick kurz „Abgehakt“ zeigen, dann den nächsten Hinweis.
- [x] Fenster von Anfang an deutlich breiter und so hoch wie der Inhalt; Scrollbalken nur, wenn der Bildschirm nicht reicht (vor allem bei „Lange Reden“).
- [x] Größe und Position des Fensters auf dem Gerät merken.
- [x] Die markierte Stelle im Skript soll trotz größerem Fenster möglichst sichtbar bleiben.
- [x] Über den Bereichen die Zeile **„Was soll untersucht werden?“**.
- [x] Die Bereichsknöpfe von Anfang an in der gold-beigen Schrift der Oberfläche, damit sie als Auswahl erkennbar sind; der gewählte Bereich zusätzlich hinterlegt und fett, ohne dass die Knöpfe beim Wechsel springen. Farbregel im Fenster: Gold = auswählen, Grün = entscheiden, Grau = blättern.
- [x] Reihenfolge der Bereiche: Wer spricht?, Wiederholungen, Lange Reden, Erklärstellen; mit I49 als fünfter Sprachduktus.
- [x] Sämtlicher Text 16 px (B45).
- [x] Hilfe, „Was ist neu?“ und Tests auf die neue Beschriftung umstellen. Bereits abgehakte Hinweise bleiben erhalten.

Vom Anwender ausdrücklich gelobt und beizubehalten: Text bei „Wer spricht?“, Springen über die Take-Knöpfe, einstellbare Länge bei „Lange Reden“, „Erklärstellen“.

## B45 – Einheitliche Schriftgröße in allen Fenstern, 25.12.2026

**Status: geliefert mit [V1.2](RESULT_V12_WEB.md), Web/PWA, veröffentlicht und öffentlich nachgeprüft am 25.12.2026.** Programmcommit `d81537f`, [Lauf 51809901285](https://github.com/StromschlagProductions/Stromscript/actions/runs/51809901285). Fenstertitel 18 px, übriger Text 16 px; Hilfe einheitlich 16,8 px mit eigener Vergrößerung; Überschriften innerhalb langer Texte bleiben abgestuft. Feste Bereiche außerhalb von Fenstern sind nicht Teil dieser Änderung. 14 px ist ihm zu klein, krumme Zwischengrößen stören. Ziel bei Oberflächengröße 100 %: sämtlicher Text in Fenstern 16 px, auch Knöpfe, Hinweise, Status, Tabellenköpfe und Links. Vorschlag für Fenstertitel: überall einheitlich 18 px statt 15,4/17,6 px. Breite der Schreibwerkzeug-Fenster anpassen, damit nicht mehr umbricht als bisher.

Bestandsmessung an V1.1 (über die Menüs erreichbare Fenster, Chromium):

- **Vorrangig:** Suchen und Ersetzen (Beschriftungen 16, Knöpfe/Hinweise 14, Titel 15,4), Fehler finden (ebenso), Dialogdoktor (durchgehend 14, Titel und Hinweistitel 15,4). Ursache: `.script-tool` setzt 14 px, Beschriftungen erben es nicht.
- **Einzelne kleinere Texte:** Speichern unter (ein Hinweis 14), Schreibmaschinensound (Quellenlink 13,6), Über STROMSCRIPT (12, 13 und 15), Tabellenköpfe 15 in Öffnen, Schauplätze und Spielzeitmodelle vergleichen.
- **Hilfe:** Text 16,8, Inhaltsverzeichnis 15,1, Tastenkürzel 15,5; eigene Vergrößerung A−/A+ erhalten.
- **Google Drive:** eine Statuszeile 17.
- **Bereits 16:** Seitenumbrüche, Formatfarben, Rechtschreibung und Wörterbuch, Lokale Sicherungen, Bohemian Typewriter einrichten, Titelblatt-Editor (die Größen im Titelblatt selbst gehören zum Skript und bleiben).
- **Weitere Fundstellen aus den Stilregeln, noch im Programm nachzumessen:** Ideenberatung (11 bis 15), Rechtschreibung (einzelne Zusätze unter 16).
- **Feste Bereiche außerhalb von Fenstern** (Story Forge, Timeline, Rollenliste, Ideen) behalten ihre kleineren Texte mit 12 bis 14. Der Anwender hat den Punkt am 25.12.2026 gestrichen: Die Schrift ist dort für ihn in Ordnung. Nicht mehr offen.
- **Nachgemessen in V1.2:** alle Menüfenster, deren Unterfenster und das Startfenster; Besetzung, Castingtexte und Unterlagen (Tabellenköpfe und Zusätze 16). Ideenberatung an den Stilregeln angepasst.

## I48 – Dialogdoktor: Hinweise für Hörspieldialoge ohne KI, 25.12.2026

**Status: geliefert mit [V1.1](RESULT_V11_WEB.md), Web/PWA, veröffentlicht und öffentlich nachgeprüft am 25.12.2026.** Programmcommit `5b30c78`, [Lauf 51762571978](https://github.com/StromschlagProductions/Stromscript/actions/runs/51762571978). Im Gespräch vom 25.12.2026 gemeinsam entwickelt; Name und Platz unter Werkzeuge vom Anwender bestätigt.

- **Wer spricht?** Figuren, deren Name rund um den ersten Auftritt nicht fällt. Bewusstes Rätseln (GARWINDEL) bleibt mit „Gewollt“ möglich.
- **Wiederholungen:** gleiche Formulierungen einer oder mehrerer Figuren; „Gehört zur Figur“ für Sprüche und Sprachmarotten.
- **Lange Reden:** geschätzte Sprechzeit am Stück mit einstellbarer Länge, Unterbrechungen durch Geräusch/Musik/Handlung, weitere Figuren und Redezeit der Szene.
- **Erklärstellen:** Anzeichen für viel Hintergrund und Erzähler mitten in der Szene. Der Erzähler steht gleichberechtigt neben Dialog, Geräusch und Handlung.
- Grenzen: zählt und vergleicht nur; keine Bewertung, keine Stilpunkte, keine Füllwortliste, keine automatische Änderung. Private Skripte dienten nur lokal zum Abstimmen der Schwellen.

## I49 – Duktus-Check: Unterscheiden sich die Figuren sprachlich?, 25.12.2026

**Status: geliefert mit [V1.2](RESULT_V12_WEB.md) in verkleinerter Form, Web/PWA, veröffentlicht und öffentlich nachgeprüft am 25.12.2026.** Programmcommit `d81537f`, [Lauf 51809901285](https://github.com/StromschlagProductions/Stromscript/actions/runs/51809901285). Geliefert werden Merksatz je Figur, Durchgehen der Takes und Blindtest. Ein privater Probelauf an drei Skripten zeigte: Automatische Urteile über ähnliche Figuren und „typische Wörter“ sind bei diesen Textmengen nicht verlässlich und entfallen. Der Anwender will die Funktion beim Schreiben erproben und danach nachstellen. Ursprünglicher Stand: Der Anwender möchte erkennen, ob Figuren austauschbar klingen, besonders bei Hauptfiguren, die viel miteinander sprechen. Besprochen: Vergleich von Satz- und Redelänge, Fragen, Ausrufen, offenen Sätzen und typischen Wörtern; Hinweis auf ähnlich klingende Paare; Blindtest mit verdeckten Namen; eigener Vorsatz je Figur („kurze Sätze“, „schwafelt gern“) mit Ausreißern. Mit „Gehört zur Figur“ abgehakte Sprüche aus I48 können dort erscheinen. Figuren mit wenig Text auslassen; ob jemand ängstlich oder arrogant wirkt, wird nicht behauptet.

**Vom Anwender am 25.12.2026 bestätigt:** Der Check wird der fünfte Bereich **„Sprachduktus“** im Dialogdoktor, kein eigenes Fenster. Vorsätze je Figur zum Start: kurze Sätze, redet viel, fragt viel, lässt Sätze offen, dazu ein freies Feld für typische Wörter.

**Ausdrücklich als Versuch vereinbart:** Ob der Check beim Schreiben wirklich hilft, ist offen. Vor dem Bau der Oberfläche ohne Veröffentlichung und ohne Aufwand für den Anwender privat an den drei vorhandenen Skripten erproben und die Ergebnisse mit dem Anwender besprechen; was nichts bringt, weglassen. Seine Beobachtung dazu: Beim Schreiben klingen Figuren leicht alle ein wenig wie man selbst, Eigenarten bekommen nur manche.

Offene Nebenidee zu I48: Szene samt passender Frage für eine externe KI kopieren, ähnlich der Ideenberatung.

## V1.0 – B42, B43, B44, I47: Befunde der Gesamtdurchsicht, 24.12.2026

**Status: geliefert mit [V1.0](RESULT_V1_WEB.md), Web/PWA, veröffentlicht und öffentlich nachgeprüft am 25.12.2026.** Programmcommit `4722382`, [Lauf 51731336025](https://github.com/StromschlagProductions/Stromscript/actions/runs/51731336025), Nachprüfung fortgesetzt in [Lauf 51745344989](https://github.com/StromschlagProductions/Stromscript/actions/runs/51745344989). Der Anwender hat nach der Gesamtdurchsicht vom 24.12.2026 beauftragt, alle genannten Punkte zu beheben und den Stand als **V1.0** zu veröffentlichen. Damit endet die Kennzeichnung DEV; Folgefassungen heißen V1.0.1, V1.1 und so weiter.

- **B42 – Zwei Fenster:** Ein zweites offenes Fenster ließ jede weitere Speicherung des ersten scheitern, schon nach einer Zoomänderung. Jetzt schreibt immer genau ein Fenster. Ein weiteres zeigt das an und übernimmt mit „Hier weiterarbeiten“, nachdem das erste gesichert hat. Bei doppelter Bearbeitung ohne Fensterabstimmung bleibt die zweite Fassung als angeheftete lokale Sicherung erhalten. Idea Lab und persönliches Wörterbuch bleiben in mehreren Fenstern nutzbar.
- **B43 – Schreibwerkzeuge außerhalb des Skripts:** Format, Fett, Kursiv, Unterstreichen und Ausrichtung sind gesperrt, solange ein anderer Bereich sichtbar ist.
- **B44 – Zeilenumbruch Editor/PDF:** Der Editor zählte das Leerzeichen am Zeilenende mit und brach volle Zeilen ein Wort zu früh um; das PDF brach nicht nach Bindestrichen um, trennte die schließende Klammer einer Spielanweisung ab und erzeugte aus Leerzeichen am Zeilenende eine leere Zeile. Damit ist auch die Beobachtung „68 zu 67 Seiten“ aus I46 geklärt. Einzelne Seiten bestehender Skripte können sich verschieben.
- **I47 – Bedienung:** Startansicht mit „Neues Skript“, „Öffnen oder importieren …“ und letzten Projekten; verständlicher Speicherstatus neuer Skripte; Bitte um dauerhafte Browserablage; volle Skriptbreite auf dem Handy; zentrierte Symbole, einheitliche Ränder und Aufklapp-Pfeile, „1 Take“; importierte Handlung ohne „(Altbestand)“.
- **Technik:** `fflate` 0.8.4 (GHSA-px8p-9vwx-vf98), vier zirkuläre Abhängigkeiten aufgelöst, 106 stets überschriebene Gestaltungsangaben entfernt; berechnete Stile vor und nach der Bereinigung an 78 Ansichten identisch.


## I46 – Fade-In-Import: Aussehen einzelner Zeilen, eigene CAST-Zeilen und Importhinweise, 24.12.2026

**Status: geliefert mit 0.7.3 DEV, Web/PWA, veröffentlicht und öffentlich nachgeprüft am 24.12.2026.** Programmcommit `d393697`, [Lauf 51604729547](https://github.com/StromschlagProductions/Stromscript/actions/runs/51604729547), [Lieferbericht](RESULT_IMPORT_073_WEB.md). Persönliche Abnahme nach dem Neuimport offen. Anlass: Beim Neuimport dreier eigener Skripte erschien eine unverständliche Browser-Meldung („Uneinheitliche Absatz-/Textfarben …“, „… unbekannte Stilzuordnungen …“). Der Anwender hat vier Änderungen freigegeben:

1. Mittige Zeilen, einzeilige und eingerückte Listen sowie eigene Seiten bleiben wie in Fade In.
2. Die Farbe der Handlung wird übernommen, auch wenn das Skript Text ohne Format enthält.
3. Eigene Zeilen „CAST: …“ erscheinen nicht zusätzlich zur automatischen Szenenbesetzung; sie bleiben in der Importquelle. Dort genannte Figuren ohne Dialog in der Szene nennt das Hinweisfenster. Hat eine Szene gar keinen Dialog, bleibt die eigene Zeile stehen.
4. Leerzeilen, Schwarz und fast schwarzer eingefügter Text lösen keine Meldung aus. Alles andere steht mit Textstelle im Fenster „Hinweise zum Import“; beim Öffnen gespeicherter Projekte erscheint es nicht erneut.

**Bewusst nicht geändert:** Zeilen wie „NAME: Text“, die in Fade In einfacher Text sind, werden nicht in Dialog umgewandelt, sondern im Hinweisfenster genannt. Schon importierte Projekte ändern sich nicht; dafür neu importieren. Die eigene Farbe oder Ausrichtung der CAST-Zeile wird nicht übernommen, es gilt die Einstellung der Szenenbesetzung.

**Beobachtung, nicht Teil dieses Auftrags:** Bei einem langen Skript zählt der Editor eine Seite mehr als das PDF ohne Titelblatt (68 zu 67). Der Unterschied bestand unverändert schon in 0.7.2 DEV; Ursache und Korrektur: B44 (V1.0).


## 0.7.2 DEV – Web/PWA geliefert und öffentlich nachgeprüft, 24.12.2026

Der Sammelauftrag zu **B41 und I13/I18/I19/I26/I29/I41/I45** ist vollständig umgesetzt und veröffentlicht. [Öffentliche App](https://larseickstaedt.de/Stromscript/): **0.7.2 DEV**, Programmcommit **`e4c592054a2cb6ec9cfa172e56410a31b11ccf79`**, [Lauf 51572801991](https://github.com/StromschlagProductions/Stromscript/actions/runs/51572801991) einschließlich öffentlicher Abnahme erfolgreich. [Lieferbericht mit Aufnahmen](RESULT_NACHBESSERUNG_072_WEB.md).

Die folgenden Abschnitte vom 24.12.2026 bleiben als Anforderungstext erhalten; Formulierungen wie „noch offen“ darin sind durch diese Lieferung erledigt.

**Offene Grenzen:** Originalimport GARWINDEL privat gegen die Fade-In-Aufnahme geprüft; die KADAITCHA-Originaldatei wurde am selben Tag nachgereicht und ebenfalls privat geprüft (Grafik deckungsgleich, Text höchstens rund 2 mm höher). Bereits importierte Projekte behalten ihr bisheriges Titelblatt bis zum erneuten Import. Echtes iPad, zweites persönliches Gerät, reales Google-Konto und persönliche Gestaltungsabnahme offen.

## Verbindlicher Claude-Sammelauftrag – 24.12.2026

Die heute bestätigten Korrekturen und Bedienänderungen sind vollständig im [Claude-Auftrag](AUFTRAG_20261224_CLAUDE_UI_IMPORT.md) zusammengeführt. Diese aktuelle Auftragsfassung ist maßgeblich; ältere Zwischenstände zu Menüreihenfolge, Sichtbarkeitshaken/Alternativ-Dropdown und unveränderter Idea-Lab-Schrift/-Schreibfläche sind dadurch ersetzt.

Umfang: **B41 und I13/I18/I19/I26/I29/I41/I45** – tatsächlicher Titelblattimport einschließlich Absatzlayout, endgültiges Ansicht-Menü und direkte UI-Skalierung, Bohemian im Drive-Bereich, Courier Prime 20 px/schwarz auf leicht hellerem warmem Grund im Idea Lab, Zusatztexte 14 px, stimmige Forge-Bedienelemente und drei unabhängig verstellbare Spaltentrenner. Vollständige Web/PWA-Lieferung einschließlich Hilfe, Version/Änderungsverlauf und öffentlicher Nachkontrolle.

Die private GARWINDEL-Referenz und vier persönliche Titelblattvergleichsbilder sind separat in einem privaten Referenzpaket für die Übergabe vorbereitet; kein privates Originalmaterial ist Bestandteil dieses Repositories. Der Aufgabenentwurf wurde auf dem Produktbranch bereitgestellt und zurückgelesen. **Umgesetzt und geliefert mit 0.7.2 DEV, siehe oben.**



## I19 / I41 / I45 – Drei horizontal verstellbare Spaltentrenner, 24.12.2026

**Ausdrücklich für den gemeinsamen Claude-Korrekturauftrag gewünscht, noch offen:** Drei bisher feste Spaltenbreiten per Ziehen am inneren Rand verstellbar machen, analog zur vorhandenen rechten Skriptseitenleiste. Die Trennlinie steht senkrecht; gezogen wird horizontal. Ziel ist neben dem Platzangebot ausdrücklich auch die individuell angenehme horizontale Lage des Skripts bzw. Schreibbereichs.

1. **Linke globale Hauptnavigation:** Am rechten/inneren Rand der linken Leiste einen verstellbaren Trenner anbieten. Die Leiste lässt sich breiter oder schmaler ziehen; der zentrale Arbeitsbereich und die vorhandene Skriptzentrierung reagieren auf den verfügbaren Platz. Bestehende rechte Leiste einschließlich Breitenverstellung bleibt unabhängig bedienbar. Schriftgröße und Icons nicht mitskalieren. Das Logo darf beim Verbreitern nicht über seine vorgesehene Originaldarstellung wachsen; bei Platzmangel proportional einpassen/verkleinern, nicht verzerren. Ein-/Ausblenden über Pfeil, Ansicht und Umschalt+F6 erhalten, vorherige sinnvolle Breite nach erneutem Einblenden wiederverwenden.
2. **Idea Lab:** Inneren Trenner zwischen dunkler Sammlungs-/Notizliste und heller Notiz-Schreibfläche verschiebbar machen. Beide Bereiche teilen die verfügbare Breite; die neue Courier-Prime-Schriftgröße bleibt konstant. Nicht mit dem globalen linken Hauptnavigationstrenner verwechseln; bei ausgeblendeter Hauptnavigation muss die innere Lab-Verstellung weiter funktionieren.
3. **Story Forge:** Bei eingeblendeter Modellzuordnung den Trenner zwischen Modellstationsspalte und Gedanken-/Notizbereich verschiebbar machen. Individuell mehr Platz für Stationsbezeichnungen oder für den Gedankenbereich ermöglichen. Bestehende volle Arbeitsbereichsbreite, Modellzuordnung, Erklärungen und Drag-and-drop erhalten. Verstellung der Spalte darf keinen Gedanken-/Stationsziehvorgang starten und umgekehrt. Bei ausgeblendeter Modellspalte keinen leeren Zwischenraum/unsichtbaren aktiven Trenner zurücklassen.

**Gemeinsame Umsetzungskriterien:** Bestehenden rechten Splitter und seine Grenzen/Ereignisbehandlung als Ausgangspunkt prüfen, keine voneinander abweichenden improvisierten Lösungen. Sichtbare bzw. gut auffindbare Greifkante mit passendem Mauszeiger; Maus, Touch/Pointer und Tastatur sinnvoll unterstützen. Mindest-/Maximalbreiten anhand lesbarer Inhalte und verbleibendem Arbeitsbereich begrenzen; bei schmalen Fenstern und UI 85–125 % dürfen Hauptnavigation, Schreibbereich und Bedienelemente nicht unerreichbar werden. Breiten pro Gerät lokal merken (getrennt nach Hauptnavigation/Lab/Forge), nicht als Skriptinhalt oder neue Drive-Projektmetadaten speichern. Bestehende gespeicherte Layoutzustände verträglich behandeln. Wechsel zwischen Ansichten, Fensterskalierung, Aus-/Einblenden, Abbruch, Captureverlust und neue Ziehvorgänge sauber behandeln; keine verwaisten Linien, Ereignisbehandlungen oder unbeabsichtigten Inhaltsverschiebungen. Skriptscrollen, Cursor/Schreibfluss sowie PDF-/Druckgeometrie erhalten.

Die drei tabellarischen Hauptbereiche Rollen & Besetzung, Casting-Texte und Unterlagen & Berichte erhalten hierdurch keine neuen inneren Spaltenaufteilungen. Hilfe und Änderungshistorie im selben Lieferauftrag pflegen. Dies ist eine Anforderung für die nächste Umsetzung, keine bereits erfolgte Appänderung.



## I41 – Idea-Lab-Notizfläche etwas heller, 24.12.2026

**Neue bestätigte Gestaltungsrichtung:** Der warme Farbcharakter der Notiz-Schreibfläche gefällt grundsätzlich, die Fläche soll jedoch ein kleines Stück heller werden. Text bleibt wie beschlossen **Courier Prime 20 px, Gewicht 400, reines Schwarz `#000000`**.

**Konkrete Übersetzung für den nächsten Claude-Auftrag:** Schreibflächenhintergrund von `#E1DED6` auf **`#E9E6DE`** anheben (alle RGB-Kanäle um 8), um den warmen Charakter bei leicht höherer Helligkeit zu erhalten. Der Anwender hat die Aufhellung verlangt; dieser genaue Hexwert ist die dazu hier vorgeschlagene Umsetzung, kein vom Anwender selbst genannter Farbcode. Ersetzt insoweit die ältere unveränderte Schreibflächenpalette. Ausschließlich die Notiz-Schreibfläche anpassen; linke Liste, Sammlungsnavigation und übrige Appflächen erhalten. Bei Umsetzung den tatsächlichen Kontrast und die Lesbarkeit gemeinsam mit der neuen Schrift in einer echten Appaufnahme prüfen. Noch keine Appänderung durch diesen Eintrag.



## I45 / I29 – Story-Forge-Bedienelemente visuell prüfen, 24.12.2026

**Neue Anwenderbeobachtung für den nächsten Korrekturauftrag:** Story Forge ist grundsätzlich nutzbar; volle Arbeitsbreite und Modellstationsspalte sind nach erster Ansicht akzeptabel und sollen jetzt nicht erneut umgebaut werden. Die Bedienelemente wirken jedoch uneinheitlich: Kurzansicht stark pillenförmig, Zeitleistensteuerung anders gerundet, Modellzuordnung nur leicht gerundet; teilweise gedrängte Abstände und kleine Beschriftungen. Gewünscht ist eine zusammenhängende visuelle Nachbesserung, keine neue Planungsfunktion.

**Quellprüfung auf Programm 4d306bc:** `ideas.css` definiert für Kurzansicht/ähnliche Schalter `border-radius:999px`, während andere Bedienelemente andere Regeln verwenden. In `forge-plan.css` haben die Zeitvorgaben (z. B. 45/60 Minuten, `.plan-preset`) **13 px**, die gemeinsame Planungszeile **14 px**; auch Planungshilfetext ist 13 px. Diese kleinen Zeitsteuerungs-/Hilfebeschriftungen in die bereits bestätigte Angleichung auf **14 px**, mit UI-Skalierung, aufnehmen.

Zusammengehörige Story-Forge-Schalter auf stimmige Rundung, Höhe, Innenabstände, Textausrichtung, Abstand untereinander und erkennbare Ein-/Aus-Zustände prüfen und sinnvoll vereinheitlichen. Die genaue neue Rundung in Pixeln wurde noch nicht vom Anwender festgelegt; keine konkrete Radiuszahl als bestätigten Wunsch ausgeben. Bedienung/Drag-Zuordnung, bestehende Planpositionen und Zeitberechnung erhalten. Vor Abschluss echte Appaufnahmen bei gängigen Breiten und UI-Skalierungen prüfen, kein pauschales globales CSS-Überschreiben aller Buttons. Noch keine Umsetzung durch diesen Eintrag.

**Geplanter Ausführer des nächsten gemeinsamen Pakets:** Der Anwender möchte die aktuellen Korrekturen diesmal Claude geben. Gleicher vollständiger Lieferstandard wie für Codex: Umsetzung, Prüfung, Integration, Web/PWA-Veröffentlichung und öffentliche Nachkontrolle, einschließlich Hilfe/Änderungsverlauf und sichtbarer Versionspflege; keine erneute Schlussfreigabe. Dieser Eintrag startet oder benachrichtigt keine andere Sitzung.



## I29 – Endgültige vollständige Reihenfolge unter Ansicht, 24.12.2026

**Neueste ausdrückliche Anwenderentscheidung; maßgeblich vor allen früheren Reihenfolgeangaben:** Ansicht exakt in dieser Reihenfolge aufbauen:

1. **Oberflächenskalierung** – direktes Auswahlfeld 85–125 % in Fünferschritten, Standard 100 %, kein zusätzliches Fenster.
2. **Skriptzoom** – vorhandenes direktes Auswahlfeld.
3. **Fokusmodus · F11**.
4. **Rechte Seitenleiste ein-/ausblenden · F6**.
5. **Linke Seitenleiste ein-/ausblenden · Umschalt+F6**.
6. **Seitenübersicht → Klein / Groß** – vorhandene Größenwahl.
7. **Ein Trennstrich.**
8. **Layoutprofil** – Auswahlfeld; erster Eintrag des unteren Layoutblocks.
9. **Formatfarben** – vorhandene Auswahl.
10. **Take-Nummern** – vorhandenes Auswahlfeld mit Beidseitig / Links / Rechts / Ausgeblendet.
11. **Szenenbesetzung** – ein Auswahlfeld mit exakt Links / Rechts / Ausgeblendet. Keine zusätzliche Hakenzeile und keine zweite Ausrichtungszeile.
12. **Seitenumbrüche** – bestehende echten Umbruchbefehle erhalten.

**Bohemian Typewriter gehört nicht mehr in Ansicht**, sondern wie separat beschlossen in den vorhandenen Drive-Bereich unter Datei mit tatsächlichem Verfügbarkeitsstatus. Keine zusätzliche Seiten-/Fortlaufend-Duplikataktion und keine unnötigen weiteren Gruppentrenner ergänzen.

Die unmittelbar vorherige Aussage „Layoutprofil ganz oben als erster Eintrag im Ansicht-Menü“ ist damit ausdrücklich ersetzt: Layoutprofil steht jetzt **an erster Stelle nach dem Trennstrich**, nicht vor der Oberflächenskalierung. Auch ältere Aufträge mit Szenenbesetzung vor Layoutprofil sind überholt. Die bereits bestätigten Einzelvorgaben zu Werten, Zuständen, Speicherung und Menüverhalten gelten weiter. Noch keine Appänderung durch diesen Eintrag.



## I29 / I18 – Oberflächenskalierung direkt als Auswahlfeld, 24.12.2026

**Ausdrücklich bestätigte Bedienänderung, noch offen:** Unter Ansicht **„Oberflächenskalierung“** mit einem direkten Auswahlfeld in derselben Menüzeile anbieten, entsprechend dem vorhandenen Skriptzoom. Optionen exakt **85 %, 90 %, 95 %, 100 %, 105 %, 110 %, 115 %, 120 %, 125 %**; **100 % ist der Standardwert**. Die zunächst erwähnten 80 % sind durch die abschließende Entscheidung 85–125 % ersetzt.

Kein zusätzliches Einstellungsfenster, kein Untermenü/keine zweite Menüebene und keine nötige manuelle Prozent-Eingabe für diesen Zugang. Auswahl unmittelbar über die bestehende UI-Skalierungsfunktion anwenden und nach dem bisherigen gerätebezogenen Speichervertrag merken; gespeicherte zulässige Auswahl beim Öffnen anzeigen, nicht jedes Mal auf 100 % zurücksetzen. Bestehende gespeicherte Werte außerhalb der neuen Auswahlliste vor Umsetzung prüfen und eine konsistente Behandlung sicherstellen, statt einen falschen Auswahlzustand anzuzeigen.

Bezeichnung **„Oberflächenskalierung“** beibehalten; GUI-Zoom und andere kürzere Namen wurden nur erwogen, nicht beschlossen. UI-Skalierung und Skriptzoom bleiben getrennt. Die später endgültig festgelegte Ansichtsmenü-Reihenfolge erhalten: Layoutprofil zuerst im unteren Block nach dem Trennstrich. Bei Umsetzung Auswahl mit Maus/Tastatur, aktuelle Zustände, Platzbedarf/Umbruch bei allen angebotenen Werten sowie passende Hilfe/Änderungshistorie prüfen. Dies ist eine Vormerkung für den nächsten Korrekturauftrag, keine bereits erfolgte Appänderung.



## I29 / I26 – Szenenbesetzung in einer Menüzeile bündeln, 24.12.2026

**Endgültige Anwenderentscheidung, ersetzt alle vorherigen Varianten dieses Punkts:** Genau nach dem bestehenden Muster der Take-Nummern eine einzige Menüzeile **„Szenenbesetzung“** mit einem Auswahlfeld und den drei sichtbaren Optionen **„Links“**, **„Rechts“**, **„Ausgeblendet“** umsetzen. Exakte Benennungen verwenden: nicht „Linksbündig/Rechtsbündig“, nicht „Szenenbesetzung anzeigen“. Kein separater Sichtbarkeitshaken, keine zweite Zeile „Szenenbesetzung ausrichten“, keine alternative Haken-/Dropdown-Kombination. „Beidseitig“ gibt es für Szenenbesetzung nicht.

Die drei Auswahlzustände bilden Sichtbarkeit und Ausrichtung gemeinsam ab. Bei „Ausgeblendet“ die letzte Ausrichtung intern erhalten. Bestehende Projekt-/Ansichtsbindung und tatsächliche Ausgabe erhalten. Maus-/Tastaturzugang, aktueller Auswahlzustand und Menüverhalten nach dem vorhandenen Take-Nummern-Muster prüfen. Keine zusätzliche Änderung an CAST-Text, Farbe oder Abständen ableiten. Bei Umsetzung Hilfe/Änderungshistorie passend pflegen. Für den nächsten Korrekturauftrag vorgemerkt; noch keine Änderung der veröffentlichten App.

## I18 / I26 / I41 / I45 – Kleine Zusatztexte einheitlich 14 px, 24.12.2026

**Ausdrücklich bestätigt, für nächsten Korrekturauftrag offen:** Alle besprochenen kleinen Zusatz-/Metadaten-/Statusangaben auf **14 px bei 100 % Oberflächenskalierung**, weiterhin mit `--ui-scale` skalierend, angleichen. Die gut lesbare Seitenangabe unter den Szenentiteln dient als Größenmaßstab. Bisherige Werte von 11,5, 12 und 13 px in diesem Umfang entfallen.

Umfang:
- Seitenangaben unter Szenentiteln: 14 px erhalten.
- Statusbereich unter dem rechten Navigator: Dokument-/Speicherstatus, Drive-Status, Speicherort und Statistiken einschließlich Szenenzeit einheitlich 14 px.
- Kategorie-/Planungsangaben unter Gedanken und Ideen sowohl in **Story Forge** als auch im **rechten Ideenpool**, einschließlich bisheriger 11,5-px-Metadaten.
- Modellstation-/Zeitangaben unter Gedanken/Ideen in beiden Ansichten, einschließlich bisheriger 12-px-Stationszeilen; entsprechende Kategorien und Stationsüberschriften in der gruppierten Ideenansicht berücksichtigen.
- Rollenkennzahlen in der rechten Spalte (geschätzte Sprechzeit, Takes, Szenen): von 12 auf 14 px.
- Entsprechende kleinen Kategorie-/Modell-/Zeitangaben in Skriptnotizen konsistent prüfen; innerhalb der Skriptnotizen den bestehenden Skriptzoom erhalten und UI-Skalierung nicht doppelt anwenden.

Vorhandene Bedeutungsfarben und Gewichte erhalten; hier ist eine Größenangleichung beauftragt. Keine pauschale Verkleinerung der Haupttexte, Überschriften, Bedienelemente oder Menüs auf 14 px ableiten. Idea-Lab-Notizinhalt bleibt gemäß separater Entscheidung Courier Prime 20 px, normal, schwarz. Haupt-Gedankentext Story Forge 18 px und rechter Ideenpool 16 px bleiben erhalten. Bei Umsetzung Umbruch und Platzbedarf prüfen, keine abgeschnittenen Zusatzzeilen oder Überlagerungen erzeugen. Hilfe bei Bedarf und Änderungsverlauf mitpflegen. Noch keine Appänderung durch diesen Eintrag.



## I41 – Idea-Lab-Notiztext kräftiger lesbar, 24.12.2026

**Vom Anwender zum Ausprobieren bestätigt, noch nicht umgesetzt:** Den eigentlichen Notizinhalt im Idea Lab auf **Courier Prime, 20 px, normales Gewicht 400, reines Schwarz `#000000`** umstellen, jeweils bei 100 % Oberflächenskalierung und weiterhin mit dieser skalierend. Ersetzt für diesen Text die bisherige Systemschrift mit 18 px und die dunkelgraue Textfarbe. Die letzte diktierte Farbangabe ist aus dem unmittelbaren Kontext („maximalen Kontrast“, zuvor ausdrücklich Schwarz) als Schwarz zu verstehen.

Warme Schreibfläche und linke Sammlungs-/Notiznavigation beibehalten; keine pauschale Schriftumstellung der übrigen App. Noch keine Schriftentscheidung für Story Forge, rechten Ideenpool oder Notizüberschrift ableiten. Kein zusätzliches Schriftwahlmenü beauftragt. Courier Prime über den bestehenden lokal/offline verfügbaren App-Schriftweg verwenden; keine neue externe Laufzeitabhängigkeit. Der zuvor vorgeschlagene Zeilenabstand 1,45 ist nicht ausdrücklich bestätigt und kein zwingender neuer Sollwert.

Für den nächsten gemeinsamen Korrekturauftrag vorgemerkt. Diese Katalogpflege ist noch keine Änderung der veröffentlichten App.



## I29 / I13 – Menü-Nachkorrektur nach persönlicher Nutzung von 0.7.1, 24.12.2026

**Bestätigt, noch offen:** Der Anwender empfindet die gelieferte Reihenfolge unter Ansicht weiterhin als unpassend. **Layoutprofil soll im Ansicht-Menü ganz oben als erster Eintrag stehen.** Diese neuere ausdrückliche Entscheidung ersetzt für diesen Punkt die vorherige Gruppierung mit Layoutprofil im unteren Block. Die restliche Reihenfolge und Szenenausrichtung möchte der Anwender zunächst noch in Ruhe ansehen; daraus jetzt keine neue vollständige Menüordnung erfinden.

**Bohemian Typewriter aus Ansicht herausnehmen:** Einrichtung und Verfügbarkeit im bereits vorhandenen Google-Drive-Bereich unter **Datei** bündeln, sinnvoll an dessen vorhandene Dokumente-/Einstellungen-Verwaltung anschließen. Kein zweiter paralleler Einstellungsbereich. Dort soll der vorhandene tatsächliche Schriftstatus gut sichtbar werden, z. B. **„Bohemian Typewriter – verfügbar“** mit grünem Haken, wenn die Schrift tatsächlich lokal geladen/verfügbar ist. Eine Drive-Verbindung allein ist kein Nachweis der Schriftverfügbarkeit. Einrichtung/Verwaltung bei Bedarf weiterhin erreichbar halten; bereits eingerichtete Geräte nicht erneut zum Hochladen oder Einrichten zwingen. Bestehende lokale/offline Verfügbarkeit, private Drive-Ressource und Synchronisationswege erhalten.

Dies ist ein vorgemerkter Korrekturpunkt für den nächsten Auftrag, keine bereits erfolgte Appänderung. Bei Umsetzung Hilfe, Menüpfade und Zustandsprüfungen mitpflegen.


## 0.7.1 DEV – Web/PWA geliefert und öffentlich nachgeprüft

Die beauftragten Nachbesserungen zu **I18/I19/I20/I26/I29/I39/I41/I45 sowie B40/B41** sind über [PR #71](https://github.com/StromschlagProductions/Stromscript/pull/71) auf Produktbasis `0947fb1` integriert und am 23.12.2026 veröffentlicht. [Öffentliche App](https://larseickstaedt.de/Stromscript/): **0.7.1 DEV**, tatsächlicher Programmcommit **`4d306bc9a1e41f77ce045423108d8eeb04070f26`**.

Geliefert sind warme Lab-Flächen mit sichtbaren Anlegeaktionen und inneren Symbolen, breitere Forge-Anordnung mit rechter Erklärung und sichtbaren Stationsangaben bis in beide Skriptnotizansichten, Verwaltungsnamen und gemeinsame Schließen-Symbole, Menüordnung/Leistentasten/Titelblatt-Trennung, begrenzte Drag-Lebenszeit sowie konkrete synthetisch reproduzierte Titelblattimportkorrekturen. Die Schreibposition wird nach dokumentgebundenen Fenstern wieder mit der nativen Browserauswahl synchronisiert, wenn das aktuelle Skript bereits fokussiert ist; eine unabhängige eigene Planzeit verhindert keine gültige Modellzeit mehr.

**Nachweis:** 20/20 PR-Prüfungen erfolgreich; der bestehende einzige [Web-Veröffentlichungslauf 51440503637](https://github.com/StromschlagProductions/Stromscript/actions/runs/51440503637) ist einschließlich Build, sämtlicher Zoomstufen, Bereitstellung und öffentlicher Abnahme erfolgreich. Darin 1.240 Browserfälle sowie alle 14 neuen gebauten Paketfälle; die sieben neuen Fälle werden auch unmittelbar öffentlich in Chromium und WebKit geprüft. Installierte Chrome-PWA mit nativen Eingaben, Zwischenablage, Offline-Neustart und Bestandsupdate über einen wartenden Service Worker geprüft. Bestehende Prüfgrenzen bleiben erhalten. Ausschließlich Web/PWA; keine Windows-Arbeiten.

**Praktische Grenzen / Aktualisierung 24.12.:** Die am 23.12. gelieferten Fade-In-Korrekturen sind synthetisch nachgewiesen. Die anschließende persönliche Nachprüfung zeigt weiterhin eine fehlende Titelgrafik. B41 ist erneut offen; die bereits privat hinterlegte Referenz belegt einen endungslosen PNG-Eintrag, den der veröffentlichte ZIP-Filter verwirft (Details unter B41). Der Cloud-Browser verweigert direkte file://-Referenznavigation; tatsächliche Appaufnahmen und Quellpalette sind geprüft, der gerenderte Referenzvergleich bleibt offen. Auf dem zweiten persönlichen Rechner und mit realen persönlichen Google-Konten wurde keine Abnahme durchgeführt.


## Konkreter Nachbesserungsauftrag – 23.12.2026, nach Lieferung 0.7.0 DEV

**Der Anwender hat jetzt einen gemeinsamen vollständigen Codex-Auftrag für die nach der ersten Nutzung gesammelten offenen Korrekturen angefordert.** Aktueller Umfang:

- **I41:** Idea Lab nach freigegebener warmgrauer Farbvorlage, mit sichtbarem Neue-Notiz-Button, Ordner-/Notizsymbolen und klarer Hierarchie nachbessern. Maßgebliche Referenzrevision `195e1f74b045799f72b8ba6b691084a8613bdc68`, Pfade `docs/ui-references/20261223/idea-lab-warmgrau.html`, `idea-lab-palette.json` und `README.md`. Die alte dunkle Schreibfläche ist ersetzt.
- **I45:** Story Forge linksbündiger/breiter anordnen, Erklärung in den rechten Gedankenbereich integrieren, Stationszuordnung nach Drop direkt sichtbar machen und Persistenz/Zeitleistenbezug prüfen. Dieselben Modell-/Zeitangaben auch in platzierten Skriptnotizen anzeigen; vorhandene individuelle Planpositionen erhalten.
- **I18/I26:** tabellarische Verwaltungs-Rollennamen 16 px / 600; rechte Rollennamen 14 px / 700 erhalten.
- **I39:** Schließen-× programmweit im eigenen Button horizontal und vertikal zentrieren.
- **I19/I29:** linke Hauptleiste über Ansicht und **Umschalt+F6**, rechte über **F6**. Der bisherige F6-Handler darf die Shift-Kombination nicht zusätzlich als rechten Toggle behandeln; genau eine Leiste pro Befehl.
- **I29:** Spielanweisungseintrag aus Bearbeiten entfernen, Strg+Enter/Funktion erhalten; Ansicht in Arbeitsansicht und Ausgabelayout gruppieren, nur einen passenden Gruppentrenner verwenden; doppelte Seiten-/Fortlaufend-Menüaktion entfernen, Toolbar/Kürzel erhalten.
- **I20/I29:** **Werkzeuge → Titelblatt-Editor …**; vorhandenes Toolbar-Titelblattsymbol für reine Editor-Anzeige umwidmen, Zustand sichtbar halten und PDF-Freigabe/Projektinhalte erhalten.
- **B40:** verwaiste goldene Sortierlinie an der gemeinsamen Drag-Lebenszeit beheben, einschließlich Abbruch/Captureverlust/Wechsel und neuer Ziehvorgänge.
- **B41:** Fade-In-Titelblattimport mit fehlender Grafik/verschobenem Text untersuchen und reproduzierbare Fehler korrigieren. Vorhandene synthetische Referenzen `shared/fixtures/import043/title-image.fadein`, `multiline.fadein` und `web/tests/cover043.spec.ts` als Einstieg; persönliche Originaldateien nicht öffentlich machen.

**Lieferung:** Umsetzung, geeignete Prüfungen, Referenzvergleich mit echten Aufnahmen, Hilfe-/Katalog-/Versions-/Änderungspflege, Integration, Web-Veröffentlichung und öffentliche Nachkontrolle gehören zusammen. Keine erneute allgemeine Schlussfreigabe. Bereits gelieferte B35–B39/I44 nicht pauschal erneut entwickeln; bestehende Funktionen und Schreib-/Speicherverträge erhalten. Keine Windows-Arbeiten, neue KI, Dual Dialog, Diktieren oder Serienfunktion.

**Status:** Auftrag zur Übergabe zusammengestellt; dieser Dokumentationsstand startet keine andere Sitzung und ist keine Behauptung einer bereits veröffentlichten Nachbesserung.


## I29 / I19 / I20 – Titelblattzugänge und „Ansicht“ nach Zweck ordnen, 23.12.2026

**Neue ausdrückliche Menüentscheidung für die nächste Nachbesserung:** Der Anwender möchte die Befehle nach reiner Arbeitsansicht und tatsächlich ausgabewirksamer Skriptgestaltung sortieren.

### Titelblatt-Editor und Titelblattanzeige

- Den eigentlichen Gestaltungsbereich unter **Werkzeuge → Titelblatt-Editor …** erreichbar machen. Einheitlicher Name **„Titelblatt-Editor“** auch für Fenstertitel/zutreffende Hilfe; frühere Bezeichnung „Titelblatt gestalten“ als Suchbegriff erhalten.
- Das vorhandene **Titelblatt-Symbol in der oberen Werkzeugleiste** soll künftig das Titelblatt **im Skripteditor ein-/ausblenden**, statt den Titelblatt-Editor zu öffnen. Der Befehl „Titelblatt im Editor“ wird damit an diese Stelle verlagert.
- Als konsequente Menübereinigung den bisherigen einzelnen Anzeige-Menüeintrag nicht zusätzlich als zweiten prominenten Zugang neu aufbauen; die Anzeigefunktion sitzt am vorhandenen Symbol, der Gestaltungsbereich unter Werkzeuge. Vorhandene Befehlsimplementierung dabei erhalten und gemeinsam nutzen.
- Der Toolbar-Schalter zeigt den echten Anzeigenzustand (z. B. `aria-pressed`) und verständlichen Tooltip/Beschriftung. Beim Projektwechsel aktualisieren. Ohne verfügbares Titelblatt sinnvoll deaktivieren/erklären; ein Anzeigeklick soll nicht heimlich ein Titelblatt erzeugen.
- **Nur die Editoransicht** schalten, nicht `project.cover.enabled`, Inhalte oder PDF-/Druckausgabe ungefragt verändern. Kein neues Dateimenü-Duplikat für den Gestaltungsbereich einführen.
- Quellbefund: `refinement.ts` bindet `#cover` derzeit an `coverDesigner(persist)`; `#cover-toggle` schaltet bereits `hide-cover`/den gespeicherten Ansichtsstatus. Diesen vorhandenen Anzeigeweg gezielt umhängen. `cover.ts` öffnet aktuell „Titelblatt gestalten“.

### „Ansicht“: zuerst Arbeitsansicht, dann Ausgabelayout

**Obere gemeinsame Gruppe:**
- Oberflächenskalierung.
- Skriptzoom.
- **Fokusmodus · F11** (kein neuer „Fokuszoom“).
- **Rechte Seitenleiste ein-/ausblenden · F6**.
- **Linke Seitenleiste ein-/ausblenden · Umschalt+F6**; die zuvor vorgeschlagene Kombination ist damit bestätigt.
- **Seitenübersicht → Klein / Groß**, als bisherige Größenwahl; der Toolbarzugang zum Öffnen bleibt.

**Danach ein klarer Trennstrich.** In der folgenden Gruppe die Befehle zusammenhalten, die das Skriptlayout beziehungsweise die Ausgabe betreffen:
- Szenenbesetzung anzeigen und unmittelbar dazu links-/rechtsbündige Ausrichtung.
- Vorhandene Layoutbefehle wie Layoutprofil, Formatfarben, Take-Nummern und Bohemian-Zugang/-Status erhalten und nach ihrem Zweck hier sinnvoll einordnen; nicht als unbeabsichtigten Nebeneffekt verlieren.
- Seitenumbrüche: „Jede Szene auf einer neuen Seite beginnen“ und „Seitenumbruch vor dieser Szene“. Das sind echte Layouteinstellungen, nicht bloß die vorübergehende Bildschirmansicht. Sie bleiben unter Ansicht, aber im passenden unteren Block.
- Keine unnötigen zusätzlichen Trenner zwischen diesen zusammengehörigen Layoutbefehlen.

**„Seiten / fortlaufende Ansicht“ aus dem Ansicht-Pulldown entfernen**, weil der vorhandene Toolbar-Schalter reicht. Toolbar und bestehendes Tastenkürzel erhalten. Das ist von den echten Seitenumbruch-Einstellungen zu unterscheiden.

Bei Umordnung Zustände/Häkchen, bestehende Dokument-/Gerätebindung und tatsächliche Ausgabe erhalten. Menüprüfungen, Tastaturhilfe und Nutzerhilfe im selben Auftrag aktualisieren. Diese neueren Vorgaben gehen früheren Menüzuordnungen I29 vor. Noch keine Appänderung durch diesen Eintrag.

## B41 – Fade-In-Titelblätter: fehlende Grafik und verschobener Text beim Import

**Geliefert mit [0.7.2 DEV](RESULT_NACHBESSERUNG_072_WEB.md) am 24.12.2026.** Am 24.12.2026 nachträglich privat auch mit der KADAITCHA-Originaldatei geprüft: Grafik praktisch deckungsgleich, Textzeilen höchstens rund 2 mm höher als in der Fade-In-Aufnahme. Die folgenden Befunde beschreiben den Stand davor.


**Ergänzende persönliche Bildabnahme am 24.12.2026 – beide Titelblätter deutlich abweichend:** Der Anwender hat jeweils Fade-In-Originalansicht und STROMSCRIPT-Import für KADAITCHA und GARWINDEL direkt gegenübergestellt. In beiden Importansichten fehlt die Titelgrafik. Die Textgruppen stehen erheblich zu weit oben und zu dicht zusammen; ursprüngliche große vertikale Zwischenräume gehen verloren. Insbesondere der im Original unten rechts platzierte Kontakt-/Rechteblock erscheint nach dem Import oben im zentrierten Textstapel. Bei KADAITCHA betrifft dies auch die Abstände zwischen Untertitel, Autor und Lektorat. Dies ist ein Fehler des gesamten Titelblattaufbaus, nicht nur der Bildressource. Wegen unterschiedlich skalierter Aufnahmen lassen sich genaue Schriftgrößen daraus nicht zuverlässig bestimmen.

**Zusätzlicher Quellbefund zur Anordnung:** Der veröffentlichte Titelblattparser überspringt leere Textabsätze (`if(!text)continue`) und verwendet bei fehlender expliziter Objektgeometrie pauschal `x=30`, `y=nextY`, `width=150` und fortlaufende Ersatzhöhen. Ein echtes absatzbasiertes Fade-In-Titelblatt muss dagegen anhand seiner Absatzfolge, Leerabsätze, wirksamen Absatz-/Grundstile, Einzüge, Ausrichtung, Zeilen-/Absatzabstände und Bildskalierung untersucht werden. Dieser Quellbefund erklärt den Verlust der im Original über Absätze aufgebauten Positionierung; eine genaue Rekonstruktion wurde noch nicht implementiert oder vermessen.

**Erweiterte Abnahme:** Beide Referenzaufbauten mit Grafik, Textgruppen, großen Zwischenräumen und unten rechts ausgerichtetem Kontakt-/Rechteblock berücksichtigen. Vollständigen ZIP-Import sowie Editor und PDF prüfen; Vergleich relativ zur Seite statt anhand unterschiedlicher Bildschirmzoomstufen. Synthetische Fixtures müssen diese Strukturen realistisch abdecken. Die privaten Vergleichsbilder enthalten Kontaktdaten und werden nicht in Git oder öffentliche Artefakte übernommen. Keine Abnahme als erfolgreich melden, solange nur der Textinhalt erhalten ist und die ursprüngliche Anordnung deutlich verloren geht.


**Wieder offen nach Anwenderprüfung am 24.12.2026 (0.7.1 DEV):** Beim erneuten Import fehlt weiterhin die Titelgrafik; der vorgelegte Screenshot meldet „Eine Titelblattgrafik konnte nicht übernommen werden“ und eine Ersatzdarstellung mangels unterstützter Positions-/Größenangaben. Text erscheint laut Anwender weitgehend richtig. Die Lieferung 0.7.1 ist erfolgt; der persönliche Bildimportfall ist damit nicht erledigt.

**Konkreter Quell- und Dateibefund:** Die bereits privat hinterlegte Fade-In-Referenz wurde lokal als ZIP untersucht, ohne Skripttext oder Originalgrafik zu veröffentlichen. Das Archiv enthält eine gültige, unterhalb der vorhandenen Größenlimits liegende PNG-Grafik als endungslosen Ressourcennamen direkt im Archivstamm; `titlepage/para/image@src` verweist auf diesen Eintrag. Der veröffentlichte `importFile()`-Filter in `web/src/import.ts` (Programm `4d306bc`) berücksichtigt neben `document.xml` jedoch nur Namen mit PNG-/JPEG-Endung oder Einträge unter `images/`, `resources/`, `assets/`. Der reale Bildinhalt besteht die lokale PNG-Dekodierung, der Name fällt deterministisch durch diesen Filter. Damit fehlt die Ressource bereits, bevor `parseScriptXML()` sie auflösen kann. Das belegt einen konkreten Importfehler; es wurde noch keine Programmkorrektur veröffentlicht und kein vollständiger Browserimport der privaten Datei behauptet. Ob die am 24.12. verwendete Datei bytegleich mit der älteren hinterlegten Fassung ist, wurde nicht verifiziert.

**Gezielte nächste Korrektur/Abnahme:** Endungslose, aus dem Dokument referenzierte Archivressourcen innerhalb der bestehenden Anzahl-/Größenlimits berücksichtigen und ihren Inhalt verlässlich validieren; keine pauschale unbeschränkte ZIP-Übernahme. Eine neue synthetische Fade-In-ZIP mit endungslosem PNG im Archivstamm über den vollständigen `importFile(File)`-Weg testen, einschließlich Titelblatt im Editor und PDF; ein `parseScriptXML()`-Test mit bereits injizierter Medienmap allein erfasst diesen Fehler nicht. Fehlende Ressourcen, beschädigte Bilder und Grenzfälle weiter ehrlich behandeln. Die zusätzliche Ersatzmaßwarnung getrennt anhand des tatsächlichen absatzbasierten Fade-In-Titelblatts prüfen; keine erfundene absolute Geometrie als Originaltreue ausgeben. Private Originale bleiben außerhalb von Git, Logs und öffentlichen Testartefakten.

**Neuer Anwenderbefund vom 23.12.2026; als separaten Prüf-/Korrekturpunkt vormerken, Bezug I20:** Importierte Fade-In-Titelseiten liefern laut Anwender wiederholt eine Fehl-/Warnmeldung; Grafik fehlt, Text und Positionen werden nicht passend übernommen.

- Betroffene originale Titelblattstruktur einschließlich eingebetteter Grafik, Textblöcken, Schriften, Größen, Ausrichtung, Positionen und Einheiten gezielt untersuchen und reproduzieren. Konkreten Wortlaut der Meldung und tatsächlich betroffene Daten erst feststellen; Nutzerbeobachtung nicht vorschnell als pauschal unmögliches Format abtun.
- Bestehenden Fade-In-Import in `web/src/import.ts` nachbessern, soweit die vorhandenen Quelldaten zuverlässig übertragbar sind. Bestehende Grafiken-/Textpfade und deren Größen-/Formatgrenzen prüfen; keine verschlüsselten oder beschädigten Quellen als erfolgreiche Importe ausgeben.
- **Quellbefund:** Der Import enthält bereits eine Behandlung von Titelblatttexten und Grafiken und meldet u. a. „Eine Titelblattgrafik konnte nicht übernommen werden; die Importquelle bleibt erhalten“ beziehungsweise „Titelblatttext übernommen; die ursprüngliche Gestaltung bleibt zusätzlich in den Importquelldaten erhalten“. Dass keine Importunterstützung existiere, wäre daher falsch; der konkrete Fehlfall ist noch nicht selbst nachgeprüft.
- Originalimport und Herkunftsdaten erhalten. Fehler dürfen ein vorhandenes Projekt oder Originaldateien nicht beschädigen. Titelblatteditor, Bildschirm und PDF mit synthetischen abgeleiteten Beispielen gemeinsam prüfen.
- Private Skripte und Originalgrafiken nicht in Repository, Logs oder öffentliche Aufnahmen übernehmen. Vorhandene private Referenzen nur über tatsächlich verifizierten Zugriff nutzen; keine vom Anwender nicht gelieferte Datei oder ausgeführte Abnahme behaupten.
- Kein pauschales Versprechen einer vollständigen Fade-In-Layout-/Rückexportkompatibilität aus dieser Korrektur ableiten. Grenzen konkret dokumentieren; echte Importfehler möglichst beheben.
- **Status 0.7.1 DEV:** Synthetisch reproduzierte Fehler bei Grafikressourcen, Objektfolge, Maßeinheiten, Schriftzuordnung und mehrzeiligem Inhalt korrigiert, veröffentlicht und in Chromium/WebKit öffentlich geprüft (Programm `4d306bc`, Lauf 51440503637). Importquelle und konkrete Warnungen bleiben erhalten. Dieser damalige synthetische Liefernachweis schließt den am 24.12. bestätigten Ressourcenfilterfehler nicht ab; aktuelle Wiedereröffnung und Dateibefund stehen oben.


## I19 / I29 – Linke Hauptleiste ebenfalls über „Ansicht“ und Tastatur schalten, 23.12.2026

**Status 0.7.1 DEV – geliefert:** Umschalt+F6 links und F6 rechts über die vorhandenen Zustände geliefert; Menü, Tooltip und Hilfe aktualisiert, auch in Idea Lab ohne Skript mit nativen PWA-Tasten geprüft. Programm `4d306bc`; öffentlicher Nachweis im Lauf 51440503637.

**Neue bestätigte Richtung für die nächste Korrekturrunde:** Zur vorhandenen rechten Seitenleiste (F6) einen gleichwertigen Eintrag **„Linke Seitenleiste ein-/ausblenden“** unter **Ansicht** anbieten, mit Tastenkürzel. Gemeint ist die äußere Hauptnavigation mit Logo und Idea Lab/Skript/Story Forge usw., nicht die innere Sammlungsspalte im Idea Lab.

- Rechte und linke Seitenleiste im Menü verständlich nebeneinander gruppieren; aktuellen Zustand kenntlich machen. Pfeile, Menü und Tastatur verwenden jeweils denselben vorhandenen Zustand/Controller, keine konkurrierende zweite Sichtbarkeit.
- Die neue linke Bedienung muss auch in Idea Lab und anderen Hauptansichten sowie ohne geöffnetes Skript verfügbar sein. Breite und gespeicherten Zustand erhalten; bestehende Ein-/Ausklappbewegung und F11-Fokusmodus konsistent behandeln.
- Reine Ansichtsfunktion: Inhalt, Undo, Auswahl und Arbeitsstelle nicht verändern. Bei Tastaturbedienung keinen unnötigen Fokusraub zum Pfeilknopf erzeugen; tatsächliches Verhalten zusammen mit Menüzustand prüfen.
- Hilfe/Tastenkürzelübersicht sowie Tooltip am linken Pfeil im selben Auftrag aktualisieren.

**Tastenwahl inzwischen ausdrücklich bestätigt (anschließende Menüpräzisierung vom 23.12.2026):** **Umschalt+F6 für links**, **F6 für rechts**. Die früher nur beispielhaft genannten F5/F7 nicht verwenden. Die Kombination vor Umsetzung gegen Browser-/App-Konflikte und vorhandene modale Werkzeuge prüfen; Menü, Tooltip und Hilfe nennen denselben tatsächlichen Vertrag.

**Quellprüfung vor der Korrektur in 0.7.1:** `web/src/workshop.ts` schaltet die linke Leiste über `#workshop-toggle`/`setOpen()`, bietet aber keine entsprechende globale Funktionstastenbelegung; `main.ts` behandelt F6 für `#nav` und F11, `toolbar-menus.ts` benennt bisher nur „Rechte Seitenleiste ein-/ausblenden · F6“. Keine Produktänderung durch diesen Eintrag.


## I39 – Schließen-Symbole in Fenstertitelleisten zentrieren, 23.12.2026

**Status 0.7.1 DEV – geliefert:** Gemeinsames zentriertes SVG-Schließen geliefert; Hilfe/Suche/Fehler/Wörterbuch bei UI 100/125/150 % geprüft. Programm `4d306bc`; öffentlicher Nachweis im Lauf 51440503637.

**Neue ausdrückliche Anwenderbeobachtung; nächste Korrekturrunde:** Bei schwebenden Fenstern sitzt das **× im rechteckigen Schließen-Knopf der Titelleiste** optisch unten/rechts statt in der Mitte. Das soll programmweit vereinheitlicht und sauber zentriert werden.

- Symbol **horizontal und vertikal im sichtbaren Buttonkasten zentrieren**, nicht nur den Button selbst in der Titelleiste ausrichten.
- Den gemeinsamen Fensterstandard korrigieren und tatsächlich verwendete Sonderfälle mitprüfen, insbesondere Hilfe, Suche/Fehler finden, Wörterbuch und sonstige `presentDialog`-Fenster. Keine voneinander abweichenden Einzel-Pixelverschiebungen pro Dialog als Standardlösung.
- Bestehende Knopfgröße, verständliche zugängliche Schließen-Beschriftung, Fokus-/Hoverzustände, Touch-Trefffläche und Schließverhalten erhalten. Andere Inhalts-/Fußzeilenbuttons daraus nicht pauschal umgestalten.
- Geerbte Buttonregeln, Innenabstände, Zeilenhöhe und Glyphenausrichtung zusammen prüfen. Bei 100/125/150 % Oberflächenskalierung und verändertem Fenstermaß visuell nachmessen.
- **Quellbefund, noch keine eigene Live-Reproduktion dieses Befunds:** `web/src/window-frame.css` setzt für `.app-window .window-close` feste Maße, Schriftgröße und `line-height:1`; allgemeine Fensterbuttonregeln setzen weitere Innenabstände. Die tatsächlich gewinnende CSS-Kaskade und Zentrierung im Browser prüfen, Ursache nicht allein aus dem Eindruck behaupten.
- Im nächsten zusammengefassten Nachbesserungsauftrag berücksichtigen. Noch keine Appänderung durch diesen Eintrag.


## I29 – Spielanweisungseintrag aus „Bearbeiten“ entfernen, 23.12.2026

**Status 0.7.1 DEV – geliefert:** Menüeintrag entfernt; Strg+Enter und Enter-/Tab-Schreibregeln erhalten und geprüft. Programm `4d306bc`; öffentlicher Nachweis im Lauf 51440503637.

**Ausdrücklich bestätigte Änderung für die nächste Korrekturrunde:** Den unten im Pulldown-Menü **Bearbeiten** stehenden Befehl **„Spielanweisung im Dialog einfügen“** mit dem angezeigten Kürzel **Strg+Enter** entfernen.

- Nur diesen Menüeintrag entfernen. Die Schreibfunktion und das Tastenkürzel **Strg+Enter** sowie die vorhandenen kontextabhängigen Tab-/Enter-Abläufe bleiben erhalten.
- Keinen Ersatzbutton in die Werkzeugleiste einführen. Der frühere zusätzliche Klammerbutton bleibt entfernt.
- Diese neuere ausdrückliche Entscheidung ersetzt ältere Vorgaben, den Bearbeiten-Menübefehl beim Entfernen des Werkzeugleistenbuttons zu erhalten.
- Betroffene Menüprüfungen und Hilfemenüpfade im selben Implementierungsauftrag anpassen; Bedienhilfe zum Tastenkürzel bleibt erhalten.
- Im nächsten zusammengefassten Nachbesserungsauftrag mitnehmen. Noch keine Appänderung durch diesen Eintrag.


## I18 / I26 – Rollennamen in „Rollen & Besetzung“ dezenter setzen, 23.12.2026

**Status 0.7.1 DEV – geliefert:** Verwaltungsnamen auf 16 px/600 bei UI 100 % gesetzt, gemeinsame Verwaltungsdarstellung geprüft; rechte Rollennamen 14 px/700 erhalten. Programm `4d306bc`; öffentlicher Nachweis im Lauf 51440503637.

**Ausdrücklich bestätigte Änderung für die nächste Korrekturrunde:** Die Rollennamen in der zentralen Verwaltungsübersicht **„Rollen & Besetzung“ auf 16 px und Schriftgewicht 600** setzen (bisher 17 px / 700), jeweils bei 100 % Oberflächenskalierung und weiterhin über `--ui-scale` skaliert.

- Großschreibung, Namen, IDs und Funktionen erhalten; reine Darstellungsänderung. Die Rollennamen sollen gegenüber den normalen Tabelleninhalten noch hervorgehoben, aber weniger groß und massiv wirken.
- Gemeint sind die tabellarischen Verwaltungsnamen, nicht die Rolle auf dem Skriptpapier und nicht pauschal jede Überschrift der Verwaltung.
- Die bisherige gemeinsame Regel in `web/src/style.css` umfasst `#role-table td:first-child > span:not(.drag-handle)`, `#casting-overview td:first-child` und `#coordination-table td:first-child`. Die gemeinsame Darstellung bei der Umsetzung bewusst abgleichen; keine pauschale Verkleinerung aller Tabellen-/Detailüberschriften daraus ableiten.
- **Rollennamen rechts neben dem Skript bleiben unverändert 14 px / 700.** Normale Tabelleninhalte bleiben 16 px / normal; eigene Detailüberschriften werden durch diesen Punkt nicht neu gestaltet.
- Im nächsten zusammengefassten Nachbesserungsauftrag mitnehmen. Dieser Katalogeintrag ist noch keine Änderung der veröffentlichten Oberfläche.


## I41 / I45 – Offene Bedien- und Gestaltungsnachbesserung nach erster Nutzung, 23.12.2026

**Status 0.7.1 DEV – geliefert:** Die hier beauftragten Nachbesserungen sind geliefert: freigegebene warmgraue Quellpalette, sichtbare Lab-Aktionen/Hierarchie, breitere Forge-Anordnung, Erklärung rechts und Stationsprojektion bis in beide Skriptnotizansichten. Quellen und tatsächliche Vorher-/Nachheraufnahmen geprüft; gerenderter Referenz-HTML-Vergleich bleibt wegen Cloud-Sperre ausgewiesen offen. Programm `4d306bc`; öffentlicher Nachweis im Lauf 51440503637.

**Neue persönliche Rückmeldung nach Veröffentlichung 0.7.0 DEV:** Der Anwender findet Idea Lab und die Story-Forge-Erweiterung funktional grundsätzlich brauchbar, ist aber mit der sichtbaren Umsetzung gegenüber den Gesprächsvorschauen nicht zufrieden. Die bisherigen funktionalen Liefernachweise bleiben erhalten; sie sind keine persönliche gestalterische Abnahme. Dies ist eine neue Nachbesserungsliste, kein Nachweis bereits korrigierter Oberflächen.

### Idea Lab – konkrete Anforderungen

- Ein **dauerhaft auffindbarer „+ Neue Notiz“-Button** im Sammlungs-/Notizbereich fehlt dem Anwender. Neue Notizen müssen ohne vorherigen Rechtsklick oder Aufsuchen eines ⋯-Menüs angelegt werden können, passend zur aktuell gewählten Sammlung und auch in einer leeren Sammlung.
- **Sammlungen mit kleinen Ordnersymbolen**, darunter eingerückte **Notizen mit passenden Dokumentsymbolen** darstellen. Gemeint sind die Einträge innerhalb des Idea Labs; Symbole der äußeren Hauptnavigation sind bereits vorhanden.
- Die in der besprochenen Vorschau erkennbare **dezente Goldbeige-Akzentuierung und farbliche Trennung** von Sammlungsnavigation, Auswahl und Schreibbereich besser übertragen. Der Anwender empfindet die Lieferung als weitgehend „weiß auf grau“ ohne ausreichende Hierarchie. Bestehende Themefarben nutzen; keine neue bunte Gesamtgestaltung.
- Sichtbare Anlegeaktionen, klare Hierarchie, ausgewählte Notiz und Schreibfläche zusammenhängend gestalten. Kontextmenüs bleiben zusätzliche Wege. Bestätigte 18-px-Schrift, reine Textbearbeitung, Drag-and-drop, Speicherung und vorhandene Inhalte erhalten.

### Story Forge – weitere gestalterische Abnahme offen

- Der Anwender erlebt die gelieferte Anordnung als unübersichtlich und deutlich abweichend von der besprochenen Vorschau. Die genaue weitere Detailkritik ist noch nicht abgeschlossen; daraus keinen ungefragten umfassenden Neuaufbau ableiten.
- Bei Nachbesserung die kompakte gemeinsame Bedienzeile, linke Stationsspalte, rechts liegende Gedanken und den zugehörigen Erklärbereich als zusammenhängendes Layout gegen die tatsächliche Referenz prüfen. Direkte Griff-Zuordnung, ausführliche Stationshilfe und vorhandene Zeitplanung erhalten.
- **Geprüfter Unterschied im Code:** `web/src/forge-stations.ts` erzeugt die Erklärung als eigenen Abschnitt vor dem zweispaltigen Layout; die letzte Gesprächsvorschau zeigt sie innerhalb des rechten Gedankenbereichs. `forge-stations.css` verwendet dafür derzeit einen festen, intern scrollenden Erklärbereich. Dies sind nachgewiesene Layoutunterschiede, noch keine vollständige Ursache für alle persönlichen Unübersichtlichkeitsbefunde.

### Nachprüfung und Übergabe

- Geprüfte Remotegrundlage: `3479c3f91be07ddca5d3875b4bfa1c2f16dd2419` auf dem Produktbranch; öffentliche App beim Öffnen als **0.7.0 DEV** beobachtet. Live-Ansichten ohne persönliche Inhalte angesehen, keine echte Drive-Konto-/Bestandsabnahme daraus behaupten.
- `web/src/idea-lab/view.ts` bietet „Neue Sammlung“ sichtbar; „Neue Notiz“ steht im Sammlungs-Aktionsmenü (Rechtsklick/⋯), nicht als eigener Anlegebutton. Die Baumzeilen enthalten Griff, Titel und ⋯, keine Ordner-/Notizsymbole. `view.css` verwendet für Auswahlflächen hauptsächlich transparente Weißabstufungen.
- Gesprächsvorschauen waren konkreter als die letzte textliche Übergabe: Buttonposition, innere Ordner-/Notizsymbole und differenzierte Flächen waren dort nicht ausreichend verbindlich und mit tatsächlich erreichbaren Referenzdateien übergeben. Im nächsten Fachauftrag konkrete Referenzen zugänglich bereitstellen und die gelieferte Oberfläche im selben Auftrag visuell dagegen abgleichen. Keine Erreichbarkeit anderer Sitzungen allein aus einem lokalen Pfad oder Chatbild behaupten.
- **B40** (hängengebliebene goldene Sortierlinie) ist bereits im Design-Chat eigenständig erfasst. Nicht als neue Ursache oder neuen Doppelpunkt anlegen; bei Bedarf auf B40 verweisen.
- Aktuell Planungs-/Nachbesserungseintrag. Keine neue Codex-Sitzung gestartet, keine Appänderung oder Veröffentlichung durch diesen Eintrag.



### Referenzübergabe tatsächlich bereitgestellt, 23.12.2026

Der Anwender hat gefragt, ob die Vorlagen mitgegeben werden oder er selbst Bilder ausschneiden muss. Die Übergabe ist jetzt im Repository konkret vorbereitet und per Abruf verifiziert:

- [Maßgebliche Referenzbeschreibung und Prioritäten](ui-references/20261223/README.md)
- [Idea-Lab-Vorschau als eigenständige HTML-Datei](ui-references/20261223/idea-lab.html)
- [Story-Forge-Vorschau als eigenständige HTML-Datei](ui-references/20261223/story-forge.html)
- Feste gemeinsame Referenzrevision: `fae20dcbcd20f39807237a0c772da2a2cd2c3818`. In späteren Aufträgen diesen Pfad und diese Revision beziehungsweise bewusst aktualisierte Referenzen nennen; tatsächlichen Abruf nicht durch einen Chat-/Library-Link ersetzen.
- Die Dateien wurden aus den Gesprächsvorschauen exportiert, enthalten nur Beispiele und sind ohne ChatGPT-Login als Repo-Dateien abrufbar. Die Beschreibung benennt ausdrücklich ältere Platzhalter und die inzwischen verbindlichen Größen, Farben, längeren Erklärungen und fachlichen Datenquellen.
- Der Anwender muss keine Screenshots ausschneiden, Dateien rekonstruieren oder Referenzen selbst an den Entwickler transportieren.
- Dies stellt Referenzen bereit, startet aber keine andere Sitzung und behauptet keine neue Appkorrektur.



### Weitere Nutzerrückmeldung: Breite und unsichtbare Modellzuordnung, 23.12.2026

**Ausdrücklich für die nächste Nachbesserung vormerken:**
- Story Forge mit der neuen Stationsspalte erneut auf **verfügbare Breite und linken Beginn** prüfen. Der Anwender hält die bisherige zentrierte begrenzte Breite jetzt für hinderlich: die zusätzliche linke Stationsspalte verkleinert die Gedankenfläche nochmals. Ziel der Nachbesserung ist ein links bündiger, sinnvoll breiter Arbeitsbereich mit schmaler Stationsspalte und flexibel verbleibender Gedankenfläche. Keine Änderung der Skriptpapier-Geometrie daraus ableiten. Die frühere Entscheidung, Story Forge vorerst zentriert zu belassen, ist durch diese neue Rückmeldung zur erweiterten Ansicht überholt.
- Beim Ziehen eines Gedankens auf eine Modellstation sieht der Anwender einen grünen Zielrahmen, **nach dem Ablegen aber keine eindeutige sichtbare Zuordnung am Gedanken**. Er muss im Kontextbefehl nachsehen und kann nicht erkennen, ob der Drop erfolgreich war.
- Nach erfolgreicher Zuordnung die Station direkt am Gedanken in Story Forge kompakt **goldbeige** anzeigen; bestehende Kategorie unterscheidbar grün. Stationszählungen/Filter müssen unmittelbar passen. Kein zusätzlicher Bestätigungsdialog oder dauerhaftes Erfolgsgedöns erforderlich – die tatsächliche Zuordnung selbst ist die Bestätigung.
- Zusätzlich prüfen, ob der Drop tatsächlich speichert und die vorhandene Zeitleiste/ihre Gedankendetails dieselbe Zuordnung nachvollziehbar darstellen. Nicht aus dem fehlenden Text allein auf Datenverlust schließen. Modellzuordnung allein überschreibt keine individuell gespeicherte Planzeit; kein unbemerkter automatischer Versatz auf eine Modellminute.
- Im rechten Ideenpool ist die goldbeige Modellangabe für den Anwender teilweise bereits sichtbar. Wird dieselbe Idee als **Skriptnotiz** auf die Skriptseite gezogen, verschwindet diese Information aus der sichtbaren Notiz. Die Modellzuordnung samt ungefährer Zeit soll **auch klein unten im grauen Skriptnotizkasten** stehen, entsprechend dem rechten Pool. Beispielsweise „Mittelpunkt · ca. 30:00“. Kategorie grün, Modellstation und Zeit goldbeige; gleiche Schriftfamilie und passende Skriptzoom-Skalierung.
- Beide Ansichten „Skript und Notizen“ sowie „Nur Skriptnotizen“ berücksichtigen. Es bleibt dieselbe Idee mit derselben ID und denselben Metadaten; Anzeige ergänzen, nicht Quelle kopieren oder Kategorien/Planung umschreiben. Modell-/Zeitbasisänderungen müssen alle Darstellungen aktualisieren.
- Mit einem synthetischen Gedanken den ganzen Weg nachvollziehen: frei → Stations-Drop → sichtbares Label/Zählung → rechte freie/gruppierte Liste → Skriptplatzierung → kombinierte/reine Notizansicht → Wiederöffnung/Undo. Bestehende eigene Planpositionen und Inhalt erhalten.
- **Geprüfte Anzeige-Lücken im Quellcode, keine Live-Reproduktion mit dem persönlichen Projekt:** `ideas.ts` erzeugt `data-station-label`, aber `ideas.css` macht diese konkrete Stationsangabe ausdrücklich nur unter `.ideas[data-view="side"]` sichtbar. `script-notes/view.ts`, `updateBox()`, baut bisher nur das Label einer eigenen Planposition auf und liest keine Modellstation für den Notizkasten. Ob zusätzlich ein Drop-/Persistenzfehler besteht, bleibt getrennt zu prüfen.
- **Geprüfte Breitenbegrenzungen:** `forge-plan.css`: `.forge` mit `max-width: calc(1280px * var(--ui-scale, 1))` und `margin: 0 auto`; `.forge .forge-ideas/.forge-plan-ideas` zusätzlich höchstens `calc(980px * var(--ui-scale, 1))`. Bloße Änderung einer äußeren Breite reicht daher möglicherweise nicht. Die genau passende responsive Gestaltung im Korrekturauftrag umsetzen und visuell gegen die aktualisierten Referenzangaben prüfen.
- [Referenzbeschreibung](ui-references/20261223/README.md) um diese späteren Präzisierungen ergänzt. Noch keine Appkorrektur durch diesen Katalogeintrag.



### Idea Lab: eigentliche Schreibfläche zu dunkel und kontrastreich

**Neue ausdrückliche Rückmeldung:** Nicht nur die Sammlungsnavigation wirkt eintönig. Der Anwender findet die nahezu schwarze/extrem dunkelgraue Notizfläche mit sehr heller Schrift unangenehm und möchte diese Darstellung nachbessern.

- Dies als eigenen Gestaltungspunkt für den Notizinhalt behandeln, nicht bloß mit farbigen Ordnersymbolen oder Navigationstrennung als erledigt ansehen.
- **Tatsächlich geprüfte ursprüngliche Vorschau:** Editorhintergrund `#20272f`, Notiztext `#d8e0e7`; das Textfeld selbst war transparent über dieser Fläche. Auch die Vorschau war damit sehr dunkel. Nicht behaupten, die bisherige Vorlage habe bereits eine helle papierartige Notizfläche gezeigt.
- Die ältere Vorlage ist hinsichtlich dieses Hintergrunds **nicht mehr als gestalterisch abgenommen anzusehen**; [Referenzbeschreibung](ui-references/20261223/README.md) entsprechend präzisiert.
- Die Ersatzpalette wurde anschließend als konkrete Vorschau gezeigt und ausdrücklich freigegeben: warmgraue Schreibfläche mit dunkelgrauer Schrift. Aktuelle exakte Werte und Referenz siehe nachfolgende Freigabe; keine globale Themeumstellung daraus ableiten.
- 18-px-Schrift, reine Texteingabe und bestehende Daten-/Speicherwege erhalten. Noch keine Appänderung durch diesen Eintrag.



### Idea Lab: neue Farbvorlage ausdrücklich freigegeben

**Nutzerentscheidung vom 23.12.2026:** Die gezeigte warmgraue Vorschau wird übernommen; genaue Farbwerte und diese Vorschau im nächsten Codex-Auftrag mitgeben.

- Schreibfläche **`#E1DED6`**, Notiztext/Titel **`#3D4448`**.
- Sammlungsspalte **`#303B45`**, ausgewählte Notiz **`#46525C`**, Ordnersymbole/Anlege-Akzente **`#D6BD8E`**.
- [Aktuelle freigegebene Vorschau](ui-references/20261223/idea-lab-warmgrau.html), [vollständige exakte Palette](ui-references/20261223/idea-lab-palette.json), [maßgebliche Referenzbeschreibung](ui-references/20261223/README.md).
- Gemeinsame Referenzrevision **`195e1f74b045799f72b8ba6b691084a8613bdc68`**. Nicht wieder die ältere dunkle Idea-Lab-Datei als aktuelle Farbvorlage übergeben.
- Scope: Idea Lab mit heller Schreibfläche und dunkler Umgebung; keine pauschale Umfärbung der anderen Programmteile. 18-px-Notiztext und Oberflächenskalierung erhalten. Die Farbwähler der Gesprächsvorschau dienen nur der Abstimmung, sind keine neue Produktfunktion.
- Dateien öffentlich abrufbar vorbereitet; keine privaten Skripte oder Originalschriften enthalten. Dieser Eintrag beauftragt die Vorbereitung des nächsten Codex-Auftrags, nicht den sofortigen Start einer weiteren Entwickler-/Veröffentlichungssitzung.


## B40 – Goldene Sortierlinie bleibt über anderen Arbeitsbereichen stehen

**Anwenderbefund vom 23.12.2026:** Auf einmal bleibt oben rechts eine goldgelbe horizontale Linie in Breite der rechten Szenenleiste stehen. Sie scrollt nicht mit Rollen/Szenen und bleibt auch über Idea Lab, Story Forge, Castingtexten und Unterlagen sichtbar. Zwei private Screenshots im Design-Chat betrachtet; keine privaten Skript-/Screenshotdaten im Repository veröffentlicht.

**Geprüfter Quellstand:** `feature/web-workplace-publication`, Commit `16bb5fa45a6e9743a1f0e299d0c3c648c6a8afeb` (öffentliche Lieferung laut letzter Dokumentation Programm `cc5bdb20`, 0.7.0 DEV). Vor Umsetzung den dann aktuellen Produktstand und laufende Arbeiten neu prüfen.

**Befund und Ursache eingegrenzt:**

- `web/src/reorder.ts`, Funktion `sortable()`: erstellt beim Beginn des Ziehens eine `.drop-line` direkt unter `document.body`. `locate()` positioniert sie an den Bildschirmkoordinaten der Liste und setzt ihre volle Breite.
- `web/src/style.css`: `.drop-line { position: fixed; z-index: 150; height: 2px; ... }`; `web/src/shell-theme.css` färbt sie mit `--shell-gold: #e0aa5a`. Form, Farbe und Geometrie passen zum Screenshot. Es ist die Einfügemarkierung beim Sortieren, keine beabsichtigte dauerhafte Rahmengestaltung.
- `web/src/workshop.css` verbirgt beim Bereichswechsel main, aside und Trenner; die separat unter body angelegte Linie gehört nicht dazu und bleibt darüber sichtbar.
- `sortable()` räumt bei pointerup/pointercancel, aktivem Escape und beim Aufruf seiner Dispose-Funktion auf. Es fehlen insbesondere Behandlung von **lostpointercapture**, Fokus-/Sichtbarkeits-/Bereichsverlust und ein sicherer Abschluss eines vorherigen Zustands vor neuem pointerdown.
- Ein neuer Ziehbeginn kann die Variable `line` mit einem neuen Element überschreiben, ohne eine übrig gebliebene alte Linie zu entfernen. Danach kennt cleanup() nur die neue Linie; die alte bleibt verwaist. Nach Ende ist `active` leer, sodass Escape diese alte Linie nicht mehr erreicht.
- Zusätzlich prüft pointermove() nicht, ob die primäre Maustaste noch gehalten wird. Bei einem hängen gebliebenen pointerdown-Zustand kann dadurch sogar eine Bewegung mit buttons=0 eine Sortiermarkierung erzeugen.

**Reproduktionsbeleg (gezielte isolierte Funktionsprüfung, kein vollständiger Browser-/Windows-Nachweis):**

Unveränderter aktueller Funktionskörper von sortable(), nur TypeScript-Syntax für Node 24 entfernt, mit minimalem DOM-/Pointer-Ereignisgerüst ausgeführt:

| Schritt | Sichtbare Linien im Gerüst |
| --- | ---: |
| Erster Ziehbeginn | 1 |
| Pointer-Capture geht verloren | 1 |
| Neuer Ziehbeginn | 2 |
| Neuer Vorgang wird losgelassen | 1 |
| Anschließend Escape | 1 |
| Anschließend Dispose | 1 |

Kontrollfall normales Ziehen/Loslassen: 0 Restlinien. Zusätzlicher Kontrollfall pointermove bei buttons=0 nach offenem pointerdown: 1 Linie. Damit sind Aufräumlücke und verwaiste Linie im aktuellen Funktionscode reproduziert. Welches konkrete Geräte-/Browserereignis den ursprünglichen Anwenderfall ausgelöst hat, ist nicht abschließend nachgestellt; keine universelle Ursache für alle Windows-/Chrome-Ereignisfolgen behaupten.

**Korrektur für den nächsten passenden Fehlerbehebungsauftrag:**

- Lebenszeit des gemeinsamen Sortierzustands robust begrenzen: neuen Start nicht über einen offenen alten Zustand legen; verlorene Pointer-Capture, Abbruch, Fokus-/Sichtbarkeits-/Bereichs- und Dokumentwechsel sauber beenden; Mausbewegungen ohne gehaltene primäre Taste nicht als Ziehen behandeln. Maus und Touch korrekt unterscheiden.
- Alle vom jeweiligen Sortiervorgang erzeugten Linien und Zustandsklassen zuverlässig entfernen, Autoscroll stoppen und Listener bei Dispose tatsächlich abmelden. Ein stiller Daten-/Szenen-/Ideenmove bei Abbruch ist unzulässig.
- Gemeinsame Nutzung durch Szenen-, Rollen- und Ideenlisten sowie externe Story-Forge-Dropziele berücksichtigen; eine überbreite CSS-Versteckregel allein ist keine Ursachenbehebung.
- In Chromium und WebKit mit tatsächlichem Ziehen/Loslassen, Captureverlust/Abbruch, Wechsel in Idea Lab/Story Forge/Produktionsbereiche, erneuten Ziehvorgängen, Scrollen, Escape, Dokumentwechsel und Touch prüfen. Nach Ende darf keine `.drop-line` übrig bleiben; bewusste Drops und ihre Undo-/Datenwirkung bleiben korrekt.
- Bei der vollständigen Lieferung Versions-/Änderungsanzeige und betroffene Hilfe nach AGENTS.md mitpflegen; ausschließlich Web/PWA.

**Status 0.7.1 DEV:** Gemeinsame Drag-Lebenszeit korrigiert und öffentlich geliefert (Programm `4d306bc`, Lauf 51440503637). Reguläre Drops, Abbruch/Captureverlust, erneuter Start sowie Bereichs-/Dokumentwechsel in Chromium und WebKit geprüft; Linien und temporäre Handler werden freigegeben, Abbruch verändert keine Daten. Der ursprüngliche persönliche Geräteauslöser ist dadurch nicht universell nachgestellt. Die obigen Reproduktionszahlen beschreiben den Quellstand vor dieser Korrektur.

## Gelieferter gemeinsamer Codex-Auftragsumfang – 23.12.2026

**Vom Anwender zur vollständigen Auftragsformulierung angefordert:** heutige Korrekturen **B35–B39**, Schriftanpassungen **I05/I18/I08**, Änderungshistorie/Version **I44/B36**, neues **Idea Lab I41** mit Navigationssymbolen sowie **Story-Forge-Modellzuordnung I45** einschließlich erklärender Stationshilfe und Anzeige beim Skriptschreiben. Der nun formulierte konkrete Gesamtauftrag ersetzt für diesen Umfang die älteren vorläufigen Ausschlüsse der Planungsphase.

- Ausschließlich Web/PWA, aktueller Produktbranch `feature/web-workplace-publication`; Lieferung umfasst Umsetzung, angemessene Prüfung, Integration, Web-Veröffentlichung und öffentliche Nachkontrolle ohne erneute allgemeine Schlussfreigabe.
- Maßgebliche Schriftwerte: Story-Forge-Gedanken/Idea-Lab-Text 18 px normal; rechter Gedankenpool/Castingtext 16 px normal und UI-skaliert; rechte Szenentitel 14 px / 500; rechte Rollen 14 px / 700 und linke Navigation 16 px normal bleiben.
- Maßgebliche Metadatenfarben: Kategorie grün; Modellstation samt ca.-Zeit goldbeige. Aktuelle I45-Farbpräzisierung geht dem früheren reinen Grün-Vorschlag vor.
- Idea Lab unabhängig vom Projekt mit lokalem Offlinebestand und bewusst gewähltem bestehendem Drive-Speicherort; Notiztexte als Markdown plus versionierte Verwaltungsdaten, wiederherstellbares Löschen und unveränderte Quelle bei Projektübernahme. Vor erster Produktdatenmutation konkreten konsistenten Speicher-/Konfliktvertrag dokumentieren und im selben Auftrag umsetzen.
- Hilfe, Dateiformat-/Bedienvertrag, Katalog und tatsächliche Versions-/Änderungsanzeige im selben Lieferauftrag pflegen. Die besprochenen Vorschauen sind Orientierung mit Beispieldaten, keine bereits implementierten Module und keine für andere Sitzungen garantiert erreichbaren Anhänge.
- Nicht Teil dieses Pakets: Dual Dialog, Diktieren, Serienbibel/-übersicht, Produktionstool-Ausbau, neue KI-Anbindung oder Änderungen am Spielzeitmodell.
- **Status: vollständig Web/PWA geliefert und öffentlich nachgeprüft.** Programm `cc5bdb20c223b370f438388aa29406e2b9784bcc`, **0.7.0 DEV**. Regulärer Build/Zoom/Deployment `51317655313`; quellengebundene öffentliche Fortsetzung `51339948698` erfolgreich. Alle ursprünglichen Gates erhalten; kein erneuter Build oder konkurrierendes Deployment. [Liefernachweis](RESULT_IDEA_LAB_MODELLSTATIONEN_WEB.md). Die folgenden früheren Planungsvermerke dokumentieren die Anforderungsentstehung und sind für diesen gelieferten Umfang überholt.


## B39 – „Nur Skriptnotizen“ muss den gewählten Skriptzoom übernehmen

**Anwenderbefund vom 23.12.2026; ausdrücklich in die nächste Korrekturrunde aufnehmen. Bezug I33/I39, getrennt von den Oberflächenschriftgrößen I18/I41.**
- In „Skript und Notizen“ wachsen/schrumpfen graue Notizkästen und ihr serifenloser Text gemeinsam mit dem Skriptzoom. Beim Wechsel zu „Nur Skriptnotizen“ beobachtet der Anwender dagegen dauerhaft die kleine Darstellung entsprechend 100 %, auch bei ausgewählten 75/125/150 %.
- **Soll:** „Nur Skriptnotizen“ verwendet denselben aktuell gewählten **Skriptzoom**. Kästen, Text und zugehörige Abstände proportional skalieren. Beim Wechsel der Ansichtsart den gewählten Wert erhalten; eine bereits eingestellte Vergrößerung sofort anwenden.
- Zoomänderungen während „Nur Skriptnotizen“ unmittelbar darstellen, ohne die Ansicht erneut öffnen oder eine Notiz bearbeiten zu müssen.
- Keine separate Notizzoom-Einstellung einführen und nicht mit Oberflächenskalierung oder der 18-/16-px-Anpassung von Story Forge/Ideenpool verwechseln. Keine doppelte Skalierung; Notiz-/Skriptdaten und gespeicherte Positionen unverändert erhalten.
- Sicheren Umbruch und nutzbare Breite bei größerem Zoom prüfen. Scrollbereich, Bearbeitung, Auswahl/Cursor, Menüpositionierung und Maus-/Touch-Treffbereiche müssen zur sichtbaren Darstellung passen.
- Gezielt 75/100/125/150 % prüfen: Zoom vor Ansichtswechsel einstellen, im Nur-Notizen-Modus ändern und zwischen Nur Skript / Skript und Notizen / Nur Skriptnotizen zurückwechseln. Dokumentwechsel und Wiederöffnung berücksichtigen; kombinierte Ansicht und Ausgabe nicht verschlechtern.
- **Historischer Ausgangsbefund vor Umsetzung:** `web/src/script-notes/view.ts` hängt die separate `.script-notes-only`-Ansicht als eigenes Element an `#script-frame` neben `#paper`; `web/src/script-notes/notes.css` definiert dafür feste Größen und blendet im Modus `#paper` aus. Den tatsächlich wirksamen Zoompfad im Folgeauftrag nachmessen, statt allein aus dem Anwenderbefund eine abschließend bewiesene Ursache abzuleiten.

**Status: vollständig geliefert und öffentlich nachgeprüft.** „Nur Notizen“ verwendet denselben Skriptzoom einmal; 75/100/125/150 Prozent und Interaktion geprüft. [Liefernachweis](RESULT_IDEA_LAB_MODELLSTATIONEN_WEB.md).


## I45 – Story Forge: Gedanken Modellstationen zuordnen und beim Schreiben wiedersehen

**Status: I45 vollständig Web/PWA geliefert und öffentlich nachgeprüft.** Optionale Stationsspalte, gemeinsame Modellwahl, unabhängige Erklärung/Filter, Griff-/Tastatur-/Touchzuordnung, stabile Modellkennungen und Anzeige desselben Ideenpools im Skript. [Liefernachweis](RESULT_IDEA_LAB_MODELLSTATIONEN_WEB.md).

### Frühere Anforderungsnotizen (durch Gesamtauftrag und Lieferung ersetzt)

Bezug I08/I23/I24; getrennt vom freien Idea Lab I41.
- Der Anwender möchte die Stationen des gewählten Erzählmodells (z. B. Save the Cat oder Story Circle) dauerhaft sichtbar zur Orientierung nutzen und vorhandene Gedanken diesen Stationen zuordnen können. Nicht nur kurze Hinweise beim Überfahren der Timeline-Ziffern.
- Gedanken und Modellstationen so anordnen, dass Zuordnen nicht dauerndes Scrollen zwischen langen Listen erfordert. Kompakte Übersicht aller Stationstitel als Ziel; keine Zusage, beliebig viele vollständige Texte auf jedem Bildschirm gleichzeitig darzustellen.
- **Die Zuordnung muss auch im rechten Ideenpool beim Skriptschreiben sichtbar/nutzbar bleiben.** In Story Forge erarbeitete Gliederung nicht beim Wechsel zum Skript auf eine unkenntliche flache Liste reduzieren.
- Dieselben Gedanken/IDs in beiden Ansichten verwenden. Zuordnung ist Projektmetadatum, keine zusätzliche Textkopie. Idea-Lab-Sammlungen und globale Notizen nicht automatisch einem Modell unterwerfen.
- Freies Sammeln/Schreiben ohne Modell und Gedanken ohne Zuordnung erhalten. Mehrere Gedanken pro Modellstation möglich. Keine Pflicht, alle Stationen auszufüllen.

**Oberflächenvorschlag zur weiteren Abstimmung:**
- Story Forge bietet freie und nach Erzählmodell gegliederte Ansicht. In der Modellansicht eine schmale feste Stationsübersicht mit kurzen Namen und Gedankenanzahl; daneben der Gedankenbereich. Die gewählte Station zeigt dort zugehörige Texte. „Alle Gedanken“ und „Noch nicht eingeordnet“ erreichbar halten.
- Für das tatsächliche Zuordnen eine verfügbare Gesamt-/Unzugeordnet-Liste mit gut sichtbaren Stations-Dropzielen; nicht durch Auswahlfilter den gerade zu ziehenden Gedanken verschwinden lassen. Drag-and-drop plus gleichwertige Aktion „Zuordnen …“ für Tastatur/Touch.
- Kurze Erklärung und ggf. ungefähre Minuten des ausgewählten Modells bei der gewählten Station anzeigen; vorhandene Modellbibliothek und Zeitbasis verwenden, keine zweite Beat-Bibliothek.
- Rechter Ideenpool erhält optional dieselbe Gruppierung mit kompakten aufklappbaren Stationsüberschriften, Gedankenanzahl und Gruppe „Noch nicht eingeordnet“. Freie Ansicht bleibt erreichbar. Keine wiederholten langen Zusatzzeilen unter jedem Gedanken.
- Beim Umordnen innerhalb einer Gruppe Reihenfolge und Stationszuordnung auseinanderhalten; Ziehen zwischen Stationsgruppen weist bewusst neu zu. Zeitliche Planposition, Skriptnotizposition und Modellzuordnung sind getrennte Angaben, nicht still gegenseitig überschreiben.
- Bei Modellwechsel/Custom-Modelländerungen vorhandene Zuordnungen erhalten oder nachvollziehbar zur Neuordnung anbieten; nichts anhand wechselnder Arraypositionen oder gleichem Phasennamen falsch zuordnen. Kein stiller Datenverlust.
- Einordnung ist eine bewusste Autorenentscheidung, keine automatische Inhalts-/Dramaturgieanalyse. Genaue Ansicht/Bedienung und Umfang des späteren Implementierungsauftrags noch festlegen; nicht ungefragt an das bereits zusammengestellte Idea-Lab-/Korrekturpaket anhängen.



### Präzisierung nach erster Vorschau, 23.12.2026

- Die neue Stationsspalte gehört **direkt links neben die vorhandenen Gedanken in Story Forge, oberhalb der optionalen Zeitleiste**. Vorhandene Kurzansicht und „Zeitleiste darunter“ erhalten. Als Vorschlag ist die Stationsspalte über „Modellzuordnung“ ein-/ausblendbar.
- Die Stationsliste nutzt **dasselbe aktuell gewählte Erzählmodell wie die Zeitleiste**. Modellwahl auch bei ausgeblendeter Zeitleiste erreichbar machen; vorgeschlagen ist ein gemeinsames Feld oberhalb der Gedanken. Keine zwei unabhängig einstellbaren Modelle oder duplizierten Bibliotheken erzeugen.
- **Primär am vorhandenen Punkte-/Griffbereich anpacken und auf eine Station ziehen.** Der Anwender bevorzugt diesen direkten Ablauf gegenüber einem sichtbaren Zuordnungs-Pulldown an jeder Notiz. Keine solchen ständigen Pulldowns als Standardoberfläche vorsehen.
- **Erklärungen müssen auch in „Alle Gedanken“ nutzbar bleiben.** Das Nachlesen einer Station darf nicht erst verlangen, die Gedanken auf diese Station zu filtern und dadurch die Ausgangsliste zu verlieren. Vorschlag: beim Überfahren/Fokussieren oder während des Ziehens den Text der Zielstation in einem ruhigen festen Erklärbereich anzeigen; Klick-/Touchzugang ebenso vorsehen. Der Gedankenfilter bleibt davon unabhängig.
- Beim Ziehen das gültige Ziel deutlich anzeigen und dessen Erklärung lesen können, bevor die Zuordnung durch Fallenlassen erfolgt. Die Liste nicht mitten im Ziehen neu filtern oder den Quellgedanken entfernen.
- Die überarbeitete Gesprächsvorschau zeigt diese Platzierung, gemeinsame Modellwahl, Griffpunkte und unabhängige Erklärung. Sie ist eine Gestaltungshilfe mit Beispieldaten, keine bereits gelieferte Produktfunktion oder vollständige fachliche Modellbibliothek.



### Kompakter Modellhinweis beim Skriptschreiben, 23.12.2026

**Ausdrücklich bestätigter zusätzlicher Wunsch:**
- Im **rechten Ideenpool neben dem Skript** bei zugeordneten Gedanken die Modellstation sichtbar machen, ergänzt um ihren ungefähren Zeitrichtwert. Zum Beispiel **„Aufbruch · ca. 13:38“** oder **„Mittelpunkt · ca. 30:00“**.
- **Aktuelle Farbpräzisierung vom 23.12.2026 ersetzt den ersten Grün-Vorschlag für die Modellangabe:** Die selbst gewählte Kategorie (z. B. Handlung/Klang/Notiz) erscheint im **bestehenden dezenten STROMSCRIPT-Grün**; die **Modellstation samt ungefährer Zeit** (z. B. „Aufbruch · ca. 13:38“) im **vorhandenen goldgelben Beige/Goldbeige**. Vorhandene Themefarben verwenden, keine neuen abweichenden Farbtöne erfinden. Die gemeinsame Oberflächenschrift beibehalten; Farbe trennt die beiden Angaben, verständliche Wörter tragen weiterhin ihre Bedeutung. Vorhandene Kategorien erhalten. Bei Gruppierung ist die Stations-/Zeitüberschrift ebenfalls goldbeige; Kategorien bleiben den Gedanken zugeordnet grün.
- Kurze Anzeige: **Minuten:Sekunden** als vorgeschlagene einheitliche Darstellung, statt ausgeschriebener langer Minuten-/Sekunden-/Prozentformulierungen. Der Anwender akzeptiert auch gerundete Minuten; `ca. mm:ss` entspricht seinem konkreten Beispiel. Keine Klammertexte wie „nach aktueller Skriptschätzung“ ergänzen.
- Zeiten aus **derselben vorhandenen Modell-/Zeitbasis wie die Zeitleiste** beziehen. Keine in der Vorschau erfundenen Standardprozente oder neue Save-the-Cat-Zeitpunkte als Produktwerte übernehmen; das im Projekt tatsächlich gewählte Modell ist maßgeblich. Bei Modell-/Zielzeitänderung Anzeige konsistent aktualisieren, auch wenn die Zeitleiste ausgeblendet ist.
- Bei fehlender gültiger Zeitbasis nur den Stationsnamen zeigen. Keine erfundene Nullzeit anzeigen und kein Planungsziel erzwingen.
- **Modellzeit ist ein Orientierungswert der Station**, nicht die tatsächlich geschriebene Skriptposition oder eine individuell bereits geplante Position dieser Idee. Bestehende eigene Planpositionen/Autorenhinweispositionen nicht überschreiben oder mit Modellzeit verwechseln.
- Sichtbarkeit auch in der freien rechten Ideenliste erhalten. Bei optionaler Gruppierung kann dieselbe Information am Gruppenheader stehen, damit sie nicht identisch bei jedem Eintrag wiederholt werden muss. Bestehende Metazeile möglichst kompakt ergänzen; keine permanenten langen Zusatzzeilen erzwingen.
- Der Anwender verlangt die Zeitangabe besonders für die Orientierung **beim Skriptschreiben**. In der Story-Forge-Zuordnungsliste muss nicht zusätzlich an jedem Gedanken eine Zeit wiederholt werden; die vorhandene Zeitleiste/Stationshilfe bleibt dort der Zeitbezug.



### Ausführlichere Stationshilfe und aktueller Gesamtauftrag, 23.12.2026

- Der Anwender hat jetzt ausdrücklich einen **gemeinsamen Codex-Auftrag für die heutigen Korrekturen, die Realisierung von Idea Lab und die Story-Forge-Erweiterung I45** angefordert. Die älteren Hinweise „noch kein Implementierungsauftrag“ beschreiben die vorangegangene Planungsphase; sie schließen I45/I41 aus dieser aktuellen konkreten Auftragsfassung nicht mehr aus. Dies ist eine Auftragsvorbereitung, kein Nachweis einer gestarteten externen Sitzung oder gelieferten Appänderung.
- Die Erklärung einer Erzählmodellstation darf und soll **zwei bis vier verständliche deutsche Sätze** umfassen: Zweck der Station, was typischerweise geschieht und worauf der Autor bei eigenen Ideen achten kann. Kein bloßer Ein-Satz-Tooltip. Vorhandene vordefinierte Modelle fachlich konsistent ergänzen; keine neuen Pflichtvorgaben, Prozentwerte oder Skriptänderungen daraus erzeugen.
- Erklärungen im vorhandenen Entwurf am ruhigen Erklärbereich beim Überfahren, Fokussieren und Drag-over einer Station aktualisieren; auch per Klick/Touch erreichbar. „Alle Gedanken“ und ein gerade gezogener Eintrag bleiben sichtbar. Ausreichend Platz für die vorgesehenen Texte, kein Layoutspringen oder Verdecken der Dropziele.
- Markdown-Sammlungsexport einschließlich Notizüberschriften wurde im Gespräch positiv bestätigt. Klartext bleibt die einfache zusätzliche Ausgabe; kein Rich-Text-Editor daraus ableiten.


## I05 – Bearbeitbaren Castingtext lesbarer setzen, 23.12.2026

**Status: diese konkrete Schriftkorrektur vollständig geliefert und öffentlich nachgeprüft.** Bearbeitbarer Castingtext 16 px normal und UI-skaliert, vorhandene Monospace-Schrift erhalten. Andere I05-Erweiterungen werden dadurch nicht als erledigt markiert. [Liefernachweis](RESULT_IDEA_LAB_MODELLSTATIONEN_WEB.md).
- Im Bereich „Castingtexte“ den Inhalt des Felds **„Bearbeitbarer Castingtext“ auf 16 px bei 100 % Oberflächenskalierung** anheben, entsprechend normalen Tabellen-/Bedieninhalten (bisher feste 15 px).
- An die bestehende Oberflächenskalierung `--ui-scale` koppeln, damit dieser Text zusammen mit der restlichen Oberfläche größer/kleiner wird. Betroffene Regel: `web/src/casting-text.css`, `.casting-text-dialog > label > textarea`.
- Die vorhandene Schriftfamilie mit gleich breiten Zeichen und Zeilenhöhe daraus nicht ohne gesonderte Entscheidung ändern. Inhalt, Erzeugung und Exportformate erhalten.
- Die Bemerkung über unterschiedliche 14-/15-/16-/17-/22-px-Abstufungen ist keine Freigabe zur pauschalen Umstellung aller anderen Verwaltungsansichten. Aktuell konkret bestätigt ist diese Castingtext-Korrektur; I18 behandelt getrennt die rechte Szenenliste.


## I18 – Rechte Seitenleiste: Szenentitel dezenter setzen, 23.12.2026

**Status: diese konkrete Schriftkorrektur vollständig geliefert und öffentlich nachgeprüft.** Rechte Szenentitel 14 px / 500, Rollen 14 px / 700 und linke Navigation 16 px normal erhalten. Andere I18-Erweiterungen bleiben getrennt. [Liefernachweis](RESULT_IDEA_LAB_MODELLSTATIONEN_WEB.md).
- Szenentitel rechts auf **14 px bei 100 % Oberflächenskalierung, Schriftgewicht 500** setzen (bisher 14,4 px / 650). Ziel: längere, umbrechende Szenentitel wirken weniger massiv, bleiben aber als Überschriften erkennbar. Für aktive und inaktive Szenen gleichermaßen.
- Der Anwender hat 500 oder 550 als Versuch genannt; **500 ist die zunächst gewählte Probe**. 550 ist eine mögliche spätere Feinabstimmung, keine zusätzliche Einstellung oder bereits bestätigte Endfassung. Sichtbare Wirkung mit tatsächlich verwendeter Oberflächenschrift prüfen; nicht jede installierte Schrift hat einen eigenen Schnitt für jeden Zahlenwert.
- Rollennamen in der rechten Seitenleiste bleiben **14 px / 700 (fett)**. Linke Navigationsmenüpunkte bleiben **16 px / normales Gewicht**.
- Die vorhandene Oberflächenskalierung gilt weiter für diese Werte. Skriptschrift, Skriptzoom, PDF und die getrennte Bohemian-Szenenformatierung B38 daraus nicht verändern.
- Diese aktuelle Präzisierung ersetzt die frühere I18-Zielgröße 14,4 px / 650 für die rechten Szenentitel. Vorhandene Nummern, Seitenangaben, Umbruchfunktion und Navigation erhalten.



## B38 – KADAITCHA Compact: Bohemian-Szenentitel und Szenennummer typografisch angleichen

**Ausdrückliche Anwenderpräzisierung vom 23.12.2026; nächste Korrekturrunde, Bezug I13.**
- Im Layoutprofil KADAITCHA Compact mit verfügbarer originaler Bohemian Typewriter: Szenenüberschrift in **Bohemian Typewriter, echten 14 pt, Großbuchstaben, unterstrichen, normales Gewicht (nicht fett)**.
- Szenennummer ebenfalls **Bohemian Typewriter, echte 14 pt, normales Gewicht, nicht unterstrichen**. Nicht als davon abweichende dünne Courier-12-pt-Zahl darstellen.
- Anwender beobachtet derzeit eine deutlich zu hoch und abgelöst stehende Szenennummer. Gemeinsame typografisch passende Grundlinie und sinnvolle Zuordnung zur Überschrift herstellen; genaue horizontale/vertikale Geometrie anhand der angekündigten Fade-In-Vergleichsaufnahme prüfen. Keine Pixelposition ohne Referenz als bestätigt ausgeben.
- Bildschirm, Seitenübersicht, PDF und Druck konsistent behandeln, Originalschrift und wirkliche Schriftgrößen prüfen. Keine synthetische Fettung oder Größenkaschierung.
- Änderung gezielt für diese Szenenüberschrift/Szenennummer im genannten Profil; Courier Prime 12 pt für regulären Skripttext, Take-Nummern und CALVARIA Classic nicht daraus verändern. Bestehende Layout-/Nummerierungsidentitäten und übrige ausdrücklich festgelegte Formatierungen erhalten.
- Die beiden privaten Referenzen vom 23.12.2026 wurden im Chat tatsächlich betrachtet: erstes Bild Fade In (korrekt), zweites STROMSCRIPT (fehlerhaft). Im ersten Bild ist die Szenenziffer 3 im gleichen rustikalen Schriftbild wie der Titel auf dessen Grundlinie; im zweiten klein, abweichendes Schriftbild und gegenüber dem Titel deutlich erhöht. Exakte pt-Angaben stammen aus ausdrücklicher Nutzerangabe, nicht aus ungeprüfter Pixelmessung unterschiedlich skalierter Screenshots.
- Referenzen: image(20261223-062815).webp, Library-ID libfile_fde3_f-22189f19d93881918119188bedbb8554_71c74d5df65c81919718fae4f52f8507 (Fade In); image(20261223-062830).webp, Library-ID libfile_fde3_f-9f5c35bbfb788191a359d76b42be6bb7_71c74d5df65c81919718fae4f52f8507 (STROMSCRIPT). Keine ungefragte Veröffentlichung. Die Angaben hier ermöglichen den Fachauftrag auch ohne privaten Bildzugriff.
- Szenennummer in der bestehenden Nummernspalte/Flucht erhalten; nicht an den Szenentext kleben oder Take-Nummern pauschal verschieben. Schrift und Grundlinienausrichtung korrigieren.
- CAST links-/rechtsbündig und blaue Darstellung wurden vom Anwender positiv erprobt, rechtsbündig persönlich bevorzugt. Bestehende Wahl erhalten; diese Bestätigung ist kein Auftrag zum erneuten CAST-Umbau oder zur Änderung aller Projektvorgaben. Manuell im Altskript vorhandene zusätzliche CAST-Zeilen wurden vom Anwender selbst behandelt; keine ungefragte automatische Textlöschung.

**Status: vollständig Web/PWA geliefert und öffentlich nachgeprüft.** Compact-Szenennummer und Titel normal mit 14 pt auf derselben Grundlinie; Titel unterstrichen, Nummer nicht. Synthetische Font-/PDF-Prüfung bestanden; persönliche Originalschrift-Abnahme bleibt getrennt. [Liefernachweis](RESULT_IDEA_LAB_MODELLSTATIONEN_WEB.md).


## B37 – Bohemian-Einrichtung: stabile Fenstergröße und eindeutiger Erfolg

**Anwenderbefund vom 23.12.2026; ausdrücklich für die nächste Änderungsrunde vormerken, Bezug I13/I39.**
- Im Fenster „Bohemian Typewriter einrichten“ ändern Verbindungs-, Übertragungs- und Abschlussmeldungen die Inhaltshöhe. Dadurch erscheint/verschwindet wiederholt ein innerer Scrollbalken. Auf normal großen Bildschirmen Fenster und Statusbereich von Anfang an für die längsten regulären Meldungen bemessen; kein Größen-/Scrollbalkenwechsel zwischen normalen Zuständen.
- Alle Informationen vollständig lesbar halten. Kleine Viewports, hohe UI-Skalierung und Bildschirmtastatur weiter sicher begrenzen; dort nötiges Scrollen zulassen statt Text/Bedienelemente abzuschneiden. Statusmeldungen nicht verstecken, nur um einen Scrollbalken zu vermeiden.
- Bestätigte Erfolgszustände wie „Lokale Originalschrift verfügbar“ und „Originalschrift privat auf Drive bestätigt“ deutlich **fett und im bestehenden dezenten Erfolgsgrün** darstellen – dieselbe Themequelle wie „✓ Drive verbunden“ in der rechten Seitenleiste verwenden, keine neue abweichende Grünfarbe. Erfolg zusätzlich mit verständlichem Text/ggf. Haken kenntlich machen.
- Lokale Verfügbarkeit und nachgewiesenen privaten Drive-Abschluss fachlich auseinanderhalten. Verbindung allein ist keine bestätigte Schriftübertragung. Keine grüne Erfolgsmeldung vor tatsächlichem Erfolg.
- Der Nutzer berichtet wiederholtes Klicken auf unverändert angebotenes „Einrichtung speichern“ trotz bestätigter Übertragung. Die Zustandsführung prüfen: ein bewusster Speichervorgang muss bis zum eindeutigen Abschluss laufen. Währenddessen keine Mehrfachauslösung; nach vollständigem Erfolg „Einrichtung abgeschlossen“ anzeigen und Speichern ausblenden/deaktivieren oder als nicht erneut speichernde Fertig-/Schließen-Aktion darstellen. Bestehende normale Schließen-Fußzeile nach I39 erhalten. Keine redundant erforderlichen Speicherphasen.
- Erst nach einer relevanten neuen Auswahl/Änderung erneut Speichern anbieten. Wiederöffnen einer fertigen Einrichtung darf keinen erneuten notwendigen Upload vortäuschen. Fehler und echte Wiederholungsmöglichkeiten eindeutig von Erfolg unterscheiden; validierte lokale Schrift/Cache und bewusste Uploadzustimmung erhalten.
- Zustandswechsel lokal verfügbar → Verbindung → Übertragung → bestätigt gezielt prüfen, auch mit langsamen Antworten und mehrfachen Klicks. Tatsächliche Vorher-/Nachheraufnahmen und passende Hilfeaktualisierung in den Folgeauftrag aufnehmen.
- Persönlicher Befund: Anwender sieht lokale und private Drive-Erfolgsanzeigen. Automatischer Abruf auf einem weiteren echten Gerät ist von ihm noch nicht erprobt; nicht als bereits persönlich abgenommen ausgeben.

**Status: vollständig geliefert und öffentlich nachgeprüft.** Geräumige Einrichtung, tatsächliche FontFace-Verfügbarkeit, getrennte lokale/private Drive-Bestätigung und abgeschlossener Speicherzustand implementiert. Echte Google-Zweitgeräteprüfung nicht als persönlich abgenommen ausgegeben. [Liefernachweis](RESULT_IDEA_LAB_MODELLSTATIONEN_WEB.md).



### B37 / I13 – Verfügbarkeit bereits im Ansicht-Menü zeigen, 23.12.2026

**Zusätzlicher ausdrücklich bestätigter Wunsch:** Auch der Menüeintrag unter Ansicht muss den tatsächlichen Einrichtungs-/Verfügbarkeitszustand erkennen lassen.
- Ohne gültige verfügbare lokale Schrift weiterhin „Bohemian Typewriter einrichten …“.
- Nach erfolgreicher Prüfung/Ladung auf diesem Gerät einen grünen Haken und verständlichen Zustand wie „Bohemian Typewriter – verfügbar“ anzeigen. Bestehendes Erfolgsgrün verwenden; Status zusätzlich als Text, nicht nur Farbe vermitteln.
- Menü nach Einrichtung, Wiederherstellung beim Neustart und Änderung der tatsächlichen Verfügbarkeit unmittelbar aktualisieren. Nicht allein aus gespeichertem Dateinamen oder behauptetem früherem Erfolg schließen.
- „Verfügbar“ bezeichnet die lokal nutzbare Schrift; daraus keinen aktuell verbundenen Google-Zugang oder vollständigen Upload ableiten. Private Drive-Bestätigung bleibt als getrennte Information in der Einrichtung.
- Eintrag darf weiterhin zur vorhandenen Einrichtung/Verwaltung führen. Öffnen einer fertigen Einrichtung löst keinen erneuten Upload aus und suggeriert keine erforderliche Wiederholung.
- Kein weiterer Toolbarbutton. Dynamische Menübezeichnung mit Nutzerhilfe, Menüprüfungen und zugänglicher Beschriftung konsistent halten.

## I44 – Änderungshistorie direkt im Hilfemenü

**Am 23.12.2026 ausdrücklich für die nächste Änderungsrunde vorgemerkt.** Unter Hilfe zusätzlich zu STROMSCRIPT-Hilfe und Über STROMSCRIPT eine verständliche Änderungshistorie anbieten; vorgeschlagene kurze Beschriftung „Was ist neu?“.

- Neueste tatsächlich veröffentlichte Lieferung zuerst, mit sichtbarer Versionsnummer, Datum und kurzen nutzerverständlichen Punkten: neu, verbessert, behoben.
- Der Anwender muss ohne GitHub-/Codex-Berichte erkennen können, was zuletzt eingebaut wurde. Technische Commitlisten ersetzen diese Beschreibung nicht; Programmcommit höchstens ergänzend.
- Soweit aus bestehenden Lieferberichten/Commits belastbar rekonstruierbar, frühere wesentliche Entwicklungsschritte aufnehmen. Keine erfundenen Versionsnummern, Daten oder angeblich veröffentlichten Funktionen; historische Nachweise mit unklarer Versionszuordnung entsprechend kenntlich machen.
- Eine versionierte gemeinsame Quelle im Repository für die Appanzeige und künftige Pflege verwenden; offline/PWA verfügbar, Fenster nach UI_FENSTER.md.
- Jede künftig veröffentlichte funktionale Änderungsrunde aktualisiert die Einträge im selben Auftrag. Laufende/geplante Arbeit nicht als bereits geliefert anzeigen.
- Mit B36 (Versionspflege) abgleichen. Bisherige Produktstände nicht nachträglich als 1.0 umetikettieren.

**Status: vollständig geliefert und öffentlich nachgeprüft.** Hilfe → Was ist neu? zeigt offline die geladene Version 0.7.0 DEV und belegte Historie. [Liefernachweis](RESULT_IDEA_LAB_MODELLSTATIONEN_WEB.md).

## B36 – Sichtbare Produktversion bei Lieferungen verlässlich fortschreiben

**Dringende Anwenderbeobachtung vom 23.12.2026:** Über STROMSCRIPT zeigt trotz zahlreicher neuer Lieferungen weiterhin „0.6.4 DEV“. Dadurch ist für den Nutzer nicht erkennbar, ob die neue Fassung läuft.

- Quellbefund: intro.ts importiert version aus web/package.json und hängt DEV an. Die Paketversion selbst ist unverändert 0.6.4. Nicht fälschlich nur einen alten fest einkopierten Text im Intro als Ursache behaupten.
- Für jede künftig veröffentlichte funktionale Änderung beziehungsweise Fehlerbehebungsrunde eine nachvollziehbar fortgeschriebene Produktversion vergeben; nicht pro Dokumentationscommit, Testwiederholung oder Wiederbereitstellung identischer Programmbytes neu zählen.
- Eine maßgebliche Versions-/Kanalquelle für sichtbare Programmanzeigen und releasebezogene Nachweise verwenden. DEV nicht unabhängig vom gewählten Veröffentlichungsstatus an beliebigen Stellen hart anhängen.
- Version mit tatsächlichem Programmcommit und I44-Eintrag verknüpfen. Ein Prüfmechanismus soll verhindern, dass funktional neuer Programmcode mit versehentlich unveränderter veröffentlichter Versionsnummer durchläuft; keine neue Nummer bei bloß identischem Retry erzwingen.
- Über-Fenster muss die tatsächlich geladene Fassung anzeigen, nicht blind die neueste Servernummer. Aktualisierungsangebot und installierter/geladener Stand sauber unterscheiden; Offlinebetrieb erhalten.
- Der Anwender hat noch keinen Wechsel auf 1.0 freigegeben. Eine erste reguläre 1.0 ist ein bewusst gewählter Meilenstein, nicht Voraussetzung für korrekte fortlaufende Entwicklungsnummern.
- Alte Veröffentlichungen und eingefrorene Windows-Tags nicht ändern. Im nächsten Auftrag angemessene neue Web-Entwicklungsnummer wählen und Quelle/Lockdatei/Anzeige/Nachweise konsistent halten.

**Status: vollständig geliefert und öffentlich nachgeprüft.** Gemeinsame geladene Produktversion 0.7.0 DEV; Funktionsänderungsprüfung gegen den tatsächlichen öffentlichen Programmstand, keine neue Nummer bei bloßen Tests/Dokumentation. [Liefernachweis](RESULT_IDEA_LAB_MODELLSTATIONEN_WEB.md).

## B35 – Fundstellen mittig anzeigen und Suchdialog kompakt halten

**Ausdrücklicher Folgewunsch vom 23.12.2026, nächster Lauf:**
- Sowohl bei „Fehler finden“ als auch „Suchen und Ersetzen“ die jeweils aktuelle Fundstelle bei Vorherige UND Nächste möglichst in der vertikalen Mitte des tatsächlich sichtbaren Skriptbereichs positionieren. Nicht wie bisher nur gerade oben/unten in den sichtbaren Rand scrollen.
- Kontext vor und nach dem Befund sichtbar machen; Grenzen am Dokumentanfang/-ende natürlich berücksichtigen. Keine leeren Randflächen erzwingen und nicht die gesamte Anwendung statt des tatsächlichen Skript-Scrollbereichs bewegen.
- Schwebende Werkzeuge können verschoben/skaliert sein: Zielfundstelle soll erreichbar und möglichst unverdeckt bleiben. Werkzeugfenster nicht ungefragt verschieben.
- Nach Darstellung/Seitenlayout/Zoom eine stabile Zielposition, keine verzögerten gegenläufigen Scrollsprünge. Seitenansicht, fortlaufende Ansicht, verschiedene Zoom-/UI-Größen und Szenenfokus gezielt prüfen.
- Bestehende Navigation, Umlauf bei Fehlerprüfung, endlicher Sammelersatz, Textauswahl bei Suche und reine Farbmarkierung der Fehler erhalten. Keine Auswahl-/Text-/Undoänderung allein durch Zentrierung.
- „Hilfe und Tastenkürzel“ samt langem ausklappbarem Text nun AUCH aus „Suchen und Ersetzen“ entfernen. Zuletzt war ausdrücklich nur das Fehlerfenster betroffen. Letzte reguläre Inhaltsaktionen sind Vorherige/Nächste; × und normale Schließen-Fußzeile nach I39 bleiben erhalten.
- Vollständige Erklärung weiter über die gemeinsame Programmhilfe erreichbar halten und aktualisieren.

**Historischer Ausgangsbefund:** gemeinsames reveal() in web/src/script-tools/tools.ts verwendet scrollIntoView(); ein zusätzlicher Sonderfall gilt beim Aufheben von Szenenfokus. Der lange Hilfeblock wird derzeit ausdrücklich nur noch für which==='search' angelegt.
**Status: vollständig geliefert und öffentlich nachgeprüft.** Beide Navigationsrichtungen verwenden den tatsächlich unverdeckten Skriptbereich; verschobene Fenster, Zoom, Grenzen und Szenenfokus geprüft. Langer Such-Hilfeblock entfernt; × und Schließen erhalten. [Liefernachweis](RESULT_IDEA_LAB_MODELLSTATIONEN_WEB.md).



## I60 – „Letzte Projekte“ leeren und alte Importe in „Öffnen“ aufräumen, 28.12.2026

**Erledigt in V1.7 (I60), veröffentlicht und öffentlich geprüft am 28.12.2026.** Verlauf und tatsächliche Projektablage sind getrennt. Leeren, Mehrfachauswahl sowie Aus- und Wiedereinblenden erhalten alle Projekte. Nachweise: [Lieferbericht V1.7](RESULT_V17_WEB.md). Bezug B13, I29 und I47. Nach vielen erneuten Importen desselben Skripts sind beide Listen unübersichtlich. Gewünscht ist das Gegenstück zu „Clear Recent Documents“.

- **Datei → Letzte Projekte** erhält ganz unten nach einem Trennstrich den Befehl **„Liste leeren“**. Bei langen Listen gut erreichbar halten. Die Liste soll unmittelbar leer sein und auch nach einem Neustart leer bleiben, bis bewusst wieder Projekte geöffnet, neu angelegt oder importiert werden. Die Startansicht „Letzte Projekte“ berücksichtigt denselben Verlauf. Offene Tabs bleiben offen. Automatisches Speichern und Wiederherstellen der Sitzung füllen den Verlauf nicht erneut mit Altbeständen.
- **Datei → Öffnen** soll das gezielte Aufräumen gleichnamiger Einträge ermöglichen. Vorschlag für die Bedienung: „Aus Liste entfernen“ für einzelne oder mehrere ausgewählte Einträge und eine Möglichkeit, ausgeblendete Projekte wieder einzublenden. Speicherort und Datum zur Unterscheidung erhalten. Keine Auswahl oder Zusammenführung allein nach Namen.
- **Nur die Anzeige aufräumen.** Kein Löschen von Skripten, lokalen Browserständen, Dateien, Drive-Dokumenten oder Sicherungen. Keine Änderung an der Synchronisation. Auch nur im Browser vorhandene Projekte bleiben erreichbar. Das Leeren des Verlaufs lässt die vollständige Projektliste unter „Öffnen“ zugänglich.
- Derzeit liefert `recentEntries()` in `web/src/workspace.ts` offene und geschlossene Projekte. `file-workflow.ts` und `workspace-start.ts` nutzen diese Daten für den Verlauf, `project-picker.ts` ergänzt Drive-Projekte. Verlauf und Anzeige von der eigentlichen Projektablage trennen. Mit mehreren gleichnamigen Importen, lokalen und Drive-Projekten, offenem ungesicherten Text, Neustart und erneutem Öffnen prüfen.

## B72 – Durchgehende Unterstreichung der Szenenüberschrift, 28.12.2026

**Erledigt in V1.7 (B72), veröffentlicht und öffentlich geprüft am 28.12.2026.** Durchgehende Unterstreichung mit gerenderten Pixel-/PDF-Prüfungen in Chromium und WebKit. Die private Originalschrift stand nicht zur Verfügung; die synthetischen Nachweise und optische Prüfgrenze stehen im [Lieferbericht V1.7](RESULT_V17_WEB.md). Bezug B38, B71 und I13.

In V1.6 zeigen zwei Bildschirmfotos aus KADAITCHA Compact mit Bohemian Typewriter denselben Fehler in unterschiedlicher Stärke. Teils fehlt die Linie unter dem ersten „I“ von „INT.“, teils hat sie über die ganze Überschrift verteilt zahlreiche Lücken. Die Referenz aus Fade In zeigt eine ruhige, durchgehende Linie.

- Die Linie soll vom ersten bis zum letzten Zeichen jeder Titelzeile durchlaufen, auch unter breiten Buchstabenfüßen, Punkten, Umlauten und Leerzeichen. Einen kleinen, gleichmäßigen Abstand zu den Buchstaben prüfen. Szenennummer und CAST bleiben ohne Unterstreichung. Titel und Nummer behalten 14 pt, normale Stärke und dieselbe Grundlinie. Einzüge, Zeilenhöhe und Umbruch erhalten.
- In `web/src/style.css` bei `.scene-heading-text` die automatische Aussparung durch den Browser als mögliche Ursache prüfen (`text-decoration-skip-ink: none`). Abstand bei Bedarf gezielt am Titel anpassen. Importierte Unterstreichungen, verschachtelte Textformatierungen und doppelte Linien berücksichtigen. Keine globale Änderung an Rechtschreibung oder sonstigen Unterstreichungen.
- In KADAITCHA Compact und eigenen Profilen mit Bohemian Typewriter neue und importierte, ein- und mehrzeilige Titel prüfen. CALVARIA Classic als Gegenprobe. Editor bei 100, 125 und 150 Prozent in Chromium und WebKit sichtbar kontrollieren. Die separate PDF-Linienzeichnung in `web/src/output.ts` anhand der gerenderten Ausgabe mit dem Editor und der Fade-In-Vorlage vergleichen. Eine korrekte PDF-Ausgabe bewahren.
- Regression mit synthetischen Beispielen wie „INT. INSTITUT – TAG“ und „INT. FLUR VOR DEM BÜRO – ABEND“ prüfen. Eine gesetzte CSS-Eigenschaft allein belegt keine lückenlose Linie. Optisch auch mit der echten lokal verfügbaren Bohemian Typewriter prüfen, sofern zugänglich. Fehlende Originalschrift oder Referenz im Prüfbericht ausdrücklich ausweisen. Keine private Schrift, Skripte oder persönlichen Screenshots ins Repository übernehmen.

## I59 – Programmweite Erweiterungsverwaltung und Plugin-Schnittstelle, 28.12.2026

**Erledigt in V1.7 (I59), veröffentlicht und öffentlich geprüft am 28.12.2026.** Vier unabhängige Core-Schalter und Plugin-API 1 mit eigenem Katalog, WASM-Paketen, kontrollierten Projektrechten und getrenntem Speicher. Alle 16 Kombinationen und der interne Paketlebenszyklus sind auch öffentlich geprüft. [Lieferbericht V1.7](RESULT_V17_WEB.md), [Entwicklerdokumentation](plugins/README.md). Die Web-App soll auf Wunsch direkt mit „Skript“ beginnen. Die Erweiterungen werden einmal für alle Projekte gewählt. Eine Zuordnung von Skripten zu einer Welt oder Serie bleibt davon unabhängig. Implementierung, Integration und öffentliche Nachprüfung sind im V1.7-Lieferbericht getrennt belegt.

### Erster nutzbarer Schritt

- Unter **Werkzeuge → Erweiterungen …** lassen sich Idea Lab, Ideenpool, Story Forge und George & Steven einzeln schalten. Für neue Installationen starten die vier ausgeschaltet, bei bestehenden bleiben sie zum Übergang eingeschaltet. Eine getroffene Wahl bleibt bei Neustart, Projektwechsel und Update bestehen. Bei unklarer Erkennung einer bisherigen Installation vorhandene Arbeit zugänglich halten.
- Zugehörige Navigation, Reiter, Menü- und Kontextbefehle, Tastaturzugänge und Hintergrundaktionen konsistent schalten. Bei deaktiviertem Idea Lab steht „Skript“ oben. Die KI-Beratung lässt sich vollständig aus der Bedienung nehmen. Das separat einstellbare Intro mit George und Steven bleibt davon unabhängig. Diktieren und Schreibmaschinensound bleiben reguläre Funktionen.
- Story Forge und der rechte Ideenpool verwenden dieselben Gedanken. Beide Ansichten lassen sich unabhängig schalten. Verknüpfungen, Modellzuordnungen und bereits eingefügte Skriptnotizen erhalten. Skriptnotizen bleiben im Editor bearbeitbar. Beim Abschalten eines gerade offenen Bereichs laufende Eingaben sichern, einen sichtbaren Bereich auswählen und den Fokus sinnvoll zurückgeben. Keine verdeckten Aktionen und keine Datenlöschung durch Abschalten.
- Abnahme mit allen 16 Schalterkombinationen, insbesondere auch bei ungesicherten Änderungen, nach Neustart und offline. Wiederaktivierung zeigt dieselben Inhalte ohne Duplikate. Schreiben, Rückgängig, Speichern, Synchronisation, Diktieren und PDF-Ausgabe mitprüfen.

### Grundlage für eigene nachladbare Erweiterungen

- Eine gemeinsame, dokumentierte Schnittstelle für Kennung, Version, Kompatibilität, Aktivierung, Abmeldung, Navigation, Kontextaktionen, Hilfe und abgegrenzten Datenzugriff vorsehen. Die bestehenden vier Funktionen können integriert bleiben.
- Für spätere eigene, geprüfte Module ist ein eigener Katalog mit Installation, Updates und Deinstallation vorgesehen. Nutzerdaten getrennt von den installierten Dateien erhalten. Paketformat und Bereitstellung technisch ausarbeiten. Kein offener Marktplatz. Die Web-App muss bei nicht erreichbarem Katalog, fehlerhaftem Update oder inkompatiblem Modul schreibfähig bleiben.
- Mit einem internen Testmodul Laden, Deaktivieren, Wiederaktivieren, Offline-Start und Fehlerfälle nachweisen. Keine sichtbaren Platzhalter für noch fehlende Erweiterungen.

### Anschließende Fachthemen

- **I42 – World Bible** als erstes zusätzliches Plugin vorgesehen. Mehrere frei benannte Welten, freiwillige Verknüpfungen zwischen Welten und freie Hintergrundtexte ohne Steckbriefpflicht. Weltwissen darf weit über die Skriptinhalte hinausgehen. Kontextübernahme, Obsidian-Import, geprüfte KI-Vorschläge und eine getrennte öffentliche Auswahl sind spätere Optionen.
- **I43 – Serie** als möglicher eigener Zusatz. Eigenständige Folgen mit ihren jeweiligen Dramaturgien nebeneinander auf einer gemeinsamen Zeitleiste zeigen. Eine zweite, über die Folgengrenzen durchgehende Ebene macht den großen Erzählbogen sichtbar. Sprung aus der Übersicht in die passende Folge vorsehen. Keine Pflichtbewertungen der Spannung. Eine Chronologie der erzählten Ereignisse bleibt separat. Für I42 und I43 sind eigene spätere Aufträge vorgesehen.

## I42 – The Archives · gemeinsames Autorenarchiv, Stand 28.12.2026

**Mit V1.8 vollständig Web/PWA geliefert und öffentlich nachgeprüft.** Programm `357ce8e`, [Lieferbericht mit Prüfungen und Aufnahmen](RESULT_V18_WEB.md). Eigenständig installierbares The Archives 1.0.0, API 2, im beauftragten V1.0-Umfang. Weitergehende Serienübersicht und KI-Auswertung bleiben eigene Vorhaben.

**Erstes zusätzliches Plugin für STROMSCRIPT, bisheriger Arbeitstitel World Bible.** Angenommener Ausgangsentwurf: Am bestehenden Entwurf mit bebildertem Eintrag orientieren, keine weitere Gestaltungsrunde voraussetzen. Bezüge I03, I08, I41, I43, I59. Die Serienübersicht bleibt ein eigenes Vorhaben.

### Bedienung und Gestaltung

- Über den eigenen Plugin-Katalog installierbar und programmweit zuschaltbar. Eingebetteter Arbeitsbereich, auch ohne geöffnetes Skript nutzbar. Neue Zugänge einschließlich Kontextmenüs nur bei aktiver Erweiterung.
- Links eine einklappbare, in der Breite anpassbare Baumansicht mit Welten, freien Kategorien, Unterkategorien und Einträgen. Sichtbarer Knopf „Neuer Eintrag“. Freitext ohne Pflichtsteckbrief. Mehrere Skripte können dieselbe Welt verwenden, unabhängige Projekte bleiben möglich.
- Gestaltungsreferenz aus dem angenommenen Entwurf für den ersten Einbau (Startwerte, später anpassbar): dunkle Leiste #282e34, Navigation #343b43, goldbeige Kategorien und Symbole #f0c992, dezentes Grün #99d6b7, Papier #faf6ed, dunkle Schrift, grüne Textlinks #21634e. Vorhandene Größen- und Skalierungsregeln beachten. Bedienelemente in der Systemschrift, Schreiben in Courier Prime, Lesen in einer gut lesbaren Serifenschrift. Schriftwechsel rein als Ansicht, unabhängig von Inhalt, Skriptprofil und PDF.
- „Hintergrund“ mit Titel, Lesefassung, „Bearbeiten“ und „Fertig“, einfacher Markdown-Formatierung, optionalem vergrößerbarem Bild rechts oben, Platz für Dokumente. Ohne Bild volle Textbreite. Anklickbare Textverweise, automatisch „Erwähnt in“ und Rücksprung zum Ausgangseintrag. Bewusst gesetzte Verknüpfungen auch über Weltgrenzen ermöglichen.
- „Im Skript“ zeigt nachvollziehbare Fundstellen in zugeordneten Werken, gruppiert nach Projekt und Szene, mit Kontext und Sprung zur Stelle. Dialog, SFX, Anweisung und bloße Erwähnung unterscheiden. Ein Name im Text beweist weder Identität noch Figurenwissen. Keine automatische Zusammenführung gleichnamiger Personen oder Werke.
- „Für die Website“ als eigenständige, zunächst leere private Entwurfsfassung mit eigener Auswahl der Materialien. Keine automatische Übernahme von Hintergrundtexten, Bildern, Rückverweisen oder Skriptstellen. Tatsächliche Veröffentlichung und KI-Auswertung sind spätere Themen.
- Aus Skript, Story Forge und Idea Lab per „In The Archives übernehmen …“ bewusst in einen neuen oder vorhandenen Eintrag übernehmen. Quelle erhalten. Keine Abhängigkeit von eingeschalteten Core-Plugins für das Lesen vorhandener Einträge.

### Technische Leitplanken für die Umsetzung

- Stabile eigene Kennungen für Welten, Einträge, Medien und Verweise vorsehen. Umbenennen und Verschieben darf keine Verknüpfungen zerstören. Bei fehlender Quelle verständlichen Status anzeigen. Bestehende Projekt- und Rollenidentitäten erhalten.
- Offline nutzbar, mit Wiederherstellung und optionalem Google-Drive-Abgleich über den Host. Sicherung einschließlich Medien und Verweisen prüfen. Markdown-Austausch mit Obsidian berücksichtigen. Keine unbemerkten Überschreibungen bei konkurrierenden Änderungen. Archivdaten auch nach Deaktivierung und Deinstallation erhalten.
- Ausgangslage V1.7: Die Plugin-API 1 bietet einfache Formularfelder, Lesen des aktuellen Skripts, Projektliste und begrenzten lokalen JSON-Speicher. Für Baumansicht, Medien, Projektauszüge, Quellsprünge, Import und Drive die nötigen kontrollierten Hostfunktionen versioniert ergänzen. Keine privaten Zugangsdaten oder freien Netz- und DOM-Zugriffe an Plugins geben. Nur synthetische Testinhalte veröffentlichen.

**Status:** Für die Umsetzung konkretisiert. Noch keine Produktlieferung. **Verbindlich im selben Entwicklungsdurchgang für STROMSCRIPT V1.8 mit The Archives (I42) einplanen:** B73/I07 (hohe Priorität, Rollentasten beim Diktieren nach I und E erhalten, einschließlich der oben beschriebenen Abnahme), I29/I59 (Erweiterungen als letzter Menüpunkt) und I34/B58 (abgestimmte Schreibmaschinenklänge). B73 unabhängig vom Plugin im Diktiermodus beheben und prüfen.

## I43 – Serienfunktion und optionale Serienübersicht in Story Forge

**Am 23.12.2026 ausdrücklich als künftiger Aufgabenpunkt bestätigt, kein Implementierungsauftrag.**

- Vorhandene eigenständige Skriptprojekte bewusst einer benannten Serie und Reihenfolge zuordnen können. Keine erneute Texteingabe oder Zusammenkopieren zu einem einzigen Skript voraussetzen.
- Einzelne Folgen bleiben unabhängig bearbeitbar, mit eigener Spielzeit, Story Forge, Rollenverwaltung und Ausgaben.
- Optionale Gesamtübersicht zum Zusammenhang der Folgen und zum übergreifenden Erzählbogen. Vorgeschlagener Ort ist ein Wechsel „Projekt / Serie“ innerhalb von Story Forge für zugeordnete Projekte; konkrete Oberfläche noch nicht festgelegt.
- Möglicher Ausbau: vorhandene Szenenzeitleisten mit klaren Folgengrenzen zusammen anzeigen und zwischen Gesamt-/Einzelfolge wechseln; zusammengeführte geschätzte Laufzeit und Erzählbogen voneinander unterscheiden. Ereignischronologie ist wiederum eine andere Größe.
- Serienweite Notizen zu eröffneten Konflikten, offenen Fragen, Figurenentwicklung und einzulösenden Versprechen; vorhandene Episodenbögen bleiben eigenständig. Kein starres Gesamtschema, verpflichtende Beats oder zusätzliche manuelle Spannungswerte.
- Gesamt-Dramaturgie nicht aus addierter Laufzeit oder bloß gestrecktem Save-the-Cat-Raster als automatisch bewiesen ausgeben. Spätere bewusste externe Beratung mit George/Steven auf ausgewähltem Material ist eine Option, keine neue KI-Pflicht oder Anbindungsfreigabe.
- Stufenweiser Ausbau als Vorschlag: zunächst Projektzuordnung und gemeinsames Nachschlagen (I42), bei tatsächlichem Bedarf Serienzeitleiste und vertiefte Gesamtbetrachtung. Keine genaue Reihenfolge vor anderen offenen Punkten beschlossen.

**Status:** Auf der offenen Agenda; Umfang/Bedienung/Speicherung weiter ausarbeiten. Sammlung startet keine neue Codex-/Claude-Sitzung und keine parallele Entwicklung. Bezüge I01/I03/I08/I23/I24/I41/I42.



## I41 – Idea Lab: projektunabhängige Stoff- und Ideensammlungen

**Status: I41 vollständig Web/PWA geliefert und öffentlich nachgeprüft.** Projektunabhängige Sammlungen/Notizen, reine Textansicht, Sortieren/Verschieben/Duplizieren, wiederherstellbarer Papierkorb, lokale Ablage und eigener bestehender Drive-Bereich, bewusste Projektkopie sowie Markdown-/Textexport. [Liefernachweis](RESULT_IDEA_LAB_MODELLSTATIONEN_WEB.md); [Speichervertrag](IDEA_LAB_SYNC.md).

### Frühere Anforderungsnotizen (durch Gesamtauftrag und Lieferung ersetzt)
- Name **Idea Lab**; eigener Eintrag in der linken Navigation oberhalb „Skript“, dezent von projektbezogenen Bereichen getrennt.
- Ohne geöffnetes Skript nutzbar und unabhängig vom aktiven Projekt. Während der Ansicht die Projekttabs ausblenden; offene Projekte und bisherige Arbeitsstellen bleiben erhalten und erscheinen beim Rückwechsel wieder.
- Eine einzige fortlaufende globale Liste reicht nicht: mehrere benennbare, getrennte Sammlungen/Stränge für unterschiedliche mögliche Geschichten vorsehen. Innerhalb jedes Strangs weitere Gedanken, längere Texte und Recherche ergänzen können, ohne ein Skriptprojekt anzulegen.
- Bestätigtes Ziel: zusammenpassende Gedanken bewusst in einen bestehenden Projektideenpool übernehmen oder ein neues Projekt daraus beginnen. Keine überraschenden automatischen Änderungen an mehreren Stellen. Details von Kopie, Herkunft und Rücknahme noch abstimmen.
- Schwerpunkt Stoffentwicklung vor dem Skript, kein allgemeines Aufgaben-/Kalender-/Produktionssystem. Klassischen Schreibarbeitsbereich nicht dauerhaft mit zusätzlicher Verwaltung belasten.
- Aktuell bestätigte Grundstruktur (23.12.2026): innere linke Spalte mit benannten Sammlungen und darin benannten Notizen; daneben ausgewählte Notiz mit Titel und freiem Text. Sortieren und Umzuordnen wie unten bestätigt. Keine Pflichtkarten, Formulare oder Metadaten; beliebig tiefe Unterordnerbäume sind nicht beauftragt.
- **Drive-Speicherung ist seit 23.12.2026 ausdrücklich gewünscht:** eigener Bereich „Idea Lab“ im bestehenden gewählten STROMSCRIPT-Drive-Speicherort, unabhängig von Einzelprojekten. Zusätzlich automatisch lokal/offline speichern und später abgleichen. Vom Skript unabhängige Daten dürfen nicht beim Löschen eines Projekts verschwinden. Details des Formats und sicheren Mehrgeräteabgleichs vor Umsetzung festlegen; Empfehlung siehe unten.

**Historischer Planungsstand vor Beauftragung:** Die nachfolgenden Diskussionen führten zum gelieferten Gesamtauftrag. Der aktuelle Lieferstatus und der verbindliche Speichervertrag stehen oberhalb.



### Präzisierung vom 23.12.2026 – zunächst reine Textansicht

Der Anwender wünscht vorerst reine Textnotizen mit einer Aufteilung ähnlich einer Ordner-/Notizansicht: innerhalb des Idea Lab links Sammlungen beziehungsweise ordnerartige Zuordnung mit darin enthaltenen Notizen, rechts der ausgewählte Notiztext. Keine Board-/Canvasansicht, Kästchen, Verbindungslinien oder Bilderverwaltung in diesen ersten Umfang aufnehmen.

Vorgeschlagene einfache Ausgestaltung zur weiteren Abstimmung: aufklappbare benannte Sammlungen und eingerückte benannte Notizen, zunächst zwei Ebenen statt beliebig tiefer Ordnerbäume. Freie mehrabsätzige Notiztexte; Enter erzeugt einen Absatz innerhalb derselben Notiz, nicht automatisch eine neue Notiz wie im projektbezogenen Ideenpool. „Neue Sammlung“/„Neue Notiz“, Umbenennen und bewusste Zuordnung beziehungsweise Umhängen sollen ohne Pflichtformulare auskommen. Die Sammlung-/Notizaufteilung und schlichte Textbearbeitung wurden im weiteren Gespräch vom 23.12.2026 bestätigt; aktuelle Details siehe unten. Kein Implementierungsauftrag.


### Weitere Bedienung bestätigt, 23.12.2026

- Die bestehende linke STROMSCRIPT-Hauptnavigation samt Markenkopf soll auch im Idea Lab eingeklappt werden können. Danach nutzt Idea Lab die frei werdende Breite; die innere Sammlungs-/Notizübersicht rückt links an den Arbeitsbereich. Datei-/Hauptmenüs und ein erreichbarer Wiederöffnungszugang bleiben. Projekttabs bleiben in der globalen Ansicht ausgeblendet.
- „+ Sammlung“ legt die benannten ordnerartigen Gruppen an; darin „Neue Notiz“. Sammlungen und Notizen umbenennen können.
- Notizen per Anfassen/Ziehen innerhalb ihrer Sammlung sortieren und in andere Sammlungen verschieben; Reihenfolge der Sammlungen ebenfalls sortierbar. Texte/Identitäten dabei erhalten. Tastatur-/Touchalternative bei späterer Umsetzung berücksichtigen.
- Ziel der Projektübernahme bestätigt (23.12.2026): der vorhandene projektbezogene Gedanken-/Ideenpool in Story Forge, identisch mit dem rechten Ideenpool beim Skript. Keine zweite Plot-Point-Verwaltung einführen. Noch festzulegen: ganze Sammlung/ausgewählte Notizen, ein mehrabsätziger Eintrag je Notiz oder bewusste Aufteilung, Kopie/Herkunft/Rücknahme und neuer Projektstart. Keine feste Zeitposition oder Szenenzuordnung aus der bloßen Übernahme ableiten.



### Navigationssymbole und Reihenfolge bestätigt, 23.12.2026

- **Idea Lab steht als erster Bereich oberhalb „Skript“** in der linken Hauptnavigation. Das bildet die Arbeitsfolge von freien Stoffideen zum konkreten Skript ab; Idea Lab bleibt projektunabhängig.
- Vor den Beschriftungen der linken Navigationspunkte sind kleine, passende Symbole gewünscht, wie in der besprochenen Vorschau. Die ausgeschriebenen Bezeichnungen bleiben sichtbar; konsistente Größe und Stil, dezent und ohne zusätzliche Bedienkomplexität.
- Für **Idea Lab ein Laborsymbol statt der Glühbirne**: bevorzugter Gestaltungsvorschlag ist ein kleiner Erlenmeyerkolben als Bild für das Ausbrüten und Mischen von Ideen. Der Anwender beschreibt Reagenzglas/Kolben mit brauendem Inhalt; eine genaue Zeichnung ist noch nicht freigegeben. Keine Animation oder zusätzliche Laboroberfläche daraus ableiten.
- Für „Skript“ passt ein kleines Skript-/Dokumentsymbol; die genaue Symbolwahl der übrigen Bereiche ist noch abzustimmen. Den bestehenden STROMSCRIPT-Markenkopf erhalten.
- Die Reihenfolge legt keinen automatischen Start im Idea Lab fest. Weiterhin Planungsstand I41, kein eigenständiger Implementierungsauftrag aus dieser Präzisierung.



### Textansicht, Schriftgrößen und Sammlungsexport, 23.12.2026

**Bestätigt:**
- Innere linke Spalte für Sammlungen und zugeordnete Notizen; Sortieren und Verschieben wie oben. Im Schreibbereich steht der **Notiztitel über dem freien Text**.
- Reiner Text ohne zusätzliche Formatierungswerkzeuge für Fett, Kursiv, Zentrieren usw. Mehrere Absätze und normale Texteingabe bleiben möglich.
- „In Projekt übernehmen“ führt in den vorhandenen projektbezogenen Gedanken-/Ideenpool; Detailvertrag der Übernahme bleibt gesondert auszuarbeiten.
- Ganze **Sammlungen exportieren können**, um Texte unabhängig von einem Hörspielprojekt in anderen Schreibprogrammen weiterzuverwenden.

**Exportgestaltung zur weiteren Abstimmung:** Im Sammlungsbereich „Sammlung exportieren …“ anbieten; Empfehlung sind **Klartext (.txt)** und **Markdown (.md)**. Eine Datei mit Sammlungstitel, darin Notiztiteln und vollständigen Notiztexten in sichtbarer Reihenfolge. Absätze, Umlaute und Sonderzeichen erhalten; exportierte Kopie lässt die Sammlung unverändert. Markdown dient nur als strukturiertes Ausgabeformat und verlangt keine Formatierungswerkzeuge im Editor. Einzelnotizexport wäre optional, noch kein eigener bestätigter Umfang. Diese Textausgabe ersetzt keine vollständige Datensicherung mit IDs/Zuordnungen.

### Verbindliche Textgrößen – Bezug I08/I18, 23.12.2026

Der Anwender hat dem Vorschlag **18 / 18 / 16 px** ausdrücklich zugestimmt:
- **Story Forge, geschriebene Gedanken: 18 px** (bisher 16 px).
- **Idea Lab, eigentlicher Notiztext: 18 px**.
- **Rechter Ideenpool, geschriebener Gedankentext: 16 px** (bisher 15 px).
- Jeweils bei **100 % Oberflächenskalierung**, normales Schriftgewicht und gemeinsame Systemschrift; mit `--ui-scale` mitwachsen. Keine pauschale Vergrößerung von Titeln, Nummern, Hinweisen, Navigationspunkten oder sonstigen Verwaltungsansichten daraus ableiten. Die innere Sammlungs-/Notizliste ist nicht automatisch ebenfalls auf 18 px festgelegt.
- Bereits separat bestätigt: rechte Szenentitel 14 px / 500, rechte Rollennamen 14 px / 700, linke Hauptnavigation 16 px / normal; Castingtext-Korrektur I05 16 px mit Oberflächenskalierung erhalten.
- Planungs-/Korrekturliste, noch keine Umsetzung oder Veröffentlichung.



### Drive-Ablage, Kopieren und Löschen – Ergänzung vom 23.12.2026

**Ausdrücklich bestätigte Anforderungen:**
- Idea Lab dauerhaft über die bestehende Google-Drive-Verbindung speichern, mit eigenem Unterordner **„Idea Lab“** im bereits ausgewählten STROMSCRIPT-Speicherbereich. Der Anwender muss weder Ordner noch Dateien von Hand anlegen. Nicht an den aktiven Skripttab binden und keine öffentliche Ablage erzeugen.
- Bei Übernahme in ein Projekt bleibt die Ursprungsnotiz im Idea Lab erhalten. Es handelt sich um eine bewusste Übernahme als Kopie, nicht um Löschen oder automatische dauerhafte Textverknüpfung.
- Neben Anlegen, Umbenennen, Sortieren und Verschieben auch **Notizen kopieren/duplizieren und löschen** ermöglichen; passende Befehle im app-eigenen Rechtsklickmenü. Auch Sammlungen benötigen eine verständliche Löschmöglichkeit.
- Der Anwender interessiert sich für **direkt als Markdown gespeicherte Notiztexte**; genaue Speicheraufteilung ist noch eine Gestaltungsempfehlung, keine bereits implementierte Tatsache.

**Empfohlene konkrete Ausgestaltung für den Fachauftrag:**
- Inhalt einer Notiz als UTF-8-Markdown (.md) ablegen, Verwaltung getrennt als kleine versionierte Index-/Metadatendatei für stabile IDs, Sammlungzuordnung, Reihenfolge und Wiederherstellung. Notiztitel/Absätze bei Ausgabe erhalten, Namen sind keine Identitäten. Keine naive rein namensbasierte Synchronisierung. Das schlichte Textfeld verlangt dadurch keine Rich-Text-Bedienung.
- Bei Umsetzung den gesamten Speicher-/Synchronisierungsvertrag ausdrücklich dokumentieren und prüfen: atomare lokale Sicherung, kontogebundener Drive-Abgleich, Offlineänderungen, Teilübertragungen/Wiederanlauf, konkurrierende Geräte, Umbenennen/Verschieben und Löschstände. Geänderte Texte nicht still überschreiben; Konfliktfassungen erhalten. Nicht ungeprüft einen bereits vorhandenen Schema-/Wörterbuchabgleich für Notizen als ausreichend ausgeben.
- „Notiz duplizieren“ erzeugt eine eigenständige Notiz mit neuer ID und kopiertem Titel/Text (verständlicher Namenszusatz). Optional „Text kopieren“ als klar davon unterschiedener Zwischenablagebefehl.
- Kontextmenü einer Notiz: Umbenennen, Duplizieren, In Sammlung verschieben, In Projekt übernehmen, Löschen. Kontextmenü einer Sammlung: Neue Notiz, Umbenennen, Sammlung exportieren, Sammlung löschen. Nur ein app-eigenes Menü öffnen; dieselben Aktionen über Tastatur und einen Touch-/Mehr-Menü-Zugang erreichbar halten.
- **Löschen zunächst wiederherstellbar im Idea-Lab-Papierkorb**, mit Wiederherstellen. Bei Sammlungslöschung auf enthaltene Notizen hinweisen und Sammlung samt Inhalt gemeinsam wiederherstellbar halten. Keinen neuen Standardweg zum endgültigen Löschen/automatischen Leeren als Voraussetzung einführen.
- Löschungen und Wiederherstellungen zwischen Geräten mit abgleichen; ein älteres offline arbeitendes Gerät darf gelöschte Notizen nicht still wiederbeleben oder neuere Änderungen vernichten.
- TXT-/Markdown-Sammlungsexport bleibt eine lesbare Mitnahme; vollständige Wiederherstellung umfasst zusätzlich Sammlungszuordnung/Reihenfolge/IDs. Lokale Daten behalten, wenn Drive getrennt oder vorübergehend nicht erreichbar ist.
- Quellbefund (keine persönliche Drive-Abnahme): Die vorhandene Drive-Implementierung verwendet bereits den gewählten App-Speicherort und legt Schriftressourcen im appverwalteten Unterordner „Schriften“ ab (`web/src/drive-client.ts`, `fontFolder`). Der Idea-Lab-Ordner ist ein neu zu implementierender eigener Bereich.


## I29 / I13 / I18 – Spielanweisungsbutton und Szenenbesetzungszeile, 22.12.2026

**Neue ausdrückliche Anwenderentscheidung; ersetzt widersprechende ältere Vorgaben zur Toolbar:**
- Den separaten oberen Button „Spielanweisung im Dialog · Strg+Enter“ (Klammernsymbol links neben dem Skriptformatwähler) entfernen. Keine Reihe weiterer Elementbuttons ergänzen. Skriptformatwähler, bestehende Tab-/Enter-Steuerung und Strg+Enter-Fachfunktion erhalten. Dies ersetzt die frühere I29-Anforderung, diesen Schnellbutton zu behalten.
- Die vorhandene Wahl „Ansicht → Szenenbesetzung anzeigen“ beibehalten. Automatische Ableitung der tatsächlich sprechenden Rollen pro Szene und deren Reihenfolge nicht verändern.
- Sichtbare abgeleitete Zeile als **„CAST: NAME, NAME …“** statt „BESETZUNG: …“ ausgeben, passend zur bereitgestellten KADAITCHA-Referenz. Präfix und Namen in normalem Schriftgewicht; insbesondere CAST nicht fett. Bestehende blaue Standardfarbe und Formatfarben-Presets erhalten, keine feste Blauüberschreibung individueller Farben.
- Zwischen Szenentitel und CAST-Zeile **eine reguläre Skriptzeile Abstand** vorsehen, als Layoutabstand und nicht als zusätzlicher leerer Skriptabsatz. Sonstige Abstände nicht nebenbei ändern.
- Links- oder Rechtsbündigkeit für die vollständige CAST-Zeile wählbar machen, sinnvoll bei der bestehenden Szenenbesetzungsoption unter Ansicht. Anzeige-Schalter erhalten; kein zusätzliches Werkzeugfenster erforderlich. Rechtsbündig bedeutet gleiche Leserichtung und Namensfolge, nur Ausrichtung der gesamten Zeile am rechten Inhaltsrand. Namen nicht umkehren; Take-Nummern-/Seitenrand nicht als Textfläche verwenden.
- Wahl als Projekt-/Layouteinstellung im bestehenden Speicherweg erhalten, einschließlich Wiederöffnen. Lange Listen bei beiden Ausrichtungen sauber umbrechen, nicht abschneiden oder als lange unlesbare Einzelzeile erzwingen.
- Editor, Seitenübersicht, PDF und Druck sollen dieselbe Wahl und Layoutabstände verwenden. Titel/CAST und nachfolgender Inhalt sinnvoll paginieren; keine allein stehende CAST-Zeile. Absichtliche neue Abstandsgeometrie gezielt prüfen, übrige Skriptgeometrie/12 pt/Nummern unverändert.
- Bereitgestellter Screenshot ist private Gestaltungsreferenz (image.png, Library-ID libfile_fde3_f-f50e88d89ea48191a5d1cbe8435b9881_71c74d5df65c81919718fae4f52f8507). Nicht ungefragt ins öffentliche Repository übernehmen. Anforderungen sind hier unabhängig davon beschrieben.

**Status:** Für den nächsten passenden Auftrag bestätigt und erfasst; noch keine Umsetzung oder Veröffentlichung.


## I36 – Folgekorrektur: reine Farbmarkierung und umlaufende Fehlernavigation, 22.12.2026

**Aktuelle bestätigte Anwenderanforderung; ersetzt widersprechende frühere I36-Darstellungsvorgaben:**
- Fehler nur mit der gewählten blauen beziehungsweise orangefarbenen Textmarkerfläche zeigen. Farbwechsel wirkt sofort und einheitlich auf alle Fehlerfundstellen, auch die aktuelle. Keine dunklen Rahmen, Konturen oder seitlichen Balken. Gerätebezogene Farbwahl erhalten; keine Markierungen in Datei/PDF/Druck.
- Beim Anspringen einer Fehlerfundstelle keinen Textbereich automatisch auswählen. Die normale blaue Browser-/Editorauswahl darf die Fehlerfarbe nicht überdecken. Fundstelle sichtbar machen, sichere direkte Bearbeitung und normales manuelles Markieren erhalten.
- Den ausklappbaren langen Abschnitt „Hilfe und Tastenkürzel“ aus dem Fenster „Fehler finden“ entfernen; die Erklärung steht in der allgemeinen STROMSCRIPT-Hilfe. Inhaltsbereich endet mit Befund/Navigation Vorherige/Nächste; × und Schließen unten rechts nach I39 erhalten. Diese konkrete Korrektur betrifft das Fehlerfenster; keine pauschale Entfernung anderer Hilfen ableiten.
- Prüfung orientiert sich beim Öffnen an der bisherigen Cursorstelle: erste Fundstelle an/ab dort, bei keiner nachfolgenden zum Anfang. Nicht unabhängig vom Cursor stets beim allerersten Befund starten.
- Vorherige/Nächste umlaufend: nach letztem verbleibenden Befund zum ersten, vor erstem zum letzten. Bei einem Befund bleibt dieser erreichbar; bei null Befunden keine Schleife, Navigation deaktivieren und verständlichen Leerzustand zeigen. Kein zusätzlicher „Zum Anfang“-Knopf nötig.
- Nach Korrekturen und Undo/Redo die aktuelle Befundmenge sicher nachführen. Bestehende Projekt-/Versions-/Fokusprüfungen, Szenenfokus und direkte Korrektur erhalten.
- Umlauf und reine Anzeige gelten für „Fehler finden“. Endlicher Sammelersatz und bestehende Such-/Ersetzungslogik bleiben unverändert.
- Aktuellen Stand praktisch mit leeren Absätzen UND Mehrfachleerzeichen prüfen, Farbe mehrfach wechseln, sämtliche Fundstellen durchlaufen und Korrekturen testen. Nutzerhilfe Kapitel 14 und relevante Verhaltensverträge bei Umsetzung entsprechend nachführen.

**Quellprüfung:** tools.ts wählt bisher den Fehler mit TextSelection(from,to) aus und beendet Navigation explizit ohne Umlauf; tools.css enthält dunkle Konturen/Seitenbalken. Farbwahl selbst ruft paint() für alle Fundstellen auf. Die blaue Überlagerung durch automatische Auswahl ist eine aus dem Code begründete Erklärung, noch kein unabhängig reproduzierter Laufzeitnachweis.

**Status:** Als Folgekorrektur erfasst; noch nicht implementiert oder veröffentlicht. Keine laufende externe Sitzung automatisch benachrichtigt.


## I40 – Optionaler Szenenfokus (22.12.2026)

**Auftrag:** Kompakter Schalter direkt über der vollständigen rechten Szenenliste. Nur die Szene am bisherigen Schreibcursor einschließlich Überschrift bearbeiten; vollständige Liste zum Wechseln, Rückkehr mit erhaltenem Cursor. Gleicher Editor und Undo, stabile Szenen-ID, geschützte Randlöschung und Strg+A; dokumentbezogene Sitzung ohne Textkopie oder gespeicherte Filtereigenschaft. Strukturänderungen dürfen sicher zur Gesamtansicht zurückkehren. Rechtschreibung, Notizen, globale Fundstellen, Rollenfilter, vollständige Speicherung/Ausgaben, `hoerspieltempo/1` und PDF-Geometrie erhalten. Bezüge I15/I18/I26/I23: getrennt vom F11-Fokusmodus und offenen Typewriter-Modus. Ausschließlich rechte Kurzansicht-Lücke reduzieren; keine Forge-Umgestaltung.

**Lieferstatus:** Am 22.12.2026 vollständig Web/PWA geliefert und öffentlich nachgeprüft, Programmcommit `df3a0602896046f532573f108310f6021f535626`, [erfolgreicher Web-Lauf 51072624301](https://github.com/StromschlagProductions/Stromscript/actions/runs/51072624301). [Liefernachweis](RESULT_SZENENFOKUS_WEB.md). Die öffentliche Erstabnahme erfasste einen vorbestehenden WebKit-Schriftstartkonflikt; kausal behoben durch Abwarten ausstehender Stylesheets bei unveränderter 15-Sekunden-Grenze und unveränderten Originalschriften. Die korrigierte Fassung bestand anschließend sämtliche Pflicht- und öffentlichen Web/PWA-Prüfungen. Keine konkurrierenden Deployments.


## I39 – Fensterbedienung und Arbeitsansichten vereinheitlichen

**Aktueller ausdrücklicher Auftrag:** Gemeinsame Titelleiste, sicheres ×/Escape und normale Schließen-Fußzeile für alle erreichbaren Appfenster. Maus-/Touch-/Tastaturbewegung, Größenänderung für inhaltsreiche Fenster, sichtbare Grenzen und erhaltene Modalität/Dokumentbindung. Hilfe-Maximierung und Textgröße erhalten. Eingebettete Bereiche ohne Fensterrahmen und überflüssiges Schließen; Rollenbereich behält beim Projektwechsel Unterreiter und nutzt den äußeren Scrollbereich. Story-Forge-Geometrie unverändert. Gezielte Buttonfamilien und dezente gemeinsame Klangkategorie-Fläche. I36-Ergänzung: ausschließlich Blau/Orange für Fehler finden, sofort und gerätebezogen, ohne Ausgabe-/Dateiänderung. Bezüge I18/I19/I22/I26/I36/I38; der bisherige Katalog enthält keinen eigenständigen Fensterstandard, daher neue Kennung I39.

**Am 22.12.2026 vollständig Web/PWA veröffentlicht und öffentlich nachgeprüft:** Programm `12c65d61be61d600ba40a73397c221746986eff8`, serieller Lauf `51008508264`; Chromium/WebKit, 24 öffentliche Fensterfälle, installierte PWA und sämtliche bisherigen Pflichtprüfungen erfolgreich. [Gemeinsamer Standard](UI_FENSTER.md), [Bestand, Ausnahmen und Liefernachweis](RESULT_FENSTER_ARBEITSANSICHTEN_WEB.md). Ausschließlich Web/PWA, bestehender serieller Veröffentlichungsweg; keine Neugestaltung von Story Forge oder Intro.

## I38 – Praktische Programmhilfe (STROMSCRIPT-Hilfe)

**Auftrag vom 21.12.2026 (18:35):** vollständige, verständliche deutsche Hilfe zum tatsächlich vorhandenen Funktionsumfang unter **Hilfe → STROMSCRIPT-Hilfe**, mit den Einstiegen „Was möchte ich gerade machen?“ und „Was bedeutet diese Funktion?“, Inhaltsverzeichnis, Volltextsuche mit Alltagsbegriffen (Figur/Rolle, Notiz/Hinweis/Skriptnotiz, Soundeffekt/SFX, Schrift größer/Zoom/Skalierung, Sicherung/Backup/Wiederherstellen), direkten Kapitelsprüngen, offline, ohne externe Plattform, Anmeldung oder KI. „Über STROMSCRIPT“, Einführung und Rechtschreibhilfe bleiben unverändert. Pflegeregel in `AGENTS.md`.

**Umfang der Lieferung:** Quelltexte `docs/hilfe/*.md` (14 Kapitel, eine Quelle für Anzeige und Suche; die autorisierte Story-Forge-Hilfe aus `docs/TIMELINE_HILFE.md` wird unverändert eingebunden), nicht-modales Hilfefenster `web/src/help/` (lazy geladen, Teil des Offlinepakets), Prüfung `web/tests/program-help.spec.ts`. Der ursprüngliche Hilfeumfang behandelte Suchen/Ersetzen und „Fehler finden“ (I36) noch als geplante Wünsche; beide sind inzwischen im gemeinsamen Programm geliefert und in Kapitel 14 beschrieben ([aktueller Nachweis](RESULT_SUCHEN_ERSETZEN_FEHLER_FINDEN_WEB.md)). Nativer Fade-In-Export (I37) bleibt geplant. Bestandsaufnahme: [HILFE_BESTAND_20261221.md](HILFE_BESTAND_20261221.md).

**Status:** Am 21.12.2026 vollständig Web/PWA geliefert und öffentlich nachgeprüft. Hilfe-Commit `3262c7a`, öffentlich im gemeinsamen Programm `1a8927b99f399848a8f209f5727914c648806c96` (mit I02/I36 und deren Hilfekapitel 14), Lauf `50887465700`. [Liefernachweis](RESULT_20261221_PROGRAMMHILFE_WEB.md). Persönliche Abnahme von Texten und Darstellung offen.

**Ergänzung vom 21.12.2026 (23:06):** Hilfetext von Haus aus 120 % der bisherigen Größe; Knopf „Maximieren“/„Minimieren“ (ganzes Programmfenster bzw. zurück an die Seite); „A−“/„A+“ für die Textgröße nur der Hilfe, auf dem Gerät gemerkt. Web/PWA geliefert und im Veröffentlichungslauf `50928512556` öffentlich nachgeprüft (Commit `f099464cf263257d1c9eced20e99d0eb1dd802ea`); kein Test auf echtem iPad, persönliche Abnahme offen.

## Priorisierte Korrekturen B33 und B34 – vollständig geliefert

Überarbeitung am 21.12.2026 als Programm `facb6abb134fee0463d95d17b604fc3d31b03e20` vollständig Web/PWA geliefert und öffentlich nachgeprüft; [aktueller Liefernachweis](RESULT_20261221_FORGE_NOTIZEN_B33_B34_WEB.md). Die nachfolgenden ursprünglichen Prioritäten bleiben als Anforderungsnachweis erhalten.

**Rollennamen und vollständige Szenenüberschriften müssen als Großbuchstaben gespeichert werden, nicht nur in einzelnen Ansichten groß aussehen.** Der Anwender hat diese Korrektur am 21.12.2026 ausdrücklich vor weiteren neuen Funktionen priorisiert. B33 unten beschreibt alle betroffenen Anlage-/Import-/Vorschlagswege und den sicheren Umgang mit bestehenden Rollenidentitäten. Die frühere Erhaltung gemischter Autorenschreibweise wird für diese Namens-/Überschriftsfelder durch die aktuelle Vorgabe ersetzt. Keine pauschale Großschreibung anderer Texte.

**Ursprüngliche Folgepriorität B34:** In „Unterlagen & Berichte“ den Eintrag „Sounddesign“ entfernen. SFX, Atmo, Musik und Dialoge erhalten. Der Anwender hat diese Bereinigung ausdrücklich für den nächsten Auftrag priorisiert. Die weitergehende Prüfung aller Berichtsnamen/-inhalte bleibt eigener Aufräumbedarf, kein pauschaler Auftrag zur Entfernung weiterer Berichte.

## I35 – vollständig Web/PWA geliefert

**Am 21.12.2026 ausdrücklich bestätigt:** Start-/Über-Fenster mit Logo, Nutzerbild George/Steven, weißem Bohemian-Slogan, Segoe-Wortmarke, Version und © 2026 Stromschlag Productions. Die konsolidierte maßgebliche Fassung steht im Abschnitt I35. Frühere Hinweise auf lediglich unverbindliche Planung sind für diesen Umfang ersetzt; B33/B34 behalten ihren Vorrang.

## Aktueller Lieferstandard – 20.12.2026

**Konkrete Implementierungsaufträge vollständig bis zur veröffentlichten und öffentlich geprüften Web-App ausführen: Umsetzung → Prüfungen/Korrekturen → Integration in den aktuellen Produktbranch → Web-Veröffentlichung → öffentliche Nachprüfung. Die Freigabe dafür ist bereits erteilt; keine erneute Schlussbestätigung verlangen.** Ein Entwurfs-PR oder Vorschauangebot beendet den Auftrag nicht. Keine eigenmächtigen Verbote für Produktmerge/Deployment in Fachaufträge schreiben. Ausnahmen nur bei ausdrücklich begrenzten Analyse-/Probeaufträgen oder konkret belegten echten Blockern. Windows bleibt eingefroren.

[Verbindliche Arbeitsregeln](../AGENTS.md) · [Standard für Entwicklungsaufträge](AUFTRAGSSTANDARD.md). Dies ersetzt widersprechende ältere Lieferstopps für beauftragte Implementierungen. Keine automatische Benachrichtigung anderer Chats behaupten.

**I27 / I19 / I26 / PR #50:** Seitenübersicht und einheitliche Produktionsbereiche am 20.12.2026 öffentlich geliefert und nachgeprüft, Programm `8843a8a`. [Liefernachweis](RESULT_20261220_SEITENUEBERSICHT_WEB.md).

**I02 / PR #49 und #51:** Rechtschreibung einschließlich korrigiertem Kontextmenü und endgültigen Kürzeln **Alt+L / Strg+M** am 20.12.2026 vollständig geliefert. Aktuelles öffentlich nachgeprüftes Programm **`fea880d`**, einschließlich tatsächlich installierter Chrome-PWA. [Aktueller Liefernachweis und konkrete Grenzen](RESULT_20261220_RECHTSCHREIBUNG_MENUE.md), [historische Erstlieferung `7b2781f`](RESULT_20261220_RECHTSCHREIBUNG_WEB.md).

Stand: **15.12.2026**, auf Veröffentlichungsstand **0.6.4 DEV / 80c3bfb** abgeglichen. Der Abgleich betrifft Anforderungen und dokumentierte Statusangaben; er ist keine erneute vollständige Code- oder persönliche Funktionsabnahme.

## Aktuelle Entscheidung vom 20.12.2026 – ausschließlich Web

**Windows-App abgeschlossen und eingefroren; keine weiteren Windows-Builds oder -Releases.** Maßgeblich sind [WEB_ONLY.md](WEB_ONLY.md) und die aktualisierte [AGENTS.md](../AGENTS.md). Die über Chrome installierte App gehört zur Web-App. Ältere gemeinsame Lieferaufträge unten bleiben historische Nachweise und sind hinsichtlich Windows überholt.

Ausgangsstand für neue Fachaufträge: `feature/web-workplace-publication`, nach Teil B / I26 mit B27 und B28 (Programm `b5377f31`, Abschlussbericht `RESULT_20261220_ROLLEN_SOLO.md`). `main` ist noch kein aktueller Produktstand. Der Anwender hat am 20.12.2026 Rollen-Solo/-Mute positiv erprobt und die dunkle Titelleiste der über Chrome installierten App bestätigt. Ein neuer persönlicher Test der nativen Windows-App ist weder erfolgt noch erforderlich. Die Druckabnahme des Gelbtons bleibt offen.

Die abgestimmte Spielzeitberechnung bleibt ohne ausdrücklichen Auftrag unverändert; die lokale Ollama-Versuchsreihe bleibt pausiert. Neue Funktionen werden weiterhin einzeln beauftragt. Diese Plattformumstellung ist keine Freigabe zur Umsetzung der übrigen Katalogideen.

## Verbindlicher Einstieg für die weitere Arbeit

Diese Datei ist die maßgebliche, versionierte Sammlung der erhaltenen Funktionsideen, Beobachtungen und offenen Entscheidungen. Sie gehört zum Repository und ist auch in einem lokalen Checkout vorhanden. [Issue #6](https://github.com/StromschlagProductions/Stromscript/issues/6) ist die zugehörige Eingangsstelle und verweist auf diesen Katalog.

**Vor einer neuen Aufgabe lesen:** diesen Katalog, `AGENTS.md`, den konkreten Auftrag und die für die Aufgabe relevanten Verhaltens-/Dateiformatverträge. Bei älteren Arbeitsbranches den aktuellen Katalog auf `feature/web-workplace-publication` nachlesen, ohne lokale Arbeit zurückzusetzen oder fremde Änderungen ungeprüft zu übernehmen.

**Sammeln ist keine Implementierungsfreigabe.** Die aktuelle ausdrückliche Anweisung des Anwenders bestimmt den Arbeitsumfang. Bestehende Wünsche bei Änderungen erhalten; Widersprüche oder nicht erfüllbare Anforderungen offen benennen. Vor einer Integration prüfen, ob eine Funktion vorhanden, nur vorbereitet, ungeprüft oder noch fehlend ist. Eine bestandene technische Prüfung ersetzt keine persönliche Abnahme.

## Pflege

- Neue bestätigte Wünsche und Beobachtungen mit stabiler Kennung hier ergänzen, sobald sie übernommen werden. Bestehende Kennungen nicht neu vergeben.
- **Präzisierung des Anwenders vom 20.12.2026 (Design-Chat):** Sobald eine Änderung im Fachchat inhaltlich fertig abgestimmt ist, trägt der betreffende Chat sie ohne zusätzliche Erinnerung hier ein, einschließlich exakter Bezeichnungen, bestätigtem Verhalten, offenen Entscheidungen und Status. Nicht nur im Chat „vorgemerkt“ lassen und nicht bis zum späteren Codex-Auftrag warten. Der Eintrag selbst startet keine Implementierung.
- Erledigungen mit Version, Commit oder Prüfnachweis kennzeichnen; Details und Quellen nicht stillschweigend entfernen.
- Bei Übergaben die relevanten Kennungen und offenen Entscheidungen nennen.
- Dieser begleitende Planungs-/Abnahmechat pflegt Anforderungen und formuliert Aufträge. Programmänderungen führt der ausdrücklich beauftragte Entwickler aus. Keine eigene parallele Implementierung aus einer hier geäußerten Dringlichkeit ableiten; bei einer ausdrücklich gewünschten Änderung dieser Zuständigkeit neu abstimmen.
- Im Abschlussbericht angeben, welche Katalogpunkte berührt wurden und ob dieser Katalog aktualisiert wurde.
- Issue #6 als Eingang/Verweis erhalten. Es gibt keine zweite unabhängig gepflegte Vollfassung des Katalogs.
- Private Skripte oder Screenshots nicht ungefragt öffentlich übernehmen.
- Der Anwender muss sich weder eine Issue-Nummer merken noch den Katalog für jeden neuen Entwickler erneut kopieren.
- Bereits laufende Sitzungen sehen Änderungen nicht automatisch; dort muss der neue Stand einmal eingelesen werden.

Die Sammlung wurde aus dem verfügbaren Gesprächsverlauf, früheren Gesprächstreffern und den unten genannten Projektunterlagen rekonstruiert. Sie ist keine Zusicherung, dass sämtliche jemals geführten Gespräche vollständig zugänglich waren. Historische Dokumente und Berichte bleiben erhalten.

## Aktueller Umsetzungs- und Lieferauftrag vom 17.12.2026 – drei Codex-Sitzungen

Der Anwender beauftragt jetzt ausdrücklich die parallele Umsetzung der gesammelten Korrekturen durch die drei vorhandenen Sitzungen mit anschließend tatsächlich veröffentlichter gemeinsamer Lieferung. Die verbindliche ausführbare Fassung und überprüften Ausgangsstände stehen in [AUFTRAG_20261217_GEMEINSAM.md](AUFTRAG_20261217_GEMEINSAM.md).

- [Haupt-Codex](AUFTRAG_20261217_HAUPTCODEX.md): separaten GDI-Weg aus dem aktuellen Desktopprodukt entfernen, normale gemeinsame Browserdarstellung mit originalen 12 pt und stabiler Schärfe liefern, neueste Funktionen/Menüs erhalten, A/B integrieren und das gemeinsame Paket tatsächlich ausliefern.
- [Codex A](AUFTRAG_20261217_CODEX_A.md): B21-Importnormalisierung, sichere Rollenidentitäten, Fortsetzungsrollen in Bildschirm/PDF sowie gezielt reproduzierbare Importfarben-/Besetzungsdoppelungen korrigieren. Für diese Runde keine weitere Spielzeitforschung; bisherige Prognose bleibt Standard.
- [Codex B](AUFTRAG_20261217_CODEX_B.md): B20-Zoomanker, B22/I08-Wortumbruch und vollständige Modellbeschriftung. Eigene bisherige Menüarbeit erhalten; erreichbares Original-Avatarmaterial für spätere dezente Assistenzdarstellung berücksichtigen.
- Drei abgegrenzte Implementierungszweige, eine gemeinsame Schlussqualifikation und Veröffentlichung durch den Haupt-Codex. Ziel: ein aktueller portabler Windows-DEV-Download mit STROMSCRIPT.exe ohne Installer und die entsprechende Webfassung über die bestehenden Wege. Frühere auf einzelne Prüfaufträge begrenzte Release-/Webverbote sind für diese ausdrücklich beauftragte Lieferung überholt. Kein unaufgeforderter Wechsel von Hosting/Konten, keine pauschale main-Historienbereinigung.
- Geprüfter neuer Ausgangspunkt release/story-room-menu, 56cadbc65f53a4fb54d39c06a7f71683540a6dc7, führt #25 und den bisherigen öffentlichen Papierfix mit #23 zusammen. Vor Beginn neuere Heads, laufende Veröffentlichungen und Programmdiffs abgleichen. Nur gezielt den GDI-Zusatzweg zurückbauen, keinen aktuellen Funktionsstand ersetzen.
- Diese Dokumentationslieferung startet keine externen Sitzungen automatisch und enthält selbst keinen Produktcode. Die drei vollständigen Einzelaufträge sind in den jeweiligen Sitzungen einzulesen. Keine neue parallele Renderer-Implementierung durch diesen Planungs-Chat.
- Ollama/GEORGE/STEVEN bleiben der nächste praktische Anschluss nach dieser Korrekturrunde. Kein neuer KI-Prototyp oder Modellmarktvergleich als Voraussetzung der jetzt verlangten brauchbaren Version.

## Bestätigte Präzisierungen vom 16.12.2026: Marke und Übergabe

Diese aktuellen ausdrücklichen Angaben ersetzen widersprechende ältere I19-/I22-Beschreibungen, insbesondere zusätzliche Projektnamen im linken Markenkopf und gemischte Schreibweisen:

- Der sichtbare Markenname lautet ausschließlich **STROMSCRIPT** in Großbuchstaben, in der bereits vereinbarten Markenschrift. Links oben ein größerer weißer Stromschlag-Audio-Logokopf, darunter STROMSCRIPT; kein Projekt-/Skripttitel, Projektbild, Datum, Uhrzeit, Haus-Symbol oder Share-Button. Das Branding rechts entfällt vollständig, auch bei geschlossener Navigation. Navigationseinträge beginnen unter dem Markenkopf auf Höhe des eigentlichen Skriptbereichs unter den Dokumenttabs.
- Die private Celtx-Aufnahme wurde tatsächlich angesehen: ungefähr eine halbe Sekunde kontinuierliche Bewegung mit sanftem Anlaufen/Abbremsen. Der linke Rand der rechten Menü-/Werkzeug-/Tab-/Arbeitsbereiche bewegt sich gemeinsam; das Blatt bleibt unverändert groß und im veränderten Arbeitsbereich zentriert. Deshalb ist der horizontale Blattweg nicht mit dem Weg der Menüleiste gleichzusetzen. Keine Behauptung, die private Aufnahme sei automatisch für andere Entwickler erreichbar.
- Das ausdrücklich zur App-Verwendung bereitgestellte Originalbildzeichen ist als unveränderte Datei `assets/StromschlagAudioLogo.webp` auf Branch `assets/i19-original-logo`, Commit `0c6a4db67e4c7ea0423b8927f0e44d1a06afddfd`, für den Empfänger zugänglich; [PR #14](https://github.com/StromschlagProductions/Stromscript/pull/14) zielt auf den Arbeitszweig von PR #13. 780×772 Pixel, 90.510 Bytes, schwarze RGB-Kanäle mit Alpha 0–255; SHA-256 `108a924638ff471072ca76257aea668330036c1b706ff686a768b7703fd8dc2e`. Weißdarstellung ausschließlich am Markenbild erlaubt, z. B. per Farbfilter; keine Neuzeichnung oder Verzerrung. Das Bereitstellen ist noch keine Integration oder gestalterische Abnahme.
- Der Drei-Punkte-Dialog `toolbar-more` soll nach vollständiger Zuordnung seiner Befehle zu regulären Menüs/Arbeitsbereichen entfallen. Häufige Schreibbefehle bleiben direkt, alle Befehle auch im schmalen Fenster erreichbar. Keine Funktion beim Aufräumen verlieren.
- Der Anwender verlangt die feste Einbindung der originalen Bohemian Typewriter ohne manuelles Nachladen, einschließlich PDF und Neustart. Das bisherige freiwillige lokale Laden erfüllt diese neue Anforderung nicht. Originaldatei und Verteilungsgrundlage sind noch nicht nachgewiesen; keine Ersatzschrift einsetzen oder lokale Fontdateien ungeprüft veröffentlichen. Die vereinbarte Courier Prime 12 pt für den Skripttext wird dadurch nicht geändert.
- B17: Originalschrift, echte 12 pt, vollständiges Schriftbild wie Fade In; keine künstliche Verdickung, Kontur, Schatten, Ersatzschrift, Stauchung oder kaschierende Größenänderung. Der Anwender beurteilt die Qt-/GDI-Probe vorläufig als optisch passend, aber Start und Bedienung als sehr langsam. Das ist keine Abnahme der alten Qt-App als Ersatz und kein Nachweis der Übertragbarkeit in Tauri/Browser. Claudes Zoom-/ClearType-Kandidat bleibt ein Teilbefund; Buchstabenhöhe und vollständige Integration sind separat offen. Native Schriftausgabe importierter EXE-Funktionen nicht als eindeutig bewiesen ausgeben.
- Arbeitsteilung: Der konkret beauftragte Codex führt die Navigation auf aktuellem gemeinsamen Stand fort; Claude untersucht den Schriftweg separat. Der Anwender verlangt wieder einen nutzbaren aktuellen Browserzugang. Dies als Lieferziel berücksichtigen; eine native Windows-Schriftprobe ist kein automatischer Blocker für sämtliche Web-Arbeit. Ein öffentliches Web-Update ist durch diese Dokumentation nicht erfolgt.

Die organisatorischen Übergaberegeln stehen in `AGENTS.md`. Sie erzeugen keine Garantie automatischer Einhaltung und starten keine externe Sitzung. Bestätigte Aufträge müssen in den betreffenden Sitzungen tatsächlich eingelesen werden.

## Aktuelle B17-Entscheidung vom 17.12.2026 – gemeinsame Browserdarstellung

Diese ausdrückliche Anwenderentscheidung ersetzt das bisherige Ziel, die konkrete Fade-In-Bildschirmrasterung mit einem separaten Qt-/GDI-Schriftweg zu erzwingen. Historische B17-Berichte und Messungen bleiben Nachweise ihres damaligen Stands.

Der Anwender beurteilt die aktuelle öffentliche Webdarstellung von STROMSCRIPT inzwischen bei 125 und 150 Prozent positiv. Fade In wirkt je Dokument, Monitor und Zoom unterschiedlich. Zwei nebeneinander angezeigte PDF-Exporte wirken hinsichtlich des normalen Dialogschriftbilds sehr ähnlich. Eine Überlagerung des bereitgestellten Screenshots zeigt im ausgewählten Absatz dieselben fünf Zeilenumbrüche und weitgehend gleiche Breiten ohne Größenanpassung. Dies ist ein Screenshotbefund, keine vollständige Prüfung der Original-PDF-Dateien oder des Drucks. Tatsächliche 12 pt bleiben unverändert. Sichtbare Pixelhöhe ist keine Punktgröße.

**Neues Ziel für den nächsten Haupt-Codex-Auftrag.** Web und Windows-Tauri verwenden denselben gemeinsamen Editor mit demselben Browser-Schrift- und Layoutweg. Die positiv beurteilte öffentliche Webdarstellung dient als Ausgangspunkt. Originale Courier Prime mit echten 12 pt erhalten. Die Desktopanzeige mit Windows WebView2 an diese Webdarstellung angleichen und den gesamten separaten GDI-Zeichendienst aus produktivem Start, Übertragung, Textebene, Eingabesicherung, Fehleranzeigen und Paketabhängigkeiten entfernen. GDI-/WebView2-Pufferexperimente nicht als neue Voraussetzung für die Ausgabe erhalten. Plattformbedingte Restunterschiede müssen unter gleichen Bedingungen konkret gemessen werden. Eine hundertprozentig gleiche Rasterung beliebiger Browser-/WebView2-Versionen und Monitore ist dadurch nicht bereits bewiesen.

**Aktuellen Funktionsstand erhalten.** Kein kompletter Rücksprung auf eine alte EXE oder einen alten Branch. Gemeinsamen Stand aus PR #23 einschließlich Story Room und optionalem Spielzeitvergleich erhalten. Die neueste Menüarbeit von Codex B ist ausdrücklich zu erhalten. Derzeit im Repository sichtbar ist PR #25, feature/menu-cleanup, Berichtsstand 65ba86d mit Programm 3a938c6. Vor Umsetzung erneut alle Branchstände und offene Änderungen prüfen. Papierkorrektur aus PR #24 sowie Datei-/Drive-/Exportwege und Dokumentinhalte erhalten. Nur die GDI-spezifische Darstellung rückbauen.

**Erneut bestätigt nach Lieferung 69899dd, 17.12.2026.** Ausschließlich den separaten GDI-Schriftversuch zurückbauen; alle übrigen aktuellen Funktionen, Menüänderungen, Datei-/Drive-Wege und Projektinhalte erhalten und darauf weiter verbessern. Kein pauschales Zurücksetzen auf einen alten Programmstand. Die neue private Windows-Aufnahme zeigt im geladenen CALVARIA-Projekt die geschützte Fehleransicht mit dem konkreten Wortlaut: „Error: Die gewählte Originalschrift ist im Zeichendienst nicht verfügbar.“ Das ist ein Befund aus dem gescheiterten GDI-Pfad, keine bereits bewiesene Ursache des fehlenden Fontzugriffs und kein Anlass für einen weiteren GDI-Reparaturauftrag. Nicht ohne Nachweis auf unvollständiges Entpacken, eine fehlende Windows-Fontinstallation oder die Projektdatei zurückführen. Das Bild wurde nicht öffentlich übernommen.

PR #27 liefert Programm 69899dd mit unverändertem GDI-Dienst. Lauf 50127145689 hat erfolgreiche Windows-Prüfschritte, bildet aber die inzwischen beschlossene gemeinsame Browserdarstellung noch nicht ab; der konkrete Anwenderausfall wurde damit nicht behoben nachgewiesen. Die nächste reguläre Testlieferung soll die beschlossene Umstellung samt erhaltenem Gesamtstand enthalten. B20, B21 und B22 sowie die reguläre Formatierung von Fortsetzungsrollen gehören zum nächsten gebündelten Auftrag. Diese Katalogpflege startet keine weitere parallele Programmierung in diesem Planungs-Chat und benachrichtigt andere Sitzungen nicht automatisch.

**Ausgabe und konkrete Korrekturen.** Bildschirm, PDF und Druck sollen dieselben originalen Fonts, tatsächlichen Größen, Schnitte, Einrückungen, Zeilen-/Absatzabstände, Umbrüche, Seitenzahlen und Take-Positionen verwenden. Exportierte echte PDFs unabhängig lesen und mit derselben Dokumentfassung im Web und Desktop vergleichen. Günstige Bildschirmrasterung allein ist keine Ausgabeabnahme. B20 (sichtbare Textstelle beim Zoomwechsel erhalten) im nächsten Run berücksichtigen. Fortsetzungsrollen nach Seitenwechsel erhalten die reguläre Rollenformatierung. Der fachliche Ansatz aus PR #28 kann ohne dessen GDI-Branchvorgeschichte übernommen werden. PR #28 ist nicht freigegeben, seine neuen Browserfälle liefen bislang in ein Timeout, unter anderem weil der Prüfaufbau das nur als Altbestand verfügbare Hybridprofil über die normale Auswahl aufrufen wollte. Keine grünen Gesamtnachweise behaupten. Zusätzliche Besetzungszeilen und verlorene Importfarben separat an der tatsächlichen Datei abgleichen, keine privaten Skripte oder Bilder öffentlich ablegen.

**Lieferung.** Eine eindeutig bezeichnete aktuelle portable Windows-ZIP, vollständig entpackbar und startbar. Kein Installer. GDI-Helfer-/Qt-Abhängigkeiten entfallen durch den Rückbau, soweit sie ausschließlich diesem Dienst dienen. Keine pauschale Ein-Datei-Garantie vor Paketprüfung. Vor Auslieferung normales Öffnen und sichtbare Schrift, Schreiben/Löschen, Zoomanker und echte PDF-Ausgabe mit synthetischen Daten nachweisen. Der Anwender muss keine weiteren blinden GDI-Versuche durchführen. Eine öffentliche Webänderung oder ein main-Produktmerge ist durch diese Planungsentscheidung nicht erfolgt.

Diese Ergänzung dokumentiert die Richtung und den nächsten Auftrag. Sie enthält selbst keine Programmänderung. Die laufende Bearbeitung liegt wieder beim Haupt-Codex, damit keine unklare parallele Umstellung entsteht.

## Welche Vorgaben gelten heute?

1. Aktuelle ausdrückliche Anwenderentscheidungen haben Vorrang. Danach gelten die aktuellen Verhaltens-/Dateiformatverträge und die belegten Änderungen der neuesten Version.
2. Historische Aufträge und Berichte dienen als Quellen. Ihre alten Zeitpläne, Versionsfreigaben, Formulierungen und technischen Lösungsversuche sind **keine erneut auszuführenden Aufträge**.
3. Der Eintrag „vorhanden“ beschreibt einen dokumentierten Funktionsstand, keine Zusicherung der Fehlerfreiheit. Offene Abnahme und gemeldete Fehler bleiben separat sichtbar.
4. Eine vorbereitete Branch-Implementierung ist weder in die Anwendung integriert noch automatisch persönlich abgenommen.
5. Als Vorschlag oder Prüfidee gekennzeichnete Ausgestaltungen sind keine bestätigten Produktentscheidungen.

### Ersetzte Vorgaben – nicht wieder einführen

| Thema | Aktuell maßgeblich | Überholter Stand |
| --- | --- | --- |
| I02 Wörterbücher | Ein persönliches projektübergreifendes Wörterbuch, separat vom Skript; Web-Auftrag 20.12.2026. | Projekt-/Serienwörterbuchauswahl für diesen Umfang; Browserprüfung als vollständige eigene Prüfung ausgeben. |
| Story-Room-Zeitgrafik | Ein beschriftetes proportionales Band in verfügbarer Breite; einheitliche lesbare Schrift, senkrechte Titel nur bei Platzmangel. Exakter Endwert, bei überschrittenem Ziel ganzes Material mit Zielmarke. | Inneres horizontales Scrollen, starre 14 px und aufgerundetes Achsenende. |
| Skriptzoom | Dropdown 50/75/100/125/150/200 %, Standard 150 %, pro Gerät; UI-Skalierung getrennt. | Freies Skript-Prozentfeld, Plus/Minus, Spin-Pfeile und beliebige Zwischenwerte. |
| Szenenbesetzung | Optional, linksbündig, blau, ohne Rahmen unter dem Szenenkopf. | Rechtsbündige Besetzung, verkleinerte Schrift oder gerahmter „Besetzungskasten“. |
| KADAITCHA-Schrift | Courier Prime 12 pt bleibt erhalten; feste Einbindung der originalen Bohemian Typewriter zusätzlich verlangt, Originaldatei/Verteilungsgrundlage und Umsetzung noch offen (Nachtrag 16.12.). | Manuelles Nachladen als endgültige Erfüllung; Profil ohne Bohemian zum Schreiben/PDF sperren; ungeprüfte Fontverteilung. |
| Szenenbeginn | Projektweite neue Seite optional, zunächst aus; zusätzliche Einstellung je Szene. | Jede neue KADAITCHA-Szene zwingend auf einer neuen Seite. |
| Takes | Nicht leere Rolle erhält sofort eine abgeleitete Take-Nummer; weitere zugehörige Dialogabsätze erzeugen keinen zusätzlichen Take. | Erst nach vorhandenem Dialog eine Take-Nummer vergeben. |
| Speichern | Direktes Speichern am gewählten Hauptziel; Drive bevorzugt, lokale Alternative; Öffnen und letzte Projekte mit Ziel. | Erst in einem Verwaltungsdialog „nach Drive übernehmen“ müssen. |
| Sichtbare Drive-Ablage | Lesbare aktuelle Projektdateien im gewählten Projekte-Ordner, interne Identitäten nicht im Dateinamen; ältere Fassungen getrennt zugänglich. | UUID-Projektordner und kryptische Pflicht-Unterordner als normaler Arbeitsablauf. |
| Rendering und Geschwindigkeit | Aktuelle, gemessene Lösung und gemeinsame unveränderte Leistungsgrenzen erhalten. | Verworfenes Rendering allein aufgrund alter Architekturtexte wiederherstellen. |
| Architektur | Seit 20.12.2026 ausschließlich Web/PWA; Windows/Qt/Tauri am letzten Release eingefroren. Siehe WEB_ONLY.md. | Gemeinsame Web-/Windows-Lieferpflicht, Qt-Rückfallversion weiterpflegen, Tauri weiterentwickeln oder Windows als Web-Freigabeschritt bauen. |
| Roadmap-Reihenfolge | Nächsten Auftrag ausdrücklich wählen. | Historische Versionsnummern als verbindliche Lieferreihenfolge ausführen. |

Quellen für diese Ersetzungen: aktuelle Ergänzungen in [EDITOR_BEHAVIOR.md](EDITOR_BEHAVIOR.md), [DESIGN.md](DESIGN.md), [AUFTRAG_06.md](AUFTRAG_06.md) sowie Berichte [0.6](ERGEBNIS_06.md), [0.6.3](ERGEBNIS_063.md) und [0.6.4](ERGEBNIS_064.md). Alte Abschnitte dieser Dokumente bleiben Entwicklungshistorie.

## Bestätigte Architekturentscheidung vom 15.12.2026

Der Anwender hat sich nach praktischer Sichtprüfung für die gemeinsame Web-Grundlage mit Tauri als Desktop-Hülle entschieden. Ziel ist **ein gemeinsamer Editor und eine gemeinsame Bedienoberfläche**, die als Browseranwendung und als Windows-Anwendung ausgeliefert werden.

- Editor, Formatierung, Pagination, Rollen/Casting/Berichte, Navigationsoberfläche und künftige Laufzeitanzeigen im gemeinsamen Web-Code entwickeln.
- Tauri ergänzt gezielte Plattformdienste: echte lokale Dateien/Sicherungen, Desktop-Google-Anmeldung über den Systembrowser und später lokale Hilfsprogramme/Ollama. Diese Anbindungen rechtfertigen keinen zweiten Editor.
- Browser-spezifische Dienste (z. B. Browserablage und Web-Google-Anmeldung) bleiben Adapter derselben Anwendung.
- Die bisherige Qt-Anwendung als Rückfallversion erhalten. Keine neuen Produktfunktionen parallel in Qt nachbauen; notwendige kritische Bestandspflege getrennt beauftragen.
- PR #7 ist zum Entscheidungszeitpunkt noch offen und nicht integriert. Die Entscheidung ist eine Freigabe der Entwicklungsrichtung, keine Behauptung, dass Integration, Drive oder produktionsreife Desktop-Auslieferung bereits fertig seien.
- Der nächste konkrete Entwicklerauftrag soll die vorhandene Tauri-Arbeit kontrolliert in die gemeinsame Entwicklung überführen und die noch fehlenden Desktop-Anbindungen gezielt schließen. Vor regulärer Auslieferung insbesondere Datei-/Startverhalten, Plattform-Sicherheitseinstellungen und die jeweiligen realen Plattformgrenzen berücksichtigen.
- GEORGE/STEVEN bleiben optionale lokale Dienste. Ihre Oberfläche und der Skriptbezug können im gemeinsamen Frontend liegen; die Desktop-Anbindung startet/erreicht die lokalen Komponenten. Keine Pflichtinstallation für normales Schreiben.
- Die in B07/B09–B12 und I19/I20 festgehaltenen Bedienungswünsche bleiben erhalten. Keine eigenständige parallele Umsetzung aus diesem Planungs-/Abnahmechat starten.

## Aktueller Rahmen

- Veröffentlichung 0.6.4 DEV: [Abschlussbericht](https://github.com/StromschlagProductions/Stromscript/blob/main/docs/ERGEBNIS_064.md). Persönliche Abnahme offen; automatisierte Prüfungen ersetzen sie nicht.
- Claude hat laut übergebenem Abschlussbericht den Tauri-Prototyp auf Branch `prototype/tauri-desktop` in [PR #7](https://github.com/StromschlagProductions/Stromscript/pull/7), Abschlusscommit `bdbef55`, zur persönlichen Prüfung übergeben. Die erste Schriftbewertung wurde zunächst relativiert; der neuere Bericht zu cursorabhängiger Tauri-Unschärfe öffnet B08 wieder. Technische Runner-Prüfungen sind keine vollständige persönliche Windows-Abnahme. Eigener Branch und getrenntes Arbeitsverzeichnis, Windows-Testpaket, Langskriptmessung, sichere lokale Dateien/Sicherungen, Druck-/PDF-Vergleich. Kein Merge oder Release aus diesem Auftrag. Die gemeinsame Web-/Tauri-Grundlage ist inzwischen als Entwicklungsrichtung bestätigt; Qt bleibt bis zur einsatzfähigen Umstellung als Rückfallversion erhalten.
- [Fountain-/Rollen-Korrektur PR #2](https://github.com/StromschlagProductions/Stromscript/pull/2): separat prüfen und integrieren; nicht als Bestandteil von 0.6.4 behandeln.
- [Bisheriger Drive-Auftrag #1](https://github.com/StromschlagProductions/Stromscript/issues/1) bleibt als Quelle erhalten.

## Beobachtungen und Abnahme

| Kennung | Punkt | Stand |
| --- | --- | --- |
| B01 | Desktop-Seite bei gleicher Zoomangabe etwas schmaler als Web/Fade In; Darstellungsmaßstab und Dokumentgeometrie getrennt vergleichen, identische Datei verwenden. | Vor 0.6.4 beobachtet; laut Bericht nicht Gegenstand der Korrektur. |
| B02 | Position der Take-Nummern im Vergleich zu Fade In prüfen. Gewünschte genaue Position noch festlegen. | Beobachtung aus Screenshotvergleich; kein festgelegter Millimeterwert. |
| B03 | Zoom-Dropdown, kompakte Kopfzeile, Menüschließen und Szenenzeiten einschließlich Leerzeichen und Vorschlagsbreite praktisch prüfen. | Laut Bericht in 0.6.4 umgesetzt; persönliche Prüfung offen. |
| B04 | Flüssige Eingabe und stabile Schreibstelle im langen Originalprojekt, einschließlich Undo/Redo und Speichern, praktisch bestätigen. | Erste positive Rückmeldung zu 0.6.3; umfassende persönliche Abnahme offen. |
| B05 | Drive: bestehendes Projekt öffnen, ändern, wiederholt speichern, erneut öffnen; später Konkurrenz zweier Geräte prüfen. | Erfolgreiche einzelne Speichervorgänge berichtet; vollständige Abnahme offen. |
| B06 | Gleichnamige, bewusst neu importierte andere Projektfassung: verständlicher Weg über „Speichern unter“. | Die gemeldete Namenskollision wurde vom Anwender als in diesem Fall korrekt bestätigt; kein pauschal offener Speicherfehler. |
| B07 | Web-Rechtsklickmenü schneidet Untermenüs ab und zeigt Scrollbalken. | Konkreter Nutzerbefund, offen; Details unten. |
| B08 | Wechselnde Textschärfe: Windows klickabhängig, zusätzlich kurz leichte Web-Unschärfe beim Tabwechsel gemeldet. | Audit #33/K1 reproduziert den Windows-Mechanismus an der ausgelieferten EXE; native Compositing-Ausnahme und verbindliche Schärfeabnahme in b0d322cc am 18.12.2026 ausgeliefert, bei 125/150 % und drei Windows-Skalierungen geprüft. Web-Befund bleibt nicht gleichartig reproduziert. |
| B09 | Beim Wechsel zwischen Dokumentreitern wird das weiße Papier kurz grau und danach wieder weiß. | In Web und Tauri vom Anwender gemeldet; Qt laut Vergleich nicht betroffen. |
| B10 | Alle Dokumente schließen können; kein automatisch erzwungenes „Unbenannt“-Skript. | Konkreter Nutzerwunsch; Umsetzung noch nicht erfolgt. |
| B11 | Ansichtswechsel zwischen Seiten und fortlaufender Darstellung mit konstanter Schaltflächenbreite. | Fester Icon-Button wie in der bisherigen Desktop-App gewünscht; Beschriftung prüfen. |
| B12 | Spielanweisung mitten in einem laufenden Dialog schnell einfügen und beim selben Sprecher weiterschreiben. | Konkreter Bedienwunsch; direktes Tastenkürzel vorgeschlagen, noch nicht implementiert. |
| B13 | Letzte Projekte direkt als senkrechtes Untermenü unter Datei statt zentralem Auswahldialog. | Neuer bestätigter Bedienwunsch vom 16.12.2026; Umsetzung offen. |
| B14 | Tab im leeren Dialog nach einer Rolle führt zur Sprechanweisung; nach geschriebenem Dialog bleibt Tab → SFX. | Bestätigter Bedienwunsch vom 16.12.2026; Umsetzung offen. |
| B15 | Ein gemeinsames Projekt zu Hause/Arbeit: normales Speichern mit lokaler Sicherung und automatischem Drive-Abgleich. | Manuelle Umwandlung/Übernahme/Upload als Normalablauf abgelehnt; gemeinsame Projektöffnung und kompakte Liste, Umsetzung offen. |
| B16 | Exportname aus Projektname; im gewählten Ordner ausschließlich bewusst gespeicherte Projekt-/Exportdateien. | Keine zusätzlichen sichtbaren oder versteckten Begleitdateien oder automatischen Sicherungsordner; sicherer Bestandsschutz intern, Korrektur offen. |
| B17 | Gemeinsamer Browsereditor in Web/Windows, originale Courier Prime 12 pt und übereinstimmende PDF-Geometrie. | In b995f90f ohne GDI ausgeliefert; unabhängige PDF-Prüfung bestanden. Audit K1 in b0d322cc durch begrenzte native Compositing-Ausnahme korrigiert; originale Fonts/12 pt, PDF-Maße und Schreibgrenzen geprüft. Keine GDI-Rückkehr. |
| B18 | KADAITCHA Compact: vorne/links stehende Take-Ziffern fett, einschließlich PDF. | In PR #20 mit nativer Schriftausgabe integriert. Bildschirm-/PDF-Nachweise im Integrationsbericht. |
| B20 | Beim Skriptzoomwechsel bleibt die gerade sichtbare Textstelle an derselben Bildschirmposition; kein Sprung um mehrere Seiten. | Mit PR #30 in b995f90f integriert; gezielte Prüfung bestanden. Korrigierte tatsächliche Scroll-/Klickansteuerung aus PR #32 erhalten, B08 davon getrennt. |
| B21 | Importierte Rollennamen und vollständige Szenenüberschriften einschließlich Zeitangabe formgerecht in Großbuchstaben normalisieren. | Mit PR #29 ausgeliefert, aber Audit #33 reproduziert stille UUID-Umhängung bei Namenskollision (K2) und wiederholte Umschrift späterer Autorentexte beim Öffnen (K3). Beides in b0d322cc repariert und mit echten Datei-/Neustart-/Sprecher-PDF-Fällen gemeinsam ausgeliefert. Historisch falsche UUIDs werden nicht geraten; unmarkierte Altimporte bleiben dokumentiert begrenzt. |
| B22 | Erzählmodell-Phasentitel an Wortgrenzen umbrechen; keine einzelnen abgetrennten Buchstaben. | Mit PR #30 in b995f90f integriert und breit/schmal einschließlich Offline geprüft; vollständige zentrierte Beschriftungen bei 14 px erhalten. |
| B23 | Klick im rechten Szenennavigator zeigt die gewählte Szenenüberschrift zuverlässig oben im sichtbaren Skriptbereich statt wechselnd am unteren Rand. | Im Auftrag vom 18.12.2026 auf feature/scene-navigation-controls / PR #38 implementiert: explizite obere Ausrichtung mit gemeinsamem Zoomanker. Vollständig in 94ec5eb0 / PR #39 integriert, gemeinsam qualifiziert und am 18.12.2026 als Web-/portable Windowsfassung veröffentlicht; siehe RESULT_20261218_NAVIGATION_GESAMT.md. |
| B24 | Rechte Szenenleiste über einen kleinen grünen Pfeil sanft ein-/ausklappen und zuletzt eingestellte Breite wiederherstellen; manuelles Ziehen erhalten. | Im Auftrag vom 18.12.2026 auf feature/scene-navigation-controls / PR #38 implementiert: unabhängige Wunschbreite, reversibles Einklappen und gemeinsame F6-/Menübedienung. Vollständig in 94ec5eb0 / PR #39 integriert, gemeinsam qualifiziert und veröffentlicht; siehe RESULT_20261218_NAVIGATION_GESAMT.md. |
| B25 | Dokumenttabs behalten denselben flachen Hintergrund wie inaktiv; aktiver Titel fett/goldbeige, zugehöriges X in derselben vorhandenen Akzentfarbe. | Ausdrücklicher Anwenderwunsch mit zwei privaten Referenzbildern vom 18.12.2026; mit PR #34 integriert und in b0d322cc gemeinsam qualifiziert/veröffentlicht; aktiver Titel/X gleichfarbig, Hintergrundschließen ohne Aktivierung. |
| B26 | Oberflächen-Grundgrößen relativ zu 100 %: Textmenüleiste ~85 %, Statusbereich und Statuswähler ~90 %, Ideenpool-Gedanken und Zeitleistenhilfe ~110 % (Hilfe an Oberflächenskalierung gebunden), Balkenbeschriftung ~90 %; Statuswähler „Anzeige“ → „Infos“; beide Leistenpfeile dauerhaft grün und kräftiger. | Auftrag vom 19.12.2026 auf `release/ui-runtime-20261219` umgesetzt, Größen vorher/nachher in `docs/RESULT_20261219_UI_SPIELZEIT.md`; gemeinsame Web-/portable Windows-Veröffentlichung 7af744ff nach technischer Schlussqualifikation50485041009 abgeschlossen, siehe `docs/RESULT_PR46_TECHNICAL_CLOSEOUT.md`. Persönliche gestalterische Freigabe bleibt getrennt offen. |
| B27 | Sprecher-PDF: Die Hervorhebung der gewählten Rolle ist als **fette Schrift** umgesetzt (`web/src/output.ts`, `boldRole`) statt als Textmarker. Fett fällt neben fetten Überschriften und Take-Nummern kaum auf. Gewünscht: Schrift unverändert, ganzer Take sanft gelb hinterlegt. | Vom Hauptanwender am 19.12.2026 gemeldet; Korrektur als Teil A im Abschnitt „Rollen-PDFs und Rollen-Solo“ unten bestätigt. Am 19.12.2026 umgesetzt (`web/src/output.ts`); auf Wunsch des Hauptanwenders vom 19.12.2026 (21:58) kräftiges Neon-Textmarker-Gelb `#FFF700` statt des zunächst sanften `#FFF3A6`, Gemeinsam veröffentlicht als Web und Windows `v0.6.4-DEV-common-display-b2d1be92` (Lauf 50539134976), Nachweis in `docs/RESULT_20261219_ROLLEN_PDF.md`. Am 20.12.2026 auf Wunsch des Hauptanwenders „ein kleines bisschen heller“: `#FFF933` statt `#FFF700` (weiterhin Neon-Gelb), mit Teil B (I26) gemeinsam veröffentlicht als Web und Windows `v0.6.4-DEV-common-display-b5377f31` (Lauf 50591786702), siehe `docs/RESULT_20261220_ROLLEN_SOLO.md`. Persönliche Abnahme des Gelbtons im Ausdruck offen. |
| B28 | Über Chrome installierte Web-App: dunkle Titelleiste passend zum Programmkopf. Ursache: `theme-color` in `web/index.html` und `theme_color` im Manifest standen auf `#f5f6f7`. Beide übereinstimmend auf `#2b323a` (Oberkante des vorhandenen Kopfverlaufs in `shell-theme.css`); Name, Icons, Manifest-ID, Start, Geltungsbereich, Offline-/Update-Logik unverändert. `background_color` und `web/picker.html` nicht Teil des Auftrags. | Auftrag vom 19.12.2026 (22:25). Umgesetzt auf `feature/web-theme-color` (`2981351`) mit Prüfung `web/tests/web-theme-color.spec.ts`; in Entwicklungs- und gebauter Webfassung bestanden. Die Sichtprüfung einer tatsächlich installierten Chrome-App war in der Prüfumgebung nicht möglich. Nicht in `b2d1be92` enthalten: Jeder Push auf den Veröffentlichungsbranch startet den gemeinsamen Lauf samt Windows-Build, und der laufende Lauf sollte nicht abgebrochen werden. Mit der nächsten qualifizierten Veröffentlichung zusammenführen. Am 20.12.2026 mit Teil B (I26) gemeinsam veröffentlicht (`v0.6.4-DEV-common-display-b5377f31`, Lauf 50591786702). Sichtprüfung in einer tatsächlich über Chrome installierten App weiterhin offen, siehe `docs/RESULT_20261220_ROLLEN_SOLO.md`. |
| B29 | Story Forge / Szenenverschiebung: unerwartet stark veränderte Gesamtspielzeit bei unverändertem Szeneninhalt. Ende-/Nachspannabgrenzung und akustische Überlappungen als mögliche Einflussfaktoren untersuchen, ohne die abgestimmte Berechnung neu zu kalibrieren. | Begrenzt synthetisch untersucht: Sprech-/Explizitzeit-Fälle stabil, Ende-Materialgrenze und 1,5-s-Klang-Fallback-Effekt belegt. Ursache des ursprünglichen großen Sprungs unbewiesen; getrennte fachliche Prüfung offen, keine Neukalibrierung. Bezug I01/I24; Details und Nachweis unten. |
| B30 | Story Forge: Position geplanter Ideen verständlich in Minuten statt ausschließlich als Prozent anzeigen (z. B. „Geplant bei 17:00 min“). Zeitbasis und Verhalten ohne belastbare Bezugsdauer ausdrücklich klären. | Am 20.12.2026 mit Quelle `6d1907b` vollständig Web/PWA geliefert und öffentlich nachgeprüft. Minuten mit Zielzeit/Skriptschätzung, sonst Prozent; gespeicherte relative Position erhalten. Bezug I23/I24; Details unten. |
| B31 | Bedingte Absatzabstände für akustische Anweisungen: Direkt aufeinanderfolgende Atmo-, SFX- und Musikabsätze ohne zusätzliche Leerzeile; Außenabstände zu anderen Skriptelementen erhalten. | Am 20.12.2026 gemeinsam mit I30/I32 als Programm `b1d41af` vollständig veröffentlicht und öffentlich in Chromium/WebKit samt PDF/Übersicht/Offline geprüft; Web-Lauf `50691139152` erfolgreich. Beispiele und [Nachweis](RESULT_20261220_I30_I32_B31_WEB.md) unten. |
| B32 | Planungsanzeige kürzen und Prozent-Positionsdialog entfernen | Nur „Geplant bei ca. 54:08 min“ ohne „(nach aktueller Skriptschätzung)“; in Story Forge, Ideenpool und künftigen Skriptnotizen konsistent. „Position ändern“ mit Anteil-/Prozenteingabe soll entfallen. | Am 21.12.2026 als Programm `9955f29183857d93fce5cccf82db8b183441eef5` vollständig Web/PWA veröffentlicht und öffentlich nachgeprüft; [Liefernachweis](RESULT_20261221_SKRIPTNOTIZEN_WEB.md), [Vertrag](SKRIPTNOTIZEN.md). |
| B33 | Vorrangige Korrektur: Rollennamen und vollständige Szenenüberschriften bereits in Großbuchstaben speichern | Alle Anlage-/Eingabe-/Umbenennungs-/Importwege einschließlich Rollenliste und Ideenübernahme vereinheitlichen; Vorschlagslisten und bestehende gemischte Namen konsistent berichtigen, UUIDs/Besetzung erhalten. | Überarbeitung am 21.12.2026 als Programm `facb6abb134fee0463d95d17b604fc3d31b03e20` vollständig Web/PWA geliefert und öffentlich nachgeprüft; [aktueller Liefernachweis](RESULT_20261221_FORGE_NOTIZEN_B33_B34_WEB.md). UUIDs, Besetzungen, Import-Originalbelege und echtes Undo erhalten. |
| B34 | Berichtsauswahl: „Sounddesign“ entfernen, SFX/Atmo/Musik erhalten | Den vom Anwender als überflüssig bewerteten Sammelbericht aus Unterlagen & Berichte entfernen; übrige Berichte und Ausgaben erhalten. | Überarbeitung am 21.12.2026 als Programm `facb6abb134fee0463d95d17b604fc3d31b03e20` vollständig Web/PWA geliefert und öffentlich nachgeprüft; [aktueller Liefernachweis](RESULT_20261221_FORGE_NOTIZEN_B33_B34_WEB.md). Alle elf übrigen Berichte/CSV und gültiger Altwerteinstieg erhalten. |

Neue Beobachtungen fortlaufend ergänzen: kurze Beschreibung, Web/Desktop, Version, tatsächliches und gewünschtes Verhalten, gegebenenfalls Reproduktion. Bereits behobene Punkte mit Nachweis kennzeichnen statt stillschweigend entfernen.

## Erhaltene Funktionsideen

Diese Punkte bleiben erhalten; die Reihenfolge ist noch keine Freigabe zur Umsetzung. Der Status beruht auf den genannten Berichten und bisherigen Übergaben. Bei teilweise vorhandenen Bereichen sind Erweiterungswünsche von der bestehenden Funktion zu unterscheiden.

| Kennung | Bereich | Erhaltenes Ziel | Status beim Abgleich |
| --- | --- | --- | --- |
| I01 | Laufzeit / Live-Timeline | Gesamtdauer, aktuelle Szene und Zeitposition am Cursor; optionale Zielspielzeit. Dialogtempo, Pausen und parallele akustische Ereignisse berücksichtigen, anhand realer Produktionen kalibrieren. | Standardmodell im Editor. Vergleichskandidat und lokale Anpassung in PR #22. Am 19.12.2026 Ebene `hoerspieltempo/1` (122 Wörter/min, Ende bei THE END, Nachspann getrennt) auf zwei realen Produktionen kalibriert, siehe `docs/RESULT_20261219_UI_SPIELZEIT.md`; Vergleichswerkzeug unverändert. Breitere Basis mit weiteren fertigen Produktionen offen. |
| I02 | Sprache | Deutsche Offline-Rechtschreibung mit genau einem persönlichen projektübergreifenden Wörterbuch. Synonyme und Grammatik/Stil bleiben späterem Umfang vorbehalten. Formatbewahrendes Suchen/Ersetzen ist im Folgeauftrag I02 vollständig Web/PWA geliefert; [aktueller Nachweis](RESULT_SUCHEN_ERSETZEN_FEHLER_FINDEN_WEB.md), Details unten. | Web/PWA einschließlich Menü-/Tastenkürzelkorrektur am 20.12.2026 vollständig geliefert: PR #49/#51 integriert, Programm `fea880d` veröffentlicht und öffentlich nachgeprüft. Vorschläge zuerst, sichtbare Linien, Lernen vor Ignorieren; Alt+L lernt, Strg+M nächste Fundstelle. [Bedienung](RECHTSCHREIBUNG.md), [aktueller Liefernachweis und Grenzen](RESULT_20261220_RECHTSCHREIBUNG_MENUE.md). Native Chrome-/installierte-PWA-Tasten unter Ubuntu/X11 geprüft. Echte Google-Konto-/Zweitgeräteprüfung und persönliche iPad-Abnahme getrennt offen; Protokoll und Touch in Chromium/WebKit geprüft. Überarbeitung am 21.12.2026 als Programm `facb6abb134fee0463d95d17b604fc3d31b03e20` vollständig Web/PWA geliefert und öffentlich nachgeprüft; [aktueller Liefernachweis](RESULT_20261221_FORGE_NOTIZEN_B33_B34_WEB.md). |
| I03 | GEORGE / STEVEN | Optionale Stoff-/Figuren-/Kontinuitätshilfe und akustische Inszenierung; getrenntes Projektgedächtnis, Vorschläge erst nach bewusster Übernahme. | Manuelle externe Ideenberatung mit I23/I24 am 20.12.2026 vollständig Web/PWA geliefert und öffentlich nachgeprüft, Programm `d61c3be`. [Liefernachweis](RESULT_20261220_IDEEN_BERATUNG_WEB.md). Ohne API/Ollama. [Vertrag](IDEAS_CONSULTATION.md). Alter Ollama-Versuch / PR #40 pausiert; kreative persönliche Abnahme offen. Überarbeitung am 21.12.2026 als Programm `facb6abb134fee0463d95d17b604fc3d31b03e20` vollständig Web/PWA geliefert und öffentlich nachgeprüft; [aktueller Liefernachweis](RESULT_20261221_FORGE_NOTIZEN_B33_B34_WEB.md). |
| I04 | Fassungen und Lektorat | Benannte, durchschaltbare Fassungen eines Projekts, struktureller Vergleich und Wiederherstellung einzelner Szenen/Takes, dezente eigene Notizen und Lektoratskommentare. Details in der Rekonstruktion unten. | Separates Modul vorbereitet; Integration und gewünschter Gesamtworkflow offen. |
| I05 | Casting und Textausgabe | Vollständiger bearbeitbarer HörTalk-Casting-Aufruf aus Vorlage als BBCode/HTML/Text, einschließlich Cover, Projektangaben, Rollen und gewählten Probedialogen; Abschluss- und Sprecheranschreiben. Bestehende Bewerber-/Castingverwaltung erhalten und ausbauen. Details unten. | Castingverwaltung vorhanden; Aufruf-/Anschreibengenerator weiterhin offen. |
| I06 | Sprecherunterlagen, Übersichten und Produktion | Vollständige Sprecher-PDFs mit Hervorhebung (gewünscht gelb), Sammelausgabe, mehrere Rollen je Sprecher, relevante Szenen mit Kontext, Nachaufnahme-Unterlagen; Rollen-/Besetzungs-/Szenenübersichten und Berichte mit Takes, Wörtern, Seiten und Sprechzeiten. Bereits implementierte Teile verbessern; Vorhandenes und Fehlendes vor Umsetzung abgleichen. | Berichte/Verwaltung teilweise vorhanden; weitergehende PDF-/SOLO-/Batch-Wünsche abgleichen. |
| I07 | Whisper / Diktat | Optionales lokales deutsches Live-/Dialog-/Szenen-Diktat, Rollenwechsel per Zifferntasten, A/S/M für Atmo, SFX und Musik, direkte Formatierung, optionale Füllwort-/Versprecherbehandlung, keine ungefragte Umformulierung. Details unten. | Web/PWA mit V1.5 und V1.5.1 umgesetzt, siehe oben; Füllwort-/Versprecherbehandlung offen. |
| I08 | Dramaturgie / Creative Room / Erzählmodelle | Save the Cat, Heldenreise, Drei-Akt-Struktur, Story Circle und eigene Mystery-Modelle als wählbare, optionale Hilfen. Orientierung inhaltlich und bei vorhandener Zeitbasis zeitlich; bereits geschriebenes und geplantes Material unterscheidbar. Keine verpflichtenden Karteikarten, Beats, Pop-ups oder manuellen Spannungswerte. Freies Schreiben bleibt Standard. | Fünf Modelle im Story Room von PR #17 integriert. Weiterführende Stoffarbeit und Assistenten offen. |
| I09 | Sicherung und Austausch | Verständliche Wiederherstellung älterer Fassungen, optionale private Sicherung und verlässlicher Rückweg in andere Schreibprogramme; FDX-Export als Prüfidee aus Claudes Audit, noch keine bestätigte Produktentscheidung. | Drive/Export/Wiederherstellung vorhanden; zusätzliche Sicherungs-/Austauschwünsche getrennt offen. |
| I10 | Seitenumbrüche | Saubere Gruppen aus Rolle, Spielanweisung und Dialog; optionale neue Seite bei Szenenbeginn. Aktuellen Funktionsstand vor Änderungen prüfen. | Grundregeln und Szenenoptionen seit 0.6 dokumentiert; erhalten und persönlich prüfen. |
| I11 | Dual Dialog | Zwei vollständige Takes nebeneinander: Cursor in erster Rolle oder Auswahl beider Takes; ein Paar pro Aufruf; Bearbeiten → Dual Dialog, Rückweg und Ausgabe erhalten. Konkrete Anforderungen vom 20.12.2026 siehe unten. | Bedienablauf konkretisiert; Umsetzung noch nicht gestartet. |
| I12 | Bestehendes Produktionstool anbinden | Vorhandene separate Produktions-Webanwendung weiterverwenden; Zugang aus STROMSCRIPT und verlässlichen Datenaustausch beziehungsweise geeignetes Export-/Projektformat prüfen. Eigenständigen Betrieb und tatsächliche Backend-/Datenbankabhängigkeiten vor Planung untersuchen. | Am 21.12.2026 präzisiert: Anbindung statt Neuentwicklung. Tool/Code/Infrastruktur noch nicht hier geprüft; kein Implementierungsauftrag. |
| I13 | Layout und Titelblatt | CALVARIA Classic, KADAITCHA Compact und optionale Mischgestaltung; individuelle Schriften und Titelblätter mit frei angeordneten Grafiken, Logos und Textfeldern/Vorlagen. Vorhandene Funktionen erhalten und nach Bedarf verbessern. | Profile und Titelblattgestaltung vorhanden; Erweiterungen/Hybrid gesondert prüfen. Ergänzt mit [0.7.2 DEV](RESULT_NACHBESSERUNG_072_WEB.md): Titelblattimport und Bohemian-Zugang unter Google Drive. |
| I14 | Vorhandene Produktionsverwaltung weiterverwenden | Schnitt-/Take-/Szenen-/SFX-/Atmo-/Musikfortschritt, Aufgaben und Termin-/Fortschrittsprognosen sind laut Anwender bereits im eigenen Produktionstool vorhanden. Keine parallele Neuentwicklung dieser Verwaltung in STROMSCRIPT. | Frühere Ausbauidee durch Anwenderpräzisierung vom 21.12.2026 ersetzt; vorhandenes Tool anbinden, Bezug I12. Verfügbarkeit hier nicht unabhängig geprüft. |
| I15 | Typewriter- und Fokusmodus | Ablenkungsfreies Schreiben; optionaler Typewriter-Modus als erhaltenes Ziel. Nicht mit dem schon vorhandenen Fokusmodus gleichsetzen; genaue Typewriter-Ausgestaltung noch offen. | Fokusmodus vorhanden; Typewriter-Ausgestaltung offen. |
| I16 | Fixierte Produktionsnummern – zurückgestellt | Früherer Wunsch nach Nummernsperre bleibt historisch erhalten. Der Anwender benötigt sie derzeit nicht: Das ausgelieferte Skript dient als Aufnahmegrundlage, spätere Ergänzungen/Nachaufnahmen laufen extern über Nachrichten und Produktion. | Am 21.12.2026 als für den eigenen Ablauf derzeit nicht erforderlich eingeordnet. Keine aktuelle Entwicklungspriorität und keine Implementierungsfreigabe. |
| I17 | Intelligentes Einfügen und Austausch | Strukturiertes Kopieren/Einfügen, HTML-Auszeichnungen, Fountain und Hörspielzeilen; bewusste Alternative zum Einfügen im aktuellen Format; Quellen/Metadaten erhalten. Bereits vorhandene Wege erhalten, Interoperabilität mit Fremdprogrammen gesondert absichern. | Grundfunktionen vorhanden; Fountain-Korrektur PR #2 noch offen. |
| I18 | Schreibnavigation und Register | Mehrere Dokumente mit eigenem Undo/Cursorzustand, Szenen verschieben und anspringen, vollständige Szenenüberschriften, getrennte UI-/Skriptgröße. Bereits vorhandene Funktionen bei einem Plattformwechsel nicht verlieren. | Vorhandener Bestand, bei Wechsel erhalten. Ergänzt mit [0.7.2 DEV](RESULT_NACHBESSERUNG_072_WEB.md): direkte Oberflächenskalierung und 14-px-Zusatztexte. |
| I19 | Einklappbare linke Bereichsnavigation | Nur Projektkopf und kurze Navigationsliste; Details im eigenen Arbeitsbereich, gleitendes Auf-/Zuklappen. | Fünf Bereiche mit Story Forge direkt unter Skript sowie einheitlicher Verwaltung und Berichten über PR #50 öffentlich geliefert, Programm `8843a8a`. [Nachweis](RESULT_20261220_SEITENUEBERSICHT_WEB.md). Ergänzt mit [0.7.2 DEV](RESULT_NACHBESSERUNG_072_WEB.md): verstellbare Hauptnavigationsbreite. |
| I20 | Projekttitel und optionales Cover | Projektnamen und optional wählbares Titel-/Coverbild im Kopf der linken Leiste anzeigen. | Neu gesammelt; genaue Gestaltung offen. |
| I21 | Grundlegende Architekturprüfung und Konsolidierung | Gesamten Schreib-/Darstellungs-/Analyse-/Speicherweg nachvollziehbar durchleuchten; strukturelle Mängel gezielt neu aufbauen. | Vom Anwender verlangt; nach laufendem Auftrag, vor weiteren großen Modulintegrationen. |
| I22 | Dunkler Gehäuselook mit leichten Verläufen | Weißes Papier und Formatfarben erhalten; aktive Tabs/Szenen nach neuer Korrektur neutral grau statt Gold/Braun. | Erster Entwurf nicht freigegeben; Auswahlkorrektur angefordert. |
| I23 | Story Forge – Ideenpool | Fortlaufend beschreibbare Ideenliste (Absatz = Eintrag mit stabiler unsichtbarer Kennung, Enter/Umschalt+Enter, Verbinden, Alt+↑↓, Griffe, ganze Einträge ausschneiden/einfügen), einfache Kurzansicht; dieselbe Liste rechts neben dem Skript („Ideenpool“). Gespeichert als `project.ideas` im Skriptdokument, nie im PDF/Fountain/Sprecher-/Produktionsausgaben. „Story Room“ heißt jetzt „Story Forge“ mit gemeinsamer Ideenliste und zuschaltbarer Zeitleiste. | Erster Umfang vom 18.12.2026 auf Branch `feature/story-forge-ideas` umgesetzt (PR an `fix/story-room-fit-exact-axis`); Gemeinsam in `integration/story-forge-current` übernommen, als Programm `e1b24a13` am 19.12.2026 qualifiziert und als gemeinsame Webfassung/portable Windows-ZIP veröffentlicht (Produktlauf 50455677446, erfolgreiche begrenzte Abschlussfortsetzung 50459791253). [Gemeinsamer Bericht](RESULT_STORY_FORGE_GESAMT.md). Damals als Folgeumfang vorgemerkt: Zielzeit, Planungspunkte/Spuren auf der Zeitleiste, Szenenverknüpfung, Save-the-Cat-/Vogler-Hilfen, GEORGE/STEVEN, mehrere Listen, Status/Metadaten. Gestalterische Abnahme durch den Hauptanwender offen. Ergänzung 20.12.2026: manuelle externe Ideenberatung auf `d61c3be` vollständig Web/PWA geliefert und öffentlich geprüft; [Nachweis](RESULT_20261220_IDEEN_BERATUNG_WEB.md). Überarbeitung am 21.12.2026 als Programm `facb6abb134fee0463d95d17b604fc3d31b03e20` vollständig Web/PWA geliefert und öffentlich nachgeprüft; [aktueller Liefernachweis](RESULT_20261221_FORGE_NOTIZEN_B33_B34_WEB.md). |
| I24 | Story Forge – Minutenplanung der Gedanken | Gedanken frei sammeln, ausgewählte auf einer Minuten-Zeitleiste anordnen (Ziehen, Tastatur und direkte Platzierung per Klick/Touch), beim Schreiben dieselben Gedanken weiterverwenden. Planungszielzeit oder relative Planung; keine Seitenzahl, keine Pflichtfelder, keine Kartenwand. Optionale Kategorie und Modellfunktion. Gespeichert an den Ideeneinträgen und als `project.forgePlan`. | Am 19.12.2026 umgesetzt und gemeinsam veröffentlicht: Web und Windows auf `d90c1603` (PR #47, Bericht `docs/RESULT_20261219_FORGE_PLANUNG.md`). Gestalterische Freigabe durch den Hauptanwender offen. Ergänzung 20.12.2026: manuelle externe Ideenberatung auf `d61c3be` vollständig Web/PWA geliefert und öffentlich geprüft; [Nachweis](RESULT_20261220_IDEEN_BERATUNG_WEB.md). Überarbeitung am 21.12.2026 als Programm `facb6abb134fee0463d95d17b604fc3d31b03e20` vollständig Web/PWA geliefert und öffentlich nachgeprüft; [aktueller Liefernachweis](RESULT_20261221_FORGE_NOTIZEN_B33_B34_WEB.md). |
| I25 | Sammelausgabe personalisierter Sprecher-PDFs | Ausgewählte Rollen (oder Sprecher) mit einem Befehl als je eigenes PDF des vollständigen Skripts mit gelb markierten Takes, gesammelt als ZIP bzw. in einen gewählten Ordner, mit automatischen Dateinamen. Siehe Teil A unten; Bezug I06. | Am 19.12.2026 bestätigt; am 19.12.2026 umgesetzt (Berichte → Rollen/Sprecher, `web/src/role-batch*.ts`, Windows-Ordnerdienst `desktop-tauri/src-tauri/filestore/src/folders.rs`), siehe `docs/RESULT_20261219_ROLLEN_PDF.md`. |
| I26 | Rollen-Solo und -Mute in der Skriptansicht | Rechter Reiter „Rollen“ als Kanalliste mit S/M je Rolle und für Atmo/SFX/Musik, Kennzahlen je Rolle, optional „mit Stichwort“, Filterwirkung direkt auf der Skriptseite, gefiltertes PDF nur nach Rückfrage. Siehe Teil B unten. | Am 19.12.2026 bestätigt; am 20.12.2026 umgesetzt (rechter Reiter „Rollen“, `web/src/role-solo*.ts`, Seitenplan in `pagination.ts`, Auszug in `output.ts`), Prüfung `web/tests/role-solo.spec.ts` in Chromium, WebKit und der Windows-Anwendung; gemeinsam veröffentlicht als Web und Windows `v0.6.4-DEV-common-display-b5377f31` (Lauf 50591786702), Bericht in `docs/RESULT_20261220_ROLLEN_SOLO.md`. Persönliche gestalterische Abnahme offen. Ergänzt mit [0.7.2 DEV](RESULT_NACHBESSERUNG_072_WEB.md): Szenenbesetzung als eine Auswahl, größere Rollenkennzahlen. |
| I27 | Seitenübersicht mit farbigen Takes | Vollständiges Skript als seitentreue PDF-Miniaturen, Klein/Groß, mehrere Rollen und Soundkategorien unabhängig von Solo/Mute hervorheben, stabile Blocksprünge. | Am 20.12.2026 über PR #50 öffentlich geliefert und nachgeprüft, Programm `8843a8a`. [Bedienung und Nachweise](SEITENUEBERSICHT.md). |
| I28 | Formatfarben-Presets | Vier fest benannte Presets **Standard**, **Monochrom**, **Custom 1**, **Custom 2**; zwei dauerhaft automatisch gespeicherte eigene Farbsätze, schneller Wechsel ohne manuelles Umfärben. Menüzuordnung und Einzelheiten im Abschnitt I28 unten. | Am 20.12.2026 mit Quelle `6d1907b` vollständig Web/PWA geliefert und öffentlich nachgeprüft. Projektbezogene Custom-Sätze, bestehende Farben in Custom 1 gesichert, gemeinsamer Editor-/PDF-/Druckweg; Details unten. |
| I29 | Hauptmenüs verständlich ordnen | Bearbeiten und Werkzeuge auf lange ungruppierte Listen, unklare Begriffe, unnötige Untermenüs und doppelte Zugänge prüfen; vorhandene Funktionen verständlich bündeln und mit der linken Bereichsnavigation abstimmen. Konkrete Beobachtungen und Grenzen im Abschnitt I29 unten. | Vollständig Web/PWA geliefert und öffentlich nachgeprüft am 21.12.2026, Programm `c0ded29b4918a1f6847991e91d065b67b17dcda4`. Einschließlich ausdrücklich ergänzter kompakter Erledigt-Darstellung der Skriptnotizen. [Zuordnung](MENUES_STARTFENSTER.md), [Liefernachweis](RESULT_20261221_I29_I35_WEB.md). Ergänzt mit [0.7.2 DEV](RESULT_NACHBESSERUNG_072_WEB.md): endgültige Ansicht-Reihenfolge. |
| I30 | Rollennamen in akustischen Anweisungen großschreiben | Bereits bekannte Rollen in SFX-, Atmo- und Musiktexten erkennen und nur den Namen in Großbuchstaben darstellen; keine zusätzliche Fettung oder Farbe. | Am 20.12.2026 gemeinsam mit I32/B31 als Programm `b1d41af` vollständig veröffentlicht und öffentlich nachgeprüft, Autorenschreibweise gespeichert erhalten. [Nachweis](RESULT_20261220_I30_I32_B31_WEB.md). |
| I31 | Rolle aus Story-Forge-Idee übernehmen | Namen im Ideenpool über ein passendes App-Kontextmenü direkt als Rolle im selben Projekt anlegen beziehungsweise auf vorhandene Rolle beziehen; keine erneute manuelle Namenseingabe. | „Als Rolle übernehmen“ in beiden Ideenansichten mit bestehender Rollenanlage. Am 21.12.2026 als Programm `9955f29183857d93fce5cccf82db8b183441eef5` vollständig Web/PWA veröffentlicht und öffentlich nachgeprüft; [Liefernachweis](RESULT_20261221_SKRIPTNOTIZEN_WEB.md), [Vertrag](SKRIPTNOTIZEN.md). Überarbeitung am 21.12.2026 als Programm `facb6abb134fee0463d95d17b604fc3d31b03e20` vollständig Web/PWA geliefert und öffentlich nachgeprüft; [aktueller Liefernachweis](RESULT_20261221_FORGE_NOTIZEN_B33_B34_WEB.md). |
| I32 | Rollenliste mehrzeilig einfügen | Eine kopierte Namensliste mit einer Rolle pro Zeile gesammelt in Rollen & Besetzung übernehmen, statt jede Rolle einzeln anzulegen. | Am 20.12.2026 gemeinsam mit I30/B31 als Programm `b1d41af` vollständig veröffentlicht und öffentlich nachgeprüft; Vorschau, sichere UUID-Sammelaktion, Rückweg und Wiederöffnen bestanden. [Nachweis](RESULT_20261220_I30_I32_B31_WEB.md). |
| I33 | Ideen als Autorenhinweise im Skript | Ideen aus dem Pool als eigenständig platzierte Hinweise zwischen Skriptabsätzen einfügen, ohne Bindung an Nachbarabsätze; dort als hellgraue direkt bearbeitbare Hinweise anzeigen; derselbe Eintrag bleibt im Pool und optional auf der Zeitleiste verknüpft. Gemeinsam ein-/ausblendbar, ohne Einfluss auf Spielzeit oder Produktionsausgaben. | Als „Skriptnotizen“ mit unabhängigen Positionen und gemeinsamem Ideeninhalt. Am 21.12.2026 als Programm `9955f29183857d93fce5cccf82db8b183441eef5` vollständig Web/PWA veröffentlicht und öffentlich nachgeprüft; [Liefernachweis](RESULT_20261221_SKRIPTNOTIZEN_WEB.md), [Vertrag](SKRIPTNOTIZEN.md). Überarbeitung am 21.12.2026 als Programm `facb6abb134fee0463d95d17b604fc3d31b03e20` vollständig Web/PWA geliefert und öffentlich nachgeprüft; [aktueller Liefernachweis](RESULT_20261221_FORGE_NOTIZEN_B33_B34_WEB.md). |
| I34 | Optionaler Schreibmaschinensound | Zuschaltbares akustisches Feedback beim Schreiben mit abwechslungsreichen Tastenklängen, Schlittenrücklauf bei Enter und eigener Lautstärke. Unabhängig vom visuellen Typewriter-Modus. | Am 21.12.2026 als inspirierender Komfortwunsch vorgemerkt; noch kein Implementierungsauftrag. Details unten. |
| I35 | Start-/Über-Fenster und einheitliche Segoe-Wortmarke | Zuerst Logo/Titel mit Version und © 2026 Stromschlag Productions, danach Nutzerbild mit großem weißem Bohemian-Slogan und ruhiger Logo-Überblendung; optional beim Start, jederzeit erneut aufrufbar. Segoe UI Bold mit enger Laufweite auch in der linken Wortmarke. | Vollständig Web/PWA geliefert und öffentlich nachgeprüft am 21.12.2026, Programm `c0ded29b4918a1f6847991e91d065b67b17dcda4`. Einschließlich ausdrücklich ergänzter kompakter Erledigt-Darstellung der Skriptnotizen. [Zuordnung](MENUES_STARTFENSTER.md), [Liefernachweis](RESULT_20261221_I29_I35_WEB.md). |
| I36 | Manuelle Skript-/Formatprüfung: Fehler finden | Schwerpunkt echte leere Absätze; schwebendes nicht sperrendes Prüffenster, Vor/Zurück und direkte Korrektur im Skript. Hörspielregeln statt strenger US-Filmvorgaben; nachgestellte Spielanweisungen sind zulässig. | Zusammen mit I02 vollständig Web/PWA geliefert und öffentlich nachgeprüft, Programm `f099464cf263257d1c9eced20e99d0eb1dd802ea`, Lauf `50928512556`: nicht modale manuelle Leerabsatz-/U+0020-Prüfung mit direkter Korrektur. [Liefernachweis](RESULT_SUCHEN_ERSETZEN_FEHLER_FINDEN_WEB.md). Details unten. |
| I37 | Export für Fade In prüfen | Gewünschter nativer Fade-In-Export, um STROMSCRIPT-Skripte im vorhandenen Fade In weiterbearbeiten zu können. Aktuelles Format und tatsächlich erhaltene Hörspielstruktur untersuchen; Quellprogramme/-dateien nicht verändern. | Am 21.12.2026 als neuer Austausch-/Prüfwunsch erfasst, Bezug I09/I17; keine fertige Unterstützung behaupten. |
| I38 | Praktische Programmhilfe | Deutsche Hilfe zum tatsächlich vorhandenen Funktionsumfang unter Hilfe → STROMSCRIPT-Hilfe: Aufgaben- und Funktionseinstieg, Inhaltsverzeichnis, Suche mit Alltagsbegriffen, offline, Desktop und iPad. Pflege bei jeder Bedienänderung (AGENTS.md). | Am 21.12.2026 vollständig Web/PWA geliefert und öffentlich nachgeprüft (`1a8927b`, Lauf `50887465700`); Abschnitt I38 oben. |
| I40 | Optionaler Szenenfokus | Autoritatives Gesamtskript, geschützte Szenenansicht, kompakter Schalter; Bezüge I15/I18/I26/I23, Einzelheiten oben. | Am 22.12.2026 vollständig Web/PWA geliefert und öffentlich nachgeprüft, Programm `df3a060`. [Nachweis](RESULT_SZENENFOKUS_WEB.md). Typewriter bleibt offen. |


## I19 – Einklappbare linke Leiste: schneller Zugang zur Produktion

**Ergänzung vom 16.12.2026:** Eigener auswählbarer Zugang zur Szenen-/Spielzeit-Timeline im Hauptarbeitsbereich ist gewünscht; konkrete ACTORIST-Referenz und Umfang unter I01. Die Timeline selbst nicht in die schmale Navigation quetschen. Der Anwender beurteilt den aktuellen Look und das seitliche Ein-/Ausfahren inzwischen als vorerst ausreichend; fachliche Inhalte/Sortierung der Produktionsbereiche bleiben separat offen. Keine neue kosmetische Animationsrunde aus dieser Timeline-Idee ableiten.

Neue Anwenderidee vom 15.12.2026 nach Vergleich anderer Skriptoberflächen:

- Links eine vollständig ein-/ausklappbare Leiste als geordneter Zugang zu Rollen, Casting/Bewerbern, bereits vergebenen Rollen, Sprecherkoordination, Casting-Textgenerator sowie Berichten/Sprecherunterlagen.
- Rechts die bestehende Szenenübersicht erhalten. Kein Storyboard oder sonstige nicht gewünschte Zusatzbereiche.
- Direkte verständliche Beschriftungen statt ausschließlich verschachtelter Textmenüs oder einer überfüllten Symbolleiste.
- Bei Nichtgebrauch soll die linke Leiste vollständig verschwinden und Platz zum Schreiben freigeben. Ein gut erreichbarer Pfeil/Schalter zum Wiederöffnen bleibt sichtbar. Bereiche bedienen, ohne das Skript ständig durch große Verwaltungsdialoge zu verdecken.
- Vom Anwender am 15.12. anhand zweier Celtx-Screenshots präzisiert: oben links der tatsächliche Projekt-/Skripttitel, darunter die geordneten Arbeitsbereiche. „Sirius“ auf den Referenzen ist ein Beispiel-Projekttitel, keine Funktionsbezeichnung. Die Screenshots liegen im privaten Chat; kein öffentlicher Upload erfolgt.
- Bestehende Daten und Verwaltungsfunktionen weiterverwenden. Vor einer Umsetzung entscheiden, welche Details sinnvoll in die Seitenleiste passen und welche einen eigenen Arbeitsbereich benötigen.
- „Werkstatt“ ist eine vorläufige Bezeichnung des Bedienentwurfs, keine festgelegte Produktbenennung.
- Gewünschter Arbeitsablauf für solche Gestaltungsentscheidungen: zunächst rasch einen separaten anklickbaren Entwurf zeigen, Rückmeldung einarbeiten, anschließend erst den tatsächlichen Editorumbau und dessen vollständige Absicherung beauftragen.
- Status: im Katalog gesichert; ein eigenständiger Bedienentwurf mit synthetischen Beispielen wurde im Gespräch erstellt. Dieser ist keine Integration in STROMSCRIPT und kein Funktionsnachweis der echten Anwendung.

**Verbindliche Bewegungskorrektur vom 16.12.2026 nach erster I19-Testfassung:** Der Anwender lehnt hartes An-/Ausblenden der linken Leiste ausdrücklich ab. Gewünscht ist die im Celtx-Vergleich beobachtete flüssige, zusammenhängende Ein-/Ausfahrbewegung: linke Leiste fährt hinein/heraus, der umgebende Schreibbereich gibt entsprechend gleitend Platz frei bzw. nimmt ihn wieder ein. Keine bloße sofortige display-Umschaltung oder ausschließliches Verblassen. Kurze ruhige Bewegung in beide Richtungen; bei schneller erneuter Betätigung aus dem aktuellen Zustand umkehren, keine Animationswarteschlange. Die tatsächliche gestalterische Ausführung muss der Anwender prüfen; Gleichheit mit nicht vorliegendem Bewegungsvideo ist nicht schon bewiesen.

Diese ausdrücklich gewünschte funktionale Übergangsanimation hat Vorrang vor früherer pauschaler Formulierung „keine Animationen“ im Gehäuse-Themenauftrag. Das ist keine Freigabe für Effekte an Schrift und Papier: Zoom, Schriftzeichnung, Dokument-/PDF-Geometrie und Seitenumbrüche nicht mitanimieren oder skalieren. Schrift während/nach Bewegung stabil erhalten; Cursor, Auswahl, Scrollanker und Undo nicht verändern. Auf großen Fenstern die Platzverschiebung zeigen; das bewusst abweichende Verhalten schmaler Überlagerungen benennen. Betriebssystempräferenz für reduzierte Bewegung berücksichtigen. Keine Behauptung, eine Animation sei grundsätzlich kostenlos; neue Transition mit tatsächlicher Eingabe und den bestehenden Budgets prüfen.

**Status dieser Ergänzung:** Erste Werkstattleiste benutzbar geliefert, Bewegung vom Anwender abgelehnt; weicher Übergang als Korrektur offen. Keine pauschale I19-Gestaltungsfreigabe.

**Verbindliche Inhalts-/Anordnungskorrektur nach tatsächlichem KADAITCHA-Appbild vom 16.12.2026:** Die erste Umsetzung ist gestalterisch ausdrücklich abgelehnt. Projektkopf, Navigationszeilen UND Rollen-/Takes-/Besetzungsdetails in einer gemeinsamen scrollenden Leiste entsprechen nicht der Celtx-Referenz. Die frühere Auftragsvorgabe, bereits Übersichten/Rollenlisten direkt unter der Navigation zu zeigen, ist durch diese Rückmeldung überholt.

Die linke Leiste ist ausschließlich Projektkopf plus kurze, ruhige Bereichsnavigation. Keine Rollen-/Bewerberlisten, Takezahlen, Statistiken, Erklärtexte, fehlende-Funktion-Hinweise oder Verwaltungsbuttons unter der Navigation. Kein gesamter Verwaltungsdialog in der schmalen Leiste. Bereichswahl öffnet einen getrennten Hauptarbeitsbereich; ein klarer „Skript“-Eintrag kehrt zum Editor zurück. Die bestehenden fachlichen Funktionen und Daten bleiben erhalten. Die rechte Szenenliste gehört zum Skriptbereich und wird nicht in die linke Leiste verschoben.

Ein kompakter Pfeil direkt beim Projekttitel steuert die bereits verlangte sanfte Bewegung. Zusätzlichen „Projektbereiche“-Textbutton vor den Dokumenttabs, redundante Beschriftung „Projekt“ und großen separaten „Einklappen“-Button nicht gleichzeitig als Navigation ausgeben. Projektname, Bereichszeilen und wenige klare Zustände genügen. Die genaue Kurzbenennung/Gruppierung ist noch gestalterisch abzustimmen; keine Celtx-Funktionen wie Storyboard/Budget ungefragt übernehmen.

Die kurze Navigation soll bei üblicher Desktop-Fensterhöhe ohne eigene Scrollleiste passen. Lange Fachlisten dürfen im separaten Inhaltsbereich scrollen. Den aktuellen Überlauf nicht durch bloßes Verstecken des Scrollbalkens oder Abschneiden von Bedienelementen kaschieren; bei extrem kleiner Fensterhöhe Tastaturzugang erhalten. Auf-/Zuklappen muss den Arbeitsbereich gleitend verschieben und darf Text nicht skalieren oder weichzeichnen. Zuerst echte App-Gesamtaufnahme und kurze Bewegungsaufzeichnung dieser bereinigten Struktur liefern, bevor Details weiter ausgebaut werden. Private Skript-/Referenzbilder bleiben außerhalb des öffentlichen Repositorys.

**Aktuelle Abnahme:** I19 als benutzbare technische Erstfassung vorhanden, aber Inhalt/Anordnung und bisherige harte Umschaltung vom Anwender abgelehnt. Keine Gestaltungsfreigabe. Die gemeldeten Windows-Leistungsüberschreitungen bleiben separat offen.

**Exakte vertikale Anordnung, Präzisierung nach neuem Vergleichsbild vom 16.12.2026:** Auch die bereinigte Fassung mit Pfeil/Projektname neben den Dokumentreitern ist ausdrücklich falsch. „Kopfzeile“ bezeichnet die oberste Anwendungszeile auf Höhe der Hauptmenüs, NICHT die Dokumenttab-Zeile unter der Werkzeugleiste. Die Referenz zeigt Pfeil und Skripttitel zusammen mit File/Edit/View in der oberen Anwendungszeile. Die native Betriebssystem-Titelleiste ist nicht gemeint.

Die linke Navigation als eigene linke Spalte ab oberem Rand der Anwendungsoberfläche anordnen. Menüzeile, Werkzeugleiste, Dokumenttabs und Editor bilden den rechten Hauptarbeitsbereich; dieser verschiebt sich gemeinsam, wenn die Navigation ein-/ausfährt. Keine links unter einer durchgehend darüberliegenden Werkzeug-/Tabzeile angehängte Navigationsbox. Im eingeklappten Zustand bleiben Pfeil und aktiver Projektname in der obersten Anwendungszeile, getrennt von den Dokumenttabs. Die zusätzliche gleichlautende Projektbeschriftung in der Tabzeile entfällt. Projektwechsel aktualisiert den Kopf, ohne zweite Dokumentidentität zu erzeugen.

Vor weiterem Ausbau Gesamtaufnahme im geöffneten UND geschlossenen Zustand liefern, einschließlich oberer Menü-/Werkzeug-/Tabzeilen. Erst danach kann die Lage beurteilt werden; ein Ausschnitt nur der Bereichsliste genügt nicht. Diese jüngste genaue Ortsangabe ersetzt ältere mehrdeutige „vor den Dokumenttabs“-/„beim Projekttitel“-Auslegungen.

**Logokopf ausdrücklich erhalten (16.12.2026):** In der geöffneten linken Navigation oben einen eigenen ruhigen Kopfbereich für das vorhandene weiße Stromschlag-Audio-Originalbildzeichen reservieren, entsprechend dem Markenbereich oben links der Celtx-Referenz. Danach Projektname und kurze Bereichsnavigation. Das Logo darf bei der Navigationserneuerung nicht verschwinden, nicht durch bloßen Ersatztext ersetzt und nicht durch die Navigationszeilen verdrängt werden. Vorhandenes freigegebenes Logoasset aus I22 weiterverwenden, Proportionen erhalten. Die genaue Größe/Abstände im echten Gesamtbild zeigen, keinen großen leeren Platzhalter als Ersatz liefern.

Im eingeklappten Zustand weiterhin keine leere linke Spalte; den Übergang und den sichtbaren Markenstand im geöffneten/geschlossenen Gesamtbild ausdrücklich vorlegen. Die genaue Logoanordnung bei eingeklappter Navigation ist damit noch nicht gestalterisch abgenommen. Keine zusätzliche feste Leiste quer über der gleitenden Anwendung einführen.

**Neueste exakte Höhen- und Bewegungsvorgabe vom 16.12.2026:** Die Navigationspunkte stehen im gelieferten Bild zu hoch. Der linke Kopf mit dem weißen Stromschlag-Audio-Originalbildzeichen soll die gesamte Höhe der rechts danebenliegenden Menüleiste, Werkzeugleiste und Dokumenttab-Zeile belegen. Die erste Navigationszeile („Skript“) beginnt erst darunter, bündig mit der Oberkante des eigentlichen Skript-Arbeitsbereichs direkt unter den Dokumenttabs. Dafür keinen geratenen großen Leerabstand einbauen, sondern die tatsächliche Höhe dieser rechten Kopfzeilen als gemeinsame Layoutgrenze verwenden. Das rechte Papier muss deswegen nicht nach unten verschoben werden. Frühere ungenaue Reihenfolgen „Logo, dann Projektname, dann Liste“ sind dieser expliziten Höhenvorgabe untergeordnet; der aktive Skripttitel mit Pfeil gehört weiterhin in die rechte obere Anwendungszeile.

Mit „Scrollen“ meinte der Anwender hier ausdrücklich das seitliche Ein-/Ausfahren der linken Navigation, NICHT das vertikale Scrollen im Skript. Diese Bewegung soll wie beschrieben butterweich, durchgehend ohne sichtbare Sprünge oder Stottern erfolgen. Menü, Werkzeuge, Dokumenttabs und Editor gleiten gemeinsam. Eine technisch existierende CSS-Transition oder ein bestandener Tastaturbenchmark allein ist dafür keine Sichtabnahme. Die Bewegungsaufnahme muss offene/geschlossene Gesamtansicht und tatsächlich durchgehende Übergänge zeigen. Keine zusätzlichen Änderungen der vertikalen Skript-Scrollphysik aus dieser Aussage ableiten.


**Ergänzung zur sichtbaren Windows-Marke, 17.12.2026:** Im gezeigten Windows-Taskleistenbereich ist STROMSCRIPT nur mit einem generischen Fenstertitel „STROMSCRIPT Desktop · Tauri-Prototyp“ zu erkennen; ein lesbares Stromschlag-Audio-Zeichen fehlt. Für die Desktop-Auslieferung soll das freigegebene Originalzeichen auch als Anwendungs-/Taskleistensymbol erkennbar sein. Für kleine dunkle Taskleistenflächen eine helle Logo-Variante mit transparentem Hintergrund verwenden; falls die jeweilige Windows-Fläche hell ist, eine dunkle Variante auf passend hellem Grund. Kontrast und Erkennbarkeit der tatsächlichen Windows-Symbolgrößen prüfen, Seitenverhältnis und Logoform des Originals erhalten. Den sichtbaren Produktnamen auf STROMSCRIPT setzen; „Tauri-Prototyp“ nicht als Nutzeroberflächen-Titel anzeigen. Dies betrifft App-Identität/Fenstertitel und ersetzt weder den linken Logokopf in I19 noch fügt es ein zweites Logo in die rechte Werkzeugleiste ein. Noch nicht umgesetzt oder abgenommen.

**Offener Liefermangel:** Beim Teststand 78339af fehlt der linke Logokopf in der gelieferten Aufnahme; rechts verbliebenes Toolbarlogo ersetzt ihn nicht. Navigationspunkte beginnen zu hoch, seitliche Bewegung wird vom Anwender als ruckartig bemängelt. I19 bleibt gestalterisch abgelehnt, bis diese konkreten Korrekturen sichtbar geprüft sind.

## I20 – Projekttitel und optionales Titelbild

Neue Idee vom 15.12.2026 im Zusammenhang mit I19:

- Im Kopf der linken Leiste den aktuellen Projekt-/Skriptnamen anzeigen.
- Optional ein vom Anwender gewähltes Titel-/Coverbild daneben oder darüber vorsehen. Kein Pflichtbild und kein Einrichtungsdialog als Voraussetzung zum Schreiben.
- Beziehung zu bereits vorhandenen Titelblattbildern bei Umsetzung klären; das Seiten-/Drucklayout nicht allein durch die Auswahl eines Navigationsbildes ändern.
- Status: gesammelt, keine Implementierung beauftragt.

## Rollen-PDFs und Rollen-Solo – bestätigter Auftrag vom 19.12.2026

Mit dem Hauptanwender am 19.12.2026 abgestimmt. Zwei getrennte Aufträge, jeweils bis zur geprüften gemeinsamen Veröffentlichung für Web und portable Windows-ZIP über die bestehenden Wege. Der Veröffentlichungslauf setzt den Tag selbst (PR #48); vom Anwender werden keine Handschritte verlangt. PR #40/Ollama bleibt draußen, kein Merge nach `main`, kein Installer. Synthetische Prüfdaten; echte Browser- und Windows-Aufnahmen selbst ansehen. Vor dem Veröffentlichen auch die öffentlichen Abnahmeskripte (`web/scripts/check-public.mjs` und die öffentlichen Playwright-Konfigurationen) gegen geänderte Strukturen prüfen.

### Teil A – Textmarker und Sammelausgabe (B27, I25; zuerst)

**Textmarker statt fett (B27):**
- Die Schrift der gewählten Rolle bleibt in Stärke, Größe und Art unverändert (kein Fett als Hervorhebung).
- Hinter dem **ganzen Take** liegt ein Gelb wie von einem Textmarker auf Papier (Präzisierung 19.12.2026, 21:58: „ruhig etwas neon gelber – textmarker mäßig“): Take-Nummer, Rollenname, Regieanweisung in Klammern und alle Dialogzeilen.
- Das Gelb läuft über Zeilenumbrüche und über einen Seitenwechsel mitten im Take sauber weiter.
- Ausgedruckt gut lesbar: so hell, dass der Text nicht absäuft.
- Beide Seitenprofile (CALVARIA Classic, KADAITCHA Compact), Originalschriften, 12 pt, Umbruch und Seitenzahl bleiben unverändert. Das normale PDF ohne Hervorhebung bleibt bytegenau wie bisher, soweit die bestehenden Prüfungen das festhalten.

**Sammelausgabe (I25):**
- Rollen auswählen: alle oder einzelne. Ein Befehl erzeugt **pro Rolle ein eigenes PDF** des vollständigen Skripts; die Takes dieser Rolle sind gelb markiert.
- Wahlweise **pro Sprecher** laut Besetzung: ein PDF mit allen Rollen dieses Sprechers gelb markiert (Bezug I06 „mehrere Rollen je Sprecher“).
- Dateinamen automatisch aus Projektname und Rolle bzw. Sprecher, etwa „KADAITCHA – DARIUS.pdf“. Zeichen, die in Dateinamen Probleme machen, ersetzen; Umlaute bleiben.
- **Browser:** alle PDFs gesammelt als **eine ZIP-Datei**, keine Einzel-Downloads. **Windows-App:** einmal einen Zielordner wählen; vorhandene gleichnamige Dateien nicht still überschreiben.
- Die bisherige Einzelausgabe einer Rolle bleibt erhalten, ebenfalls mit Textmarker.
- Fortschritt bei vielen Rollen sichtbar; Abbrechen ohne halbfertige ZIP.

### Teil B – Rollen-Solo und -Mute in der Skriptansicht (I26; danach)

**Ort und Bedienung:**
- Rechts neben dem Skript ein dritter Reiter: **„Szenen | Ideenpool | Rollen“**, auf Höhe der Dokumenttabs wie die beiden anderen.
- Der Reiter „Rollen“ ist eine Kanalliste. Jede Rolle hat ihre Farbe und zwei Knöpfe: **S** (Solo) und **M** (Mute). Zusätzlich drei Kanäle für **Atmo, SFX und Musik** mit denselben Knöpfen.
- Neben jeder Rolle die Kennzahlen: geschätzte Sprechzeit (nach dem Hörspieltempo `hoerspieltempo/1`, ausdrücklich als Schätzung), Zahl der Takes, Zahl der Szenen.
- Das Figur-Symbol in der Werkzeugleiste öffnet diesen Reiter statt der Besetzung. Die Besetzung selbst bleibt unverändert.
- Kein nachgebautes Mischpult: keine Regler, keine Farbwahl je Kanal, keine gespeicherten „Mischungen“.

**Regeln wie im Mischpult:**
- Ist irgendwo Solo gedrückt, zeigt das Skript nur die Solo-Kanäle; Mute ist dann ohne Wirkung.
- Ohne Solo zeigt das Skript alles außer den stummgeschalteten Kanälen.
- Mehrere Solos und mehrere Mutes gleichzeitig sind möglich.

**Wirkung auf der Skriptseite:**
- Die Filterwirkung zeigt sich **direkt auf der normalen Skriptseite**, in Originalschrift und Zoomstufe. Kein eigenes Fenster (wie in Fade In, vom Anwender ausdrücklich nicht gewünscht).
- Szenenüberschriften bleiben als schmale, blasse Trennzeilen sichtbar; Szenen ohne sichtbaren Inhalt fallen weg.
- Derselbe Editor, keine Kopie: Sätze sind direkt bearbeitbar, Rückgängig wie immer. Im gefilterten Zustand zunächst nur vorhandene Zeilen bearbeiten, keine neuen Elemente anlegen, damit nichts unsichtbar landet.
- Solange etwas ausgeblendet ist, steht über der Seite deutlich, was fehlt, etwa „Solo: DARIUS, MARA“ bzw. „Ausgeblendet: ERZÄHLER, SFX“, mit „Alle zeigen“. „Alle zeigen“ kehrt an dieselbe Stelle im vollständigen Skript zurück, Cursor im zuletzt bearbeiteten Satz.
- Optional **„mit Stichwort“**: vor jedem sichtbaren Take blass die Zeile, auf die er antwortet. Voreinstellung aus, Wahl je Gerät gemerkt.
- Der Solo-/Mute-Zustand gilt nur für die laufende Sitzung und wird nicht in der Projektdatei gespeichert.
- Später möglich, nicht Teil dieses Auftrags: dieselbe Auswahl in der Story-Forge-Zeitleiste (Szenen ohne gewählte Rollen blass).

**PDF mit Filter:**
- Ohne aktiven Filter bleibt der normale PDF-Export unverändert.
- Mit aktivem Filter fragt der Export kurz: „Komplettes Skript“ oder „Nur die gefilterte Ansicht“. Voreingestellt ist das komplette Skript.
- Ein gefiltertes PDF trägt auf jeder Seite einen deutlichen Vermerk wie „Auszug: nur DARIUS, MARA“. Szenen- und Take-Nummern bleiben die originalen.
- Damit entstehen auch Geräusch-/Musikliste (Solo auf Atmo, SFX, Musik) und reines Dialogskript (Mute auf alle drei) als PDF.

## Übergabe zwischen Planung und laufender Implementierung

Die hier festgehaltenen Entscheidungen stammen aus der Produktplanung und persönlichen Abnahme. Ein anderer laufender Chat erhält neue Nachrichten oder Repository-Änderungen nicht automatisch.

- Der abgeschlossene Tauri-Prototyp-Auftrag erprobte den vorhandenen Web-Editor als Windows-Hülle. Die positive Sichtprüfung führt jetzt zur bestätigten gemeinsamen Entwicklungsrichtung. I19/I20 und weitere Bedienungsänderungen brauchen weiterhin einen konkreten Folgeauftrag.
- Vor der nächsten Bedienungs-/Funktionsentwicklung die relevanten Katalogpunkte aus dem aktuellen main in einen konkreten Auftrag übernehmen und ihren Eingang beim ausführenden Entwickler bestätigen lassen.
- Bei Übergabe genau benennen, welche Punkte jetzt umgesetzt und welche bewusst zurückgestellt werden; keine bloße allgemeine Zusicherung „alles berücksichtigt“.
- Bei Wahl der gemeinsamen Web-Grundlage die Bedienungsänderungen dort umsetzen und Browser sowie Desktop-Hülle prüfen. Keine parallele unabhängige Neuerfindung dieser Oberfläche in mehreren Threads.
- Entwürfe im Gespräch sind Entscheidungshilfen. Eine Integration ist erst durch einen konkreten Implementierungs- und Abnahmenachweis belegt.

## I11 – Dual Dialog: neue konkrete Anforderung vom 15.12.2026

**Am 17.12.2026 erneut bekräftigt:** Der Anwender möchte Dual Dialog als gelegentlich benötigte optionale Schreibfunktion weiterverfolgen. Der frühere Wunsch ist erhalten; es wird kein zweiter Katalogpunkt angelegt. Die normale spartanische Schreibansicht bleibt Standard. Dies ergänzt nicht die laufende gemeinsame Auslieferung.

Für die spätere Ausgestaltung: Ein einfacher Befehl für zwei zusammengehörige Sprecherblöcke, möglichst auch per Tastatur, ist eine naheliegende Bedienidee; genaue Auswahl, Kürzel und Menüposition sind noch nicht entschieden. Gleichzeitigkeit als gespeicherte fachliche Beziehung von bloßer Darstellung nebeneinander/untereinander unterscheiden. Nur die Ansicht zu wechseln darf weder die Zeitprognose verändern noch die gemeinsame Zuordnung verlieren. Wiederholt gleichzeitiges Ansetzen/Unterbrechen und normales anschließendes Weiterschreiben müssen möglich sein. Ohne KI im gemeinsamen Web-/Desktop-Kern, einschließlich echter PDF-/Sprecherunterlagen-Ausgabe vorsehen. Take-Zuordnung, Seitenumbruchregeln und Austauschkompatibilität vor dem späteren konkreten Auftrag spezifizieren, keine aktuelle fertige Unterstützung behaupten.


**Anwendungsfall:** Zwei Figuren setzen gleichzeitig an, unterbrechen sich, hören auf und beginnen erneut. Die Überlagerung soll bereits im Skript lesbar werden, auch wenn Sprecher getrennt aufnehmen.

- Zwei zusammengehörige Rollen-/Spielanweisungs-/Dialogblöcke stehen nebeneinander und beginnen auf derselben Höhe.
- Einfacher, gut erreichbarer Befehl zum Einschalten und zum Zurückstellen auf die Darstellung untereinander. Die genaue Position im Menü oder in der Werkzeugleiste später abstimmen.
- Text, Rollen, Sprechzusätze und Spielanweisungen bleiben bei der Umschaltung erhalten. Keine Umwandlung in eine Grafik.
- Der beschriebene mehrfache Wechsel/erneute gleichzeitige Einsatz muss darstellbar sein; eine bloß einmalige Gegenüberstellung zweier Namen reicht nicht.
- Die beabsichtigte Gleichzeitigkeit und ihre Bedeutung für die Laufzeitschätzung berücksichtigen; eine bloße Änderung der Ansicht darf die geschätzte inhaltliche Dauer nicht ändern. Genaue Überlagerungsregel später spezifizieren.
- Bei späterer Umsetzung Bearbeitung, Undo/Redo, Seitengrenzen, Speichern/Wiederöffnen, PDF und Sprecherunterlagen mitprüfen. Erhalt vorhandener Dual-Dialog-Informationen beim Import sowie Darstellung in Austauschformaten prüfen; aktueller Implementierungsstand nicht untersucht.
- Status: **gesammelt, noch nicht zur Implementierung beauftragt.**

### Konkretisierung vom 20.12.2026 – verbindlicher Bedienablauf

Diese aktuelle Präzisierung ersetzt die älteren offenen Angaben zu Auswahl und Menüplatzierung oben. Ausschließlich Web-App/PWA; die historische Desktop-Anforderung ist durch WEB_ONLY.md ersetzt.

**Ziel:** Zwei unmittelbar aufeinanderfolgende vollständige Takes stehen als bearbeitbarer Text nebeneinander, mit getrennten Take-Nummern und Rollennamen auf derselben Ausgangshöhe. Jeder Take umfasst Rolle, zugehörige Spielanweisungen und gesprochenen Text. Links steht der erste, rechts der zweite Take. Schriftgröße und Schnitte bleiben regulär; schmalere Spalten führen zu entsprechendem Textumbruch, nicht zu verkleinerter Schrift. Der anschließende normale Absatz beginnt unterhalb des längeren Takes.

**Zwei gleichwertige Bedienwege:**
- Ohne Auswahl: Cursor in der ersten Rollenzeile; „Dual Dialog“ verbindet diesen Take mit dem unmittelbar folgenden. **Ergänzung vom 25.12.2026:** Der Cursor darf ebenso im Dialog dieses Takes stehen. Das Auflösen soll entsprechend aus Rolle oder Dialog eines Paares möglich sein. Vom Anwender am 25.12.2026 bestätigt; es bleiben immer genau zwei Takes. Die gelbe Markierung in Sprecher-PDFs will er am fertigen Ergebnis beurteilen.
- Mit Auswahl: Zwei vollständige Takes einschließlich Rollen, Spielanweisungen und Dialog markieren; „Dual Dialog“ verbindet genau diese beiden.
- Ein Paar pro Aufruf. Bei mehr als zwei vollständig ausgewählten Takes nur die ersten beiden verbinden, die übrigen unverändert lassen. Keine geradzahlige Mehrfachauswahl oder automatische Serienpaarung verlangen.
- Unvollständige beziehungsweise ungeeignete Auswahl erzeugt keine unerwartete Paarung; kurzer verständlicher Hinweis. Keine Paarung über eine dazwischenliegende Szene, Regie, Musik-/Atmo-/SFX-Passage hinweg.

**Befehl und Rückweg:** „Bearbeiten → Dual Dialog“ als vereinbarte Menüplatzierung; derselbe Befehl löst ein vorhandenes Paar aus einer seiner Rollenzeilen wieder in die ursprüngliche Reihenfolge untereinander auf. Ein zusätzliches Vorkommen im vorhandenen Kontext-Untermenü „Skriptformat“ ist nur ein Vorschlag. Noch kein endgültiges Tastenkürzel; Strg+D wegen des Browserbefehls nicht ungeprüft übernehmen. Die inzwischen veröffentlichten Alt+L / Strg+M aus I02 erhalten.

**Wiederholte Einsätze:** Zwei Takes bilden ein Paar; danach kann eine normale Regieanweisung über die reguläre Textbreite folgen und anschließend ein weiteres eigenständiges Paar. Damit bleibt zweimaliges gleichzeitiges Ansetzen mit Pause dazwischen möglich. Keine privaten Referenztexte oder Screenshots ins öffentliche Repository übernehmen; synthetische Beispiele reichen.

**Erhalt und Abnahme:** Paarzuordnung dauerhaft im Dokument speichern, getrennte Rollenidentitäten und Take-Zuordnung erhalten. Bearbeitung, Auswahl, Undo/Redo, Seitenwechsel einschließlich langer Paare, Speichern/Wiederöffnen, PDF, Seitenübersicht, Solo/Mute und Sprecher-/Produktionsunterlagen zusammen prüfen. Bildschirm und PDF sollen dieselbe Paarung und passende Take-Nummern zeigen. Import vorhandener Fade-In-/Austauschinformationen gezielt untersuchen; keine bereits fertige Importunterstützung behaupten.

**Ergänzung – rollenbezogene Markierung im Dual-Dialog-PDF:** Der Anwender weist ausdrücklich darauf hin, dass die bisherigen Markierungen vollständiger Takes bei nebeneinanderliegenden Dialogen getrennt pro Spalte funktionieren müssen. In personalisierten Sprecher-PDFs und der Sammelausgabe nur den zugehörigen Take innerhalb seiner tatsächlichen Spaltenbreite hinterlegen, nicht über die gesamte gemeinsame Zeile bis in den benachbarten Dialog. Die bestehenden zum Take gehörenden Rollen-/Spielanweisungs-/Dialogbestandteile gemäß dem bisherigen Markierungsumfang erhalten. Bei zwei gewählten Rollen beziehungsweise Mehrfachbesetzung können beide Takes jeweils in ihrer eigenen Spalte markiert sein. Unterschiedlich lange Takes, Umbrüche innerhalb einer Spalte, Seitenfortsetzungen und die Seitenübersicht gezielt mitprüfen. Die Markierung kann technisch weiterhin aus Zeilenflächen bestehen, muss aber an Spalten und tatsächliche Take-Zuordnung gebunden sein. Keine zusätzliche Änderung an Rollenfarben, Textinhalt oder Spielzeit. Dies konkretisiert I11; kein eigener Implementierungsauftrag wird hierdurch gestartet.

**Spielzeit:** Die mit Anwender und Claude abgestimmte Berechnung einschließlich `hoerspieltempo/1` bleibt durch diesen Auftrag unverändert. Eine gesonderte künftige zeitliche Bewertung gleichzeitiger Takes erfordert eine ausdrückliche fachliche Beauftragung; die ältere allgemeine Überlagerungsidee oben ist dafür keine Freigabe.

**Umgesetzt mit V1.3 (25.12.2026):** Befehl unter Bearbeiten und im Kontextmenü unter Skriptformat; gespeichertes Paar an den Rollenzeilen; gemeinsame Seitenplanung für Editor und PDF, auch bei Paaren über eine Seite hinaus; eigene Spalte bei Markierung, Seitenübersicht und Take-Nummern; Fountain (`^`) in beide Richtungen und Import aus Final Draft. Noch nicht übertragen wird ein in Fade In angelegter Dual Dialog, weil dafür keine Beispieldatei vorliegt; die Takes kommen vollständig untereinander an. Tastenkürzel weiterhin offen.

Früherer **Stand:** Fachlich für einen eigenen Umsetzungsauftrag konkretisiert und vom Anwender gewünscht; hier nur auf ausdrücklichen Auftrag im Katalog dokumentiert. Keine Implementierung oder Veröffentlichung durch diese Katalogpflege gestartet. Im am 20.12.2026 geprüften Produktstand keine fertige Unterstützung in Modell, Seitenplanung oder PDF nachgewiesen. Ein späterer Implementierungsauftrag umfasst gemäß AUFTRAGSSTANDARD.md die vollständige Web-Lieferung.


## B07 – Web-Kontextmenü: Untermenüs abgeschnitten, Scrollbalken statt Überlagerung

Am 15.12.2026 durch Anwender mit Screenshot konkretisiert: Rechtsklick im Web-Editor öffnet das Kontextmenü. Beim Öffnen eines Untermenüs (unter anderem Fountain-/Format-Einträge; Beschriftungen im Screenshot teilweise verdeckt) wird dieses abgeschnitten. Horizontale und vertikale Scrollbalken erscheinen im Menübereich. Das Untermenü soll außerhalb der Fläche des Elternmenüs über dem Editor sichtbar und bedienbar sein.

- Reproduktion: Web-Editor → Rechtsklick im Skript → Eintrag mit Untermenü öffnen.
- Erwartung: Vollständiges Untermenü als darüberliegende Menüfläche; nahe Bildschirmrändern nach links/oben ausweichen. Kein horizontales Scrollen zum Erreichen eines Untermenüs.
- Bei tatsächlich zu langen Listen darf die jeweilige Liste vertikal scrollen, ohne ihre Untermenüs abzuschneiden.
- Mausweg zwischen Eltern- und Untermenü muss funktionieren; Außenklick, Auswahl und Escape müssen zuverlässig schließen. Tastaturbedienung mitprüfen.
- Derselbe sichtbare Fehlertyp wurde zuvor beim Datei-/Import-Menü gemeldet. Ob dieselbe technische Ursache vorliegt, ist noch nicht durch Codeprüfung festgestellt.
- Bei späterer Korrektur Datei-Menüs **und Rechtsklick-Kontextmenüs** sowie deren Untermenüs im Editor und an Bildschirmrändern gemeinsam prüfen. Prüfen, ob eine gemeinsame Menüimplementierung die getrennten Fehlerstellen vermeiden kann.
- Ein Tauri-Fenster übernimmt den Web-Editor; das Verpacken allein behebt diesen Web-Fehler nicht.
- Screenshot liegt im privaten Chat vor; nicht öffentlich ins Repository hochgeladen.
- Status: **gesammelt und konkretisiert, noch keine Implementierung beauftragt.**

## B08 – Dynamisch wechselnde Schriftunschärfe im Tauri-Prototyp: wieder offen

**Neuester Nutzerbefund vom 15.12.2026:** Die Schärfe ändert sich in Tauri abhängig von Cursorposition und Klicks. Einzelne Wörter, Absätze, Rollenname oder Besetzung wirken dann weich oder ausgefranst. Im Browser bleibt die Schrift bei vergleichbaren Cursorbewegungen laut Anwender gleich scharf.

- Importiertes CALVARIA sah zunächst scharf aus, vergleichbar mit Fade In, Web und der bisherigen Qt-Ausgabe.
- Deutlich beobachtet in einem neuen „Unbenannt“-Dokument mit eingefügtem Text. Beim Cursor bei „erklärt“ wirkt dieses Wort unschärfer als der Rest; auch LOTTE und die Besetzungsanzeige wurden als wechselnd unscharf beschrieben.
- Erwartung: konstante Schärfe beim Klicken, Cursorblinken, Wechseln des aktiven Absatzes und Schreiben.
- Der Screenshot dokumentiert einen Zustand; die zeitliche Veränderung ist der konkrete Nutzerbericht und muss reproduziert werden.
- **Status: wieder offener Darstellungs-/Abnahmemangel der Desktop-Ausgabe.** Die zwischenzeitliche Entwarnung aus dem statischen Vergleich ist überholt.
- Die bestätigte Entwicklungsrichtung Web/Tauri bleibt bestehen. Eine unvermeidliche Grenze von Tauri ist nicht nachgewiesen; eine erfolgreiche Korrektur ebenfalls nicht.

### Neuer Web-Befund und überprüfter öffentlicher CSS-Stand – 17.12.2026

Der Anwender beobachtet in der öffentlichen Webversion kurz eine leicht abweichende/weichere Schrift einzelner Zeilen beim Wechsel zwischen geöffneten Skripten. Nach erneutem Hin- und Herwechseln war die Stelle wieder scharf. Der Befund ist schwächer als das frühere deutliche cursorabhängige Tauri-Problem, aber als eigener Web-Reproduktionsfall zu erhalten. Die frühere Aussage „Browser stabil“ beschreibt den damaligen Vergleich und ist keine aktuelle pauschale Entwarnung. Der Anwender hat diese konkrete zeitliche Änderung beschrieben; sie wurde in diesem Chat nicht selbst im Browser reproduziert.

Direkt lesend abgerufen wurden die aktuelle öffentliche HTML-Seite https://larseickstaedt.de/Stromscript/ und ihre tatsächlich referenzierte Datei `assets/main-BjUL-gGJ.css`. Im öffentlichen CSS gilt für `#paper` weiterhin `zoom:1; transform:scale(var(--view-zoom)); transform-origin:top left; will-change:transform`. Zusätzlich steht für die Textflächen `text-rendering:geometricPrecision`. Die Regel `body.native-shell #paper { will-change:auto; }` gilt ausschließlich für die native Hülle, nicht allgemein im Browser. Originale Courier-Prime-Dateien und normale 12 pt sind im überprüften Quellstand weiterhin vorhanden.

Die zum dokumentierten öffentlichen Programmstand 7afb399 gehörige Quelldatei `web/src/style.css` erklärt ausdrücklich: Die transform-Ebene bleibt im Browser aus der Geschwindigkeitskorrektur 0.6.3 erhalten, während sie im damaligen WebView2-Stand wegen ClearType-/Schärfeproblemen deaktiviert wurde. Dies ist ein konkreter noch vorhandener plattformspezifischer Render-/Leistungsansatz, keine im neuen Auftrag freigegebene Verschlechterung zugunsten einer Fade-In-Nachahmung. Der Papier-Hotfix änderte laut Bericht weder Font noch Zoom oder Compositing. Die neue Web-Beobachtung beweist nicht, dass die transform-Ebene oder diese Text-Rendering-Einstellung ihr Auslöser ist.

Für den nächsten Haupt-Codex-Auftrag:
- Wiederholte Tabwechsel zwischen kurzen/längeren synthetischen Skripten, Rückkehr zur vorherigen Textstelle, Cursor-/Fokuswechsel und Schreiben bei 125/150 Prozent vergleichen; einzelne Zeilen vor/nach vollständigem Neuzeichnen beurteilen. Schärfe nicht nur an einem günstigen Standbild abnehmen.
- Fontladezustand, effektive Styles, Pixelpositionen, Zoom, Browser-/WebView2-Version und Geräteskalierung festhalten. Transform-/Compositing-Ansatz und vorhandene Browser-/Desktop-Ausnahmen gezielt vergleichen; keine Ursache ohne Reproduktion behaupten.
- Gemeinsame Web-/Desktopdarstellung soll dauerhaft bestmögliche Schärfe bei unveränderten Schriftmaßen und weiterhin flüssiger Eingabe bieten. Keine künstliche Schriftmodifikation oder Größenänderung und kein langsamerer Schreibpfad als pauschal akzeptierter „Kompromiss“. Falls CSS-Regeln geändert werden, Schärfe und ursprüngliche Schreibgrenzen zusammen am resultierenden Paket prüfen.
- Neueste Menü-/Funktionsarbeit erhalten; der neue Web-Befund ändert nicht den beschlossenen gezielten Rückbau des separaten GDI-Zeichendienstes. Keine weitere parallele Renderer-Implementierung in diesem Planungs-Chat.

Status: Befund und tatsächliche vorhandene CSS-Regeln dokumentiert; keine Produktänderung, kein Deployment, kein neuer Testlauf und keine bestätigte Ursache.

### Ergänzender direkter Bildvergleich

Der Anwender hat anschließend denselben kurzen Beispieltext in einem neuen Browserdokument und in Tauri gegenübergestellt. Auf den beiden privaten Screenshots wirkt Tauri insbesondere bei der blauen Besetzungszeile, dem fetten Rollennamen LOTTE und „erklärt“ weicher als die Browserdarstellung. Der sichtbare Browserzoom beträgt 150 %; den tatsächlichen Tauri-Zoom und DPI-/Schriftzustand bei Reproduktion auslesen, nicht allein aus ähnlicher Größe ableiten.

Dieser Vergleich stützt den Befund und liefert den Referenzfall für eine Korrektur. Die Bilder belegen nicht allein die technische Ursache oder den zeitlichen Ablauf beim Cursorwechsel. Screenshots verbleiben im privaten Gespräch und wurden nicht öffentlich ins Repository kopiert.

### Gezielte Untersuchung

1. Neues Dokument mit eingefügtem synthetischem Beispiel und importiertes Testdokument vergleichen.
2. Schriftladung, Zoom, Fenster-/DPI-Einstellung festhalten. In Tauri und Browser zwischen denselben Textstellen klicken; Cursorblinken und kurze Eingabe einbeziehen.
3. Vorher-/Nachher-Zustände beim Cursorwechsel vergleichen, möglichst als zeitliche Aufzeichnung. Ein einzelnes scharfes Standbild genügt nicht zum Schließen dieses Falls.
4. CSS-Skalierung und Raster-/Compositing-Verhalten untersuchen. Die zuvor gelesene Kombination von `transform: scale(var(--view-zoom))` und dauerhaftem `will-change: transform` bei `#paper` ist weiterhin eine Hypothese, keine bestätigte Ursache. Ebenso mögliche DPI-/Pixelpositions- und aktive Absatz-/Caret-Effekte nur anhand konkreter Vergleiche bewerten.
5. Eine begrenzte Vergleichskorrektur liefern. Stabile Schärfe und weiterhin flüssige Texteingabe müssen gemeinsam erhalten sein; keine blinde Rücknahme der Geschwindigkeitskorrektur.

**Ergänzung zum Claude-Auftrag:** Die bisherige Anweisung „B08 derzeit kein Hindernis, kein vorsorglicher Schriftumbau“ ist durch diesen konkreten neuen Befund überholt. B08 vor produktiver Ablösung der bisherigen Desktop-Ausgabe gezielt untersuchen. Keine weiteren Render-Experimente ohne Reproduktion beginnen.

## B09 – Graues Aufblitzen des Papiers beim Dokumentwechsel

Nutzerbeobachtung vom 15.12.2026:

- Zwischen bereits geöffneten Skripten über die Dokumentreiter wechseln.
- In der **Web-Version und im Tauri-Prototyp** erscheint der Papierhintergrund kurz grau, bevor er wieder weiß wird.
- In der bisherigen **Qt-Desktop-Version** tritt das nach Aussage des Anwenders nicht auf.
- Erwartung: Die Skriptseite bleibt beim Tabwechsel durchgehend weiß. Kein grauer Zwischenzustand oder sichtbares Aufblitzen.
- Gemeinsamen Web-Editor als mögliche Fehlerstelle untersuchen; Ursache noch nicht bestimmt. Nicht pauschal als Tauri- oder Schriftproblem behandeln.
- Bei einer späteren Korrektur mehrfaches Wechseln zwischen kurzen und langen Dokumenten, Seiten-/fortlaufende Ansicht und den üblichen Arbeitszoom prüfen. Cursor, Scrollposition, Undo-Zustand, Fokus und Eingabegeschwindigkeit erhalten.
- Status: **konkreter offener Darstellungsfehler; im Katalog gesammelt, keine Korrektur oder erfolgreiche Abnahme nachgewiesen.**

## B10 – Alle Dokumente schließen: echter Zustand ohne offenes Skript

Nutzerwunsch vom 15.12.2026:

- Auch das letzte Dokument darf geschlossen werden. Danach bleibt die Anwendung geöffnet, ohne Dokumentreiter, Papier, Cursor oder angefangene Szene 1.
- Kein automatisch neu angelegtes „Unbenannt“-Dokument als Ersatz.
- Erst eine bewusste Aktion „Neu“, „Öffnen“, „Importieren“ oder Wiederöffnen legt ein Dokument an/öffnet es. Kein Pflicht-Startassistent.
- Speichern/Verwerfen/Abbrechen bei ungesicherten Änderungen erhalten. Fehlgeschlagenes oder abgebrochenes Speichern schließt das Dokument nicht.
- Zustand ohne Dokument muss beim späteren Wiederöffnen eines Skripts und bei einem Neustart einer bewusst leeren Sitzung sinnvoll funktionieren; bestehende lokale Wiederherstellung erhalten.
- Status: gesammelt, keine Programmänderung erfolgt. Eine in diesem Chat begonnene Code-Lesung wurde auf Wunsch des Anwenders gestoppt.

## B11 – Seitenansicht / fortlaufende Ansicht: ruhiger, konstanter Button

Nutzerbeobachtung vom 15.12.2026:

- Der derzeitige beschriftete Schalter wechselt zwischen „Seiten“ und „Fortlaufend“. Dadurch ändert sich seine Breite und benachbarte Werkzeuge verschieben sich.
- Erwartung: konstante Schaltflächenbreite, keine springenden Abstände beim Umschalten.
- Bevorzugte Referenz: der feste Icon-Button in der bisherigen Qt-Desktop-Werkzeugleiste. Einheitliche Gestaltung mit den übrigen Werkzeugen.
- Verständlicher Tooltip, zugänglicher Name und eindeutige Zustandsanzeige. „Seitenansicht“ / „Fortlaufende Ansicht“ sind mögliche klare Bezeichnungen; endgültige Gestaltung bei der nächsten Oberflächenrunde prüfen.
- Beide Ansichten bleiben erhalten; Umschalten verändert keinen Skriptinhalt.
- Im Zusammenhang mit der späteren linken Navigation die gesamte Anordnung prüfen, diesen konkreten Breitenfehler aber nicht von einem kompletten Oberflächenneubau abhängig machen.
- Status: gesammelt, noch nicht implementiert.

## B12 – Spielanweisung innerhalb eines Dialogs / desselben Takes

Nutzerbeobachtung und Anforderung vom 15.12.2026:

Eine Figur beginnt z. B. wütend und spricht später lächelnd weiter. Solche Spiel-/Sprechanweisungen kommen im Hörspiel auch mitten im selben Dialog häufig vor. Dafür muss ein schneller Tastaturweg bestehen, ohne neuen Rollenwechsel und ohne manuelles Löschen, Umformatieren oder Ändern der Großschreibung.

**Gewünschter Ablauf:**
- Im laufenden Dialog direkt eine leere Spielanweisung einfügen, Cursor sofort zwischen den Klammern.
- Anweisung eingeben, mit Enter wieder im Dialog **derselben Rolle und desselben Takes** weiterschreiben.
- Bei Einfügung mitten im Absatz vorhandenen Text davor und danach unverändert erhalten; der Restdialog gehört hinter die eingeschobene Spielanweisung.
- Keine neue Rolle, kein zusätzlich erzeugter Take und keine neue Take-Nummer.
- Normales Enter am Dialogende darf weiterhin den üblichen nächsten Rollenabsatz erzeugen.

**Tastenkürzel als Vorschlag, noch nicht freigegebene endgültige Belegung:** Strg+Enter direkt im Dialog für „Spielanweisung einfügen“. Im gelesenen app-eigenen Keyboard-Handler ist kein eigener Strg+Enter-Befehl vorhanden; mögliche Standardbelegungen der Editorbibliothek und Plattformkonflikte vor Implementierung prüfen. Umschalt+Enter als bestehender weicher Zeilenwechsel erhalten.

**Zusätzlich gemeldeter Fehler:** Nach Enter aus dem Dialog erscheint eine vorgeschlagene nächste Rolle (z. B. DARIUS). Wählt der Anwender danach im Format-Dropdown die Spielanweisung, landet dieser Name blau und weiterhin großgeschrieben in der Anweisung. Reproduzieren und unterscheiden, ob der Name nur unbestätigt vorgeschlagen oder bereits bewusst eingegeben/übernommen war. Ein unbestätigter Vorschlag darf nicht versehentlich als gespeicherter Text in die Anweisung gelangen. Bewusst vorhandenen Text nicht pauschal löschen.

Vor einer Umsetzung den Ablauf an leerem/geschriebenem Dialog, mitten im Text, mit offenen Vorschlägen, nach Formatwechsel und mit Undo/Redo prüfen. Der neue Einfügebefehl soll ohne Maus benutzbar sein.

Status: **im Katalog gesichert, noch keine Programmänderung und kein umgesetztes Tastenkürzel.**

## B13 – Letzte Projekte als direktes Untermenü

**Bestätigter Bedienwunsch vom 16.12.2026:** Die bisherige zentrale Dialogbox „Letzte Projekte“ mit nebeneinander angeordneten Projektbuttons ist umständlich. Gewünscht ist stattdessen **Datei → Letzte Projekte → senkrechte Liste**, entsprechend dem vom Anwender gezeigten Fade-In-Beispiel. Ein Projekt direkt aus dem Untermenü wählen; kein zusätzlicher mittiger Auswahldialog.

Projektname als gut lesbarer Haupteintrag; nötige Ziel-/Herkunftsinformation verständlich, ohne die Liste mit langen technischen Statusangaben zu überladen. Vorhandene Projektidentitäten, Wiederherstellung und Schutz ungesicherter Änderungen erhalten. Das Untermenü muss wie bei B07 korrekt überlagern und an Bildschirmrändern erreichbar bleiben.

**Status:** Neuer bestätigter Wunsch, Umsetzung offen. Bestandteil der gemeinsamen Web-/Tauri-Bedienung. Diese Dokumentation ist keine zusätzliche parallele Programmänderung und ändert die Priorität des laufenden Kernumbaus nicht. Screenshots bleiben privat; nur der Bedienwunsch ist hier dokumentiert.

## B14 – Tab im leeren Dialog führt zur Sprechanweisung

**Bestätigter Bedienwunsch vom 16.12.2026:** Gewohnter Fade-In-Ablauf: Rollenname → Enter → leerer Dialog → Tab → leere Spiel-/Sprechanweisung. Hier ist Strg+Enter dem Anwender zu umständlich; Tab soll unmittelbar funktionieren.

- Im noch leeren Dialog unmittelbar nach einem Rollenabsatz führt Tab zur Sprechanweisung statt zu SFX. Keine neue Rolle und kein neuer Take; Cursor zwischen den dargestellten Klammern.
- Enter am Ende der Sprechanweisung führt zum Dialog desselben Sprechers/Takes zurück.
- Am Ende eines bereits geschriebenen Dialogs bleibt Tab → SFX ausdrücklich erhalten.
- B12/Strg+Enter für das Einfügen einer Sprechanweisung mitten in vorhandenem Dialog bleibt zusätzlich erhalten. Bestehenden Text und Auszeichnungen nicht löschen oder umdeuten.
- Abnahmefolge: Rolle eingeben, Enter, Tab, Anweisung schreiben, Enter, Dialog schreiben, Tab → SFX; Undo/Redo und bestehende Vorschlagsbedienung berücksichtigen. Keine pauschale Neubelegung von Tab in anderen Kontexten.

**Status:** Gesammelt, Umsetzung offen; gezielte Ergänzung für den gemeinsamen Web-/Tauri-Editor. Kein paralleler Programmeingriff durch den Planungs-/Abnahmechat.

## B15 – Ein Projekt, normales Speichern, automatischer Geräteabgleich

**17.12.2026 · Webversion am Arbeitsplatz.** Der [Anschlussauftrag für Codex A](WEB_WORKPLACE_AUFTRAG.md) führt die Browserbereitstellung und den geräteübergreifenden Arbeitsablauf auf dem gemeinsamen Stand von PR #17 zusammen. Ziel ist der direkte Browseraufruf ohne Installation. Die Desktop-Schriftabnahme ist davon unabhängig. Die Dokumentation des Auftrags ist kein Startnachweis einer externen Sitzung und keine Freigabe zur öffentlichen Umschaltung.

**Verbindliche Präzisierung vom 16.12.2026:** Die erste Beschreibung als kompaktere Drive-Verwaltung plus Speicherzielwahl greift zu kurz und ist als Hauptlösung überholt. Der Anwender lehnt das Prinzip getrennter „lokaler“ und „Drive-Dokumente“ im normalen Arbeitsablauf ab. Er will zu Hause schreiben und speichern und auf der Arbeit am selben Projekt weiterarbeiten, ohne Umwandlung, Hochladen, manuelle Übernahme oder bewusstes Synchronisieren. Eine Google-Verwaltung mit „Neues Drive-Dokument“ ist kein normaler Projekteinstieg.

**Gewünschter Standard nach einmaliger Einrichtung/Anmeldung:** Ein gemeinsames Projekt mit stabiler Identität. Neues Skript oder importierter Text wird im gewöhnlichen Arbeitsfluss benannt/gespeichert und bei aktivierter geräteübergreifender Ablage automatisch dieser zugeordnet; nicht erst durch einen gesonderten „nach Drive übernehmen“-Befehl. Normales Speichern und automatische Sicherung erhalten den Text lokal und veranlassen den dauerhaften automatischen Cloudabgleich. Bestehende Projektzuordnung bei weiterem Bearbeiten erhalten; keine neue Datei/Identität je Speicherung oder Gerätewechsel erzeugen. Zu Hause Desktop und auf der Arbeit Browser öffnen dasselbe Projekt über gemeinsame Öffnen-/Letzte-Projekte-Wege.

Intern dürfen und müssen lokale Dauerhaftigkeit, ausstehende Übertragung und bestätigte Cloudfassung getrennt bleiben. Oberfläche und Normalablauf zeigen aber ein Projekt. Nicht nur das aktive oder schon cloudmarkierte Dokument über „Speichern unter“ in einen anderen Dokumenttyp verwandeln. Eine ausdrückliche rein lokale Arbeitsweise sowie unabhängige Exporte/Kopien bleiben bewusst wählbare Alternativen; Kontoverbindung allein erteilt keine pauschale Freigabe, alte private Bestände automatisch hochzuladen. Bereits vorhandene lokale Projekte bei der nächsten bewussten normalen Speicherentscheidung verständlich einbeziehen; keine automatische Zusammenführung nach bloßem Namen.

**Offline/Fehler:** Eingaben lokal dauerhaft erhalten; Uploadabsichten über Neustart hinweg bewahren und bei wiederhergestellter Verbindung selbstständig fortsetzen. „Auf allen Geräten verfügbar“ bzw. bestätigter Cloudstand nur nach tatsächlicher Bestätigung. Solange neue Änderungen nur lokal sind, dies knapp und sichtbar benennen; beim Beenden erforderlichenfalls warnen bzw. sichere Fortsetzungsoption anbieten. Ausgeschaltete Rechner können nichts übertragen; keine Garantie eines aktuellen Standes am anderen Gerät ohne Netzwerkübertragung. Der Anwender darf nicht regelmäßig einen Verwaltungsdialog prüfen müssen. Gleichzeitige Geräteänderungen und Identitäts-/Kontokonflikte ohne stillen Textverlust behandeln.

**Zusätzlicher Listenbefund bleibt gültig:** Die gezeigten überhohen Projektkarten sind für 50–100 Dateien ungeeignet. Gemeinsamen Projektöffner als kompakte such-/sortierbare Liste gestalten; Versionsdetails erst bei Bedarf. Konto-/Technikeinstellungen vom Normalablauf trennen. Keine automatischen Löschungen, Umbenennungen oder Verschmelzung gleichnamiger Projekte.

**Abnahme:** Neues/importiertes Projekt → normales Speichern → anderes Gerät öffnen → dort ändern/speichern → am ersten Gerät wieder aufnehmen, ohne „Übernehmen“, „Hochladen“ oder „Jetzt synchronisieren“. Zusätzlich Offlineeingabe, Neustart, Wiederverbindung, offene lokale Änderungen beim Empfang, zwei Geräte und unterbrochene Übertragungen prüfen. Der vorhandene Datei-/Revisions-/Konfliktkern soll wiederverwendet werden.

**Status:** Produktanforderung präzisiert, Umsetzung offen; ersetzt die vorgeschlagene bloße Zielauswahl als vollständige Lösung. Screenshotreferenzen bleiben privat. Bereits dokumentierte Regel „Drive bevorzugt, direkt speichern ohne Verwaltungsübernahme“ wird hier konkretisiert.

### Ergänzung vom 20.12.2026 – Speichern, Offline-Arbeit und Wiederherstellung abnehmen

Im Fachchat „02 – Funktionen & Workflow“ als nächster Schwerpunkt besprochen. Vorhandene Implementierung und Nachweise zuerst prüfen; dieser Katalogeintrag ist kein Nachweis vollständiger Abnahme und startet keine parallelen Speicheränderungen.

**Konkreter Praxisfall:** Dasselbe Projekt im Studio, am Arbeitsplatz, auf Laptop und gegebenenfalls iPad bearbeiten. Zu Hause App und Projekt auf dem iPad vollständig laden und Offline-Neustart prüfen; unterwegs ohne Netz schreiben; zu Hause die App mit Internet öffnen, gegebenenfalls erneut anmelden und Übertragung bestätigen lassen; danach am Studiorechner den aktuellen Drive-Stand beziehen und den zuletzt unterwegs geschriebenen Text wiederfinden. Das bloße Einschalten eines Geräts oder „Drive verbunden“ beweist keine Übertragung beziehungsweise Aktualität. Ein noch offline befindliches Gerät kann seine neueren Änderungen anderen Geräten nicht mitteilen.

**Prüfumfang:** Lokale Autosicherung und tatsächlicher Wiederladeweg; Schließen unmittelbar nach Eingabe; Browserabbruch; Offline-Neustart; abgelaufene Anmeldung; Wiederverbindung und dauerhafte Uploadwarteschlange; PC-/iPad-Änderungen und Konflikte; voller Browserspeicher; beschädigter Einzeldatensatz ohne Verlust des Zugangs zu anderen Projekten; Programmupdate/Rückweg; Wiederherstellung älterer Fassungen; unabhängiger Skriptexport und erneuter Import. Vorhandene Tests weiterverwenden, konkrete Lücken reproduzieren und erst dann gezielt beheben. Echte Google-Konto-/Zweitgeräteprüfung und persönliche iPad-Abnahme von Simulationen unterscheiden. Während Wörterbuch-/Drive- oder anderer paralleler Arbeit Überschneidungen abstimmen.

**Besprochene Oberflächenvorschläge, noch keine einzeln freigegebene Endgestaltung:** Konto-Verbindung von Dokumentabgleich trennen; nach Öffnen „Stand wird geprüft …“, eindeutiger bestätigter Abgleichzustand, lokale Sicherung mit ausstehendem Upload und gegebenenfalls Zeitangabe, verständliche Konfliktmeldung mit Erhalt beider Fassungen. Kein Text darf Aktualität gegenüber unbekannten Offlineänderungen versprechen. Wiederherstellung leicht erreichbar und zunächst als Kopie; vollständige unabhängige .stromscript-Sicherung weiterhin einfach zugänglich. Dauerhaften Browserspeicher und Grenzen lokaler Backups prüfen, keine absolute Verlustfreiheit zusagen.

**Bezeichnung:** „Gemeinsames Projekt · Google Drive“ bezeichnet im aktuellen Code den Geräteabgleich desselben Projekts, keine Mehrpersonen-Zusammenarbeit. Vereinfachung als Vorschlag festhalten: Dateiname sowie getrennte Konto-/Speicherzustände reichen bei Drive-Projekten; „Nur auf diesem Gerät“ bleibt bei rein lokaler Ablage wesentlich. Nicht allein die Desktop-Stilllegung als Grund zum Entfernen der eigentlichen Abgleichfunktion verwenden.


## B16 – Exportname aus Projektname; ausschließlich bewusst gespeicherte Dateien im Zielordner

**Nutzerbefund vom 16.12.2026:** Nach Fade-In-Import und Speicherung trägt das Projekt korrekt seinen Namen, der PDF-Export schlägt jedoch generisch „Drehbuch.pdf“ vor. Zusätzlich entstehen auf dem Desktop neben Projektdatei und PDF Dateien mit „.stromscript-lock“. Beides ausdrücklich unerwünscht.

**Quellnachweis am Vergleichsstand 5f4550f:** web/src/refinement.ts übergibt beim PDF-Auftrag fest „Drehbuch.pdf“; auch Fountain nutzt einen generischen Namen. desktop-tauri/src-tauri/filestore/src/lib.rs legt neben jedem Schreibziel .<Dateiname>.stromscript-lock an und lässt die Datei absichtlich bestehen. Der Betriebssystem-Lock wird beim Freigeben/Prozessende gelöst; die verbleibende Datei ist kein Fehlerprotokoll und bedeutet allein keine weiterhin aktive Sperre. Punktpräfix versteckt Dateien unter Windows nicht verlässlich. Kein bestätigter Beleg für neue Sperrdateien bei jedem Speichern desselben Ziels.

**Verbindliche jüngste Präzisierung des Anwenders:** Im gewählten Speicher-/Exportordner dürfen ausschließlich die bewusst gespeicherten Projekt- bzw. Exportdateien dauerhaft liegen. Keine zusätzlichen technischen Dateien, weder sichtbar noch versteckt: keine Lock-/Log-/Metadatenbegleiter oder zurückbleibenden temporären Dateien. Auch automatisch daneben angelegte Sicherungsordner sind damit keine akzeptierte Standardlösung. Ausblenden oder ein Punktpräfix erfüllt die Anforderung ausdrücklich nicht. Versions-/Wiederherstellungsschutz intern verwalten; gesondert vom Anwender gewählte Sicherungsziele sind eine eigene bewusste Entscheidung. Vorhandene echte Sicherungen nicht ungefragt löschen. Bereits erzeugte eigene technische Altartefakte sicher bereinigen, ohne aktive Sperren anderer Prozesse zu unterlaufen. In Drive dürfen ebenfalls keine solchen technischen Begleiter veröffentlicht werden; eine bisherige Übertragung ist nicht nachgewiesen und muss überprüft werden.

**Erforderliche Korrektur:** PDF standardmäßig <Projektname>.pdf vorschlagen, z. B. KADAITCHA.pdf. Benutzbaren Dateinamen normalisieren, generischen Fallback nur bei tatsächlich fehlendem Namen. Projektname gemeinsam mit Text und Ausgabeparametern beim Start des Ausgabeauftrags festhalten; kein Nachlesen aus einem nach Tabwechsel anderen Projekt. Entsprechende Namenslogik bei weiteren Exportformaten konsistent berücksichtigen.

Native Sperrkoordination so gestalten, dass reguläres Speichern/Exportieren keine zusätzlichen dauerhaften technischen Begleitdateien im gewählten Benutzerordner hinterlässt. Dateiversionsprüfung, Schutz konkurrierender Prozesse, atomarer Ersatz und Sicherungen bleiben erforderlich. Aktive Lockdateien nicht schlicht nach jedem Schreiben unlinken: Der Quellkommentar benennt die dadurch entstehende getrennte Lockidentität. Eine saubere Windows-/prozessübergreifende Lösung verwenden und eventuell nötige interne Zustände außerhalb der sichtbaren Exportdateien verwalten, ohne Mehrbenutzer-/Zielidentität zu verlieren. Keine pauschale Löschung fremder oder möglicherweise verwendeter Dateien.

**Abnahme:** benanntes/importiertes/unbenanntes Projekt, PDF-Auftrag mit anschließendem Tabwechsel, mehrfaches Speichern desselben Ziels, zwei Schreiber, Fehler/Abbruch/Prozessende und Aufräumen eigener Altartefakte prüfen. Keine technischen Dateien neben normaler PDF/Projektdatei zurücklassen. Bestehende Projekt-/Exportinhalte erhalten.

**Status:** Bestätigter Bedienbefund, im Code eingegrenzt; Korrektur offen. Keine parallele Programmänderung durch diesen Planungschat.

## B17 – Schriftbild im direkten Vergleich mit Fade In

### B17 · Startfehler der Windows-Schriftausgabe am Arbeitsplatz, 17.12.2026

**Beobachtung beim lokalen Start von `4d61233`.** Windows meldet für `stromscript-gdi.exe` beim Laden der mitgelieferten `gdi/Qt6Core.dll` den fehlenden Einsprungpunkt `SetThreadDescription`. Die neue Schriftausgabe ist dort nicht nutzbar. Windows-Version der ausführenden Sitzung und konkrete DLL-Importkette sind ungeklärt. Der Screenshot und der darin sichtbare persönliche Pfad bleiben privat.

Der [Paketbau](https://github.com/StromschlagProductions/Stromscript/blob/4d612336c4585d9aa48d8f89cb40dea87dd07b01/.github/workflows/b17-native-surface.yml) verwendet Qt 6.8.3 und Windows Server 2022. [Qt 6.8](https://doc.qt.io/qt-6.8/windows.html) nennt für Windows 10 mindestens Version 1809. Laut [Microsoft](https://learn.microsoft.com/windows/win32/api/processthreadsapi/nf-processthreadsapi-setthreaddescription) ist die Funktion auf Windows Server 2016, Windows 10 LTSB 2016 und Windows 10 1607 nur über dynamisches Laden zur Laufzeit aus KernelBase.dll verfügbar. Eine ältere Windows-Umgebung ist eine plausible Ursache. Die Fehlermeldung allein belegt weder die Betriebssystemversion noch eine fehlende Schriftdatei.

**Einordnung des Anwenders vom 17.12.2026.** Für die Arbeit im Büro ist die Webversion vorgesehen. Die Meldung hält fest, dass sich die neue Desktop-Schrift auf diesem Rechner derzeit nicht beurteilen lässt. Daraus ergibt sich weder ein Auftrag für einen automatischen Wechsel der Schriftausgabe noch eine Voraussetzung für die Zusammenführung von B17 und Story Room. Die persönliche Beurteilung des Desktop-Schriftbilds bleibt offen.

**Bestätigte Anforderung vom 16.12.2026:** Die Schrift soll im direkten Vergleich mit Fade In eins zu eins dieselbe hochwertige, kräftig-kompakte Wirkung haben. Der Anwender empfindet STROMSCRIPT bei gleicher gewählter Schrift und 150 % als dünner/feiner und weniger angenehm. Eine erreichte stabile Schärfe allein ist keine gestalterische Abnahme. Keine künstliche Fettschrift, Konturen, Schatten, Ersatzschrift oder Veränderung von Dokumentschriftgröße und Ausgabe als Kaschierung.

**Von B08 trennen:** Der Anwender berichtet zuletzt, dass das frühere cursorabhängige Weich-/Scharfwerden im leeren Dokument bislang nicht mehr auffällt. B17 betrifft das dauerhaft andere Schriftbild. Keine erneute Layeränderung allein aufgrund dieser ästhetischen Differenz ohne Leistungs-/Stabilitätsvergleich.

**Quell-/Binärprüfung am Vergleichsstand 5f4550f:** Skriptbasis 12pt/12pt Courier Prime; regulärer @font-face mit eigener Regular-TTF, echte getrennte Bold/Italic/BoldItalic-Dateien. Die Regular-Datei nennt Courier Prime Regular Version 3.018, OS/2-Gewicht 400, SHA-256 72f793376f8e2841656bf21d77a5de010f2929bd6956a22ee848ad0c7eb978af. Repositorydateien fonts/ und web/public/fonts/ sind je Schnitt blobgleich. Keine Verdünnung/Deckkraftabsenkung oder Textkontur/-schatten im geprüften gewöhnlichen Skriptpfad. Papier wird per transform:scale vergrößert; Tauri nimmt will-change zurück. Statisch untersuchte hochgeladene Fade-In-EXE enthält GDI-/GDI+-Textimporte (CreateFontIndirectW/GdipDrawString); dies beweist allein weder den tatsächlich benutzten Textpfad noch seine Rasterparameter.

**Noch kein Ursachenbeweis:** Dieselbe angezeigte Fontbezeichnung ist kein Byte-/Versionsnachweis der tatsächlich von Fade In geladenen lokalen Datei. Diese Datei bzw. ihr tatsächlicher Hash und die Laufzeit-Fontauswahl von WebView2 wurden hier noch nicht am Benutzerrechner abgeglichen. Größe/Strichstärke/Pixelraster und Layoutbreite getrennt vergleichen; ähnliche Gesamthöhe des Blocks beweist keine identische Geometrie, im gelieferten Bild weichen Umbrüche ab.

**Vorgehen:** Zuerst begrenzter tatsächlicher Font-/Schnitt-/Maßstabsvergleich und Laufzeitprüfung der benutzten Fonts; dann nur belegte Ursache korrigieren. Erster Diagnoseabschnitt mit vereinbartem 30-Minuten-Arbeitsbudget statt unbegrenzter CSS-Versuchsreihe; Budget ist keine Fertigstellungszusage. Exaktes Gleichheitsziel beibehalten, technische Erreichbarkeit nicht ungeprüft versprechen. Vorher-/Nachherbild bei identischem Font, Inhalt, Ausschnitt, DPI und Maßstab; Eingabe, Cursor, Zoom und PDF erhalten. Private Referenzbilder/Anwendertexte nicht veröffentlichen. Unabhängige Featureentwicklung nicht durch offene Hardwarediagnose vollständig blockieren.

**Status:** Persönliche Schriftbildabnahme offen; gezielte Ursachenklärung ausdrücklich beauftragt. Die Prüfung dieses Planungs-/Abnahmechats hat noch keinen eindeutigen Laufzeit-Ursachenbeweis erbracht und keine Programmdatei verändert.

**Neueste persönliche Rückmeldung nach Gesamtaufnahme STROMSCRIPT/Fade In (d660602):** Der Anwender bewertet das Schriftbild weiterhin als schlechter. Keine B17-Abnahme und kein positiver Vorher-/Nachher-Nachweis. Die Aufnahme wurde im Zusammenhang mit dem vorgeschlagenen Start ohne GPU gepostet; dessen tatsächliche Aktivierung ist in diesem Chat nicht ausdrücklich bestätigt und darf aus dem Bild nicht als bewiesen gelten. Eine wirksame oder unwirksame GPU-Hypothese daraus nicht endgültig ableiten.

## B18 – KADAITCHA Compact: linke Take-Ziffern fett

**Ausdrücklicher Formatwunsch vom 16.12.2026 nach direktem Fade-In-Vergleich:** Im Layoutprofil KADAITCHA Compact sollen die vorne/links stehenden Take-Ziffern fett gezeichnet werden. Betroffen sind die Take-Nummern, nicht pauschal Szenen- oder Seitennummern. Dieselbe beabsichtigte Formatierung im Editor und in der PDF-Ausgabe vorsehen, echten vorhandenen Bold-Schnitt verwenden. Keine pauschale Verdickung des Dialogtexts und keine künstlichen Kontur-/Schatteneffekte.

Der bisher geprüfte CSS-Pfad setzt Take-Dekorationen auf font-weight:normal. Die konkrete linke Nummernformatierung gezielt korrigieren, andere Profile nicht stillschweigend mitändern. Nummerierung, Positionierung, Text und Undo erhalten.

**Status:** Neuer bestätigter Formatwunsch; Umsetzung offen. Getrennt von B17: Diese ausdrücklich gewünschte echte Fettschrift der Nummern ist keine Freigabe zur künstlichen Verdickung des gesamten Schriftbilds.

## I21 – Grundlegende Architekturprüfung statt fortgesetzter Einzelkorrekturen

Anwenderforderung vom 15.12.2026: Nach Abschluss des laufenden Entwicklungsauftrags die bestehende Anwendung von Grund auf sorgfältig untersuchen. Der bekannte Funktionsumfang und die erhaltenen Produktziele müssen die Grundlage bilden; strukturelle Mängel sollen durch sauberen Neuaufbau der betroffenen Teile behoben werden.

- Gesamten Daten- und Ereignisweg nachvollziehen: Tastatureingabe/Undo → maßgeblicher Dokumentzustand → Projektionen/Analyse → Pagination/Rendering/Zoom → lokale Speicherung/Drive.
- Ermitteln, was bei einem Tastendruck, einer Cursorbewegung, beim Cursorblinken und Tabwechsel tatsächlich ausgelöst wird. Mehrfachberechnungen, unnötige vollständige Dokumentdurchläufe und invalidierte Zwischenergebnisse sichtbar machen.
- Zuständigkeiten und Grenzen zwischen gemeinsamem Editor, Hintergrundarbeit und Plattformanbindungen prüfen. Künftige Module dürfen Schreiben und Zeichnen nicht unkontrolliert blockieren.
- Schriftdarstellung, Seitengeometrie, Zoom, Eingabepositionen und Leistungsoptimierungen gemeinsam bewerten. Eine Verbesserung darf keine Verschlechterung an anderer Stelle verdecken.
- Dateiidentitäten, Wiederherstellung, atomare Speicherung, Konflikte und bestehende Projektdaten in die Architekturprüfung einbeziehen.
- Befunde mit konkretem Quellcode, nachvollziehbarer Ursache und geeigneten Mess-/Reproduktionsfällen belegen. Technische Testerfolge von persönlicher Bedienungsabnahme trennen.
- Für betroffene Komponenten begründet entscheiden: erhalten, vereinfachen/überarbeiten oder neu implementieren. Einen gegebenenfalls nötigen umfassenderen Neuaufbau nicht pauschal ausschließen; ebenso nicht ohne Befund alle funktionierenden Teile verwerfen.
- Bei Neuaufbau kompatible Dokumente, Importdaten, Rollen-/Take-Identitäten, Casting und Sicherungen erhalten. Vorher-/Nachher-Verhalten und tatsächliches Schreiben vergleichen.
- Verständliche Bestandsaufnahme und einen priorisierten, begrenzten Umsetzungsplan liefern; keine bloße Sammlung unverbundener Mikro-Patches.
- Geeignete Programmiersprachen allein garantieren keine gute Architektur. Entscheidend sind Datenfluss, Arbeit pro Ereignis, klare Zuständigkeiten, Wartbarkeit und praktisch geprüfte Qualität.

Status: **Anforderung gesichert. Architekturprüfung oder Neuimplementierung wurden in diesem Chat nicht begonnen.** Der laufende Entwicklerauftrag wird damit nicht stillschweigend durch einen sofortigen Gesamtneustart ersetzt. Vor der anschließenden Integration weiterer großer Module konkret beauftragen.

## I22 – Dunkler Gehäuselook, plastische Verläufe und neutrale Auswahl

**Gestaltungswunsch vom 16.12.2026:** Die Umgebung des Skripts soll die dunkle Farbwelt der Stromschlag-Pluginserie mit ausdrücklich gewünschten leichten plastischen Verläufen, feinen Licht-/Schattenkanten und zurückhaltend gewölbten Bedienelementen aufnehmen. Kein ausschließlich flacher Look. Das Papier bleibt reinweiß (#FFFFFF); Skripttext, sämtliche Formatfarben, Schriftgeometrie, PDF und Druck bleiben erhalten.

Vom Anwender gelieferte Ausgangspalette: Gehäuse #15191E; dunkle Displays #090D11; Bedienelemente #272D34; Gold #E0AA5A; ursprüngliche aktive Fläche #76542C; Signalgrün #77C4A2; Statusgrün #79D5A0; Dynamikgold #D6A057; Graublau #8296A8; Haupttext #EEEEEE; Sekundärtext #AAB4BE; Rahmen #39434D.

**Aktuelle Korrektur nach erstem App-Screenshot:** Gold für den aktiven Dokumenttab und die aktuelle Szene gefällt ausdrücklich nicht. Diese Auswahlzustände neutral in hellerem Grau gestalten, orientiert an der Nebeninfo-Farbe #AAB4BE. Die ursprüngliche Zuordnung von Gold/Braun zu diesen Auswahlzuständen ist damit überholt. Für Text, Markierung und Auswahlfläche passende Kontraste getrennt festlegen; keine unbesehene Kombination heller Schrift auf heller grauer Vollfläche. Die genaue neue Grau-Flächenfarbe ist noch nicht persönlich bestätigt. Auch der Gesamteindruck des ersten Entwurfs ist noch nicht freigegeben.

Statische Verläufe betreffen das Gehäuse um den Editor. Keine neuen Filter, Animationen oder Compositing-Einstellungen an Papier/Text. Der gemeinsame Web-/Tauri-Look wird an tatsächlichen App-Aufnahmen mit synthetischen Inhalten beurteilt. Screenshotreferenzen bleiben privat.

**Status:** Folgegestaltung beauftragt/erster Entwurf gezeigt; neue neutrale Auswahl angefordert, persönliche Gestaltungsabnahme offen. Nicht Bestandteil einer pauschalen Freigabe des Kernumbaus.

## Vollständigkeit und Pflege

Die Sammelliste enthält Überblickspunkte und einzelne konkrete Anforderungen. Sie ersetzt nicht die Details in MASTERPLAN, historischer ROADMAP, Modulübergaben und bisherigen Auftrags-/Ergebnisberichten. Insbesondere waren Erzählmodelle wie Save the Cat schon im Masterplan enthalten; sie waren in der Erstanlage dieser Liste lediglich zu stark zusammengefasst.

Für weitere Konsolidierung pro Bereich festhalten: gewünschtes Ziel, Quelle, bereits vorhanden / vorbereitet / fehlend / ungeprüft, und nächster ausdrücklich freigegebener Schritt. Bei Unklarheit „ungeprüft“ statt eines erfundenen Erledigt-Status. Noch keine vollständige Code-Bestandsaufnahme durchgeführt.

## Konkretisierte frühere Ideen – Rekonstruktionsabgleich 15.12.2026

Die folgenden Details wurden aus vorhandenen Repository-Unterlagen und gezielter Recherche früherer STROMSCRIPT-Gespräche ergänzt. **Wünsche sind keine aktuellen Implementierungsnachweise.** Historische Berichte belegen einen damaligen gemeldeten Stand; die heutige Umsetzung ist vor jedem Folgeauftrag zu prüfen. Gesprächsbeiträge des Assistenten sind, wo relevant, als besprochene Ausgestaltung/Vorschlag gekennzeichnet.

### I05 – HörTalk-Casting-Aufruf und Anschreiben

Rekonstruierter Nutzerwunsch aus dem Gespräch vom 14.12.:

- Vollständigen Casting-Aufruf aus einer wiederverwendbaren Vorlage erzeugen, nicht nur eine knappe Rollenliste.
- Cover, Einleitung, Genre, Laufzeit, Angaben zu Lektorat und Produktion.
- Vergebene und offene Rollen; Alter/Geschlecht, Beschreibung und automatisch ermittelbare Take-Zahlen.
- Pro Rolle bewusst auswählbare Beispieldialoge/Probetakes und Aufnahmebedingungen.
- Ergebnis frei bearbeitbar; Ausgabe als BBCode, HTML und Klartext für HörTalk/Forum.
- Abschlussmitteilungen und Sprecheranschreiben vorbereiten.
- Nur Text erzeugen/exportieren: kein automatisches Veröffentlichen oder Versenden.

**Castingverwaltung:** Rollen vorab anlegen oder aus dem Skript ableiten; Rolle und Sprecher unterscheiden. Bewerber mit Forumsalias, optionalem Namen, Hörproben, Hörstatus, privaten Notizen, Favorit und finaler Auswahl. Dieselbe Person bei Mehrfachbewerbungen/Mehrfachbesetzung wiederverwenden. Vorhandene Funktionen gezielt verbessern, keine Neuanlage bereits erfasster Daten.

### I06 – Sprecherunterlagen, Berichte und Koordination

Rekonstruierte Nutzerwünsche und dokumentierte Produktziele:

- Vollständiges Skript-PDF je Sprecher, eigene Rolle(n) mit Textmarker hervorheben; gewünschte Standardhervorhebung gelb.
- Mehrere Rollen desselben Sprechers gemeinsam hervorheben.
- Batch-/Sammelexport mit automatisch sinnvollen Dateinamen.
- Optionaler SOLO-/Auswahlmodus behält klassisches Layout, Szenenbezug und Take-Nummern; keine bloße unformatierte Textsammlung.
- Ausgewählte Szenen, Takes mit optionalem Kontext und Begleitblätter mit Seitenbezug ausgeben.
- Berichtsziele und bestehende Berichtstypen: Gesamtskript, Rollen-/Sprecherskripte, Takelisten, Rollen-/Sprecher-/Besetzungs-/Szenenübersichten, Besetzungsmatrix, Schauplätze, Credits, Dialogübersicht, SFX-/Geräusch-, Atmo-, Musik- und zusammenfassender Sounddesignbericht. Ein vorhandener Tabellenbericht belegt noch nicht den gewünschten vollständigen Sprecher-PDF-Workflow.
- Kennzahlen je Rolle: Takes, Wörter, beteiligte Szenen und geschätzte Sprechdauer.
- Vorhandene CSV-, Zwischenablage- und PDF-Ausgaben erhalten. XLSX und spezialisierte mehrspaltige Berichtsgestaltung stammen aus historischen offenen Punkten; sie bleiben Prüfideen, keine neu bestätigten Pflichtfunktionen.
- Private Bewerbernotizen gehören nicht in öffentliche Berichte oder Sprecherunterlagen.
- Koordination mit **Angeschrieben**, **Zusage**, **Skript/Info verschickt**, **Takes eingereicht**; optionale Fristen, Nachaufnahmen/Retakes und Notizen. Auch Produktionsaufgaben ohne eigene Dialogrolle berücksichtigen.
- Credits beziehen sich auf dieselben Personen wie die Besetzung.

### I14 / I12 – Produktion und Zusammenspiel mit anderen Werkzeugen

Rekonstruierter Nutzerwunsch vom 14.12.:

- Optionales Produktionsmodul getrennt vom Schreiben und von Berichten.
- Fortschritt für Schnitt, Atmo, SFX, Musik und Mix.
- Score-/Musikplanung.
- Hinweis, wenn ein bereits geschnittener Take im Skript nachträglich geändert wird.
- Zusammenarbeit mit dem eigenen Produktionstool weiterverfolgen. Historisch wird **Control Room** ausdrücklich als Austauschziel genannt; der Bericht 0.4 nennt eine Prüfung gegen dessen tatsächlichen Fountain-Parser als offen.
- Aktuelle Toolbezeichnung, Datenvertrag und gewünschter Übertragungsweg vor Integration anhand des konkreten Projekts prüfen. Kein vorhandener automatischer Austausch behauptet.

### I04 – Ein Projekt, benannte Fassungen und Lektorat

Rekonstruierte Nutzerwünsche vom 14.12.:

- Ein Hörspielprojekt mit benannten, durchschaltbaren Fassungen: Ursprungsfassung, Lektorat 1/Überarbeitung, Lektorat 2/Überarbeitung, finale Produktionsfassung. Beispiele, keine feste Obergrenze.
- Vergleich auch bei verschobenen, eingefügten oder entfernten Szenen.
- Einzelne Szenen/Takes aus früheren Ständen wiederherstellen.
- Alternative Dialogfassungen erhalten.
- Eigene dezente Notizen und Lektoratsanmerkungen.
- Lektorin soll gezielt lesen und kommentieren können, nicht unmittelbar den Skripttext verändern; keine Echtzeit-Mitautorenzusammenarbeit.
- Bestehenden PDF-Anmerkungsworkflow möglichst weiter ermöglichen.

Besprochener technischer Vorschlag, noch nicht als endgültige Dateiformatentscheidung behandeln: Fassungen innerhalb eines Projekts/.stromscript-Dokuments, stabile Szenen-/Take-Identitäten, fassungsbezogene Kommentare; Produktionsfassung mit fixierten Nummern.

### I03 / I08 – GEORGE, STEVEN, Creative Room und STORYFORGE

#### Freie Ideen auf passende Storytypen und Vergleichswerke beziehen – 17.12.2026

**Neuer bestätigter Funktionswunsch für den späteren GEORGE-/STEVEN-/StoryForge-Ausbau.** Der Autor schreibt seine Idee frei hin. Eine optionale Assistenz soll darin mögliche Erzählmuster erkennen und begründet vorschlagen: „Das könnte zu diesem Storytyp passen; einen ähnlichen Konfliktmechanismus verwendet dieses bekannte Werk.“ Der Anwender nennt als Bezug Blake Snyders Save-the-Cat-Typen, insbesondere Monster in the House, und bekannte Filme/Geschichten als verständliche Vergleiche. Keine vorab auszufüllenden Figuren-/Beatkarten oder Pflichtfragebögen.

- Fachlich unterscheiden: Save the Cat beschreibt zehn Storytypen/Genres; das 15-Beat-Sheet beschreibt den möglichen Ablauf einer Geschichte. Storytyp-Vorschlag und bereits vorhandene Erzählmodell-/Zeitachsenebene sind unterschiedliche Dinge. Die gesamte Erzählmodellbibliothek stammt nicht pauschal von Snyder.
- Auf Grundlage von Ziel, Konflikt, Bedrohung, Figurenentwicklung und tatsächlichen Aussagen im freien Text wenige plausible Kandidaten samt Begründung und Gegenargumenten vorschlagen. Motiv-/Orts-Schlagwörter allein sind keine verlässliche semantische Zuordnung. Bei wenig Material vorläufig bleiben und gegebenenfalls eine hilfreiche Frage im Gespräch stellen.
- Mischformen und Alternativen zulassen. Keine eineindeutige Klassifikation, unkalibrierten Prozentwerte, automatische Qualitätsbewertung oder Pflichtstruktur behaupten. Typen sind mögliche Lese-/Entwicklungswerkzeuge; die Entscheidung bleibt beim Autor. Keine eigenmächtige Umschreibung der Idee und keine automatische Übernahme in Kanon, Beats oder Timeline.
- GEORGE und STEVEN können denselben Ansatz unabhängig unterschiedlich deuten, ihre Gründe vergleichen und einander widersprechen. Keine künstlich vorgeschriebenen Meinungsverschiedenheiten; sachlich begründete Übereinstimmung ebenfalls möglich. Die frühere Idee zweier optional verschiedener lokaler Modelle und anschließender Gegenkritik berücksichtigen.
- Konkrete bekannte Vergleichswerke nur mit erklärter struktureller Gemeinsamkeit und relevanten Unterschieden nennen. Nicht aus gleichem Genre auf gleichen Plot schließen und keine unbekannten Filme, Szenen oder Quellen erfinden. Die im Gespräch genannten privaten eigenen Werke nicht ohne tatsächlich zugängliche Texte in eine Kategorie einordnen; ein Titel allein ist keine Analysegrundlage.
- Nutzerfluss: frei schreiben und weiterdenken; bei aktivierter optionaler Assistenz passende Hinweise im zugehörigen Gespräch anbieten. Keine dauernden Pop-ups, erzwungenen Fragen oder zusätzlichen Menükaskaden. Genaue Auslöseart und Oberfläche sind noch auszugestalten.
- Typdefinitionen, kurze eigene Erläuterungen und Referenzwissen können ohne KI im gemeinsamen Web-/Desktop-Kern bereitstehen. Die automatische inhaltliche Einordnung beliebiger freier Ideen als modellgestützte Interpretation behandeln, nicht mit einer einfachen Stichwortregel als bereits zuverlässige Analyse ausgeben. Mit verfügbarer lokaler Ollama-Anbindung später offline ausführbar; gewöhnliches Schreiben/Sammeln und Referenzwissen bleiben ohne KI zugänglich.
- Vorschläge beziehen sich auf das aktuelle Projekt und dessen tatsächliche Textfassung; angenommene Inhalte und Unsicherheit kenntlich halten. Nicht nebenbei private Ideen oder Skripte an fremde Onlineangebote übertragen. Keine automatische neue Modellinstallation oder Recherche während des Schreibens voraussetzen.

Zur fachlichen Klärung direkt gelesene Primärquellen: https://savethecat.com/genre-mapper , https://savethecat.com/get-started und https://savethecat.com/genre/your-logline-template-for-each-save-the-cat-genre . Eigene kurze Referenzbeschreibungen mit Quellen verwenden; keine vollständigen fremden Lehrtexte oder Film-Beat-Sheets kopieren.

**Status:** Als Anschlussidee aufgenommen, noch nicht implementiert oder als zuverlässig qualifiziert. Keine Erweiterung oder Unterbrechung der jetzt laufenden gemeinsamen Windows-/Web-Auslieferung. Dies ist keine neue verpflichtende Snyder-Plotmethode für den Autor.

#### Dezente Porträts für GEORGE und STEVEN – 17.12.2026

**Aktuelle Präzisierung nach Bs Abschluss:** Beide Porträts sollen schon in der kommenden Oberfläche klein und dezent mit Namen im bestehenden Story-Room-Kopfbereich sichtbar sein. Die frühere Kopplung an einen bereits fertig nutzbaren Assistentenbereich ist aufgehoben; eine rein visuelle Einbindung braucht keine Ollama-Funktion. Haupt-Codex übernimmt dies im gemeinsamen Lieferstand, einschließlich Offline-Assetaufnahme und einer echten Aufnahme. Keine neue Navigation oder leere KI-Chatmaske. Die historische Beschreibung der bislang nur vorbereiteten Datei bleibt als damaliger Status erhalten. Vollständige aktuelle Anweisung im Anfangsabschnitt von [AUFTRAG_20261217_HAUPTCODEX.md](AUFTRAG_20261217_HAUPTCODEX.md). Diese Dokumentation ist keine schon erfolgte Umsetzung oder automatische Benachrichtigung.

Der Anwender hat ein gemeinsames Bild mit zwei runden Puppenporträts zur späteren dezenten Einbindung von GEORGE und STEVEN im Story Room beziehungsweise StoryForge bereitgestellt. Dieses konkrete Bildmaterial verwenden, keine ungefragte Neuzeichnung oder Ersetzung. Der Bereichsname ist durch diesen Wunsch nicht abschließend entschieden.

- Die beiden Porträts als zurückhaltende visuelle Kennzeichnung der optionalen Assistenten einplanen. Den Arbeitsbereich zum Schreiben, Entwickeln und Analysieren nicht mit großen Bildern überladen. Konkrete Größe, Position und Interaktion sind noch nicht festgelegt.
- Daraus weder einen neuen Pflichtbereich noch zusätzliche Untermenüs, eine Animation oder automatisch beginnende Gespräche ableiten. Vorhandene Vorgaben zu freiwilliger Assistenz und vollständiger Nutzung ohne KI erhalten.
- Status: gestalterischer Wunsch aufgenommen, noch nicht in der App umgesetzt. Mit dem aktuellen Dreifachauftrag ist das ausdrücklich zur App-Verwendung bereitgestellte Original unter assets/assistants/george-steven-original.webp erreichbar abgelegt: 126.246 Bytes, SHA-256 e61f9d217e254146355f16721fd167c0520ee55b30e401167524ce3787fea837. Herkunft und Grenzen stehen in assets/assistants/README.md. Kein automatischer Zugriff anderer Sitzungen auf private Chatbilder behauptet; diese konkrete Projektressource ist im Repository verfügbar. Eine tatsächliche KI-Anbindung wird durch die Bildbereitstellung nicht vorgetäuscht.


#### Übergreifende Web-Verfügbarkeit und umfassende optionale Assistenten – 16.12.2026

Der Anwender hat am 16.12.2026 ausdrücklich daran erinnert, dass diese Vorgabe bereits bestand und **für sämtliche geeigneten Funktionen** gilt, nicht nur für die Szenen-Timeline oder Erzählmodelle. Die Klarstellung korrigiert eine zu enge Zusammenfassung; sie ist keine neue Entscheidung oder neue Erklärungspflicht des Anwenders:

- Möglichst alle Fachfunktionen im gemeinsamen Web-/Desktop-Kern anbieten. Nicht-KI-Funktionen dürfen weder Ollama-Zugriff noch GEORGE/STEVEN voraussetzen. Die Web-Ausgabe soll so weit technisch möglich denselben fachlichen Umfang erhalten und nicht zu einer bloßen Vorschau oder unnötig reduzierten Schreibfassung werden.
- Dazu zählen insbesondere Spielzeitberechnung, Timeline, Modellwahl und Schema-Ebenen, regel-/wissensbasierte Dramaturgiehilfen, Rollen-/Szenenanalysen, geeignete Sprachwerkzeuge, Fassungsfunktionen, Casting, Sprecherkoordination und Berichte. Dies konkretisiert das plattformübergreifende Ziel und beauftragt nicht automatisch die sofortige Implementierung sämtlicher Module.
- GEORGE und STEVEN sollen auf dem Desktop umfassende optionale Unterstützung in allen jeweils fachlich geeigneten Bereichen bieten: aktuelles Skript und vorhandene Projektinformationen einbeziehen, Zusammenhänge erklären und Vorschläge machen. Sie ergänzen die regulären Werkzeuge; das Fehlen, Abschalten oder Scheitern eines Sprachmodells schaltet die unabhängigen Funktionen nicht ab.
- Die Assistenten sind nicht auf ein isoliertes Gespräch neben dem Skript oder nur die Timeline-Verknüpfung begrenzt. Bereits erhaltene Ziele zu Stoffentwicklung, Treatment, Figuren, Kanon, Mystery, Konsistenz, Regie, hörbarer Vermittlung und Produktion bleiben erhalten. Keine ungefragten Textänderungen oder Pflicht-Metadatenpflege.
- Ollama ist ein optionaler technischer Anbieter, keine generelle Fachabhängigkeit. Regel-/Wissenshilfen ohne Sprachmodell von zusätzlichen kontextbezogenen KI-Interpretationen und Generierung unterscheiden; keine unechte semantische Analyse vortäuschen.
- Browserzugänge zu zusätzlichen Assistentenleistungen so weit möglich offenhalten, statt sie aufgrund einer lokal vorgesehenen Ollama-Anbindung pauschal auszuschließen. Eine konkrete weitere Anbindung sowie die bewusste Wahl/Einwilligung für externe Verarbeitung sind damit noch nicht entschieden. Keine kostenpflichtige Voraussetzung fürs Schreiben.
- Unvermeidbare technische Plattformunterschiede konkret begründen und sauber kapseln. Gemeinsame Fachlogik, Dokumentidentität/Revision und Datenmodell erhalten; zusätzliche Analyse nicht in den kritischen Tastaturpfad legen.

Diese Bestätigung gilt zusätzlich zu I01, I02, I04–I09 und den weiteren geeigneten Bereichen. Zusammenfassend auch in `AGENTS.md` und `docs/MASTERPLAN.md` verankert. **Status:** Bereits bestehendes Entwicklungsprinzip und Funktionsziel gegen die zu enge Zusammenfassung abgesichert; kein Produktcode geändert und kein neuer Nebenauftrag für die laufende Schriftintegration gestartet.


Erhaltene Rollenverteilung aus früheren Gesprächen und AUFTRAG_03:

- **GEORGE / Story Architect:** Stoffentwicklung, Geschichte, Figuren, Mythologie/Mystery, Geheimnisse, Dialoge und Erzählstruktur.
- **STEVEN / Director:** Regie, Inszenierung, Spannung, Emotion, Hörbarkeit, Akustik, Musik/SFX und Produktionsfragen.
- Beide beziehen sich auf dasselbe Skript und bleiben freiwillige Hilfen ohne eigenmächtige Textänderungen.
- Vorhandene STORYFORGE-Forschung und narrative Wissensbibliothek wiederverwenden; lokale Ollama-Anbindung. Keine kostenpflichtige KI-Voraussetzung fürs Schreiben.
- Unterscheidung zwischen bestätigtem Kanon, Interpretation und Vorschlag; Varianten erst nach bewusster Übernahme verbindlich machen.

Als frühere besprochene Ausgestaltung rekonstruiert:

- Exposé und Treatment im Projekt zugänglich halten.
- GEORGE bevorzugt hilfreiche Fragen; Figurenwissen, Wendepunkte und Abweichungen zwischen Treatment und Skript untersuchen.
- STEVEN prüft, was hörbar vermittelt wird: **„Let them hear it, don't tell them.“**
- Creative Room ermöglicht gemeinsame Diskussion der Perspektiven; der Autor entscheidet.
- Projekt-/Seriengedächtnis, Kanon und Chronologie sollen aus vorhandenen Texten gepflegt/abgeleitet werden, statt Pflichtkarten oder Metadatenformulare zu verlangen.

**Erzählmodelle:** Save the Cat, Heldenreise, Drei-Akt-Struktur, Story Circle und eigene Mystery-Modelle. Inhaltliche Orientierung auch ohne Zielspielzeit; zeitliche Orientierung bei vorhandener Laufzeitbasis. Keine verpflichtende Strukturwahl, Projektfragebögen, Figurenpflege, Beats, Szenenkarten oder manuelle Spannungsbewertung.

#### Zuschaltbare Erzählmodell-Ebene auf der Szenen-Timeline – 16.12.2026

**Neue konkrete Verbindung von I03/I08 und I01:** Der Anwender möchte ein Erzählmodell auswählen und dessen dramaturgische Phasen, Orientierungspunkte und mögliche Wendepunktbereiche über/oberhalb der farbigen Szenenbalken auf derselben Timeline einblenden können. So lässt sich freiwillig vergleichen, wie die eigene Geschichte zeitlich zum gewählten Schema steht. Es handelt sich um eine Analysehilfe im über I19 erreichbaren Hauptarbeitsbereich, nicht um eine neue Pflichtstruktur des Skripts.

- Die bereits bestätigten Modelle erhalten: **Save the Cat, Hero's Journey/Heldenreise, Drei-Akt-Struktur, Story Circle und eigene Mystery-Modelle**. Weitere Modelle über einen erweiterbaren Modellkatalog ergänzen können. Keine vollständige Liste aller je erwähnten Modelle oder „tausender“ implementierter Schemata behaupten; gesicherte vorhandene Definitionen und gewünschte Erweiterungen getrennt führen.
- Schema-Ebene unabhängig ein-/ausblendbar; Szene, Dauer und kumulierter Zeitbezug bleiben lesbar. Ein Wechsel des Modells verändert weder Skripttext noch Szenenreihenfolge, Laufzeitprognose oder verbindlichen Kanon. Freies Schreiben ohne gewähltes Modell bleibt vollständig möglich.
- Bei vorhandener geschätzter Gesamtspielzeit oder bewusst gesetzter Zielspielzeit lassen sich modellabhängige relative Phasen auf die gemeinsame Minutenachse beziehen. Die verwendete Bezugsbasis sichtbar machen; eine vorläufige Laufzeitschätzung und ein unvollständiges Skript nicht als fertige Gesamtstruktur ausgeben. Ohne Zeitbasis bleiben qualitative Hinweise zu Inhalt und Struktur nutzbar.
- Modellpositionen als Orientierung bzw. modellabhängige Bereiche anzeigen, nicht als universell richtige feste Minuten oder automatisch erkannte Tatsachen. Keine starren Warnungen, Pop-ups oder „Fehler“-Wertungen allein wegen einer Abweichung vom Schema.
- **GEORGE / Story Architect** kann den gewählten Rahmen mit Figurenentwicklung, Konflikten, Wendepunkten, Treatment und Skriptbezügen verbinden; hilfreiche Fragen und nachvollziehbare Vorschläge geben. **STEVEN / Director** kann dieselben Szenen hinsichtlich hörbarer Vermittlung, Inszenierung, Rhythmus, Spannung, Pausen und Übergängen besprechen. Beide verwenden denselben aktuellen Dokument-/Szenenbezug und kennzeichnen Interpretation/Vorschlag gegenüber bestätigtem Kanon. Keine eigenmächtige Textänderung oder automatische Umformung in ein Schema.
- Modellreferenz, grafische Einblendung und alle sonstigen geeigneten Fachfunktionen sollen unabhängig von KI im gemeinsamen Web-/Desktop-Kern funktionieren. Weitergehende GEORGE-/STEVEN-Auswertung bleibt eine umfassende optionale Ergänzung über fachlich geeignete Bereiche hinweg. STORYFORGE und eine lokale Ollama-Anbindung sind vorgesehene Bausteine, keine pauschale Desktop-Beschränkung der Fachfunktionen; keine kostenpflichtige Voraussetzung und kein obligatorischer Cloudtransfer.
- Keine manuelle Beat-, Spannungs- oder Figurenpflege voraussetzen. Eine Zeitproportion allein ist keine automatisch ermittelte Spannungskurve. Spätere analytische Zuordnungen müssen ihre Herkunft/Unsicherheit erkennbar lassen und dürfen nicht als sichere Szenenerkennung vorgetäuscht werden.
- Vorhandenen Spielzeitadapter wiederverwenden; zusätzliche Modell-/KI-Analyse nicht auf den kritischen Tastaturpfad legen. Nur zur passenden Dokumentidentität und Revision gehörige Ergebnisse anzeigen; bei ausgeblendeter Ansicht unnötige Berechnung vermeiden.

**Status:** Als konkrete gewünschte Funktionsverbindung gespeichert. Die Detailauswahl der Modellvarianten und die Ausgestaltung der Hinweise sind noch offen. Keine Implementierung behauptet, keine neue Nebenaufgabe für den laufenden B17-Schriftauftrag gestartet.


### I07 – Lokales Diktieren

Rekonstruierte Nutzerwünsche und AUFTRAG_02:

- Lokales deutsches Live-, Dialog- oder Szenendiktat, vorzugsweise Whisper/whisper.cpp.
- Direkt in das geöffnete Skript diktieren und passend formatieren.
- Rollen aus der aktuellen Szene automatisch verfügbar machen, keine erneute Rollenanlage.
- Rollenwechsel per Zifferntasten. **Korrektur des Anwenders vom 27.12.2026: „Es gibt keine Handlung im Hörspielskript.“** Die frühere Belegung „0 für Handlung/Regie“ entfällt; neben den Rollen werden Atmo, SFX und Musik diktiert. Vorschlag, noch nicht bestätigt: A für Atmo, S für SFX, M für Musik, nur im Diktiermodus.
- Füllwort-/Versprecherbehandlung als Option, keine eigenmächtige Umformulierung.
- **Erprobung, vom Anwender am 27.12.2026 beauftragt:** Testseite https://larseickstaedt.de/diktat-test/ (Homepage-Repository, unverlinkt), vergleicht Chromes geräteeigene Erkennung mit Whisper im Browser an denselben Aufnahmen. Taste halten und sprechen: 1 bis 3 Rollen, A Atmo, S SFX, M Musik. STROMSCRIPT selbst ist unverändert.
- **Ergebnis am Studiorechner des Anwenders, 27.12.2026 (zehn Texte, Chrome 159):** Chrome geräteeigen 93 % der Wörter richtig, rund 0,8 s Wartezeit, aber durchgehend ohne Satzzeichen, unzuverlässige Großschreibung, „Ähm“ fällt weg. Whisper Large v3 Turbo auf der Grafikkarte 92 %, rund 1,4 s, mit Satzzeichen und Großschreibung. Whispers Fehler betreffen vor allem Namen („Elma“, „Koppenbrücke“) und umschließende Anführungszeichen. Vorschlag: Whisper als Hauptweg, Rollen- und Ortsnamen aus dem Skript abgleichen, Anführungszeichen entfernen. **Vom Anwender am 27.12.2026 entschieden:** Diktieren muss nur im Studio funktionieren, am Arbeitsplatz wird nicht diktiert; ein Ausweichweg über Chrome entfällt. Modell erst nach bewusstem Einschalten laden und mit eigenem Knopf entfernen. **Vom Anwender am 27.12.2026 bestätigt:** auf jeden Fall einbauen, aber erst nach gemeinsamem Feinschliff der Oberfläche. Anforderungen: Text schon beim Sprechen sichtbar, Zusammenhang im Skript, keine Überraschung bei der nächsten Rolle, nicht erst nach unten scrollen müssen. Ausprobierbarer Entwurf: https://larseickstaedt.de/diktat-test/entwurf.html (Text entsteht direkt an der Schreibstelle auf fester Höhe, Tastenleiste unten mit umrandeter nächster Rolle, rechts Rollen oder Ideenpool). **Rückmeldung vom 27.12.2026:** Erkennung mit echter Stimme klappt „erstaunlich gut“, Anordnung ist gut. Gewünscht und im Entwurf ergänzt: Rollen rechts auswählen und auf 1 bis 9 legen (Rollen der laufenden Szene vorbelegt, bei leerer Szene selbst wählen, neue Rolle anlegen), A/S/M bleiben fest; Beenden per Knopf und Leertaste (zusätzlich Esc); Startfenster sagt, dass Whisper auf den Rechner geladen wird und wieder entfernt werden kann. **Einbau am 27.12.2026 beauftragt und mit V1.5 umgesetzt**, siehe oben.
- Freiwilliger Modus, normale Tastatureingabe darf nicht beeinträchtigt werden.
- Schlanke Web-Nutzung unterwegs mit demselben Dokument war ebenfalls gewünscht; lokale KI/Diktat sind dadurch keine Pflichtfunktionen des Browsers.

### I01 – Laufzeit und Live-Timeline

**Aktueller Umsetzungsauftrag vom 16.12.2026:** Auf ausdrücklichen Wunsch jetzt zwei zusätzliche Entwickler parallel zu B17 einsetzen: A implementiert die nutzbare Szenen-Timeline, B die Erzählmodelle und anschließend deren gemeinsame Feature-Integration. Verbindliche Aufgabenabgrenzung, Codebasis, Schnittstelle und Nachweise: [PARALLEL_TIMELINE_AUFTRAG.md](PARALLEL_TIMELINE_AUFTRAG.md). Frühere Aussagen, diese Ideen starteten noch keinen Auftrag, beschreiben den damaligen Stand. Diese Dokumentation startet keine externen Sitzungen automatisch; Produktcode ist dadurch noch nicht umgesetzt.

#### Szenen-Timeline nach ACTORIST-Referenz – konkretisiert am 16.12.2026

#### Gemeinsamer Stand nach PR #20, #21 und #22

**Abgleich vom 17.12.2026.** Grundlage aller drei Lieferungen ist PR #18. Die darunterstehende erste Zusammenführung von B17 und dem bisherigen Story Room ist in PR #20 erfolgt. Die neueren Funktionen aus #21 und #22 liegen separat vor.

| Lieferung | Tatsächlicher Umfang |
| --- | --- |
| [Öffentliche Webversion](https://github.com/StromschlagProductions/Stromscript/blob/daa808fca376fc8f7a94933e021d18f8ee7fa6a0/docs/WEB_PUBLICATION_RESULT.md) · `3b1950a` | PR #18 mit Story Room, Browser-Schriftausgabe. Die reale Windows–Google–Browser-Synchronisierung bleibt unbestätigt. |
| [PR #20](https://github.com/StromschlagProductions/Stromscript/blob/0d24e4ae58b6e667ebb71a75049610dd660d16c4/docs/INTEGRATED_WINDOWS_RESULT.md) · `3c5bbea` | Gemeinsame Windows-EXE mit GDI, bisherigem Story Room und rechten Szenentiteln mit 14,4 px. [Erstlauf](https://github.com/StromschlagProductions/Stromscript/actions/runs/50035997721) mit Latenzfehlern. [Nachprüfung](https://github.com/StromschlagProductions/Stromscript/actions/runs/50039334925) desselben Pakets mit bestandener Zoomreihe und längeren Löschfolgen, aber noch negativem Takt-/PDF-Fall. [Fokusprüfung](https://github.com/StromschlagProductions/Stromscript/actions/runs/50040747079) bestanden. Die Schwankungen sind nicht vollständig erklärt. |
| [PR #21](https://github.com/StromschlagProductions/Stromscript/blob/10b680346193675199a1919113f7713344ec8af2/docs/STORY_ROOM_ANALYSIS_RESULT.md) · `f50f61f` | Szenensprung, Figuren- und Zeitanalyse sowie mehrzeilige Phasentitel im getrennten Vergleichsstand. |
| [PR #22](https://github.com/StromschlagProductions/Stromscript/blob/ae3e6f423a155fdc13d731072a015b7e4ff5ffad/docs/RUNTIME_PROBABILISTIC_RESULT.md) · `9c6e398` | Probabilistisches Modell im optionalen Vergleich, lokale Kalibrierwerkzeuge. Keine empirisch bestätigte Genauigkeit oder ACTORIST-Parität. |

**Vorgeschlagener Anschlussauftrag für den Hauptentwickler.** Auf #20 aufbauen und nur die zusätzlichen Änderungen aus #21 (Übergabe `10b6803`) und #22 (Übergabe `ae3e6f4`) je einmal im eigenen Integrationsbranch übernehmen. #15 bis #18 sind bereits enthalten. Die Veröffentlichung aus #19 bleibt getrennt.

1. In `web/src/main.ts` den Szenensprung und die einmalige Initialisierung von Spielzeit und nativer Darstellung erhalten. In `web/src/refinement.ts` den Menübefehl ergänzen und die vorhandene Darstellung bewahren. In `web/playwright.tauri.config.ts` und `.github/workflows/pr-checks.yml` die Tests beider Wege berücksichtigen.
2. Im gebauten Windows-Paket mit aktiver GDI-Ausgabe den vorbereiteten Fall aus `story-room-analysis.spec.ts` mit `STROM_EXPECT_GDI=1` ausführen. Beim Bereichswechsel die native Ebene verbergen, nach dem Szenensprung korrekte Zielposition, vollständig gezeichneten Text und erneute Eingabe prüfen. Bei normaler Rückkehr Auswahl, Scrollposition und Undo erhalten. Figuren- und Zeitspuren sowie zweizeilige Heldenreise-Titel im gemeinsamen Stand prüfen.
3. [Integration des Modellvergleichs](https://github.com/StromschlagProductions/Stromscript/blob/ae3e6f423a155fdc13d731072a015b7e4ff5ffad/shared/runtime-analysis/probabilistic/INTEGRATION.md) über „Werkzeuge → Spielzeitmodelle vergleichen …“. Erst auf Aufruf laden. Fenster, Worker, lokale Profile, Projektwechsel und Rückkehr zum Editor unter Windows und im gebauten Offline-Webpaket prüfen. Bisherige Werte in Story Room, Fußzeile und Cursoranzeige gemeinsam erhalten. Ein Wechsel des Standardmodells bleibt eine eigene Entscheidung nach privater Kalibrierung und unabhängiger Auswertung.
4. Eine gemeinsame Windows-ZIP mit Programmcommit, EXE-Namen und echten Aufnahmen liefern. Gezielte Integrationsprüfungen, bestehende Schreibgrenzen und PDF am selben Paket belegen. Frühere Ausreißer einschließlich abweichender Wiederholungen getrennt ausweisen. Keine weiteren Handtests an den Autor delegieren. Kein Merge nach main oder Deployment durch diese Übergabe.

#### Erste Zusammenführung von Story Room und Windows-Schriftausgabe · Historie

**Stand 17.12.2026.** [PR #17](https://github.com/StromschlagProductions/Stromscript/pull/17) enthält den vollständigen Story-Room-Auftrag aus [TIMELINE_HILFE.md](TIMELINE_HILFE.md) im gemeinsamen Editor. Der [Bericht](https://github.com/StromschlagProductions/Stromscript/blob/3412eee9f755e72dadd37bde7fad97f3331718cf/docs/STORY_ROOM_RESULT.md) dokumentiert den direkten Zugang unter „Skript“, Szenen 01 bis 100, fünf optionale Erzählmodelle, dezente Spielzeitanzeige, aufklappbare Optionen und Offline-Hilfe. Windows und PDF sind [bestanden](https://github.com/StromschlagProductions/Stromscript/actions/runs/49993889316). Die [WebKit-Navigationsprüfung](https://github.com/StromschlagProductions/Stromscript/actions/runs/49993893812) scheiterte und blockierte die vollständige Browsersuite. Der Rechenkern bleibt unkalibriert.

**Aktualisierte Übergabe für den Hauptentwickler nach PR #18.** Der [Webstand von Codex A](https://github.com/StromschlagProductions/Stromscript/blob/ef4f9d977c8f08c05654942230946b4997a5aff8/docs/WEB_WORKPLACE_RESULT.md) enthält den fertigen Story Room aus #17 einschließlich #16. Die [Browserprüfung](https://github.com/StromschlagProductions/Stromscript/actions/runs/50011664692) bestand dort einschließlich WebKit. Der native Windows-Lauf war in diesem Auftrag ausgenommen. Die folgenden Schritte betreffen den gemeinsamen Windows-Kandidaten. Die Webbereitstellung bleibt getrennt.

1. In einem eigenen Integrationsbranch den [Schriftstand aus PR #15](https://github.com/StromschlagProductions/Stromscript/blob/acb741b1d143f20670d1cdebfe8816412d93e96e/docs/B17_CURRENT_RESULT.md) (Programm `4d61233`, Berichtsstand `acb741b`) mit [PR #18](https://github.com/StromschlagProductions/Stromscript/pull/18) (Programm `055bb9c`, Berichtsstand `ef4f9d9`) zusammenführen. Bereits begonnene Integration von #15 und #17 weiterverwenden. Vorher den gemeinsamen Vorfahren prüfen und die noch fehlenden Änderungen genau einmal übernehmen. Die beiden Arbeitsbranches erhalten.
2. In `web/src/main.ts` den gemeinsamen Spielzeitdienst genau einmal initialisieren, der Werkstatt übergeben und den nativen Schriftweg erhalten. Web-Update und Service Worker nur im Browser aktivieren. In `web/playwright.tauri.config.ts` die Tests beider Stände erhalten. In `web/tests/helpers/drive.ts` die beiden unterschiedlichen Testoptionen für native Aufrufe und die WebKit-Simulation abgleichen, in `web/tests/helpers/perf-test.ts` die native GDI-Aktivierung und gebaute Browserpakete erhalten. Die Testauswahl in `.github/workflows/pr-checks.yml` so abgleichen, dass beide Prüfwege weiterhin laufen. Browser- und Windows-Ergebnisse getrennt ausweisen. In `docs/BACKLOG.md` die Nachweise und die aktuellen Klarstellungen von main bewahren.
3. Im selben gebauten Windows-Paket den Weg Schreiben → Story Room → Modell/Hilfe → Skript prüfen, auch bei ausstehender nativer Zeichnung und schnellem Projektwechsel. Keine Skriptschrift über dem Story Room, keine verschwundenen Zeilen bei der Rückkehr. Cursor, Auswahl, Scrollposition, Undo, Projektzuordnung und Schreibtempo erhalten. Echte Courier Prime 12 pt einschließlich erzeugter Ziffern, fetter linker Compact-Takeziffern und Unterstreichungen prüfen. Den PDF-Vergleich am identischen Dokumentstand wiederholen. Die sechs Zoomstufen mit bisherigen Grenzen und insbesondere anhaltendes Tippen und Löschen bei 125/150 % einschließlich paralleler PDF-Ausgabe nachweisen.
4. Eine gemeinsame Windows-ZIP mit Programmstand, tatsächlichem EXE-Namen, Start ohne Zusatzinstallation, aussagekräftigen App-Aufnahmen und getrennten Prüfergebnissen liefern. Keine erneute Handprüfung durch den Autor voraussetzen. Die WebKit-Fälle sichtbar halten und mit dem Webauftrag abgleichen. Keine parallele Menü-Neugestaltung. Die fehlende Beurteilung am Arbeitsplatz ist kein Integrationshindernis. Persönliche Schriftbeurteilung bleibt offen. Keine automatische Veröffentlichung oder Zusammenführung in main.

**Erweiterung:** Zuschaltbare Erzählmodell-Ebene (Save the Cat, Heldenreise usw.) auf derselben Zeitachse mit Verknüpfung zu GEORGE/STEVEN ist ausdrücklich gewünscht; verbindliche Beschreibung im Abschnitt I03/I08. Die rein zeitliche Szenenansicht bleibt ohne Modell und ohne KI nutzbar.

Der Anwender hat die ACTORIST-Timeline für „Erben der Finsternis“ beschrieben und ein zugehöriges Bild gezeigt. Laufzeitprognose und ACTORIST-Referenzen waren bereits erhalten; ausdrücklich ergänzt ist jetzt ein auswählbarer Eintrag in der aufklappbaren linken Navigation, der diese visuelle Analyse als eigenen Hauptarbeitsbereich öffnet. Unter I01 führen, keinen parallelen Laufzeitkern oder eine weitere unabhängig gepflegte Ideenliste anlegen.

**Bestätigter Funktionswunsch:**
- Szenen als aufeinanderfolgende, unterscheidbare Balken auf einer gemeinsamen Zeitachse in Minuten darstellen. Balkenbreite entspricht der geschätzten Szenendauer. Das Referenzbild zeigt sechs farbige Szenenblöcke, eine Gesamtspielzeit sowie darunter eine Tabelle mit Szenenbezeichnung, Dauer und kumulierter Zeit.
- Während des Schreibens und für fertige Skripte nutzbar. Änderungen anhand des aktuellen Dokumentstands aktualisieren; geschätzte Gesamtspielzeit sowie einzelne und kumulierte Szenenzeiten zugänglich machen.
- Linke Navigation bietet den Zugang; die eigentliche Grafik und Tabelle gehören in den Hauptbereich, nicht als weitere lange Detail-/Rollenliste in die schmale Seitenleiste. Rückkehr zum Skript erhält Dokument, Cursor, Auswahl, Scrollposition und Undo.
- Zweck: Der Autor kann zeitliche Verteilung, lange/kurze Szenen und dramaturgische Proportionen selbst beurteilen. Eine Szenendauer allein ist kein Nachweis einer automatisch erkannten Spannung oder Dramaturgiequalität; keine verpflichtenden Spannungsbewertungen/Beats/Metadaten hinzufügen.
- Vorhandenen Spielzeitkern und Adapter wiederverwenden. Anzeige nicht mit Modellgüte verwechseln und keine bereits vorhandene Prognose durch eine einfachere Balkenberechnung ersetzen. Keine vollständige Neuanalyse oder Chart-Neuerstellung bei jedem Tastendruck; Hintergrundauswertung und dokument-/revisionsgebundene Ergebnisse verwenden und die bestehenden Schreibgrenzen erhalten. Bei geschlossener Ansicht unnötige Darstellungsarbeit vermeiden.
- **Bestätigter Anschlussauftrag vom 17.12.2026 für Codex B** · [Interaktive Szenen- und Figurenanalyse im Story Room](STORY_ROOM_ANALYSE_AUFTRAG.md). Klick verbindet Balken und Tabelle, Doppelklick oder ausdrückliche Aktion öffnet die Szene im Skript. Aktuelle Schreibszene markieren, Kurzinfos, optionale Figurenspuren und nach Kategorien aufgeschlüsselte Zeitangaben ergänzen. Die normale Rückkehr behält die Schreibposition. Der verlinkte Auftrag beschreibt die noch umzusetzende Erweiterung von I01/I08/I18/I19 auf Basis von PR #18.
- **I08 · Phasentitel im Story Room, 17.12.2026.** In der Modellspur „Orientierung“ wird die zweite Zeile mehrzeiliger Titel der Heldenreise unten abgeschnitten. Alle Phasenfelder sollen mindestens zwei vollständige Zeilen mit Innenabstand aufnehmen. Gleiche Korrektur für alle Erzählmodelle. [Nachtrag für Codex B](STORY_ROOM_ANALYSE_AUFTRAG.md#phasentitel-vollständig-anzeigen) für PR #21. Im eigenen Stand von #21 umgesetzt und geprüft.

**Quelle und Zahlen sauber erhalten:** Vom Anwender verlinktes öffentliches Referenzbild: https://www.hoer-talk.de/attachments/timeline-erben-der-finsternis-jpg.51076/ . Der Webabruf scheiterte; das danach direkt im Chat bereitgestellte Bild wurde angesehen und nicht in dieses Repository kopiert. Gemeldete reale Hörspiellänge 49:46; Prognose laut Bild 48:21,5 (im Begleittext auf 48:21 verkürzt). Bei Bezug auf die reale Länge ergeben 84,5 Sekunden Differenz rund **2,83 %**, bei 48:21 genau 85 Sekunden rund **2,85 %**. Die im Begleittext genannten 1,62 % folgen nicht aus diesen beiden Zeitangaben; eine andere Berechnungsgrundlage ist nicht mitgeteilt. Dies sind gemeldete externe Referenzwerte, kein eigener Qualitätsnachweis und keine zugesicherte Genauigkeit unseres Modells. Die bisherigen Anforderungen zu Kalibrierung, probabilistischen Lücken und ACTORIST-/Markus-Vergleich bleiben erhalten.

**Status:** Als konkrete Erweiterung von I01 mit I19-Zugang im Katalog aufgenommen, nicht implementiert. Diese Ergänzung startet keinen zusätzlichen Arbeitsauftrag und unterbricht die laufende Schriftkorrektur B17 nicht.


#### Neuer Adapterstand – 15.12.2026

Lieferung auf [feature/runtime-editor-adapter](https://github.com/StromschlagProductions/Stromscript/tree/feature/runtime-editor-adapter), Commit `97578b938eebdea3ed483177020044e4e49d3ee6`. [Bericht](https://github.com/StromschlagProductions/Stromscript/blob/feature/runtime-editor-adapter/shared/runtime-analysis/ADAPTER_REPORT.md) · [Integration](https://github.com/StromschlagProductions/Stromscript/blob/feature/runtime-editor-adapter/shared/runtime-analysis/INTEGRATION.md).

- Vorbereitet: entprellter Workeradapter mit Dokumentidentität/Revision und Verwerfen veralteter Antworten; Cursorzeit über Absatz-ID/UTF-16-Offset; Anzeigeprojektionen und Messvergleich.
- Eigenständig auf GitHub geprüft: Die Blob-Hashes von `index.js` und `calibration.js` sind identisch zum ursprünglichen Modulcommit `8f2aae6d632562ac26bf1388f80038065dfee563`. Die geänderten Dateien des Liefercommits liegen ausschließlich unter `shared/runtime-analysis/`.
- Laut Entwicklungsbericht: 54 Tests, TypeScript und drei Chromium-Prüfseiten bestanden. Diese Prüfungen wurden im begleitenden Planungs-Chat nicht erneut ausgeführt.
- WebKit nicht ausführbar; tatsächliche Editor-/Tauri-Paketintegration und deren Schreiblatenz noch nicht geprüft. Snapshotprojektion, Structured Clone und Ergebnisübernahme kosten weiterhin Hauptthreadzeit; Auslagerung der Rechenfunktion allein ist kein vollständiger Latenznachweis.
- Der Rechenkern bleibt unkalibriert; probabilistische Lücken und Markus-Vergleich bleiben offen. Implementierungsparität beweist keine Prognosegenauigkeit.
- Keine automatische Integration: Modulstand erhalten, Spielzeitauftrag beendet. Anschluss an den gemeinsamen Editor nach Architekturprüfung und konkretem Hauptentwicklungsauftrag; keine neuen Qt-/Node-Laufzeitanbindungen aufbauen.

Aus AUFTRAG_02 und Masterplan:

- Reine Sprechzeit, Gesamtspielzeit, einzelne Szenen und tatsächliche Position am Cursor getrennt schätzen.
- Optionale Zielspielzeit und Fortschritt; ausführlichere Szenenübersicht separat, normale Anzeige dezent.
- Keine Seiten-Minuten-Pauschale. Wörter/Silben, Satzzeichen, Pausen, Sprecher-/Szenenwechsel, Tempo und inszenatorische Merkmale untersuchen.
- Atmo/SFX/Musik und Dual Dialog können parallel laufen; keine blinde Addition.
- Offline, ohne KI und ohne Pflicht-Zeitmarkierungen oder Szenenbewertungen.
- Individuelle Kalibrierung anhand fertiger Produktionen; Gesamt-, Szenen- und kumulierte Zwischenzeiten vergleichen.
- Unsicherheit, absolute/prozentuale Fehler und unterschiedliche Inszenierungsstile ausweisen. Niedriger einstelliger Prozentfehler ist Forschungsziel, keine zugesicherte Genauigkeit.

#### Markus / ACTORIST: erhaltene Referenz und offener Qualitätsabgleich

Am 15.12.2026 ausdrücklich vom Anwender bekräftigt: Bereits mitgeteilte Erkenntnisse von Markus zur Wahrscheinlichkeitsrechnung und Laufzeitprognose müssen bei der Weiterentwicklung berücksichtigt werden. Ziel ist eine mindestens vergleichbar brauchbare Prognose, nicht lediglich eine technische Integration eines einfacheren Modells.

Aus gezielter Recherche früherer STROMSCRIPT-Gespräche rekonstruierte Beschreibung von Markus' Ansatz: algebraische Nivellierungsformel, probabilistische Berücksichtigung nicht konstanter Laufzeitgrößen, möglichst ohne zusätzliche manuelle Angaben zu Sprechtempo, Dynamik, Pausen, Handlung, Geräuschen oder Musik; besonderes Augenmerk auf kumulierte Szenen-/Gesamtdauer. Diese Beschreibung ist kein zugänglicher vollständiger Algorithmus und keine Spezifikation konkreter Verteilungen oder Koeffizienten.

Die früher genannten Ergebnisse für „Der Kompass“ und „Erben der Finsternis“ sind gemeldete Referenzwerte, keine unabhängig verifizierten Testdaten für unsere Engine. Unterschiedliche später genannte Prognosewerte nicht ungeprüft vermischen. Prozentangaben nur nach transparenter Neuberechnung übernehmen.

**Tatsächlich geprüfter eigener Modulstand:** Das bestehende Modul verwendet deterministische Wort-/Satz-/Pausenparameter, explizite Ereignisbeziehungen und Modellspannen. Seine `low/estimate/high` sind ausdrücklich **keine statistischen Konfidenzintervalle**. Es ist unkalibriert; empirisches Fitten und validierte Wahrscheinlichkeitsverteilungen sind nicht implementiert. „Markus' probabilistische Methode bereits vollständig berücksichtigt“ wäre daher nicht belegt.

Ergänzung für den Spielzeit-Codex:
- Bekannte Aussagen/Quellen zu Markus getrennt von eigenen Annahmen abgleichen und konkrete Lücken benennen; keine unbekannte Formel erfinden oder eine Übernahme behaupten.
- Den vorhandenen Kern und seine bisherigen Vergleichsergebnisse als reproduzierbare Baseline erhalten. Worker-/Cursoradapter dürfen keine stillen Modelländerungen oder Regressionen einführen.
- Statistische Modellierung und die Fähigkeit zur automatischen Schätzung ohne Pflicht-Dauermarker als eigene offene fachliche Ziele berücksichtigen; eine feste Spanne von ±25 % erfüllt dies nicht automatisch.
- Einen nachvollziehbaren Vergleich mit gemessenen Szenen-/Gesamtlaufzeiten vorbereiten. Gleiche Skript-/Schnittfassungen und unabhängige Produktionen verwenden; Wortbaseline, vorhandenes Modell und spätere Kandidaten unterscheiden.
- „Nicht schlechter als Markus“ ist ein Qualitätsziel. Einen erreichten Gleichstand erst nach vergleichbarer Datengrundlage behaupten; derzeit ist er nicht nachgewiesen.
- Adapterentwicklung und Modellforschung getrennt versionieren. Eine schlechtere Alternative ersetzt den bisherigen Kern nicht unbemerkt.

Geprüfte Modulquellen: [MODEL.md](https://github.com/StromschlagProductions/Stromscript/blob/feature/runtime-analysis/shared/runtime-analysis/MODEL.md), [API.md](https://github.com/StromschlagProductions/Stromscript/blob/feature/runtime-analysis/shared/runtime-analysis/API.md), [CALIBRATION.md](https://github.com/StromschlagProductions/Stromscript/blob/feature/runtime-analysis/shared/runtime-analysis/CALIBRATION.md).


### I09 / I13 / I15–I18 – Weitere erhaltene Ziele und vorhandener Bestand

**I18 · Rechte Szenenübersicht, 17.12.2026.** Die fett gesetzten Szenentitel in der rechten Übersicht um 10 % verkleinern, für aktive und inaktive Szenen gleichermaßen. Im gemeinsamen Stand von PR #20 (`9fd193a`) ist die maßgebliche Regel in `web/src/style.css` bei `#scenes button` mit `calc(16px * var(--ui-scale))` definiert. Ziel ist `calc(14.4px * var(--ui-scale))` bei bisherigem Gewicht 650. Die separat gesetzten Nummern und Seitenangaben, die Überschrift „Szenen“, die linke Navigation, der Story Room, die Schrift auf dem Skriptblatt und die PDF-Ausgabe behalten ihre Größe. Die Korrektur im gemeinsamen Editor für Web und Desktop dem Hauptentwickler zuordnen. Lange Titel weiterhin vollständig umbrechen lassen. Im gemeinsamen Windows-Stand von PR #20 umgesetzt und geprüft.

- Optionale private GitHub-Sicherung in getrenntem privaten Repository: Sitzungsende, regelmäßige Zwischenstände, Versionshistorie. Niemals private Skripte im öffentlichen Entwicklungsrepository.
- Verständliche Drive-Hauptablage, alternative lokale Arbeit, zuletzt geöffnete Projekte, zusätzliche Downloadkopien und klar getrennte Konto-/Speicherzustände.
- Wiederherstellbare ältere lokale Fassungen und Browser-Speichergrenzen ausdrücklich berücksichtigen.
- CALVARIA Classic, KADAITCHA Compact, besprochene Hybrid-/eigene Profile; Profilwechsel verändert keinen Text.
- Lokale Überschriftenschriften, optionale Bohemian Typewriter ohne unfreigegebene Verteilung.
- Titelblatt mit frei positionierbaren Texten, Bildern/Logos, Schrift/Größe/Ausrichtung und wiederverwendbaren/benannten Vorlagen; getrennte Anzeige- und Druckwahl.
- Durchsuchbare PDF-Ausgabe mit korrekten Nummern/Umbrüchen; Layout- und Ausgabequalität beim Plattformwechsel erhalten.
- Vollständige Tastaturbedienung, kontextbezogene Rollenvorschläge, automatisches Großschriftbild, sichtbarer Cursor zwischen Klammern, Undo/Redo ohne zusätzliche abgeleitete Layoutschritte.
- Automatische Szenenbesetzung nur aus tatsächlich sprechenden Figuren, keine manuelle Doppelpflege.
- Szenen samt Inhalt verschieben, Nummern/Berichte daraus ableiten; mehrere Dokumente mit eigenen Zuständen.
- Freiwilliger Fokus-/Typewriter-Modus. Kein dauerhafter Verwaltungsaufwand in der Schreibfläche.

### Durchgearbeitete Quellen dieses Abgleichs

[AUFTRAG.md](https://github.com/StromschlagProductions/Stromscript/blob/main/docs/AUFTRAG.md), [AUFTRAG_02.md](https://github.com/StromschlagProductions/Stromscript/blob/main/docs/AUFTRAG_02.md), [AUFTRAG_03.md](https://github.com/StromschlagProductions/Stromscript/blob/main/docs/AUFTRAG_03.md), [AUFTRAG_06.md](https://github.com/StromschlagProductions/Stromscript/blob/main/docs/AUFTRAG_06.md), MASTERPLAN, ROADMAP, REQUIREMENTS, UX_PRINCIPLES, EDITOR_BEHAVIOR, LIVE_TIMELINE, SHARED_CONTRACTS, ARCHITECTURE, DESIGN sowie Ergebnisberichte 0.4, 0.4.1 und 0.4.2; zusätzlich gezielte Recherche der STROMSCRIPT-Gespräche vom 13.–14.12.2026 und der hier verfügbaren aktuellen Unterhaltung.

Historische Regeln werden durch spätere Entscheidungen ersetzt, z. B. das freie Zoomfeld durch das Dropdown in 0.6.4. Dieser Abgleich stellt keine pauschale Funktionsabnahme und keine Zusicherung dar, dass sämtliche jemals geführten Gespräche vollständig zugänglich waren.

## Separat vorbereitete Module

Laut bisherigen Übergaben gibt es Arbeiten auf `feature/runtime-analysis`, `feature/language-tools`, `feature/revisions-annotations` und `feature/creative-intelligence`. **Vorbereitet ist nicht gleich in die Anwendung integriert oder kreativ/praktisch abgenommen.** Den tatsächlichen Branchstand vor jeder Integration erneut prüfen.

## Quellen und offene Entscheidungen

- [MASTERPLAN.md](https://github.com/StromschlagProductions/Stromscript/blob/main/docs/MASTERPLAN.md)
- [ROADMAP.md](https://github.com/StromschlagProductions/Stromscript/blob/main/docs/ROADMAP.md): enthält historische Prioritäten und vorläufige Versionsnummern; nicht ungeprüft als aktuelle Reihenfolge behandeln.
- Gemeinsame Web-/Tauri-Entwicklungsrichtung ist bestätigt. Die produktive Ablösung der bisherigen Qt-Ausgabe erst nach Integration, notwendigen Desktop-Funktionen und persönlicher Abnahme vollziehen.
- Nächste Arbeiten auf den gemeinsamen Editor ausrichten; konkrete Integrations- und Bedienungsaufträge begrenzen.


## B20 – Sichtbare Schreibstelle beim Zoomwechsel erhalten

**Anwenderbefund vom 17.12.2026, für den nächsten Run vorgemerkt.** Beim Umschalten des Skriptzooms springt die Webanwendung um mehrere Seiten vor oder zurück. Der Autor möchte genau die gerade betrachtete Stelle größer oder kleiner sehen. Fade In erhält im gezeigten Vergleich denselben Szenen-/Seitenanfang mit demselben Take.

- Die aktuell sichtbare Textstelle mit Absatzidentität und Textposition als Anker verwenden und ihre vertikale Bildschirmposition beim Zoomwechsel erhalten. Ein weit außerhalb des sichtbaren Bereichs liegender Schreibcursor darf die Ansicht nicht dorthin ziehen. Die genaue interne Berechnung ist Entwickleraufgabe.
- Alle angebotenen Zoomstufen in beide Richtungen berücksichtigen, besonders 100/125/150 Prozent. Gilt im gemeinsamen Web-/Tauri-Editor für Seitenansicht und fortlaufende Ansicht.
- Text, Auswahl, Cursorposition und Undo erhalten. Zoom ist ausschließlich eine Geräteeinstellung. Tatsächliche 12 pt, Druck-/PDF-Geometrie, Zeilenumbrüche, Seitenzahl und semantischer Inhalt dürfen durch den Ansichtszoom nicht verändert werden.
- Verzögert fertiggestellte Pagination, Schriftzeichnung oder wiederhergestellte Scrollposition darf den Zoomanker nicht später überschreiben. Schnelle aufeinanderfolgende Wechsel müssen zuletzt gewählte Größe und richtige Textstelle ergeben. Dokumentwechsel darf keinen fremden Anker übernehmen.
- Beispiel für die Prüfung: mitten im längeren Skript an einer Szene mit Take bleiben, zwischen 100/125/150 Prozent wechseln und belegen, dass derselbe Text an derselben Höhe bleibt. Auswahl und Undo zusätzlich erhalten. Keine manuellen Nachsuch-/Messaufträge an den Autor.

Nur vorgemerkt. Diese Katalogergänzung enthält keinen Programmumbau und startet keinen neuen Implementierungs- oder Testlauf. Die Nutzerbeobachtung unterschiedlicher Schriftqualität je Monitor/Zoom ist separat zu bewerten; die bei 125 Prozent positiv beurteilte Webdarstellung wird durch diese Anforderung nicht ersetzt.


## B21 – Großbuchstaben bei importierten Rollen und Szenenüberschriften

**Bestätigter Auftrag vom 17.12.2026 für den nächsten Entwicklungsrun.** Fade In kann Großbuchstaben nur als Formatierung anzeigen, obwohl der gespeicherte Text gemischte Schreibweisen enthält. Im vom Anwender gezeigten STROMSCRIPT-Stand erscheinen deshalb im Figurenfilter gemischte Rollennamen und in der Szenentabelle Zeitangaben wie „Abend“, „Morgen“ oder „Später Nachmittag“. Die konkrete Importursache ist noch am Importpfad zu prüfen; der gewünschte Zielzustand ist bestätigt.

- Beim Import die tatsächlichen Texte der Rollen-/Sprecherbezeichnungen und die vollständigen Szenenüberschriften einschließlich manuell geschriebener Tages-/Zeitangaben in Großbuchstaben normalisieren. Nicht nur einzelne bekannte englische Szenenbausteine oder die sichtbare CSS-Darstellung ändern.
- Einheitliche Namen in Skript, Rollenvorschlägen, abgeleiteter Szenenbesetzung, Figurenfilter, Szenennavigator, Story Room und PDF verwenden. Korrekte deutsche Großschreibung einschließlich Umlauten beachten.
- Auf diese semantischen Elemente begrenzen. Dialog, Regie, freie Notizen und sonstiger Fließtext behalten ihre ursprüngliche Schreibweise. Falls ein Importformat Großschreibung als reine Formatierung speichert, diese für die betreffenden Elemente in den normalisierten Text übernehmen.
- Rollenidentitäten und Verknüpfungen erhalten. Unterschiedliche Schreibweisen derselben Rolle dürfen keine neuen Duplikate oder verlorenen Dialog-/Besetzungszuordnungen erzeugen. Bei tatsächlich kollidierenden Rollenidentitäten keine ungeprüfte Zusammenlegung. Für bereits importierte Projekte einen bestandsschonenden Korrekturweg vorsehen; kein erneutes manuelles Abtippen verlangen.
- Mit synthetischen Importdaten prüfen: gemischte Rollenbezeichnungen, eine durch Formatierung groß angezeigte Rolle, deutsche mehrteilige Zeitangaben, Umlaute sowie unverändert gemischter Dialogtext. Nach Speichern und erneutem Öffnen bleiben Normalisierung und Zuordnungen erhalten; gemeinsame Web-/Desktop-Ausgabe und echte PDF kontrollieren.

Nur als Auftrag dokumentiert, keine Import- oder Bestandsdateien in diesem Planungs-Chat verändert. Das private Referenzbild wurde nicht ins öffentliche Repository übernommen.

## B22 / I08 – Phasentitel nur an Wortgrenzen umbrechen

**Bestätigter Nachtrag vom 17.12.2026.** Die zuvor korrigierte Feldhöhe verhindert inzwischen abgeschnittene Zeilen, löst aber nicht den ungünstigen Wortumbruch: Im gezeigten Heldenreise-Feld steht „Entscheidend“ in der ersten und „e Prüfung“ in der nächsten Zeile. Gewünscht ist die vollständige lesbare Beschriftung „Entscheidende Prüfung“ ohne Zerlegung eines Wortes.

- Normale Umbrüche zwischen Wörtern zulassen; keine Buchstabentrennung durch erzwungenen Umbruch innerhalb eines Wortes oder automatische Silbentrennung. Alle Erzählmodelle berücksichtigen.
- Bestehende Zentrierung, Innenabstände, gleich hohe Felder und mindestens zwei vollständige Zeilen erhalten. Ausgangsgröße weiterhin 14 px. Responsive Feld-/Zeilenaufteilung zuerst nutzen; bei zusätzlichem Platzbedarf Felder einheitlich anpassen. Eine minimale Schriftverkleinerung ist vom Anwender als mögliche Lösung genannt, kein bereits verbindlich gewählter Mechanismus. Keine willkürlich verschieden großen Phasentitel oder unlesbar kleine automatische Schrift.
- Breite und schmale Ansicht sowie übliche UI-Skalierung prüfen. Insbesondere das längste Einzelwort muss vollständig passen; keine abgeschnittenen Buchstaben, Auslassungspunkte oder Überschneidungen mit Markierungen. Eine nötige Anpassung betrifft ausschließlich die Modellbeschriftung, nicht Skriptschrift, Dokumentgeometrie oder PDF.
- Mit synthetischen Daten in Chromium, WebKit und Windows-WebView2 visuell nachweisen. Die bereits bestandenen Höhenprüfungen von PR #21 ersetzen diese zusätzliche Umbruchprüfung nicht.

Für den nächsten Auftrag aufgenommen, noch nicht implementiert oder geprüft.


## Nach der aktuellen Lieferung: Layout-Feinabstimmung – B01/B02/I13

**Anwenderpräzisierung vom 17.12.2026, bewusst für später.** Nach Abschluss der grundlegenden gemeinsamen Web-/Desktopdarstellung und der aktuell laufenden drei Aufträge sollen die Seitenränder, Textblockpositionen und Abstände der Take-Nummern gezielt feinabgestimmt werden. Der Anwender beobachtet gegenüber Fade In teilweise einen um ein Wort früheren/späteren Zeilenumbruch und vermutet wenige Millimeter Differenz. Diese Vermutung ist keine bereits gemessene Ursache.

- Verbindliches Ziel für den eigenen Druck-/PDF-Arbeitsweg: **DIN A4, 210 × 297 mm**. Maße in der Bedienoberfläche **Millimeter**, keine nötige Umrechnung aus Inches; kein Letter als Standard oder als stillschweigender Ersatz.
- Vor einer Korrektur gleiche Skriptfassung, Profil, Originalfont, tatsächliche Schriftgröße und A4-Geometrie vergleichen. Seitenränder, verfügbare Textbreite, Rollen-/Dialogeinzüge und linke/rechte Take-Positionen in echten PDF-Koordinaten bestimmen. Andere Umbruchursachen wie Schriftmetriken und Formatunterschiede nicht ungeprüft als Randfehler ausgeben.
- Gewünschte spätere Einstellmöglichkeit: eine überschaubare Formateinstellung für Seitenränder, Lage/Breite der Textblöcke und Take-Abstände zum Seitenrand bzw. Text. Gute vorhandene Standardprofile müssen ohne Pflichtpflege direkt benutzbar bleiben. Keine vielen dauerhaften Regler auf der Schreibfläche. Genaue Felder, Speicherung je Projekt/Profil und Bedienplatz sind noch auszugestalten, nicht durch diese Notiz entschieden.
- Einstellungen müssen dieselbe gemeinsame Layoutgrundlage für Web, Desktop, PDF und Druck steuern. Ansichtszoom bleibt davon getrennt. Bestehende Projekt-/Profilwerte und unbekannte Importdaten erhalten; sichere Rückkehr zu den Profilvorgaben vorsehen. Keine künstliche Schriftstauchung oder Größenänderung zum Kaschieren abweichender Textbreiten.
- Zunächst mit guten Vorgaben und gemessenen Abständen abgleichen; manuelles Einstellen soll eine bewusste Möglichkeit sein und keine Voraussetzung für korrekte Ausgabe.

**Reihenfolge:** Vorgemerkt für nach der jetzt beauftragten brauchbaren gemeinsamen Lieferung. Kein zusätzlicher Arbeitsumfang und kein neuer Freigabeblocker für die drei bereits laufenden Codex-Aufträge. Die bestehende aktuelle Bildschirm-/PDF-Konsistenzprüfung bleibt erforderlich; eine neue umfassende Formatverwaltung wird darin nicht stillschweigend mitbeauftragt.


## B23 – Szenensprung im rechten Navigator immer oben ausrichten

**Anwenderbefund vom 17.12.2026, ausdrücklich für die nächste Runde.** In der Webversion bei 150 Prozent Skriptzoom wird nach einem Klick auf eine Szene rechts deren Überschrift teilweise oben, teilweise als gerade noch sichtbare unterste Zeile angezeigt. Oft ist dann kein nachfolgender Szenentext zu sehen. Bei erneutem Wechsel zu derselben Szene kann die Ausrichtung wieder anders sein. Damit ist der Befund von der bisherigen Scrollposition/Aktionsfolge abhängig; kein pauschal belegter konstanter Seitenversatz.

**Gewünschtes Verhalten:** Ein bewusster Klick auf eine Szene richtet ihre vollständige Überschrift mit einem kleinen konsistenten Abstand oben im sichtbaren Skriptarbeitsbereich unter der festen Bedienoberfläche aus. Darunter soll der folgende Inhalt sichtbar sein. Nicht nur irgendwo in den sichtbaren Bereich scrollen. Bei gleichem Szenenziel soll das Endergebnis unabhängig von Sprungrichtung und vorheriger Cursor-/Scrollposition konsistent sein.

- Keine neuen Seitenumbrüche oder Änderung des Skripts einführen, um einen solchen Navigationssprung zu erzwingen. Sichtbarer Arbeitsbereich und physischer A4-Seitenrand sind getrennte Größen; eine mitten auf einer Druckseite beginnende Szene bleibt dort im Dokument, wird aber sinnvoll im Ansichtsfenster positioniert.
- Gemeinsame Web-/Desktop-Navigation verwenden; Szenenziel anhand aktueller stabiler Szenen-/Absatzidentität auflösen. Alle angebotenen Zoomstufen und beide Ansichten berücksichtigen, besonders den gemeldeten 150-Prozent-Fall.
- Nachgelagerte Fokus-/Cursor-Sichtbarkeitsbefehle, Pagination, Fontladung, Zoomanker oder verzögerte Scrollwiederherstellung dürfen die gezielte obere Position nicht wieder überschreiben. Bei schnellen Szenenklicks gewinnt das letzte gültige Ziel des aktiven Dokuments; keine alte Antwort eines anderen Dokuments anwenden.
- Den bestehenden beabsichtigten Szenen-/Cursorwechsel erhalten. Skripttext, Take-/Seitenzählung, Rollenzuordnung, Undo, Speicherung und PDF bleiben unverändert. Die Scrollposition der rechten Szenenliste soll durch das Ausrichten des Skripts nicht unnötig springen.
- Erste, mittlere und letzte Szenen, kurze/lange Szenen, Vorwärts-/Rückwärtsfolge und wiederholten Klick auf dieselbe Szene prüfen. Falls am Dokumentende für obere Ausrichtung zusätzliche Scrollreserve nötig ist, ausschließlich eine Ansichtsmaßnahme prüfen; keine leeren Skriptabsätze oder zusätzlichen PDF-Seiten erzeugen.
- B20 ist verwandt, aber nicht derselbe Auftrag: Zoomwechsel erhält die gerade betrachtete Textstelle; ein bewusster Szenenklick bestimmt ein neues Ziel und dessen obere Position. Ein bestandener B20-Zoomtest schließt B23 nicht automatisch.
- Direkt gelesener aktueller Integrationscode: main.ts delegiert Navigator-Klicks an script-navigation.ts; jumpToScene verwendet setTextSelection(...).focus().scrollIntoView(), ohne ausdrücklich einen oberen Ansichtsanker festzulegen. Das ist ein konkreter Untersuchungsansatz für bloßes In-Sicht-Bringen, kein unabhängig reproduzierter Nachweis des Auslösers in der vom Anwender gerade verwendeten öffentlichen Fassung. Die beobachtete wechselnde Position oder ein Zusammenhang mit Neurendern ist noch nicht erklärt.

**Stand 18.12.2026:** Auf feature/scene-navigation-controls in PR #38 implementiert (Fachcommit 4956c603). Die aktuelle stabile Szenen-ID setzt im gemeinsamen Ansichtsanker ein Ziel 8 CSS px unter der Arbeitsflächenoberkante. Ansichtsreserve außerhalb des Papiers ermöglicht dies auch für die letzte Szene; Dokument und PDF erhalten keine Leerabsätze/Seiten. Gezielte Prüfungen und echte Aufnahmen: [Ergebnisbericht](RESULT_20261218_B_NAVIGATION.md). Die Prüfung des unveränderten Ausgangsstands reproduziert die fehlende obere Ausrichtung. Inzwischen vollständig auf dem neuesten Logo-/Audit-/Speicherstand in 94ec5eb0 integriert und gemeinsam als Web-/portable Windowsfassung veröffentlicht. Die anfängliche Scrollreserve-Regressionswirkung auf das vorläufige Papier wurde beim Erstladegate reproduziert und gezielt behoben; [gemeinsame Schlussnachweise](RESULT_20261218_NAVIGATION_GESAMT.md).


## B24 / I19 – Rechter Klapppfeil für die Szenenleiste

**Bestätigter Bedienwunsch vom 17.12.2026.** Die rechte Szenenleiste soll zusätzlich zum bisherigen manuellen Breitenziehen einen kleinen grünen Ein-/Ausklapppfeil erhalten, im selben visuellen Stil und mit derselben sanften Bewegung wie die linke Navigation. Der Autor möchte bei Bedarf beide Seiten schnell freiräumen können, ohne die rechte Spalte erst mit der Maus zusammenschieben zu müssen.

- Bevorzugte Position nach Beschreibung des Anwenders: in der oberen Textmenüzeile ungefähr über der linken Begrenzung/Scrollkante der rechten Szenenspalte. Der Pfeil gehört zur variablen Panelgrenze, nicht zu einer festen Bildschirm-X-Koordinate. Er soll bei Größenänderung und manueller Breitenänderung passend mitwandern, ohne Menü-/Werkzeugbefehle zu verdecken.
- Beim Einklappen fährt die gesamte rechte Szenenspalte ruhig zum rechten Fensterrand. Im eingeklappten Zustand bleibt der Pfeil oben am rechten Rand erreichbar. Er darf nicht mit dem Panel verschwinden.
- Erneutes Klicken stellt die zuletzt vom Nutzer eingestellte offene Breite wieder her. Eine Zwischenbreite während der Animation oder 0 beim Einklappen darf diese Breite nicht überschreiben. Bei kleinerem Fenster sinnvoll begrenzen, ohne die eigentliche Nutzervorgabe unnötig zu verlieren.
- Manuelles Anfassen/Ziehen zum Schmaler-/Breitermachen bleibt erhalten, einschließlich vollständigem Wegschieben. Manuelles und per Pfeil ausgelöstes Einklappen verwenden einen konsistenten Zustand. Linke und rechte Leiste lassen sich unabhängig schalten; keinen neuen Pflicht-Fokusmodus oder ein zusätzliches Einstellmenü dafür verlangen.
- Beim Bewegen den frei werdenden Skriptbereich passend nutzen und das Blatt wie bei der vorhandenen linken Bewegung zentrieren. Text nicht skalieren oder weichzeichnen; tatsächliche Schriftgröße, Zeilen-/Seitenumbrüche und PDF bleiben unverändert. Kein Fokusraub, Textverlust oder ungefragter Cursor-/Szenensprung. Bestehende F6-/Fokusbefehle erhalten und mit dem Panelzustand abgleichen.
- Pfeilrichtung zeigt die aktuelle Aktion an. Der kleine Button bleibt sichtbar und per Tastatur bedienbar, mit verständlicher Beschriftung/Tooltip und passendem Auf-/Zu-Zustand.
- Spätere gezielte Prüfung im gemeinsamen Web-/Windows-Code: verschiedene Fensterbreiten und Skriptzooms, manuell gesetzte Breite → schließen → öffnen, beide Seiten zu, wiederholte schnelle Klicks, Fensterresize bei geschlossener Leiste und erhaltene aktuelle Szene/Scrollposition.

**Stand 18.12.2026:** Auf feature/scene-navigation-controls in PR #38 implementiert (Fachcommit 8e0f0fda, gezielte Kopfzeilenkorrekturen im selben PR). Der vorhandene Splitter verwaltet offene Wunschbreite und aktuelle Darstellung getrennt; Pfeil/F6/Menü/Fokusmodus nutzen denselben Zustand. Knappe Fenster begrenzen die Darstellung, ohne die Nutzervorgabe zu ersetzen. Echte Bedien- und Bewegungsnachweise stehen im [Ergebnisbericht](RESULT_20261218_B_NAVIGATION.md). Inzwischen vollständig in den neuesten gemeinsamen Logo-/Audit-/Speicherstand 94ec5eb0 übernommen und gemeinsam qualifiziert/veröffentlicht; Wunschbreite, echte Fenster, Fokus/Auswahl/Undo sowie ursprüngliche Schärfe-/PDF-/Leistungsgrenzen geprüft. [Gemeinsamer Abschluss](RESULT_20261218_NAVIGATION_GESAMT.md).

## I19 – Gewünschtes kleines ® am STROMSCRIPT-Schriftzug

**Gestalterischer Wunsch vom 17.12.2026:** Im ausgeklappten linken Markenkopf soll am oberen rechten Ende des abschließenden T von STROMSCRIPT ein kleines hochgestelltes R im Kreis stehen. Vorhandenes Original-Logo, Markenschrift und Schreibweise STROMSCRIPT erhalten; das Zeichen wäre ein kleiner zusätzlicher Hinweis neben dem Wortbild, keine Umbenennung von Produkten/Dateien.

**Offene Voraussetzung:** ® bezeichnet eine geschützte eingetragene Marke; Quelle direkt geprüft: https://www.dpma.de/schuetzen/marken/fragen-rund-um-die-marke („Was bedeuten die Zeichen ® und TM bzw. SM?“). Die tatsächliche Eintragung von STROMSCRIPT ist in diesem Gespräch bislang nicht bestätigt. Der Anwender wurde dazu gefragt. Bis zur Klärung lediglich den Platzierungswunsch dokumentieren, das Zeichen nicht als reine Dekoration ausliefern und keine Eintragung behaupten. Nicht ungefragt ein anderes Schutzzeichen einsetzen oder eine Markenanmeldung starten.

Status: Gestaltungsidee mit offener Sachvoraussetzung, noch nicht zur konkreten Umsetzung freigegeben. Der rechte Klapppfeil B24 ist davon unabhängig.

## Abgleich vom 18.12.2026: veröffentlichtes Produkt und späterer roter PR-Lauf

Die neue gemeinsame Web-/Windows-DEV b995f90f wurde veröffentlicht, Release v0.6.4-DEV-common-display-b995f90f. GDI entfernt, aktuelle Funktionen/Menüs und A/PR #29 sowie B/PR #30 enthalten, Originalporträts sichtbar. Veröffentlichung 50166688595 erfolgreich. Die öffentliche Seite wurde lesend mit dem dokumentierten tatsächlichen Einstieg main-BgUwjgd-.js bestätigt. Diese Planungsnotiz verändert keine Produktdatei oder Veröffentlichung.

**Fehlerstand vor diesem Abschluss:** Der anschließend ausgeführte allgemeine PR-Lauf 50167471919 auf af7db361 scheiterte in Chromium und WebKit an controls064-long.spec.ts:83, weil vor dem geplanten Mausklick kein geeignetes sichtbares Textrechteck gefunden wurde (point === null). Ergebnis 564 bestanden, 132 bedingt ausgenommen, zwei fehlgeschlagen; die separaten Schreibmatrizen bestanden. Weder eine harmlose reine Testpanne noch ein tatsächlicher Benutzerfehler sind allein dadurch bewiesen.

Der Anwender beauftragt den gezielten Abschluss beim Haupt-Codex: [aktualisierter Hauptauftrag](AUFTRAG_20261217_HAUPTCODEX.md). Reproduktion/realen Bedienweg vergleichen, tatsächliche Ursache korrigieren, betroffene Fälle und erforderliche Abschlussprüfungen erfolgreich beenden. Nur bei Produktänderung neue Lieferung; bei nachgewiesen reiner Testkorrektur vorhandenes Paket erhalten. A/B nicht erneut beauftragen und keine späteren Funktionsideen in diese kleine Abschlussrunde ziehen. B08-Ursache bleibt mangels gleichartiger Reproduktion offen; kein Schärfeversprechen ableiten.

**Abschluss auf 772aa25:** Nachgewiesen reine Prüfansteuerung. Der DOM-Scroll im Langskriptfall wurde vom aktiven semantischen Zoomanker zurückgenommen; echte Browsernavigation löst ihn korrekt ab. Test verwendet tatsächliches Mausrad, beobachtete Scrollruhe, Zielklick, Fokus-/Absatzidentität und unverändert exaktes Undo/Redo. Zusätzlich passiven Bewegungsrecorder vor dem ersten echten Klick eingerichtet; ursprüngliche Mindestzahl >8 und sämtliche Geometrie-/Leistungsgrenzen erhalten, keine App-Animation verändert. [76 gezielte Fälle bestanden](https://github.com/StromschlagProductions/Stromscript/actions/runs/50228172266); [vollständige PR-Matrix 50228593907](https://github.com/StromschlagProductions/Stromscript/actions/runs/50228593907) mit allen vier Jobs erfolgreich, 566 Browserfälle bestanden und 132 unveränderte bedingte Ausnahmen. Der zusätzliche rote Recorderlauf 50224472476 bleibt dokumentiert. [Ursache, Messwerte, Quelle und Grenzen](RESULT_20261218_CONTROLS_CLOSURE.md).

Programmdateien und Originalfonts objektgleich zu b995f90f; veröffentlichte Windows-ZIP und Webfassung bleiben erhalten. Keine neue Produktversion oder Veröffentlichung, kein Merge nach main. A/B nicht erneut beauftragt. B08 und sämtliche gesonderten Folgeideen einschließlich B23/B24 bleiben offen; kein Schärfeversprechen aus dieser Testkorrektur.

## Unabhängige Gesamtprüfung durch Claude – 18.12.2026, I21 und aktuelle Abnahme

Der Anwender beauftragt eine gründliche unabhängige Prüfung der gesamten aktuellen STROMSCRIPT-Anwendung. Vollständiger ausführbarer Auftrag: [CLAUDE_GESAMTAUDIT_20261218.md](CLAUDE_GESAMTAUDIT_20261218.md). Prüfstand ist die tatsächlich veröffentlichte gemeinsame Produktquelle b995f90f mit aktuellen Integrations-/Prüfdeltas, nicht eine historische Qt-/Browserbasis auf main. Quellcode, verlässliche Ablage, Importidentität, Schreib-/Navigationsverhalten, Darstellung/PDF, Lebensdauer/Leistung, Desktopgrenzen und die Aussagekraft der bisherigen Nachweise gehören zum Umfang.

Claude soll bestehende Implementierungsberichte unabhängig prüfen und konkrete Befunde mit Quelle und Reproduktion priorisieren. Reviewbranch, synthetische Belege und notwendige gezielte lokale Prüfungen sind erlaubt; keine Produktänderungen, neuen Releases oder konkurrierenden Umbauten. Bestätigte Fehler, Verdachtsfälle, bekannte geplante Funktionen und nicht verfügbare Prüfungen getrennt ausweisen. Keine Fehler oder Neuarchitektur erfinden, nur um ein umfangreiches Review zu liefern. Bestehende I21-Vorarbeit am aktuellen Code überprüfen, nicht ungeprüft wiederholen.

**Aktualisierung zum zuvor offenen Bedienprüfungs-Abschluss:** Die beiden controls064-long-Ausfälle sind auf fix/controls064-closure als Testansteuerungsproblem reproduziert und mit tatsächlicher Mausbedienung korrigiert; zusätzlich wurde ein Recorderfehler für die Ausgangslage der Navigation berichtigt. Prüfstand 772aa2580cc01d0159f4543b0a8db49dd58b10d7: gezielter Lauf 50228172266 mit 76 bestandenen Fällen; vollständiger PR-Lauf 50228593907 mit allen vier Jobs erfolgreich, 566 Browserfälle bestanden und 132 unveränderten bedingten Ausnahmen. GitHub-Jobzustände und Bericht wurden lesend geprüft. Das Produkt bleibt laut dokumentiertem Objektvergleich unverändert b995f90f, vorhandene Auslieferung bleibt bestehen. [PR #32](https://github.com/StromschlagProductions/Stromscript/pull/32), Nachweisstand feebf053f416b92cd19e14f905963f4fac77c62b, war beim Abgleich noch offen gegen integration/browser-display-current; erfolgreiche Qualifikation dieses Prüfzweigs und dessen tatsächliche Übernahme nicht gleichsetzen. Der vorstehende ursprüngliche rote Befund bleibt als zeitlich damaliger Stand erhalten. B08 bleibt gesondert offen.

Status: Auftrag formuliert und im Repository bereitgestellt, noch kein durch Claude ausgeführtes Audit oder automatischer Start einer externen Sitzung. Ergebnisdatei vorgesehen unter docs/reviews/CLAUDE_GESAMTAUDIT_20261218_RESULT.md auf einem eigenen Reviewbranch. Der Haupt-Codex behält die Verantwortung für spätere konkrete Reparaturaufträge.


## I13 – Bohemian Typewriter aus privater Drive-Ablage verfügbar machen

**Am 18.12.2026 wieder aufgegriffen.** Der Anwender erinnert an den früheren Lösungsweg, die originale Bohemian Typewriter privat auf Google Drive zu hinterlegen. Gezielte Gesprächsrecherche findet dazu am 14.12.2026 einen konkreten Assistentenvorschlag: privat über Drive beziehen, gerätelokal zwischenspeichern, im öffentlichen GitHub nur Schriftzuordnung statt TTF verteilen. Damals ausdrücklich geplant und noch nicht implementiert; kein tatsächlich vorhandener Font-Upload, Ordner oder freigegebener Link ist dadurch nachgewiesen.

Gewünschtes Ziel bleibt die automatische dauerhafte Verfügbarkeit der Originalschrift in Web und Desktop einschließlich PDF/Neustart. Die private Drive-Ablage ist der wieder aufgegriffene mögliche Lieferweg, keine bereits erfolgte Umsetzung und keine ohne Prüfung bestätigte Verteilungs-/Webfontlizenz.

- Original-TTF/OTF einmal in einer bewusst gewählten privaten Drive-Ablage hinterlegen und STROMSCRIPT damit verbinden. Schrift nicht als öffentlich erreichbare Download-URL oder ungeprüft im öffentlichen Entwicklungsrepository ablegen.
- Nach bewusster Einrichtung über die vorhandene autorisierte Drive-Anbindung auf dem jeweiligen Gerät beziehen, validieren und dauerhaft lokal zwischenspeichern. Nach erster erfolgreicher Bereitstellung erneuten Start und Offlinearbeit ohne wiederholte manuelle Dateiauswahl ermöglichen. Ohne erstes Laden/Cache und ohne Verbindung keine Fontverfügbarkeit behaupten.
- Für Editor und tatsächliche PDF dieselben Originalbytes verwenden. Nur Schriftzuordnung und notwendige nicht vertrauliche Referenzen mit Projekt-/Profileinstellungen abgleichen; keine Token oder Geheimnisse in Skripte schreiben. Bedeutung von Fontaustausch/Versionen und Umgang mit nicht erreichbarer oder ungültiger Quelle vor Umsetzung festlegen.
- Normales Schreiben mit Courier Prime bleibt ohne Drive und ohne diese optionale Originalschrift möglich. Die regulären 12 pt der Skriptschrift dadurch nicht verändern. Keine Ersatzschrift als Bohemian ausgeben.
- Bestehenden gerätelokalen Lade-/Validierungs-/PDF-Weg wiederverwenden. Der aktuell gelesene gemeinsame Code bietet „Bohemian Typewriter lokal laden …“, prüft Fontnamen/deutsche Zeichen, speichert Bytes unter stromscript-bohemian-local in IndexedDB und lädt sie beim Start wieder. Damit ist lokale Wiederverwendung vorhanden; ein automatischer Drive-Bezug/Abgleich ist im gelesenen Pfad nicht implementiert.

Status: Als konkreten späteren I13-Lösungsweg erhalten. Originaldatei, tatsächlicher Drive-Ablageort, Nutzungsvoraussetzungen und Umsetzung sind noch nicht nachgewiesen. Keine Datei hochgeladen, keine Berechtigungen verändert und keine weitere parallele Programmierung gestartet. Bei einem späteren Umsetzungsauftrag die bestehende Drive-Dateiauswahl/Zugriffserlaubnis prüfen, statt beliebigen Zugriff auf das gesamte Konto vorauszusetzen.


## Claude-Audit #33 – bestätigte Reparaturen und geänderte Priorität, 18.12.2026

Der Anwender hat Claudes vollständige unabhängige Prüfung übergeben. [Review-PR #33](https://github.com/StromschlagProductions/Stromscript/pull/33), Reviewkopf 185e578bb6ca81553c88b0b79e8d66d06712f76a, bleibt ausdrücklich ungemergt. Bericht und Reproduktionen wurden gelesen, der rote native Schärfenachweis 50237752384 und seine Messausgaben eingesehen. Die veröffentlichten Funktionen/Originalfonts und der unabhängige PDF-Abgleich sind erhalten; die allgemeine grüne Funktionsmatrix hatte die tatsächliche Schärfeabnahme nicht ersetzt.

- **K1 / B08 Windows bestätigt:** An der unveränderten ausgelieferten EXE schaltet nur der angeklickte Absatz von Graustufen- auf LCD-Glättung; der übrige Text bleibt anders geglättet. Die beim Rückbau entfernte native Compositing-Ausnahme ist der konkrete Ursachenpfad. Keine universelle Aussage über jede GPU und keine bereits nachgewiesene Erklärung der leichten Web-Unschärfe. Begrenzte native CSS-Korrektur, reale Schärfeassertion sowie unveränderte Maße/PDF-/Schreibgrenzen sind gemeinsam erforderlich.
- **K2 / B21 bestätigt:** Name→UUID-Zuordnung beim Bearbeiten kann getrennte Rollen mit gleichem sichtbarem Namen still auf eine UUID umhängen. Bestehende Sprecher-/Castingzuordnungen der betreffenden Takes verlieren ihre ursprüngliche Beziehung. Repro A1/A1b. Autoritative Identität und Mehrdeutigkeit korrekt erhalten; keine unbelegte automatische Bestandsrückmigration.
- **K3 / B21 bestätigt:** Die Importkorrektur speichert Originale/Marker, prüft diesen aber nicht als abgeschlossenen Übergang. Später neu geschriebene Szenen-/Rollentexte werden bei erneutem Öffnen wieder umgeschrieben. Einmaligkeit einschließlich bereits groß importierter Ausgangstexte, normaler Autorenfortschreibung, Undo und Speicherung sicherstellen. Repro A2. Diese Stelle wurde im veröffentlichten Normalisierer direkt nachgelesen.
- **K4 niedrig:** Aktivierter Testdialogmodus in der normalen EXE soll zumindest klar kenntlich sein. Das Audit belegt dadurch keinen zusätzlichen externen Zugriff. Normalbetrieb und reale Dateidialogprüfung erhalten.
- **V1–V4 getrennt offen:** konkrete Web-/GPU-Unschärfe, Browserpersistenz unter Speicherdruck, präzise Kaltstartdauer und Speicher-Langzeitverhalten sind keine durch diese Befunde automatisch bewiesenen oder reparierten Fehler.

Vollständiger gezielter Auftrag: [AUDIT33_REPARATUR_20261218.md](AUDIT33_REPARATUR_20261218.md). Haupt-Codex: K1, K4, Integration, neue gemeinsame qualifizierte Web-/Windowslieferung. A: K2/K3 samt Identitäts-/Speicherregressionen. B: unabhängige kleine Tab-Gestaltung B25; fertiges UI-Delta übernehmen, dringende Daten-/Schärfereparatur nicht wegen kosmetischer Arbeit zurückhalten. Den neuen Ollama-/Drive-Font-Ausbau bis nach diesen bestätigten Reparaturen priorisieren. Reviewbranch nicht als Produktbasis mergen, gezielt passende Reprotests übernehmen.

Status der Umsetzung: K1/K4 sowie die fertigen K2/K3- und B25-Deltas sind auf `integration/audit33-repairs` integriert. Gemeinsame Qualifikation und Veröffentlichung abgeschlossen: b0d322cc, Lauf 50267277379, 18.12.2026. K1/K2/K3 einzeln nachgewiesen; K4 markiert; ursprüngliche PDF-/Zoom-/Schreibgrenzen erhalten. V1–V4 bleiben ausdrücklich offen. [Nachweise und verbleibende Grenzen](RESULT_20261218_AUDIT33_GESAMT.md).

## B25 / I22 – Flache Dokumenttabs, aktive Schrift und X goldbeige

**Ausdrückliche Anwenderkorrektur vom 18.12.2026 mit zwei angesehenen privaten Bildern.** Der gewählte Dokumenttab soll keinen eigenen Hintergrundverlauf bekommen, sondern denselben flachen dunklen Hintergrund wie die ungewählten Tabs behalten. Gewählt ist der Dokumenttitel weiterhin fett und in der vorhandenen goldbeigen Akzentfarbe wie in der Statusanzeige „Speicherziel“. Das zugehörige X erhält exakt dieselbe Akzentfarbe.

- Nur der aktive Dokumenttitel und sein eigenes X werden farblich betont; inaktive Titel und X neutral lassen. Aktive Zugehörigkeit über die Dokumentgruppe bestimmen, da Titel/X aktuell getrennte Buttons sind.
- Kein aktiver Hintergrundfleck/-verlauf und keine neue abweichende Hover-Fläche auf dem gewählten Tab. Vorhandene Trennlinien, Größen, Tabrollen, sichtbaren Tastaturfokus und Schließ-/Drag-/Scrollbedienung erhalten.
- Tatsächlich vorhandenen Farbwert/Design-Token der goldbeigen Statusschrift verwenden, keinen neuen Goldton aus dem Screenshot schätzen.
- Die frühere generelle Forderung nach neutralgrauer aktiver Auswahl wird hier ausschließlich für Dokumenttabs präzisiert. Daraus keine goldenen Hintergründe oder globale Farbänderung von Menüs, linker Navigation, Szenenliste oder Skript ableiten.
- Bei Tabwechsel/Schließen/Umordnen/Neuladen stimmt Titel-/X-Farbe unmittelbar zum aktiven Dokument. Schließen eines inaktiven Tabs darf ihn nicht erst aktivieren.
- Gemeinsamer Web-/Desktop-Stil, kurze tatsächliche visuelle Prüfung mit mehreren Tabs und schmaler Ansicht. Keine neue umfangreiche Testarchitektur für diese kleine Farbkorrektur.
- Private Referenzbilder image(20261218-061455).webp und image(20261218-061511).png wurden nicht öffentlich hochgeladen. Die genaue Textanforderung ist vollständig zugänglich; fremde Entwickler haben nicht automatisch Zugriff auf die Chatbilder.

Status: B25-Fach- und Prüfcommits aus PR #34 integriert, einschließlich sicherem Schließen/Speichern inaktiver Tabs ohne Aktivierung. [B-Nachweis](RESULT_20261218_TAB_ACCENT.md); gemeinsam in b0d322cc ausgeliefert und tatsächlich nativ/Web geprüft.


## I19 / I22 – freigegebenes weißes Produktlogo (Folgebuild)

Main-Zusatzauftrag `02885993` nach Produkteinfrierung eingelesen: [Logoauftrag und Originalpaket](https://github.com/StromschlagProductions/Stromscript/blob/02885993d7e98364c2d3eda3397b5594371da99e/docs/LOGO_EINBAU_20261218.md). Reinweißes transparentes Doppelring-Emblem im vorhandenen Markenkopf, vereinfachtes App-Symbol für Windows/Favicon, bisherige Original-Markenschrift. Keine neue Restleiste oder Skript-/PDF-Änderung.

Status: Auf `feature/white-logo-audit33` / PR #37 implementiert, Programmstand 64d7f8ba. Originalressourcen bytegleich übernommen; Markenkopf, EXE-/echte Fenster-/Taskleistensymbole, Favicon und Manifest angebunden. Vollständige Windows-Paketqualifikation einschließlich Pflichtschärfe, unabhängiger PDFs, A/B-Funktionen und ursprünglicher Schreibgrenzen bei allen sechs Zoomstufen bestanden (50278352957); echte offene/geschlossene Oberfläche und Symbole angesehen. Gemeinsame Browserqualifikation (606 positive Fälle und 136 unveränderte bedingte Ausnahmen, 54 Schreibfälle), alle sechs Web-Zoomstufen, tatsächliche öffentliche HTTPS-Prüfung sowie anonymer Windows-ZIP-Neudownload vollständig erfolgreich. Am 18.12.2026 11:11 UTC gemeinsam als 64d7f8ba veröffentlicht, kein Installer oder Merge. Die frühere b0d322cc-Lieferung bleibt unverändert zugänglich. [Tatsächliche Liefernachweise](RESULT_20261218_WHITE_LOGO.md).

Bei der gemeinsamen Qualifikation zusätzlich bestätigt und im selben kleinen Folgestand behoben: Ein neuer lokaler Sicherungsauftrag während fortgesetzter Eingabe konnte einen falschen modalen Speicherfehler auslösen; ebenso ein vom Anwender absichtlich durch Drive-Trennung abgebrochener Upload. Außerdem zeigen beide Speicherbefehle jetzt ihre bestehende Busy-Sperre konsistent an. Keine Speicherquittung vorweggenommen, keine Konflikt-/Schließschutzlogik geändert. Negative Originalgegenproben, gezielte Regressionen und vollständige Schreibmatrix im [Folgebericht](RESULT_20261218_WHITE_LOGO.md).


## Gemeinsame Übernahme von PR #38 – B23/B24

Übergabe c648e882 vollständig auf dem neuesten Logo-/Audit-/Speicher-/Fokusstand 5098d7f (Programm 64d7f8ba) in `integration/navigation-current` zusammengeführt. Eigenständige Quellen-/Nachweise von B erhalten; dessen ältere Basis ersetzt den aktuellen Gesamtstand nicht. Gemeinsame Schlussqualifikation und Web-/portable Windows-Auslieferung 94ec5eb0 am 18.12.2026 13:55 UTC abgeschlossen; Lauf 50300535771/Versuch 2 erfolgreich. Die erste native Einzelüberschreitung bleibt unverändert dokumentiert, keine Grenzen gelockert; [Nachweis](RESULT_20261218_NAVIGATION_GESAMT.md). PR #33 bleibt ungemergt.

## B22 / I08 – Einzige proportionale Phasenleiste und durchgehende Szenentabelle

Neuer ausdrücklicher Anwenderauftrag: vollständige Phasennamen direkt in den proportionalen Segmenten, gemeinsame horizontale Zeitgrafik statt separater Legendenkästen/Miniaturband. Tabelle ohne Maximalhöhe und eigenen vertikalen Scrollbereich, ohne Zeilenlimit. Auf `fix/story-room-single-phase-band` / PR #41 implementiert und vollständig in `integration/story-room-display-current` auf Basis `29969eaa` übernommen; gemeinsame Windows-/Web-Qualifikation und Veröffentlichung am 18.12.2026 als Programm `d137b010` abgeschlossen (Lauf 50352708373 erfolgreich, Folge-PR #42). Die frühere Ausweichdarstellung aus PR #30 wird damit ersetzt. Fachmodelle, Positionen, Laufzeitberechnung und gespeicherte Zuordnungen bleiben unverändert. [Prüfung und Integrationshinweise](RESULT_STORY_ROOM_PHASE_TABLE.md).

Gemeinsame Übernahme und Paketnachweise werden in [RESULT_STORY_ROOM_PHASE_TABLE_GESAMT.md](RESULT_STORY_ROOM_PHASE_TABLE_GESAMT.md) getrennt von Bs ursprünglichem Browsernachweis geführt. Keine neue lokale GEORGE-/STEVEN-Entwicklung in diesem Delta.

Abnahme am tatsächlich neu gebauten/entpackten Windows-Paket einschließlich echter OS-Aufnahmen, ursprünglicher Schärfe-/PDF-/Schreibgrenzen und aller sechs Zoomstufen erfolgreich. Browsermatrix 624 bestanden/136 unveränderte bedingte Ausnahmen; neue Darstellung zusätzlich am gebauten Offlinepaket geprüft. Eine bei der Übernahme gefundene Nullkopplung an eine schon montierte Zeitgrafik wurde begrenzt korrigiert. Der zusätzliche reine Vor-Klick-Messfehler ist auf Teststand cc196037 separat mit 4 kalten WebKit-, 44 Browser- und 6 Offlinefällen erfolgreich geschlossen; keine neue Produktversion oder Grenzlockerung dafür. Originale negative/positive Protokolle und eindeutige Windows-/Web-Zugänge im gemeinsamen Bericht. Unabhängige offene Katalogpunkte und die separate lokale GEORGE-/STEVEN-Arbeit bleiben erhalten. Kein Merge nach main; PR #33 bleibt ungemergt.

## B22 / I08 – Eingepasste Zeitgrafik und transparente Originalporträts

Neuer ausdrücklicher Folgeauftrag ersetzt die horizontale Scrolllösung und die starre 14-px-Vorgabe: genau eine beschriftete proportionale Phasenleiste, Minutenachse und Szenen vollständig in verfügbarer Breite. Einheitliche lesbare Phasenschrift und reduzierte Innenabstände, bei tatsächlichem Platzmangel vom Anwender ausdrücklich erlaubte senkrechte Titel. Exakter Achsenendwert statt aufgerundeter Laufzeit; bei überschrittener Zielzeit ganzes Material mit eigener Zielmarke zeigen. Szenentabelle weiterhin ohne Höhenlimit/inneren Scrollweg. Größere freigestellte GEORGE-/STEVEN-Porträts oberhalb der Grafik, nur Bilder etwa 50 % deckend; keine Assistenzfunktion/Ollama-Anbindung. Nachgereichtes Porträt ersetzt die provisorische Maske mit weißen Resten. Separate Entwicklung PR #40 bleibt ausgeschlossen. Vergleichsdaten für spätere Kalibrierung stehen in [RUNTIME_COMPARISON_AUTHOR.md](RUNTIME_COMPARISON_AUTHOR.md); Prognosemodell unverändert.

Umsetzung auf `fix/story-room-fit-exact-axis`, Grundlage `765e73d7` (gemeinsamer Nachfolger des veröffentlichten `d137b010`). [Prüfung, Aufnahmen und Übernahmehinweise](RESULT_STORY_ROOM_FIT.md) für PR #43. Keine eigene Veröffentlichung.


## Gemeinsame Integration PR #43/#44 – B22 / I08 / I23

Vollständige aufeinander aufbauende Deltas e9401eb und 3d42a2a auf Basis 765e73d übernommen; keine PR-40/Ollama-Arbeit. 420-px-Gegenprobe auf beiden Programmständen bestätigt die alte absolute Positionsannahme als überholt; echte äußere Scroll-/Tastaturbedienung ersetzt sie, ohne Portrait-/Layoutänderung. Zwei Clipboard-Datenfehler bestätigt und begrenzt korrigiert: Kopier-UUIDs in anderen Projekten und unbekannte Eintragsfelder. Echte Windows-Zwischenablage, zweimaliger Prozessneustart und native Datei-/Ausgabenwege sind zusätzliche Pflichtabnahmen des gemeinsamen Pakets. Ursprüngliche Schärfe-/PDF-/Speicher-/Navigations-/Schreibgrenzen bleiben erhalten. [Gemeinsamer Nachweis und tatsächliche Downloads](RESULT_STORY_FORGE_GESAMT.md). E1b24a13 nach gemeinsamer Qualifikation veröffentlicht: echter portabler Start, Zwischenablage, zweimaliger regulärer Prozessneustart, unveränderte K1-/PDF-/Schreibgrenzen, alle sechs Zoomstufen in Web/Windows und anonymer ZIP-Neudownload bestanden. Der ursprüngliche reine Rückfalltest-Namensfehler bleibt getrennt dokumentiert; begrenzte Fortsetzung 50459791253 vollständig erfolgreich. Echte Google-Konto-/Zweitgeräteprüfung und persönliche Gestaltungsabnahme bleiben offen. Kein Installer/Main-Merge; PR #33 bleibt ungemergt.

Nachgereichte reine Platzierungsänderung ausdrücklich Teil derselben Lieferung: „Szenen | Ideenpool“ im rechten Kopf auf Höhe der Dokumenttabs, ohne zusätzliche Zeile oder Inhaltsüberschrift. Bestehende rechte Breite und Klappbewegung führen den Kopf mit; die Tabzeile reserviert den Platz rechts, ohne Dokumenttabs zu überdecken. Auswahlzustand, Tastatur und Inhalte bleiben dieselben.

Aktuelle Benennung ersetzt frühere Benennung: **Ideenpool** in rechter Auswahl, Story Forge, Überschriften, Hilfen und zugänglichen Bezeichnungen. Die Kopfposition auf Höhe der Dokumenttabs bleibt bestehen; nur Benennungen und passende Prüfungen geändert, keine internen Kennungen oder Speicheränderung.


### PR46 – technischer Abschluss und gemeinsame Veröffentlichung, 19.12.2026

Oberfläche und bereits autorbestätigte Spielzeitgrundlage unverändert auf Programmstand `7af744ffa6c6e71c1293b42eb61a71a686d8c1f5` veröffentlicht. Die erneute Laufzeitprüfung/Kalibrierung wurde ausdrücklich abbestellt; I01 und Claudes fachliche Grundlage bleiben unverändert. Ausschließlich technische Testvorbedingungen und CI-Abschluss korrigiert: vorzeitige55-px-Zentrierungsreferenz im Shelltest kontrolliert belegt; asynchronen Import vor Strg+S eindeutig abwarten. Assertions und Leistungsgrenzen erhalten, Take-Test vollständig bytegleich. Die genaue Ursache eines sekundären einzelnen WebKit-30-s-Timeouts bleibt dokumentiert offen; die vollständige strikte Matrix ist jetzt positiv.

Abschlusslauf50485041009 erfolgreich:657 Browserfälle bestanden/139 bedingte Ausnahmen, zusätzliche Offline-/Rückfall-/öffentliche Prüfungen erfolgreich. Tatsächliche54-Fall-Web-Schreibmessung sowie sechs gebaute Browserzooms schließen die ursprüngliche übersprungene Messung; native Schrift-/PDF-/Schreibnachweise nur für die nachweislich identische Original-ZIP wiederverwendet. DEV-Tag `v0.6.4-DEV-common-display-7af744ff` ausschließlich auf exaktem7af744ff-Commit; anonymer ZIP-Rückdownload/CRC/Manifest/frische Extraktion erfolgreich.

Web: https://larseickstaedt.de/Stromscript/ · [Portable Windows-ZIP](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.6.4-DEV-common-display-7af744ff/STROMSCRIPT-DEV-Windows-x64-7af744ff.zip). Bericht/Nachweise: [RESULT_PR46_TECHNICAL_CLOSEOUT.md](RESULT_PR46_TECHNICAL_CLOSEOUT.md). Echte Google-Konto-/Geräteprüfungen und persönliche Gestaltungsgenehmigung getrennt offen. PR#46 ungemergt; Main unverändert.

## Veröffentlichung: automatische DEV-Tags – 19.12.2026

Der Anwender beauftragt ausdrücklich, den bisherigen manuellen Tag-Schritt
abzuschaffen. Der bestehende gemeinsame Release-Helfer legt fehlende Tags
künftig erst nach den vorhandenen Freigabeprüfungen und Paketverifikation
selbst auf dem vollständigen qualifizierten Quellcommit an. Vorhandene Tags
werden niemals umgebogen. Keine neuen Zugangsdaten oder Berechtigungen,
keine Änderung an Anwendung, Spielzeit oder Prüfgrenzen. Zwölf lokale
Gegenproben bestanden; CI und Integrationsstatus im zugehörigen PR.
Ein echter automatischer Release ist damit noch nicht vorweggenommen.
[Ablauf und Prüfgrenzen](RELEASE_TAG_AUTOMATION.md).

Web: https://larseickstaedt.de/Stromscript/ · [Portable Windows-ZIP](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.6.4-DEV-common-display-7af744ff/STROMSCRIPT-DEV-Windows-x64-7af744ff.zip). Bericht/Nachweise: [RESULT_PR46_TECHNICAL_CLOSEOUT.md](RESULT_PR46_TECHNICAL_CLOSEOUT.md). Echte Google-Konto-/Geräteprüfungen und persönliche Gestaltungsgenehmigung getrennt offen. PR#46 ungemergt; Main unverändert.

## I08 / I23 / I24 – Straffes, bewusst verdichtetes Hörspielerzählen

**Ausdrückliche Präzisierung des Anwenders vom 19.12.2026:** Straffen und
dramaturgische Verdichtung als übergreifenden Grundsatz in den optionalen
Tipps, Denkanstößen, Führungshilfen und Erzählmodellen berücksichtigen – bereits
beim Entwickeln und Planen, nicht erst beim abschließenden Kürzen. Der Anwender
nennt H. G. Francis und dessen Hörspielbearbeitungen als persönliches Vorbild
für das gezielte Auslassen, Zusammenfassen und Ersetzen ausführlicher Passagen
durch kurze Erzähler- oder Figurenhinweise. Diese Referenz ist eine
Anwenderbeschreibung, keine hier unabhängig geprüfte historische Analyse.

- Handlung, Dialoge und Übergänge auf den Punkt bringen; redundante
  Erklärungen, Wiederholungen und nebensächliche Abläufe nicht aus Gewohnheit
  ausspielen. Die angestrebte kompakte Gesamtdauer bereits beim Planen beachten.
- Bei Bedarf prüfen: Muss der Hörer diesen Vorgang miterleben, genügt eine
  kurze glaubwürdige Erwähnung oder ein Übergang, oder kann er ganz entfallen?
  Erzähler und Zusammenfassungen sind legitime Mittel; „Show, don't tell“ ist
  kein absolutes Verbot hörspielgerechter Verdichtung.
- Straffen darf Verständlichkeit, notwendige Ursachen, Figurenmotivation,
  Vorbereitung wichtiger Enthüllungen und emotionale Wirkung nicht beschädigen.
  Weniger Minuten allein sind kein Qualitätsnachweis.
- Bewusst lange, ruhige oder atmosphärische Momente bleiben möglich, wenn sie
  Spannung, Erwartung, Orientierung oder Gefühl tragen. Keine pauschale
  Kürzung von Musik, Atmo oder Pausen und keine starre Maximaldauer pro Szene.
- Mögliche eigene Denkanstöße: „Was erfährt oder erlebt der Hörer hier neu?“,
  „Erklären wir etwas erneut, das schon verständlich ist?“,
  „Welche Passage lässt sich verdichten, ohne ihre Wirkung zu verlieren?“,
  „Trägt die Dauer gerade zur beabsichtigten Wirkung bei?“
- Diese Hilfen sind optional, ohne Pflichtfelder, automatische Textkürzung
  oder starre Szenenbewertungen. Ohne semantische Analyse darf das Programm
  keine angeblich erkannten überflüssigen Inhalte behaupten.

**Status:** Als fachliche Vorgabe im Katalog festgehalten. Noch keine neuen
Programmfunktionen oder veröffentlichten Denkhilfen daraus abgeleitet;
bestehende Laufzeitberechnung, Produktdateien und laufende Veröffentlichung
bleiben unverändert.


## I27 / I19 / I26 – Seitenübersicht und einheitliche Produktionsbereiche, 20.12.2026

Konkreter Auftrag nach PR #49: Skriptwerkzeug „Seitenübersicht“ mit genau zwei unabhängigen Größen und reiner Ansicht des vollständigen PDFs. Mehrere Rollen/Atmo/SFX/Musik über die vorhandenen rechten Farbkanäle markieren. Solo/Mute, Schrift, Profile, Fortsetzungen, Titelblatt, PDF-Textmarker und Exporte erhalten. Auswahl nur je laufender Dokumentinstanz, keine Projektformatänderung. Verlassen/Sprung/Dokumentwechsel gegen veraltete Vorschauantworten geschützt.

Die linke Reihenfolge lautet jetzt **Skript · Story Forge · Rollen & Besetzung · Castingtexte · Unterlagen & Berichte**. Rollenpflege, Casting/Besetzung und Aufnahmestand sind sichtbare Reiter derselben vorhandenen Verwaltung; rechter Fußbutton und Werkzeuge öffnen denselben Hauptbereich. Berichte ebenfalls einheitlich im Hauptbereich, dokumentbezogen zuletzt gewählte Art, zuerst Szenen. Zusätzlicher Toolbar-Berichtebutton entfällt. I05/I06/I25-Fachfunktionen bleiben erhalten.

Umsetzung/Prüfstatus und echte Gesamtaufnahmen: [SEITENUEBERSICHT.md](SEITENUEBERSICHT.md). Keine allgemeine Neugestaltung, KI- oder Windows-Arbeit. Nach erfolgreichem Abschluss der Rechtschreibveröffentlichung integriert, über den bestehenden Ablauf veröffentlicht und öffentlich nachgeprüft: Programm `8843a8a`, Lauf `50623581934`, Versuch 2. Die Größenwahl liegt dauerhaft gespeichert unter Ansicht → Seitenübersicht → Klein/Groß; oben bleibt nur das Vierseiten-Symbol. [Lieferbericht mit tatsächlicher Identität, Aufnahmen und Prüfgrenzen](RESULT_20261220_SEITENUEBERSICHT_WEB.md). Die anschließende Rechtschreibkorrektur enthält diese Lieferung und ist mit Programm `fea880d` ebenfalls veröffentlicht und vollständig öffentlich nachgeprüft; [aktueller I02-Nachweis](RESULT_20261220_RECHTSCHREIBUNG_MENUE.md). Beobachtung außerhalb des Auftrags: weitere große Bereichsdialoge (z. B. Schauplätze) bleiben für eine spätere gezielte Entscheidung erhalten.

## I02 – konkreter Web-Rechtschreibauftrag vom 20.12.2026

**Folgekorrektur vollständig geliefert:** Programm **`fea880db488b8765cc1636f812eef8e2084c7bb7`**, Veröffentlichung `50637788496` einschließlich erfolgreichem vollständigem öffentlichen Nachlauf. Kontextmenü mit tatsächlichen Vorschlägen ganz oben ohne Überschrift, sichtbaren Linien und Lernen vor Ignorieren. Endgültig **Alt+L** zum Lernen und **Strg+M** zur nächsten Fundstelle; alte Funktionstastenbelegungen entfernt. 749 Fälle der vollständigen Browsermatrix, 34 tatsächliche öffentliche Rechtschreib-/Wörterbuchfälle und native Tasten in Chrome samt tatsächlich installierter PWA bestanden. Gerenderte öffentliche Menüaufnahmen angesehen. [Liefernachweis einschließlich ausgewerteter Zwischenfehler und praktischer Grenzen](RESULT_20261220_RECHTSCHREIBUNG_MENUE.md). Speicher-/Synchronisierungslogik, Schriften/PDF, Spielzeit und übriger Produktstand bleiben erhalten.

**Historische Erstlieferung PR #49:** Programm `7b2781f61a489164976dea8f18dee1ecb37c5ca9` über PR #49 in `feature/web-workplace-publication` integriert, unter https://larseickstaedt.de/Stromscript/ veröffentlicht und öffentlich nachgeprüft. Vollständige Produktmatrix, gebaute Offline-/Schreib-/Zoom-/Rückwegprüfungen und 20 tatsächliche öffentliche Rechtschreib-/Wörterbuchfälle erfolgreich; keine Windows-Lieferung. [Abschlussbericht einschließlich getrennter PR-Nebenbefunde und manueller Grenzen](RESULT_20261220_RECHTSCHREIBUNG_WEB.md).

Der Auftrag ersetzt alte Wünsche nach Projekt-/Serienwörterbüchern für diesen Umfang durch **ein einziges persönliches, projektübergreifendes Wörterbuch**. Sprachvorarbeit gezielt vom Branch `feature/language-tools` übernommen, aktuelle Webgrundlage `9fc9989`; keine alte Anwendungsversion und kein nativer Build. Prüfung, Vorschläge, einmaliges Ignorieren, Lernen, nächste Fundstelle, Tastatur-/Touchzugang, lokale atomare Ablage/Tababgleich, Verwaltung/Import/Export, gebundenes Drive-Sidecar mit Löschständen sowie Offline-/Updatepaket sind auf eigenem Prüfbranch integriert. [Vertrag und Bedienung](RECHTSCHREIBUNG.md), [Prüfstand und Grenzen](RESULT_20261220_RECHTSCHREIBUNG.md).

Synonyme, allgemeines Suchen/Ersetzen und spätere Grammatik-/Stilwünsche bleiben im Katalog; sie sind nicht Teil dieser Lieferung. Keine Projektwörterbuchauswahl, keine KI, keine automatische Umformulierung. Die Spielzeitgrundlage `hoerspieltempo/1`, Schriften/Layout/PDF, Solo/Mute und Produktionsausgaben bleiben fachlich unverändert. Aktuelle Lieferfreigabe vom 20.12.2026: Die Einschränkung auf einen Prüfbranch ohne Produktmerge und Web-Veröffentlichung ist aufgehoben. Vollständige Integration in den aktuellen Produktbranch, Web-Veröffentlichung und öffentliche Nachprüfung sind beauftragt. Keine Windows-Lieferung; der ältere main bleibt außerhalb der Produktintegration. [Fortgeführter Lieferbericht](RESULT_20261220_RECHTSCHREIBUNG_WEB.md).


I27 – spätere ausdrückliche Gestaltungskorrektur im laufenden Auftrag: Die Wörter/Buttons Klein und Groß entfallen aus der oberen Werkzeugleiste. Das Vierseiten-Symbol bleibt Zugang. Die Größe wird unter **Ansicht → Seitenübersicht → Klein/Groß** mit einem Häkchen gewählt und als Geräteeinstellung bis zur nächsten bewussten Änderung erhalten. Diese Präzisierung ersetzt die anfängliche Platzierung am Skriptzoom; die unabhängige dokumentbezogene Hervorhebungsauswahl bleibt erhalten.

## I28 – Formatfarben: Standard, Monochrom, Custom 1 und Custom 2

**Abgestimmt im Chat „03 – Design & Benutzeroberfläche“ am 20.12.2026.** Der Anwender möchte zwischen den jetzigen Formatfarben, einer vollständig schwarzen Darstellung und zwei eigenen Farbsätzen wechseln können, ohne jedes Skriptelement einzeln umzustellen.

Verbindliche Bezeichnungen und Wirkung:

| Preset | Gewünschtes Verhalten |
| --- | --- |
| **Standard** | Die bisher vereinbarten Standard-Formatfarben verwenden: Szene/Rolle/Dialog schwarz, Atmo grün, SFX rot, Musik pink, Regiehinweis grau, Spielanweisung blau. Die vorhandenen konkreten Standard-Farbwerte wiederverwenden, keine neuen Farbtöne erfinden. |
| **Monochrom** | Alle Skriptelemente schwarz darstellen. Tooltip exakt: **„Alle Skriptelemente schwarz darstellen.“** Schriftformatierung und Layout bleiben erhalten. |
| **Custom 1** | Erster eigener Farbsatz; Änderungen automatisch und dauerhaft programmmäßig merken. |
| **Custom 2** | Zweiter eigener Farbsatz; unabhängig von Custom 1 automatisch und dauerhaft merken. |

- Exakt diese vier Namen verwenden; „Eigene Farben 1/2“, „Alles schwarz“, „Black“ oder „Oldschool“ sind nicht die vereinbarten Beschriftungen.
- Kein zusätzlicher Laden-/Speichern-Dialog und kein Preset-Dateiverwaltungs-/Import-/Exportsystem erforderlich.
- Beim Wechsel zwischen den Presets die beiden Custom-Farbsätze erhalten. „Standard“ und „Monochrom“ dürfen diese nicht überschreiben.
- Vorgesehene Menübereinigung: **Formatfarben unter „Ansicht“** statt des vom Anwender beobachteten bisherigen Zugangs unter „Werkzeuge“. Keine zusätzliche doppelte Menüführung daraus ableiten.
- Nur Formatfarben betreffen. Skriptschrift, Größen, Schnitte, Abstände, Pagination/PDF-Geometrie und Spielzeitberechnung bleiben unverändert. Formatfarben nicht mit Rollenfarben oder der farbigen Take-Hervorhebung in der Seitenübersicht/Sprecher-PDFs verwechseln.
- Vor einem konkreten Entwicklungsauftrag den dann aktuellen Formatfarben- und Speicherweg prüfen. Bestehende individuelle Farben dürfen durch die Einführung der Presets nicht verloren gehen.
- **Speicherentscheidung im aktuellen Umsetzungsauftrag:** Die bestehende Projekt-Reichweite bleibt erhalten. Bei der ersten bewussten Änderung werden vorhandene individuelle Farben in Custom 1 gesichert; beide Custom-Sätze liegen im Projekt. Die aktive Palette verwendet weiter den bisherigen PDF-/Druckweg. Diese technische Lösung ist im [Fachbericht](PLANMINUTEN_FORMATFARBEN.md) erläutert, keine globale Gerätepalette.

**Aktueller Auftrag:** I28 wird zusammen mit B30 und der begrenzten Untersuchung B29 umgesetzt. Projektbezogene Custom-Sätze übernehmen den vorhandenen Speicher-/PDF-/Druckweg; vorhandene individuelle Farben werden vor der ersten Umstellung in Custom 1 gesichert. Vollständig Web/PWA geliefert und öffentlich nachgeprüft am 20.12.2026, Programmcommit `6d1907bd90feb3c86b669b8148b24b474160bedd`, [erfolgreicher Web-Lauf 50667476504](https://github.com/StromschlagProductions/Stromscript/actions/runs/50667476504). [Liefernachweis](RESULT_20261220_B30_I28_B29_WEB.md). [Speicherentscheidung und Nachweise](PLANMINUTEN_FORMATFARBEN.md).

## I29 – Hauptmenüs Bearbeiten, Werkzeuge und Ansicht verständlich aufräumen

**Anwenderbeobachtung und bestätigter Aufräumbedarf:** Beim praktischen Ausprobieren sind insbesondere Bearbeiten und Werkzeuge unübersichtlich geworden. Neue Funktionen werden als einzelne Einträge angehängt; Zuordnung, Begriffe und doppelte Zugänge sind teilweise nicht nachvollziehbar. Die Menüs sollen auch bei späteren Erweiterungen übersichtlich bleiben.

Konkrete vom Anwender genannte Beispiele:

- **Bearbeiten:** Die üblichen Standardbefehle sind erwartbar. Daneben wirkt das Untermenü **Skriptformat** unklar eingeordnet; Zweck und sinnvolle Gruppierung der Formatierungsbefehle prüfen.
- **Aktuell ausdrücklich entschieden:** „Profilausrichtung wiederherstellen“ aus der sichtbaren oberen Werkzeugleiste entfernen. Der Anwender benötigt diesen unverständlichen Rücksetzbefehl dort nicht; die frühere bloße Prüf-/Umbenennungsoption ist durch die aktuelle Entfernungsentscheidung überholt. Bereits gespeicherte Absatzausrichtungen und Profilvorgaben dabei nicht löschen oder zurücksetzen.
- **Rechtschreibkontrolle:** Die hinzugekommenen einzelnen Einträge verlängern Bearbeiten stark. Wortaktionen, Prüfung und Wörterbuchverwaltung in eine verständliche, kompakte Ordnung bringen. Keine konkrete neue Untermenüstruktur ist bereits beschlossen.
- **Werkzeuge:** Die Mischung aus **Schauplätze**, **Lokale Ablage öffnen**, **Rollen und Besetzung** und **Unterlagen und Berichte** erscheint zusammenhanglos. Jeden vorhandenen Befehl nach Zweck prüfen und passend zuordnen.
- **Doppelte Bereichszugänge:** Rollen/Besetzung und Unterlagen/Berichte sind bereits über die linke Bereichsnavigation erreichbar. Prüfen, ob zusätzliche Zugänge unter Werkzeuge hilfreich sind oder entfallen/zusammengefasst werden sollten. Die bestehende einheitliche Verwaltung nicht wieder in getrennte Dialoge aufspalten.
- **Ansicht:** Wird vom Anwender derzeit überwiegend als passend beurteilt. Die Zuordnung von Formatfarben zu Ansicht findet er sinnvoll (Bezug I28). Daraus keine bestätigte aktuelle Implementierung der I28-Presets ableiten.

Ziel und Grenzen:

- Erst den tatsächlichen aktuellen Menübestand, Funktionen und vorhandene alternative Zugänge erfassen. Beobachtung, bestehende Umsetzung und geplanter Umbau auseinanderhalten.
- Einfache, erwartbare Zuordnung, verständliche Beschriftungen, sinnvolle Gruppen/Trennlinien und möglichst wenige unnötige Verschachtelungen. Nicht jedes neue Werkzeug ungeordnet als zusätzlichen Haupteintrag anfügen.
- Doppelungen bewusst prüfen, nicht pauschal alle zusätzlichen Zugänge entfernen. Sinnvolle Tastaturwege, Touchbedienung und Erreichbarkeit auch ohne sichtbare Seitenleiste erhalten.
- Vor einer Umsetzung eine konkrete leicht nachvollziehbare Menüanordnung mit dem Anwender abstimmen. Es ist noch nicht entschieden, welche einzelnen Befehle wohin wandern, wie sie heißen oder ob ein Hauptmenü entfallen kann.
- Keine fachliche Funktion oder gespeicherte Daten beim Aufräumen verlieren. Rechtschreibprüfung/Wörterbuch, Rollen-Solo/-Mute, Seitenübersicht und die einheitlichen Produktionsbereiche erhalten. Skriptschrift, PDF-Geometrie und die abgestimmte Spielzeitberechnung bleiben unverändert.
- Abgrenzung: I28 bewahrt die konkreten Formatfarben-Presets; I29 behandelt die übergreifende Menüordnung. Keine konkurrierenden Detailanforderungen anlegen oder bereits abgeschlossene Navigationsarbeiten erneut als vollständig offen ausgeben.

**Vollständig geliefert am 21.12.2026:** I29/I35 einschließlich des ausdrücklich ergänzten kompakten Erledigt-Status der Skriptnotizen als Programm `c0ded29b4918a1f6847991e91d065b67b17dcda4` veröffentlicht und öffentlich nachgeprüft. [Vollständige Zuordnung](MENUES_STARTFENSTER.md), [Liefernachweis](RESULT_20261221_I29_I35_WEB.md). Aktuelle Forge-/Notiz-/B33/B34-Funktionen sind übernommen; keine doppelte Implementierung ihrer Daten- oder Positionsregeln.

### Aktuelle Priorisierung und Ordnungsprinzip

Der Anwender hat am 21.12.2026 bestätigt: Die vorgesehenen Korrekturen B33/B34 und die gewünschten Funktionen I35/I36 bleiben erhalten. **Vor Dual Dialog und Schreibmaschinensound soll die obere Menüstruktur gemeinsam sinnvoll festgelegt werden.** Die aktuelle Menüstruktur ist organisch gewachsen; neue Funktionen sollen künftig nicht einfach an beliebiger Stelle angehängt werden. Die ursprünglich verlangte Abstimmung wurde mit dem konkreten I29/I35-Auftrag abgeschlossen; dessen vollständige Befehlszuordnung ist inzwischen geliefert und oben nachgewiesen. Keine neue Gesamtprüfung oder Änderung aller Fachfunktionen allein aus diesem Aufräumziel ableiten.

Dauerhaftes Prinzip: Jeder Befehl erhält einen nachvollziehbaren Hauptort nach Zweck. Inhalt bearbeiten, Absatzformatierung, reine Ansicht, Datei-/Projektverwaltung und Prüfwerkzeuge auseinanderhalten. Zusammengehörige Befehle gruppieren, Namen verständlich machen und weitere Untermenüs sparsam verwenden. Alternative Zugänge über Werkzeugleiste/Kontextmenü dürfen gezielt bleiben, ohne mehrere widersprüchliche Verwaltungen aufzubauen. Bereichswechsel zu Rollen/Besetzung und Berichten gegen die vorhandene linke Navigation prüfen; auch bei eingeklappter Navigation und per Tastatur erreichbar bleiben. Fehlende Funktionen nicht versehentlich als bereits vorhandene Menüeinträge ausgeben.

### Konkrete Rückmeldung zur oberen Werkzeugleiste, 21.12.2026

Der Anwender prüft gerade die Oberfläche. Diese Rückmeldung betrifft die **direkte Werkzeug-/Symbolleiste** und die darüber erreichbaren Menüs; beide Ebenen in der Planung auseinanderhalten. Die übrigen Menüinhalte werden vom Anwender noch durchgesehen, deshalb keine komplette neue Struktur als freigegeben behandeln.

**Entschieden zu entfernen:**
- Den direkten Befehl **„Profilausrichtung wiederherstellen“** aus der oberen Leiste entfernen, siehe aktuelle Entscheidung oben.
- Das **Figuren-/Rollen-Symbol** mit seiner aktuellen Funktion „rechten Reiter Rollen öffnen“ aus der oberen Werkzeugleiste entfernen. Der Anwender sieht keinen Grund, nur diesen einen der rechten Reiter per zusätzlichem Symbol hervorzuheben. Die Reiter Szenen/Ideenpool/Rollen selbst und Rollenverwaltung/Solo/Mute bleiben vollständig erhalten. Keine ungefragte Ersatzfunktion oder zusätzliche Szenen-/Ideenpool-Symbolreihe einführen. Das Symbol könnte später bei echtem Bedarf anders verwendet werden, ist jetzt aber nicht zu reservieren.

**Als sinnvoll benannt / beibehalten:**
- Neu, Öffnen und Speichern, Rückgängig/Wiederholen, Suchen.
- Schnellzugang für Spielanweisung sowie die besprochenen Fett-/Kursivbefehle; vorhandene Tastenkürzel erhalten. Keine weitere Textformatfunktion allein aus fehlender Erwähnung entfernen.
- Titelblattzugang.
- Seiten-/fortlaufende Ansicht, Skriptzoom (z. B. 150 %), Skriptnotizschalter, Seitenübersicht und Fokusmodus.

**Noch zu entscheiden:**
- Direkte Buttons für Links/Zentriert/Rechts/Blocksatz werden vom Anwender hinsichtlich ihres Nutzens in der knappen Skriptwerkzeugleiste ausdrücklich infrage gestellt. Ihre vollständige Entfernung ist noch nicht eindeutig beschlossen; nicht aus dieser Frage eigenmächtig alle gespeicherten Ausrichtungen oder Formatierungsfunktionen streichen.
- Der direkte Profilwähler CALVARIA Classic / KADAITCHA Compact wird hinsichtlich Häufigkeit, Platzbedarf, Benennung und möglicher Verlagerung ausschließlich in ein Menü hinterfragt. Noch keine neuen Profilnamen oder endgültige Entfernung freigegeben; bestehende Profile und Dokumentdaten erhalten.
- Grundsätzlich keine unübersichtliche Verdopplung von Formatierungsbefehlen in Bearbeiten. Der Vorschlag eines eigenen Format-Menüs ist eine mögliche Zuordnung, noch keine freigegebene Endfassung. Nicht pauschal jede bewährte Alternative aus Menüs entfernen, nur weil ein Toolbarbutton existiert; die konkrete Zuordnung und Erreichbarkeit gemeinsam festlegen.

**Separater Funktionswunsch I02 – Suchen und Ersetzen erneut bekräftigt:**
Der Anwender ersetzt beim Schreiben wiederkehrende Wörter/Bezeichnungen und vermisst dafür Ersetzen zusätzlich zum vorhandenen Suchen. Den bereits erhaltenen Wunsch nach formatbewahrendem Suchen/Ersetzen konkret weiterführen; kein neuer doppelter Katalogpunkt. Dieses damalige Gespräch beauftragte noch keine Such-/Ersetzungsimplementierung und erweiterte den Menüumbau nicht stillschweigend. Der spätere konkrete I02/I36-Auftrag ist inzwischen [vollständig geliefert](RESULT_SUCHEN_ERSETZEN_FEHLER_FINDEN_WEB.md). Spätere Ausgestaltung (einzeln/alle, Suchoptionen, Umfang, sichere Rücknahme) separat festlegen. Textformatierung und Rollenidentitäten erhalten; die bestehende Rollen-Umbenennung nicht mit blindem globalem Textaustausch verwechseln.

**Status:** Präzisierungen im Katalog gesichert. Der Anwender sieht sich anschließend die Menüs weiter an. Keine Programmänderung, neue Toolbar oder neue Veröffentlichung durch diese Katalogpflege.

### Weitere ausdrückliche Menüentscheidungen, 21.12.2026

Diese aktuelle Präzisierung ersetzt widersprechende ältere Vorschläge innerhalb I29. Der Anwender hat die aktuellen Hauptmenüs konkret durchgesehen.

**Werkzeuge:**
- **„Lokale Ablage öffnen …“ aus Werkzeuge entfernen.** Geprüfter Istzustand in `refinement.ts`: Der Dialog listet lediglich geschlossene Einträge aus `recentEntries()` und öffnet sie über `reopenEntry`. „Datei → Letzte Projekte“ verwendet ebenfalls `recentEntries()`, umfasst aber die letzten Projekte allgemein und berücksichtigt die vorhandenen Datei-/Drive-Wege. Kein separater vom Anwender gewählter Ablageordner. Die Auswahl „Unbenannt/Wiederhergestellt …“ ist deshalb nicht als nachgewiesene Dateisystemablage erklären. Menüzugang entfernen, **keine Browserprojekte oder Sicherungen löschen**.
- **Rollen & Besetzung** und **Unterlagen & Berichte** als zusätzliche Werkzeuge-Einträge entfernen; dieselben Bereiche bleiben über die vorhandene linke Navigation verfügbar.
- **Spielzeitmodelle vergleichen …** kann unter Werkzeuge bleiben. Das ist der vorhandene Methodenvergleich, nicht bloß die normale Zeitgrafik in Story Forge. Keine neue Analyse oder Änderung der Berechnung daraus ableiten.
- **Fehler finden … (I36)** hier als bewusst gestartete Prüfung einordnen.
- **Schauplätze …** wird hinsichtlich Zweck und Zuordnung unter Werkzeuge hinterfragt; einen passenden Ort im Zusammenhang mit Projekt-/Schauplatzverwaltung beziehungsweise Berichten festlegen. Keine stille Löschung dieser Daten oder Funktion.

**Ansicht:**
- **Layoutprofil ausschließlich im Ansicht-Menü anbieten; den direkten Wähler aus der oberen Werkzeugleiste entfernen.** Das ersetzt den vorherigen offenen Prüfstatus. Profile und gespeicherte Wahl erhalten, keine Profilumbenennung beschlossen.
- Layoutprofil, Formatfarben und Take-Nummern thematisch direkt zusammen gruppieren.
- Oberflächenskalierung und Skriptzoom nebeneinander gruppieren; weiterhin getrennte Einstellungen, kein gemeinsamer Skalierungsfaktor.
- Fokusmodus, rechte Seitenleiste, Titelblatt im Editor ein-/ausblenden, Seitenübersicht Klein/Groß und Seitenumbruchoptionen bleiben hier sinnvoll.
- F6 schaltet inzwischen die gesamte rechte Leiste mit Szenen/Ideenpool/Rollen; entsprechend verständlich benennen, nicht irreführend nur als Szenenliste ausgeben.
- **„Szenenbesetzung umschalten“** ist dem Anwender unklar. Geprüft: schaltet die Besetzungszeile unter der Szenenüberschrift, nicht die Rollenverwaltung oder rechte Seitenleiste. Besserer Beschriftungsvorschlag **„Szenenbesetzung anzeigen“** mit erkennbarem Zustand; Funktion vor der Benennungsentscheidung erklären. Noch keine Entfernung gewünscht.

**Bearbeiten deutlich reduzieren:**
- Als vertraute Standardgruppe können **Rückgängig/Wiederholen, Ausschneiden, Kopieren und Einfügen** verbleiben; vorhandene Tastenkürzel erhalten. Der Anwender nutzt überwiegend Tastatur/Kontextmenü.
- Die zusätzlichen Einträge für Spielanweisung im Dialog, spezielles Fountain-Einfügen, Fett/Kursiv/Unterstrichen, Suchen, Skriptformat, Links/Zentriert/Rechts/Blocksatz und Profilausrichtung aus diesem Hauptmenü entfernen. Die vereinbarten verbleibenden Toolbar-/Kontextzugänge und Tastaturwege erhalten. Kein Auftrag, sämtliche Fachfunktionen zu löschen.
- **„Profilausrichtung wiederherstellen“** sowohl aus der direkten oberen Leiste als auch dem bisherigen Bearbeiten-Menü entfernen; keinen gleichartigen neuen redundanten Eintrag ohne Bedarf anlegen. Bestehende gespeicherte Absatz-/Profilvorgaben erhalten.
- **Wort lernen** und **Nächste Fundstelle** nicht mehr als einzelne Einträge auf oberster Bearbeiten-Ebene. Alt+L/Strg+M und die sinnvollen Kontextwege bleiben erhalten.
- **„Wortaktionen …“** wird vom Anwender als unverständlich angesehen und soll nicht als weiterer Hauptmenüeintrag stehen bleiben. Geprüft: Das ist ein Aktionsdialog zum **aktuellen Wort** (Vorschläge/Korrektur/Lernen/Ignorieren), keine Historie gelernter Wörter. Sinnvollen Touch-/Tastaturzugang zu diesen Aktionen innerhalb der kompakten Rechtschreibbedienung erhalten und verständlich benennen.
- **„Rechtschreibung und Wörterbuch …“ bleibt.** Die **Hilfe zur Rechtschreibung** in diesem Bereich als Hilfezugang anbieten, etwa bei der vorhandenen Wörterbuchinformation; separaten Hauptmenüeintrag entfernen. Kein Verlust vorhandener Anleitung oder Funktionen.
- Der vorherige Vorschlag eines zusätzlichen Format-Hauptmenüs ist **nicht** allein durch diese Bereinigung freigegeben. Keine bloße Verschiebung aller vom Anwender als redundant gestrichenen Einträge in ein neues ebenso langes Menü.

**Datei:**
- Die bestehende Gliederung und Trennlinien werden positiv beurteilt; Neu/Öffnen/Letzte Projekte, Speichern/Speichern unter/Kopie/lokale Sicherungen, Import/Export und Druckwege erhalten.
- **„Titelblatt gestalten …“ aus Datei entfernen**, weil der direkte Titelblattzugang bereits vorhanden und gewünscht ist. Die Gestaltung selbst bleibt erhalten.
- Eigenen optionalen **Fade-In-Export** prüfen, siehe I37. Das ist eine neue Austauschfunktion, kein bereits vorhandener Befehl und kein automatischer Zusatzumfang des Menüumbaus.

**Offene Einzelheiten:** Konkreter Ersatzort für Schauplätze und für die verständlich zusammengefassten Wortaktionen, endgültige Beschriftung der Szenenbesetzungsanzeige sowie die komplette Zuordnung im schmalen/Touchlayout. Restliche Menüs nicht aufgrund bloßer Nicht-Erwähnung entfallen lassen. Zuerst eine konsolidierte Menüfassung vorlegen; noch kein neuer Implementierungs-/Veröffentlichungslauf durch diese Planung.

## B29 – Gesamtspielzeit verändert sich unerwartet nach dem Verschieben von Szenen

**Anwenderbeobachtung:** Beim Ausprobieren der Szenenverschiebung fiel eine starke Verlängerung der zuvor plausiblen geschätzten Gesamtspielzeit auf, obwohl nach seiner Erinnerung nur Szenen umgeordnet wurden. Die genaue ursprüngliche Datei, Ausgangsreihenfolge und Vorher-/Nachherdauer sind noch nicht gesichert. Im weiteren Versuch wurde CALVARIA mit ungefähr 114 Minuten gesehen; der Anwender war sich ausdrücklich nicht sicher, ob dieser Wert überhaupt vom vorherigen abweicht. **114 Minuten ist deshalb kein bestätigter Fehlerwert oder Sollwert.**

- Erwartung des Anwenders: Bloßes Umordnen unveränderter Szenen soll nicht ohne nachvollziehbaren inhaltlichen Grund viele zusätzliche Minuten erzeugen. Ursache und tatsächlich berücksichtigtes Material zuerst reproduzierbar feststellen, nicht pauschal einen neuen Tempo-/Seitenfaktor einsetzen.
- Der Anwender nennt selbst als offene Möglichkeiten eine verschobene letzte Szene beziehungsweise Ende-Markierung und Übergangsmusik an Szenenenden. Dies sind Hypothesen, keine festgestellten Ursachen.
- Bei späterer Untersuchung mit einer gesicherten Kopie dieselben stabilen Szenen-/Absatz-IDs und Textinhalte vor/nach der Umordnung vergleichen; Duplikation oder Verlust, Szenengrenzen, Zuordnungen akustischer Ereignisse, explizite Zeitangaben, Pausen/Überlappungen und Ergebniszuordnung zur richtigen Dokumentrevision untersuchen.
- Den bestehenden Schnittpunkt am Ende (THE END) und die getrennte Behandlung des Nachspanns ausdrücklich mitprüfen. Eine Verschiebung der Ende-Markierung kann den berücksichtigten Umfang verändern; das ist von einer ungerechtfertigten Laufzeitänderung bei gleichbleibendem Umfang zu unterscheiden. Nicht zur vermeintlichen Reparatur die bestätigte Ende-/Nachspannregel abschaffen.
- Vorher/Nachher nach Szenenbeiträgen und berücksichtigt/ausgeschlossenem Material aufschlüsseln. Umordnungen ohne geänderte Zeitbeziehungen von tatsächlich geänderten zeitlichen Beziehungen unterscheiden; bei Letzteren die Auswirkung nachvollziehbar benennen.
- Aussage „reines Umordnen ohne Änderung des berücksichtigten Materials oder der zeitlichen Beziehungen erhält die Gesamtdauer“ bei einer späteren Korrektur gezielt absichern, einschließlich Undo/Redo und erneutem Öffnen. Keine privaten Hörspieltexte ungefragt ins öffentliche Repository oder öffentliche Prüfarbelege übernehmen.
- **Die abgestimmte Spielzeitberechnung, hoerspieltempo/1 und bestehende Modell-/Kalibrierungsparameter nicht nebenbei ändern.** Dieser Eintrag beauftragt keine neue Wahrscheinlichkeitsforschung, Kalibrierung oder Änderung der Ende-Regel.

**Begrenzte Untersuchung am 20.12.2026 abgeschlossen, ursprünglicher Fehler weiterhin ungeklärt:** Die synthetische Kern-/Editorprüfung bestätigt stabile Gesamtzeit bei gleicher berücksichtigter Szenenmenge und erhaltenen expliziten Zeitbeziehungen. Verschieben der Ende-Szene verändert nachvollziehbar die einbezogene Menge; der bestehende Schnitt ist szenenweise. Zusätzlich belegt: 1,5 s Reihenfolgeabhängigkeit bei einer reinen Klang-Szene ohne feste Dauer durch die bisherige Übergangs-/Fallbackbehandlung. Diesen fachlichen Prüfbedarf getrennt festhalten; keine Ursache des ursprünglichen großen Sprungs bewiesen, keine neue Kalibrierung oder Änderung bestätigter Regeln. [Fälle, Grenzen und getrennte Einzelspannenbeobachtung](PLANMINUTEN_FORMATFARBEN.md). Bezug I01, I18 und I24.

## B30 – Geplante Ideen auf der Story-Forge-Zeitleiste in Minuten anzeigen

**Aktuelle Folgepräzisierung B32:** Die ursprünglich verlangte sichtbare Basiskennzeichnung ist für den nächsten Umsetzungsauftrag ausdrücklich aufgehoben: nur die kurze Zeitposition ohne „(nach aktueller Skriptschätzung)“. Auch „Position ändern“ mit Prozent-/Anteileingabe soll entfallen. Die bereits erfolgte B30-Veröffentlichung bleibt historisch korrekt; B32 ist als Folgekorrektur am 21.12.2026 vollständig geliefert; [Nachweis](RESULT_20261221_SKRIPTNOTIZEN_WEB.md).

**Konkrete Beobachtung:** Der Anwender legt im Ideenpool einen Gedanken an, blendet die Zeitleiste ein, zieht ihn auf die Planungsspur und verschiebt ihn dort. Die Rückmeldung zeigt etwa „Geplant bei 11,8 Prozent“, „Geplant bei 69,9 Prozent“ oder „Geplant bei 34 Prozent“. Eine reine Prozentzahl vermittelt ihm nicht, an welcher Spielzeitposition er plant.

**Gewünschte Änderung:** Bei vorhandener geeigneter Zeitbasis die geplante Position vorrangig als verständliche Minuten-/Zeitposition anzeigen, beispielsweise **„Geplant bei 17:00 min“** statt nur „Geplant bei 34 Prozent“. Das Beispiel verdeutlicht die gewünschte Zeitdarstellung; die exakte Schreibweise und Rundung sind noch nicht abschließend abgestimmt. Dieselbe Rückmeldung beim Ziehen und nach dem Ablegen sowie die Darstellung in den betroffenen Ideenpool-/Zeitleistenansichten auf Konsistenz prüfen. Keine Vermischung mit der geschätzten Dauer der Idee selbst.

- Vor Umsetzung den aktuellen relativen/absoluten Planungsmodus und die tatsächlich verwendete Bezugsdauer prüfen. Bewusst gesetzte Planungszielzeit und bisher geschätzte Skriptlänge auseinanderhalten; die maßgebliche Basis verständlich kenntlich machen. Eine Idee ist ein Plan, keine schon geschriebene Szene.
- Fehlt eine geeignete Bezugsdauer, keine erfundenen Minuten erzeugen oder eine Zielspielzeit zur Pflicht machen. Die Darstellung dieses Falls ist vor Umsetzung zu konkretisieren; relative Planung muss weiterhin möglich bleiben.
- **Für den aktuellen Umsetzungsauftrag ausdrücklich festgelegt:** Die bislang relative Position bleibt relativ und wandert bei geänderter Zeitbasis weiter proportional. Die Minutenanzeige wandelt vorhandene Punkte nicht in feste Zeitpositionen um.
- B29 getrennt berücksichtigen: Eine möglicherweise fehlerhafte Laufzeitschätzung darf nicht durch bloßes Umrechnen von Prozenten verdeckt werden. Umgekehrt ist für eine verständliche Anzeige keine neue Spielzeitformel erforderlich.
- Gedankeninhalte/IDs, gespeicherte Zuordnungen, Rückgängig-Verhalten, Skript/PDF und die abgestimmte Laufzeitberechnung erhalten.

**Aktueller Umsetzungsauftrag:** B30 zeigt Minuten bei Planungszielzeit oder gültiger positiver Skriptschätzung vorrangig, jeweils mit Basis-Hinweis; ohne Zeitbasis bleiben Prozentwerte. Die ausdrücklich erhaltene gespeicherte relative Position wandert weiter proportional, ohne feste Zeitumwandlung. Vollständig Web/PWA geliefert und öffentlich nachgeprüft am 20.12.2026, Programmcommit `6d1907bd90feb3c86b669b8148b24b474160bedd`, [erfolgreicher Web-Lauf 50667476504](https://github.com/StromschlagProductions/Stromscript/actions/runs/50667476504). [Liefernachweis](RESULT_20261220_B30_I28_B29_WEB.md). Bezug I23/I24. [Bedienung und Nachweise](PLANMINUTEN_FORMATFARBEN.md).

## I30 – Bekannte Rollennamen in SFX-, Atmo- und ähnlichen Anweisungen großschreiben

**Anwenderwunsch:** In der Skriptansicht sollen bereits bekannte Rollennamen auch innerhalb akustischer Anweisungen erkannt und automatisch großgeschrieben werden. Beispiele: „Barlo bellt“ → „BARLO bellt“, „Darius schaltet das Funkgerät ein“ → „DARIUS schaltet das Funkgerät ein“, „Schritte von Irmgard“ → „Schritte von IRMGARD“. Die Beispiele betreffen Rollennamen, nicht die Großschreibung des ganzen Absatzes.

- Schwerpunkt **SFX**, ebenfalls **Atmo** und bei tatsächlichem Vorkommen **Musik**, etwa „Theme Darius“. Weitere Elementtypen sind damit nicht pauschal beauftragt. Normalen gesprochenen Dialog nicht ungefragt verändern.
- Nur den erkannten Rollennamen großschreiben; **keine zusätzliche Fettung, Sonderfarbe oder sonstige Hervorhebung**. Vorhandene Elementfarben und sonstige Auszeichnungen erhalten. Auch Tierrollen wie BARLO berücksichtigen; eine Rolle muss kein Mensch sein.
- Projektweit bereits bekannte Rollen als Grundlage nutzen, nicht Namen beliebig semantisch erraten oder automatisch neue Rollen aus beliebigen Anweisungen erzeugen. Das Lernen eines Wortes im persönlichen Rechtschreibwörterbuch ist nicht dasselbe wie das Anlegen einer Rolle; die tatsächlich vorhandene Rollenbasis vor Umsetzung prüfen.
- Wortgrenzen, mehrteilige Namen, Satzzeichen und vorhandene Rollenidentitäten beachten; keine bloßen Teilzeichenfolgen anderer Wörter ersetzen. Mehrdeutigkeiten und Varianten nicht durch stilles Zusammenlegen vorhandener Rollen lösen.
- **Gewählte Behandlung im aktuellen Auftrag:** reine Großschrift-Darstellung im Editor/PDF/Druck; gespeicherte Zeichen und Datei-/Fountain-/Zwischenablage-Austausch bleiben erhalten. Normale Textänderungen bleiben rückgängig machbar, die Projektion erzeugt keinen Autoren-Undo-Schritt. Keine pauschale Umschreibung importierter Skripte. [Vollständiger Vertrag](ROLLENNAMEN_ROLLENLISTE_KLANGABSTAENDE.md).
- Bestehende automatische Szenenbesetzung nicht verfälschen: Die bloße Nennung in SFX/Atmo/Musik ist kein gesprochener Take dieser Rolle. Kennzahlen, Solo/Mute-Kanalzuordnung, Laufzeit und Rollen-UUIDs nicht nebenbei ändern.

**Aktueller Umsetzungsauftrag I30/I32/B31:** Am 20.12.2026 als Programm `b1d41af67a75007fa9968db20311fd6eeb376bd6` vollständig veröffentlicht und öffentlich nachgeprüft, Web-Lauf `50691139152` erfolgreich. Großschrift-Projektion mit unveränderter Autorenschreibweise in Datei/Fountain/Zwischenablage und gemeinsamem PDF-/Druckabgleich; vollständige Browsermatrix 819 bestanden/149 vorgesehene Überspringungen, beide Engines, sämtliche Offline-/Update-/Schreib-/Zoom-/öffentlichen Prüfungen bestanden. [Vertrag](ROLLENNAMEN_ROLLENLISTE_KLANGABSTAENDE.md), [Lieferstatus](RESULT_20261220_I30_I32_B31_WEB.md).

## I31 – Namen aus Story-Forge-Ideen direkt als Rolle übernehmen

**Konkreter Ausgangspunkt:** Der Anwender hat bestehende MEATWORKS-Planungsnotizen in den Ideenpool eingefügt und möchte darin Namen wie Leanne, Clem oder Maureen direkt in die Rollenverwaltung übernehmen. Bisher erscheint beim Rechtsklick dort nach seiner Beobachtung das normale Browser-Kontextmenü. Die bereits funktionierende Aufteilung eines mehrsätzigen Ideeneintrags per Enter in weitere Einträge soll erhalten bleiben; sie ist ausdrücklich keine neue offene Funktion.

- Im **Ideenpool** über eine passende App-Kontextaktion einen Namen aus dem Text direkt als Rolle **desselben Projekts** anlegen. Derselbe Ideenpool im Story-Forge-Arbeitsbereich und rechts neben dem Skript soll konsistent behandelt werden.
- Ein markierter Name soll als Bezug dienen können; ohne Auswahl ist der Name unter dem Rechtsklick beziehungsweise am relevanten Textcursor als gewünschter Bedienweg zu prüfen. Ausdrücklich ausgewählte mehrteilige Namen ermöglichen, statt auf ein einzelnes Wort festzulegen.
- Der Nutzer nennt „Rolle übernehmen“ beziehungsweise „Rolle anlegen“ als mögliche Beschriftungen; im konkreten Folgeauftrag ist **„Als Rolle übernehmen“** festgelegt.
- Die neue Rolle steht anschließend in **Rollen & Besetzung** zur Verfügung und kann beim späteren Schreiben wiederverwendet werden. Keine zusätzliche manuelle Namenseingabe oder zweite getrennte Figurenliste.
- Vorhandene passende Rollen erkennen; keine versehentlichen Dubletten oder stillschweigende Zusammenführung unterschiedlicher bestehender Rollen. Den Umgang mit einer schon vorhandenen Rolle verständlich gestalten.
- Nur eine bewusst ausgelöste Übernahme; keine automatische Figurenextraktion, KI-Auswertung, Massenerzeugung beim Einfügen von Prosa oder verpflichtende Rollenpflege.
- Das App-Kontextmenü für den Ideenpool mit den benötigten normalen Textaktionen sinnvoll ausgestalten; vorhandene Kopier-/Einfüge-, Auswahl-, Eingabe- und Fokusfunktionen erhalten. Das Skript-Kontextmenü nicht ungeprüft vollständig übernehmen, wenn dessen Befehle im Ideenpool keinen Sinn ergeben.
- Ideeninhalt, Reihenfolge, unsichtbare IDs, Planungspunkte und bisherige Enter-/Umschalt+Enter-/Undo-Funktionen erhalten. Das Anlegen einer Rolle erzeugt keinen Skript-Take und verändert keine Minutenplanung oder Spielzeit.
- Vor einem konkreten Auftrag genaue Fokus-/Auswahl-/Kontextmenübedienung und die vorhandene Projekt-/Rollenanlage prüfen. Keine endgültige Menüposition oder Tastenkombination behaupten.

**Status: Vollständig geliefert und öffentlich nachgeprüft am 21.12.2026.** [Nachweis](RESULT_20261221_SKRIPTNOTIZEN_WEB.md). Bezug I23, I05/I06 und I29. Private MEATWORKS-Texte nicht zur öffentlichen Testgrundlage machen; synthetische Beispiele verwenden.

## I32 – Mehrere Rollennamen aus einer mehrzeiligen Liste gesammelt einfügen

**Anwenderwunsch:** Eine beispielsweise in einer externen KI vorbereitete Liste mit je einem Rollennamen pro Zeile in **Rollen & Besetzung** einfügen und damit mehrere Rollen auf einmal anlegen. Beispiel: Darius, Mara und Irmgard stehen jeweils auf einer eigenen Zeile. Der bisherige Ablauf „Neue Rolle → Name eingeben“ soll dafür nicht für jeden Namen wiederholt werden müssen.

- Im aktuellen Auftrag fester Zugang **„Rollenliste einfügen …“** unter **Rollen & Besetzung → Rollen** mit kompakter Vorschau und gemeinsamer Übernahme. Keine Serie zusätzlicher Pflichtformulare oder Einzelbestätigungen pro Rolle.
- Eine Zeile entspricht grundsätzlich einem Namen. Leere Zeilen und versehentliche Rand-Leerzeichen berücksichtigen; mehrteilige Namen innerhalb einer Zeile erhalten.
- Dubletten innerhalb der Liste und bereits vorhandene Rollen sicher behandeln, ohne vorhandene Besetzungen, Beschreibungen oder Rollenidentitäten zu überschreiben oder gleichnamige getrennte Altrollen ungeprüft zusammenzuführen. Ergebnis verständlich rückmelden.
- Das einfache Namenslistenformat ist der bestätigte Umfang. Umgang mit Aufzählungszeichen, Überschriften, zusätzlichen Beschreibungen oder nummerierten KI-Ausgaben vor Umsetzung prüfen, nicht beliebigen Text stillschweigend in Rollennamen umdeuten. Keine KI-Verbindung oder automatische Anfrage erforderlich.
- Vorhandenen Rollenbestand desselben Projekts erweitern; keine gesonderte Import-Rollenliste und keine künstlichen Skript-Takes erzeugen. Vorhandene Daten, Dateiformatkompatibilität und Wiederöffnen erhalten.
- Festgelegt und geliefert: kompakte Vorschau mit neuen/vorhandenen/wiederholten/mehrdeutigen Namen; sichtbare Bereinigung üblicher Listenzeichen. Gemeinsame Übernahme und Strg+Z/Wiederholen sowie gezielte sichere Listenrücknahme behandeln ausschließlich die neu angelegten UUIDs.

**Aktueller Umsetzungsauftrag I30/I32/B31:** Am 20.12.2026 als Programm `b1d41af67a75007fa9968db20311fd6eeb376bd6` vollständig veröffentlicht und öffentlich nachgeprüft, Web-Lauf `50691139152` erfolgreich. „Rollenliste einfügen …“ mit Vorschau und sicherer Sammelaktion im vorhandenen Register; Dubletten, Mehrdeutigkeit, UUIDs, fremde Metadaten, Rückweg und Wiederöffnen einschließlich tatsächlicher öffentlicher Offline-Erstbenutzung in beiden Engines geprüft. I31 bleibt außerhalb. [Vertrag](ROLLENNAMEN_ROLLENLISTE_KLANGABSTAENDE.md), [Lieferstatus](RESULT_20261220_I30_I32_B31_WEB.md).

## I03 / I23 / I24 · manuelle externe Ideenberatung, 20.12.2026

Ausdrücklich beauftragt: Auswahl desselben Ideenpools, drei Aufgaben/eigene Frage, bearbeitbarer kopierter Prompt mit Snapshots, mehrere manuell zurückgebrachte Quellen, `stromscript.feedback` Version 1, vollständiges Notizbuch und geprüfte atomare Übernahme mit Herkunft/Begründung, Konfliktschutz und Undo/Redo. Kein API-Aufruf, keine automatische Übertragung; PR #40/Ollama bleibt pausiert. [Verhaltens-/Formatvertrag](IDEAS_CONSULTATION.md), [Arbeitsaufteilung](COORDINATION_IDEAS_CONSULTATION.md). Am 20.12.2026 vollständig in den aktuellen Produktzweig integriert, als Programm `d61c3bea427767d937893edc9bc31b8d3d59cbbb` veröffentlicht und einschließlich des neuen Ablaufs öffentlich nachgeprüft. [Erfolgreicher Web-Lauf 50683300584](https://github.com/StromschlagProductions/Stromscript/actions/runs/50683300584), [Liefernachweis](RESULT_20261220_IDEEN_BERATUNG_WEB.md). Keine API/Ollama-Anbindung; Autorenhinweise I33 bleiben Folgeumfang.

I23/I24 behalten vorhandene Planung, Spielzeitsemantik und unbekannte Metadaten. Parallele allgemeine Menü-/Spielzeitarbeit wird nicht dupliziert. Autorenhinweise im Skript, Szenentextanalyse, weitere Listen und spätere Modellanbindung bleiben Folgeumfang. Historische Windows-Lieferungen oben sind Nachweise früherer Stände; aktueller Auftrag ausschließlich Web/PWA.

## I33 – Ideen aus dem Ideenpool als Autorenhinweise im Skript platzieren

**Bestätigtes Konzept vom 20.12.2026, Chat „04 – KI-Kommunikation“.** Der Anwender sammelt zunächst frei kurze oder mehrzeilige Gedanken im Ideenpool von Story Forge. Beim Schreiben sollen ausgewählte Gedanken aus dem rechten Ideenpool an eine konkrete Stelle im Skript gezogen und dort direkt lesbar angezeigt werden. Das führt den bestehenden Ideenpool I23 und die Zeitplanung I24 weiter; keine auseinanderlaufenden Kopien derselben Idee. Direkte spontane Notizen werden gemäß konkretem Folgeauftrag automatisch im selben Ideenpool gespeichert.

### Platzieren und gemeinsamer Inhalt

- **Aktuelle ausdrückliche Korrektur des Anwenders:** Eine Idee aus dem Pool an eine bewusst gewählte Stelle zwischen Skriptabsätzen ziehen und dort als **eigenständigen Eintrag im Schreibablauf** platzieren. Der Hinweis darf für sein Bestehen oder seine Platzierung nicht von einem bestimmten davor- oder dahinterliegenden Dialog, SFX-/Atmo-Absatz oder sonstigen Skriptabsatz abhängen. Keine versteckte Absatz-/Satzverknüpfung nach Art eines Word-Textrahmenankers. Technische Speicherung einer Position ist Implementierungsaufgabe und darf diese fachliche Unabhängigkeit nicht unterlaufen.
- Beliebige vorhandene Ideenarten unterstützen: Handlung, Dialog, Klang, Notiz, Frage sowie beispielsweise Musik- oder Castinggedanken. Ein Hinweis muss kein Plot Point und keine dramaturgische Modellfunktion sein.
- Den vollständigen Text direkt an der Stelle lesen können; keine bloßen Post-it-/Randmarker, deren Inhalt erst durch Hover oder Anklicken sichtbar wird.
- Im Hinweis direkt schreiben und ergänzen können. **Bei aus dem Ideenpool platzierten Einträgen** erscheinen Änderungen auch im Ideenpool und umgekehrt: **derselbe Eintrag mit bestehender Ideenkennung**, keine auseinanderlaufenden Textkopien. Mehrere Sätze und Zeilen zulassen; keine künstliche Einzeilenbegrenzung.
- **Direkt an Ort und Stelle anlegen:** Per Rechtsklick im Skript einen neuen grauen Notizkasten hinzufügen und darin sofort schreiben können, ohne vorher eine Idee im rechten Pool anlegen, auswählen oder herüberziehen zu müssen. Das soll auch für eine spontane Merkhilfe, Frage, Musik- oder Geräuschnotiz funktionieren. Die bereits gespeicherte Grundidee einer direkten Anlage wird hier als konkreter Bedienweg präzisiert.
- **Im konkreten Folgeauftrag verbindlich festgelegt:** „Skriptnotiz“, Kontextaktion „Skriptnotiz hinzufügen …“, globaler Schalter „Skriptnotizen“. Die gemeinsame Bezeichnung für Autorenhinweise/Notizen ist bestätigt; die Inhaltsart ist nicht auf Handlungsideen begrenzt. Kategorien können optional sein und dürfen keine Pflichtpflege vor dem Schreiben erzeugen. Eine Klang-/Musiknotiz ist weiterhin keine reguläre SFX-/Musikanweisung für Produktion oder Laufzeit.
- Den tatsächlichen Einfügeort bei Rechtsklick sichtbar und nachvollziehbar bestimmen; nicht ungefragt an einer alten Cursorposition weit entfernt einfügen. Direkte Bearbeitung im selben hellgrauen Kasten und globale Sichtbarkeit wie bei aus dem Pool platzierten Hinweisen. Eine entsprechende Tastatur-/Touchbedienung bei der Ausgestaltung berücksichtigen, ohne bereits ein bestimmtes Kürzel festzulegen.
- **Direkte Skriptnotizen erscheinen automatisch als Notizeintrag im bestehenden Ideenpool.** Im konkreten Folgeauftrag verbindlich festgelegt: keine zweite Sammlung, keine vorherige Poolanlage und keine Texteingabe im Formular; dieselbe Kennung und derselbe Inhalt.
- Hinweise bewusst umplatzieren und als umgesetzt markieren können. „Umgesetzt“ erhält den Gedanken; ausgeführte Hinweise bei Bedarf ausblenden, statt ihn zum Aufräumen löschen zu müssen. Genaue Bedienung und vorhandene Statusmöglichkeiten vor Umsetzung abgleichen.
- **Bestätigte Regeln für den ersten Umfang:** Pro Idee genau eine eigene Position im Skriptablauf. Erneutes Platzieren verschiebt den vorhandenen Hinweis statt ihn zu duplizieren. „Hinweis aus dem Skript entfernen“ entfernt bewusst seine Platzierung; die Idee bleibt im Pool. Das Löschen eines benachbarten Skriptabsatzes entfernt weder den Hinweis noch seine Platzierung. Das Löschen der eigentlichen Idee davon klar unterscheiden; keine stille Datenlöschung. Speichern/Wiederöffnen und Rückgängig-Verhalten auch beim Umplatzieren erhalten.
- **Die frühere Regel „Ankerabsatz löschen → Zuordnung entfällt“ ist ausdrücklich verworfen.** Wird der Dialog davor gelöscht, bleibt der Hinweis sichtbar an seinem eigenen Platz in der verbleibenden Reihenfolge; dasselbe gilt beim Löschen des Dialogs danach oder beider Nachbarabsätze. Einfügen/Ändern benachbarten Texts darf den Hinweis ebenfalls nicht verschwinden lassen. Nicht ersatzweise bloß im Pool erhalten und aus dem Skript entfernen. Der Hinweis soll auch bestehen können, wenn der übrige Skripttext an dieser Stelle vollständig entfernt wird.
- Eigene Position meint eine logische Stelle im fortlaufend bearbeiteten Dokument, keine feste Bildschirm-/Seitenkoordinate und keine aus Minuten berechnete Stelle. Das natürliche Nachrücken bei weniger vorherigem Text ist kein Verlust seiner Platzierung. Das Verhalten bei bewusstem Löschen/Verschieben ganzer ausgewählter Bereiche, die auch einen Hinweis umfassen, vor Umsetzung gesondert nachvollziehbar definieren; die normale Löschung angrenzender Skriptabsätze darf den Hinweis nicht erfassen.

### Gestaltung und Sichtbarkeit

- **Ergänzung vom 21.12.2026 zur laufenden I29/I35-Lieferung:** Erledigte Notizkästen ohne zusätzliche dauerhafte Zeile „✓ Umgesetzt“ und ohne deren reservierten Abstand darstellen. Grüner Seitenbalken und grünlicher Hintergrund bleiben erhalten. Bedienelemente heißen einheitlich „Erledigt“, der gemeinsame Filter „Erledigte ausblenden“ (Häkchen bedeutet ausgeblendet). Gespeicherte `done`-/`showDone`-Werte, Erledigen, Zurücksetzen, Ausblenden und Inhalte unverändert erhalten. Gemeinsam mit I29/I35 als Programm `c0ded29b4918a1f6847991e91d065b67b17dcda4` vollständig Web/PWA veröffentlicht und öffentlich nachgeprüft; Höhe, Grünwerte, Statusaktionen, Filter, Wiederöffnen und gespeicherte Inhalte geprüft. [Gemeinsamer Liefernachweis](RESULT_20261221_I29_I35_WEB.md).
- **Bestätigte Grundgestaltung: hellgrauer Kasten mit dunkler, gut lesbarer serifenloser Schrift**, passend zur vorhandenen Oberfläche. Die Unterscheidung vom regulären Skript muss deutlich erkennbar sein. Keine Courier-Schrift für den Hinweis, keine kräftig pinken/violetten Planungstexte ungerahmt zwischen Skriptzeilen, kein dominanter dunkelgrauer Kasten mit weißer Schrift. Konkrete zurückhaltende Farbwerte am bestehenden Oberflächenstil ausrichten.
- Der Kasten wächst mit dem Text. Die Gestaltung macht unmittelbar erkennbar: Dies ist ein Autorenhinweis, kein geschriebener Skriptabsatz. Bedienaktionen zurückhaltend beim Anwählen zugänglich machen.
- **Abgestimmte Breitenrichtung:** Kasten über die volle normale Atmo-/SFX-Inhaltsbreite des aktiven Layoutprofils, nicht auf den schmaleren Dialogbereich begrenzen. CALVARIA Classic und KADAITCHA Compact verwenden ihre jeweiligen Inhaltsränder; äußere Take-/Szenennummernspalten bleiben frei. Innenabstand und vollständiger Text, automatisch wachsende Höhe; kein eigener Scrollbereich, abgeschnittener Inhalt oder Aufklappzwang im Kasten.
- **Schriftgrößenwunsch:** Serifenlose Oberflächenschrift mit nominell derselben Grundgröße wie der normale Courier-Prime-Skripttext (aktuell 12 pt). Die Notiz mitsamt Inhalt und Kasten folgt dem **Skriptzoom**. Kein gleichbleibend kleiner Text bei vergrößertem Skript und keine doppelte Skalierung aus Skriptzoom plus separatem UI-Maßstab. Nicht die kleinere Schrift der rechten Ideentitel übernehmen. Vergleichbare Lesbarkeit am tatsächlichen Bildschirm prüfen; gleiche Punktgröße verschiedener Schriftfamilien ist nicht automatisch dieselbe wahrgenommene Zeichenhöhe. Keine Änderung der Courier-Prime-Skriptschrift.
- **Geprüfter aktueller Schriftweg:** Die normale Oberfläche verwendet im CSS `system-ui` (an die getrennte UI-Skalierung gebunden), keine pauschale Browser-Standardschrift ohne Festlegung. Die tatsächlich ausgewählte serifenlose Familie kann je nach Betriebssystem variieren. Selawik Bold ist gesondert lokal für die Produktgestaltung vorhanden. Für Skriptnotiztext den bestehenden serifenlosen Oberflächenschriftweg verwenden; keine neue Fontinstallation oder neue global festgeschriebene Familie allein für diesen Umfang.
- **Verbindlich: ein direkt gut erreichbarer globaler Schalter für alle Autorenhinweise im geöffneten Skript.** Ein Klick blendet alle Hinweise vollständig aus beziehungsweise wieder ein, ohne jede Notiz einzeln behandeln oder durch Menüs klicken zu müssen. Bevorzugte Region ist der obere Programmkopf/Skriptbedienbereich; der Anwender nennt die Titelleiste als Möglichkeit, keine endgültig festgelegte Koordinate und keinen Auftrag zur Manipulation der Browser-/Betriebssystemtitelleiste. Im ausgeblendeten Zustand keine Kästen, Platzhalter, Restabstände oder Hinweis-Marker im Skript stehen lassen: wieder die reine Schreibansicht mit ihrer ursprünglichen Schrift und Seitengeometrie. Der globale Schalter bleibt zum Wiedereinblenden erreichbar. Beim Schreiben keine Pflichtpflege oder zusätzliche dauerhafte Werkzeugleiste.
- Die Grundgestaltung und obigen Bedienregeln wurden vom Anwender bestätigt. Die konkrete Einordnung des Schalters am aktuellen Layout nachvollziehbar darstellen; vorhandene Bedienelemente nicht überladen. Tastatur-/Touchalternative zum Ziehen für iPad und barrierefreie Bedienung berücksichtigen; konkrete Aktion oder Tastenkombination noch nicht festgelegt.

### Eigenständige Skriptposition und Zeitplanung getrennt halten

- Die eigenständige Platzierung in der Dokumentreihenfolge bleibt der bewusst gesetzte Ort. Eine zusätzliche Zeitplanung bleibt eine unabhängige Information am selben Ideeneintrag. Weder Nachbartext noch geänderte Laufzeitschätzung bestimmen ungefragt einen neuen Ort.
- Geplante Zeit klein ergänzend und **kurz** anzeigen, beispielsweise **„Geplant bei ca. 54:08 min“**, gemäß B32 ohne den Klammerzusatz „nach aktueller Skriptschätzung“. Die bisher verlangte sichtbare Basiskennzeichnung ist durch diese ausdrückliche Anwenderkorrektur überholt. Die frei gesetzte Skriptposition bleibt davon unabhängig; eine zusätzliche Zeitplanung oder Änderung ihrer Anzeige darf die Notiz nicht umplatzieren. Verhalten ohne Zeitbasis und gespeicherte Planungssemantik nicht nebenbei ändern.
- Eine auf der Zeitleiste geplante Idee ohne eigene Platzierung im Skript wird **nicht automatisch** eingesetzt, sobald die geschätzte Spielzeit ihre Planminute erreicht. Auch keine selbsttätige Umplatzierung aufgrund veränderter Laufzeit.
- Spätere optionale Hilfe „Für diesen Zeitbereich geplant“ im seitlichen Pool ist als Möglichkeit besprochen, noch keine beschlossene erste Teilfunktion. Sie dürfte nur Zeitpositionen vergleichen und keine inhaltliche Passung vortäuschen.

### Speicherung, Ausgabe und optionale Assistenz

- Autorenhinweise und ihre eigenständigen Positionen gehören ins eigene Projektformat; stabile Ideenidentitäten, Speichern, Wiederöffnen und Rückgängig-Verhalten erhalten. Den Unterschied zwischen einer Notiz, ihrer Skriptplatzierung und benachbarten Skriptabsätzen auch technisch wahren. Gezielte Abnahmen: Vorgänger löschen, Nachfolger löschen, beide löschen, davor/dahinter einfügen, Undo/Redo, Neuladen und globales Aus-/Einblenden. Die Platzierung und der gemeinsame Ideeninhalt bleiben jeweils erhalten.
- Kein Einfluss auf die abgestimmte Spielzeitberechnung, Wörter-/Takezählung oder gesprochene Rollen. Planungshinweise sind keine regulären Musik-/SFX-/Dialogelemente.
- Standardmäßig keine Hinweise in Produktions-PDF, Druck, Sprecherunterlagen, Fountain und sonstigen reinen Skriptausgaben. Die Ausgabewege einzeln prüfen; nicht unterstützte Metadaten dürfen nicht als Skripttext durchsickern. Bei einem gewünschten gesonderten Notizenexport den Umfang ausdrücklich festlegen.
- Bei ausgeblendeten Hinweisen und in regulären Ausgaben die bewährte Skriptschrift und PDF-Geometrie erhalten. Darstellung eingeblendeter Kästen und Seitenwechsel vor Umsetzung konkretisieren.
- Später können zugehörige Hinweise bei der Assistenz als bewusst auswählbarer Kontext einer Szene mitgegeben werden. Im Prompt klar von bereits geschriebenem Skripttext trennen. Die Schreibhilfe selbst funktioniert vollständig ohne KI.

**Status: Vollständig geliefert.** Am 21.12.2026 als Programm `9955f29183857d93fce5cccf82db8b183441eef5` vollständig Web/PWA veröffentlicht und öffentlich nachgeprüft; [Liefernachweis](RESULT_20261221_SKRIPTNOTIZEN_WEB.md), [Vertrag](SKRIPTNOTIZEN.md). Die frühere Vormerkung ist durch den konkreten Folgeauftrag ersetzt.

## B31 – Aufeinanderfolgende Atmo-, SFX- und Musikabsätze als kompakte Gruppe

**Konkreter Anwenderwunsch:** Im Skript erscheinen Atmo, SFX und Musik als eigene farbige Elemente. Wenn solche akustischen Anweisungen unmittelbar aufeinanderfolgen, sollen sie ohne zusätzliche Leerzeile beziehungsweise zusätzlichen Absatzabstand untereinander stehen. Der Anwender empfindet sie als zusammengehörige Gruppe. Die Reihenfolge ist beliebig, etwa Atmo → SFX, SFX → Atmo oder Atmo → SFX → Musik. Auch aufeinanderfolgende Absätze desselben dieser Typen unter dieselbe Regel fassen.

- **Nur der innere Abstand entfällt.** Vor dem ersten und nach dem letzten Absatz der Gruppe gegenüber Rolle/Dialog oder anderen Elementtypen bleiben die bisher vorgesehenen Außenabstände erhalten. Ein einzelner isolierter Atmo-/SFX-/Musikabsatz behält seine bisherigen Abstände.
- Beispiel aus der Beobachtung: „Atmo: Raumsound Studio“ und direkt darunter „SFX: leise Musik im Hintergrund, Futterdose, Napf, Schritte …“ ohne Leerzeile dazwischen; vor der danach folgenden Rolle bleibt der bisherige Abstand. Ein zusätzlicher Musikabsatz würde ebenfalls direkt anschließen.
- Bedingung an **tatsächliche benachbarte Elementtypen**, nicht an Farbe oder sichtbaren Präfix binden. Die Regel gilt auch im Monochrom-Preset. Nicht pauschal alle farbigen Elemente wie Spielanweisungen oder Regiehinweise einbeziehen; dafür liegt kein ausdrücklicher Wunsch vor.
- Eine vorhandene mehrzeilige Anweisung bleibt derselbe Absatz mit normalem innerem Zeilenabstand. Keine Texte oder Elemente zusammenführen, keine Leerzeichen/Textumbrüche destruktiv entfernen und keine manuell angelegten leeren Absätze ungeprüft löschen. Zuerst unterscheiden, ob der beobachtete Abstand aus Formatierung oder echten Leerabsätzen stammt.
- Rollen, Dialoge, Szenenüberschriften, Spielanweisungen und übrige Formate behalten ihre bisherigen Regeln. Szenengrenzen unterbrechen die Gruppe; kein unaufgefordertes Zusammenhalten beliebig langer Gruppen auf einer Seite.
- Die gewünschte vertikale Abstandsänderung konsistent in Editor, PDF/Druck und der daraus erzeugten Seitenübersicht berücksichtigen. Neue Seitenumbrüche beziehungsweise eine andere Seitenzahl sind als mögliche Folge der ausdrücklich gewünschten Verdichtung zu prüfen, nicht durch künstliche Leerflächen zu kaschieren.
- Schriftfamilie, Schriftgröße, Schnitte, Farben, Einzüge, Rollen-/Takeidentitäten, Textinhalt, Spielzeitberechnung und Undo/Redo bleiben erhalten. Nur die beauftragten bedingten vertikalen Abstände ändern. Solo/Mute und Sprecher-/Auszugsausgaben beim späteren Auftrag gezielt auf sinnvolle Abstände prüfen.
- **Aktuelle Ergänzung des Anwenders:** B31 gehört als begrenzter Zusatz zum bereits laufenden Rollenauftrag I30/I32. Den bestehenden Auftrag fortsetzen und gemeinsam liefern; keinen zweiten konkurrierenden Formatierungszweig oder Veröffentlichungslauf starten. Die ursprüngliche Erhaltungsvorgabe für Layout/Umbruch wird ausschließlich für diese bedingten vertikalen Abstände präzisiert. I31/I33 und Dual Dialog bleiben außerhalb des Rollenauftrags.

**Aktueller Umsetzungsauftrag I30/I32/B31:** Am 20.12.2026 gemeinsam als Programm `b1d41af67a75007fa9968db20311fd6eeb376bd6` vollständig veröffentlicht und öffentlich nachgeprüft, Web-Lauf `50691139152` erfolgreich. Bedingte innere Abstände im Editor, Messweg und gemeinsamen PDF-/Übersichtsweg; alle neun Typfolgen, äußere Abstände, Einzel-/Leer-/mehrzeilige Absätze, Monochrom, Szenengrenzen, lange Gruppen, Solo/Mute/Stichwort/Auszüge und natürliche Umbrüche geprüft. Die gemeinsame öffentliche Offline-Erstbenutzung bestand in Chromium und WebKit. [Vertrag](ROLLENNAMEN_ROLLENLISTE_KLANGABSTAENDE.md), [Lieferstatus](RESULT_20261220_I30_I32_B31_WEB.md). Nutzerbeschreibung anhand einer privaten Aufnahme nachvollzogen; Aufnahme und private Skriptpassagen nicht in öffentliche Artefakte übernehmen. Für spätere Tests synthetische Beispiele verwenden. Bezug I10/I13 und bestehende Absatz-/PDF-Regeln. Die Ergänzung umfasst gemäß AGENTS.md/AUFTRAGSSTANDARD.md dieselbe vollständige Web/PWA-Lieferung wie der Hauptauftrag, ohne erneute Schlussfreigabe. Ein Repositoryeintrag benachrichtigt laufende externe Sitzungen nicht automatisch.

## B32 – Kurze Minutenanzeige und keine umständliche Prozent-Positionseingabe

**Ausdrücklicher Anwenderwunsch:** Die derzeitige Anzeige „Geplant bei circa 54:08 Minuten (nach aktueller Skriptschätzung)“ ist unnötig lang. Der Zusatz müllt nach Einschätzung des Anwenders die Oberfläche zu und soll verschwinden. Dass es sich um eine ungefähre Planung handelt, wird durch „ca.“ ausreichend vermittelt.

- Einheitliche kurze Anzeige, beispielsweise **„Geplant bei ca. 54:08 min“**. Kein angehängtes „(nach aktueller Skriptschätzung)“, kein wiederholter gleichbedeutender Zusatz und keine zusätzliche sichtbare Textlast an anderer Stelle als Ersatz.
- Alle betroffenen Stellen berücksichtigen: Story-Forge-Zeitleiste/Planungsspur, Rückmeldung beim Ziehen, Detailansicht, Ideenpool und die künftigen Skriptnotizen. Dieses Folgekonzept ersetzt ausdrücklich die bisherige Vorgabe aus B30/I33, den Berechnungsbezug jeweils sichtbar anzuhängen.
- Die tatsächlich verwendete Zeitbasis bleibt intern unverändert: Planungszielzeit oder bestehende gültige Skriptschätzung. Keine neue Kalibrierung, feste Zeitumwandlung oder Veränderung gespeicherter relativer Positionen.
- **„Position ändern“ mit dem Dialog beziehungsweise Eingabefeld „Position/Anteil“ und Prozentzahl entfernen.** Der Anwender verschiebt den Planungspunkt direkt auf der Zeitleiste und möchte dafür nicht erst einen Prozentanteil bestimmen und eingeben müssen. Keinen Ersatzdialog mit derselben umständlichen Prozent-Eingabe schaffen.
- Vorhandene direkte Ziehbedienung erhalten. Eine notwendige Tastatur-/Touchbedienung schlicht in die direkte Platzierung integrieren beziehungsweise vorhandene Wege weiterverwenden; nicht von einer händisch berechneten Prozentzahl abhängig machen. Kein allgemeiner Bedien-/Menüumbau.
- Das Verhalten ohne geeignete Zeitbasis bleibt gesondert erhalten, ohne Minuten zu erfinden oder eine Planungszielzeit zu erzwingen. Das Entfernen der Prozent-**Eingabe** ist nicht automatisch ein Auftrag zum Abschaffen jeder vorhandenen relativen Planung ohne Zeitbasis.

**Bezug zur Skriptposition von I33:** Eine auf der Zeitleiste geplante Idee darf bewusst an eine beliebige Stelle im Skript gezogen werden. Dort steht sie eigenständig und behält gegebenenfalls die kurze Planungszeit als Zusatzinformation. Die Planminute ist kein Anker, kein Platzierungszwang und kein Auslöser einer automatischen Positionsänderung. Die Löschung angrenzender Skriptabsätze entfernt die Notiz nicht.

**Abschluss des konkreten Folgeauftrags:** I31/I33/B32 sind am 21.12.2026 vollständig umgesetzt, integriert, veröffentlicht und öffentlich nachgeprüft. Bezug B30 und I23/I24; der frühere Rollen-/Abstandsauftrag bleibt als eigene abgeschlossene Lieferung erhalten. [Liefernachweis](RESULT_20261221_SKRIPTNOTIZEN_WEB.md).


**Abschluss I31/I33/B32 (21.12.2026):** Am 21.12.2026 als Programm `9955f29183857d93fce5cccf82db8b183441eef5` vollständig Web/PWA veröffentlicht und öffentlich nachgeprüft; [Liefernachweis](RESULT_20261221_SKRIPTNOTIZEN_WEB.md), [Vertrag](SKRIPTNOTIZEN.md). Kanonischer Web-Lauf `50721439815` einschließlich vollständiger öffentlicher Nachprüfung erfolgreich. Frühere Vormerkungen, Namensfragen, offene Poolablage und die Bindung an einen gelöschten Nachbarabsatz sind durch den konkreten Auftrag ersetzt.

## B33 – Rollennamen und Szenenüberschriften grundsätzlich in Großbuchstaben speichern

**Neue ausdrückliche Korrektur vom 21.12.2026, hohe Priorität:** Der Rollenlistenimport funktioniert nach praktischer Anwenderabnahme gut: mehrere Zeilen werden erkannt und vorhandene Rollen ausgewiesen. Die Rollenübersicht zeigt die Namen in Großbuchstaben, während die Vorschlagsliste im Skript noch beispielsweise „Clem Carrow“, „Leanne“ oder „Maureen“ zeigt. Der sichtbare Widerspruch ist anhand der privaten Aufnahmen nachvollziehbar. Der tatsächlich verantwortliche Speicher-/Anzeigeweg ist vor Umsetzung zu prüfen; Screenshots allein belegen keine konkrete Codeursache.

**Verbindlicher Zielzustand: tatsächliche gespeicherte Großschreibung.** „Lars“ wird als „LARS“, „Clem Carrow“ als „CLEM CARROW“ angelegt. Eine bloße CSS-/Anzeige-Großschrift an ausgewählten Stellen erfüllt den Auftrag nicht.

- Alle maßgeblichen Wege zentral konsistent behandeln: manuelle Rollenanlage, Eingabe einer neuen Rolle im Skript, Rollen-Umbenennung, mehrzeiliger Rollenlistenimport (I32), „Als Rolle übernehmen“ aus Ideen (I31), native/fremde Projektimporte und sonstige tatsächlich vorhandene Rollen-Anlagewege. Beim Speichern/Wiederöffnen muss der normalisierte Rollenname erhalten sein.
- Projekt-Rollenbestand, Rollenzeilen und davon abgeleitete Vorschlags-/Auswahllisten, Besetzung, Filter und Ausgaben dürfen nicht zwischen gemischtem und großem Namen wechseln. Vollständige mehrteilige Rollennamen berücksichtigen, nicht nur das erste Wort. Menschliche und Tierrollen gleichermaßen behandeln.
- **Bereits vorhandene gemischt gespeicherte Namen berichtigen**, damit die jetzt importierte Liste nicht erst nach Löschen und erneutem Import brauchbar wird. Bestehende UUIDs, Takes, Besetzungen, Bewerbungen, Koordination und Verknüpfungen erhalten. Keine Namensgleichheit als Erlaubnis zur Zusammenführung unterschiedlicher Altrollen behandeln.
- Auch **vollständige Szenenüberschriften einschließlich Schauplatz und Tageszeit** entsprechend speichern: etwa „INT. Gemüsefarm – Abend“ → „INT. GEMÜSEFARM – ABEND“. MORGEN, ABEND und ähnliche Zeitangaben nicht nur optisch groß darstellen. Freie Schauplatznotizen oder andere Datenfelder sind damit nicht pauschal zur Großschreibung freigegeben.
- Deutsche Umlaute/Unicode, Mehrwortnamen und Namenskollisionen kontrolliert behandeln. Keine fremden Personen durch aggressive Namensvereinfachung verschmelzen. Normalisierung innerhalb eines Namens darf die Identität nicht verändern.
- Die älteren B21-Auditbefunde K2/K3 ausdrücklich berücksichtigen: keine stille UUID-Umhängung, keine wiederholt ausgeführten Altimport-Migrationen, kein beschädigtes Undo oder verlorene Original-/Importnachweise. Die neue Großschriftvorgabe für diese klaren Felder ersetzt die frühere Einschränkung gegen jede gespeicherte Namensnormalisierung; sie erlaubt keine beliebige wiederholte Textumschreibung.
- Normale Dialoge, Beschreibungen, Ideen-/Beratungstexte und Rechtschreibwörterbuch nicht insgesamt großschreiben. Rollenbezüge in SFX/Atmo/Musik weiterhin gemäß I30 konsistent erkennen und groß ausgeben; die Anweisung selbst bleibt in ihrer normalen Schreibweise. Rollenname und gesprochenes Vorkommen beziehungsweise allgemeines Wörterbuchwort bleiben fachlich verschieden.
- Tatsächliche gespeicherte Werte prüfen, nicht ausschließlich sichtbare DOM-Großbuchstaben: manuelle Neuanlage, Umbenennung, Listenimport, Ideenübernahme, Skripteingabe, bestehender gemischter Bestand, Vorschlagsliste und erneutes Öffnen müssen denselben Großnamen ergeben. Projektwechsel, getrennte gleichnamige Rollen und erhaltene Besetzung gezielt absichern.

**Priorität und Status:** Auf ausdrücklichen Wunsch **als ersten Korrekturpunkt in den nächsten Entwicklungsauftrag aufnehmen**, unabhängig vom sonstigen beauftragten Featureumfang. In der Aufgabenliste gesichert, noch keine Programmänderung oder Veröffentlichung durch diese Katalogpflege. Eine kleine oder kurze Implementierung ist nicht zugesichert. Der spätere Ausführungsauftrag umfasst gemäß AGENTS.md/AUFTRAGSSTANDARD.md die vollständige Web/PWA-Lieferung. Private Aufnahmen und reale Skripttexte nicht öffentlich übernehmen; synthetische Namens-/Szenenbeispiele verwenden.

Diese Vorgabe konkretisiert/ersetzt für Rollen- und Szenennamensfelder die bislang teilweise nur als Projektion umgesetzte Großschrift. Historische Liefernachweise für I30/I32 bleiben erhalten; sie belegen nicht, dass die jetzt verlangte gespeicherte Großschreibung schon umgesetzt ist.

## B34 – „Sounddesign“ aus Unterlagen & Berichte entfernen

**Ausdrücklicher Anwenderwunsch vom 21.12.2026:** Die umfangreiche Berichtsauswahl ist später auf Nutzen, Benennung und mögliche Doppelungen durchzugehen. Als bereits entschiedene erste Korrektur soll **„Sounddesign“** (vom Anwender „Sound Design“ genannt) aus der Auswahl verschwinden. **SFX** soll erhalten bleiben; Musik und Dialoge werden ebenfalls nicht zur Entfernung beauftragt.

**Geprüfter aktueller Codebefund:** In `web/src/project.ts` ist „Sounddesign“ technisch nicht identisch mit „SFX“: „SFX“ wählt Elementtyp 6, der Sammelbericht „Sounddesign“ die Typen 5, 6 und 7 (Atmo, SFX, Musik). Die Nutzerbeobachtung einer Doppelung ist deshalb nicht als nachgewiesene Gleichheit der Filter zu dokumentieren. Der ausdrückliche Entfernungswunsch bleibt bestehen.

- Den Sammelbericht „Sounddesign“ aus dem Berichtswähler und dazugehörigen tatsächlich vorhandenen UI-Zugängen entfernen. Keine bloße Umbenennung oder neue gleichartige Auswahl an anderer Stelle als Ersatz einführen.
- Einzelberichte **Atmo, SFX, Musik und Dialoge** sowie andere vorhandene Berichte und deren Ausgabewege erhalten. Keine Skriptabsätze, gespeicherten Projekte, Geräusche oder Musikdaten löschen.
- Einen gegebenenfalls gemerkten alten Auswahlwert „Sounddesign“ beim Wiederöffnen sicher auf einen gültigen vorhandenen Bericht zurückführen, statt einen leeren/kaputten Bereich oder irrtümlich Dialoge als alten Sammelbericht anzuzeigen. Vorhandene Auswahl-/Dokumentbindung berücksichtigen.
- Abhängige Menü-/Berichtstests präzise auf die ausdrücklich geänderte Auswahl abstimmen, fachliche Prüfungen der erhaltenen Berichte nicht pauschal entfernen. Keine Änderung an Schrift, Layout, Spielzeit oder Datenformat durch diese Auswahlbereinigung.
- **Weitere Planung:** Namen, Zweck, Ausgabequalität und Doppelungen der übrigen „Unterlagen & Berichte“ später gemeinsam durchgehen, Bezug I06/I29. Aktuell keine pauschale Neuordnung oder Entfernung weiterer Berichtstypen vorwegnehmen.

**Priorität und Status:** Als festen nächsten Korrekturpunkt **gemeinsam mit B33 in den nächsten Entwicklungsauftrag aufnehmen**, vor weiteren neuen Funktionen. In der Aufgabenliste gesichert, noch keine Programmänderung oder Veröffentlichung durch diese Katalogpflege. Der spätere Ausführungsauftrag umfasst gemäß AGENTS.md/AUFTRAGSSTANDARD.md die vollständige Web/PWA-Lieferung.


## Konkrete Folgeüberarbeitung · Story Forge, Ideen-Seitenleiste und Skriptnotizen

Am 21.12.2026 vollständig zur Umsetzung und Web/PWA-Lieferung beauftragt: B33 gespeicherte Großschrift zuerst, B34 Berichtsentfernung direkt danach; ruhige Notizkästen ohne Aktionszeile/Fokushöhensprung, Notiz-Kontextmenü und bewusste Übernahme als Dialog/SFX/Musik/Atmo, drei zentrale Notizansichten mit gemeinsamem Umgesetztfilter; schlichte rechte Ideenliste ohne Auswahl-/Beratungsverwaltung; gemeinsamer Forge-Bereich mit Ideen, zuschaltbarer Zeitleiste und aufklappbaren Szenenzeiten; ein sichtbarer George-&-Steven-Einstieg; bestehende STROMSCRIPT-Rechtschreibung auch in beiden Ideenhosts und allen Notizansichten. Eigenständige Positionen, gemeinsame Ideenkennungen, Planung, Beratung, Identitäten und normale Produktions-/Speicherwege bleiben erhalten. Der neue Auftrag ersetzt die früheren dazu widersprechenden Bedienvorgaben; historische Liefernachweise bleiben erhalten. [Konkreter Umfang, Reihenfolge und tatsächlicher Zwischenstand](COORDINATION_FORGE_REFINEMENT.md). Noch keine öffentliche Lieferung dieser Überarbeitung.
## I12 / I14 / I16 – Tatsächlicher Produktionsablauf und vorhandenes Tool, 21.12.2026

**Aktuelle Anwenderpräzisierung ersetzt widersprechende frühere Ausbauprioritäten.**

- Nach Lektorat/Überarbeitung erhalten Sprecher eine Aufnahmefassung. Nachträgliche Ergänzungen, fehlende Sätze oder andere Sprechweisen werden überwiegend außerhalb des Skripts per Nachricht/Chat angefordert und geliefert. Das Produktionsskript wird dafür nicht zwingend fortgeschrieben. Eine Nummernsperre ist für den Anwender derzeit nicht erforderlich. I16 bleibt historische Option, nicht nächster Ausbauauftrag.
- Es gibt bereits eine vom Anwender mit Claude entwickelte separate Produktions-Webanwendung mit Datenbank. Nach seiner Beschreibung importiert sie unter anderem Fountain/PDF und leitet Rollen, Takes, Szenen, SFX, Atmo und Musikaufgaben ab. Aufnahme-/Schnitt-/Einbaufortschritt kann abgehakt werden, Aufgabenlisten sowie Tagesleistung, Zieltermin und voraussichtliche Restdauer sind vorhanden.
- Diese Produktionsverwaltung **nicht in STROMSCRIPT neu nachbauen**. Auch Musikplanung/Produktionsfortschritt aus der ursprünglichen Agenda sind zuerst gegen das vorhandene Tool abzugleichen.
- Erhaltenes Ziel I12: Das bestehende Tool aus STROMSCRIPT erreichbar machen und bei Bedarf Daten austauschen. Mögliche Richtungen sind ein geeigneter versionierter Export, das bestehende .stromscript-Format mit tatsächlich benötigten Daten oder eine weitergehende Verknüpfung. **Noch keine dieser technischen Varianten ist beschlossen.** Kein zusätzlicher Navigationsknopf oder Hostingwechsel durch diese Planung freigegeben.
- Der Anwender erwägt, das Tool von der bisherigen Claude-Umgebung zu lösen und gegebenenfalls ein kostenloses Datenbankangebot zu verwenden. Vor einem Auftrag müssen tatsächlicher Quellcode, Hosting, Backend, Datenbank, Anmeldung, Speicher-/Sicherungswege und bestehende Schnittstellen geprüft werden. Dass Claude beim Erstellen verwendet wurde, beweist weder eine notwendige Laufzeitabhängigkeit noch die Unabhängigkeit; ein bloßer Datenbanktausch ist keine bereits geprüfte Lösung.
- Fortschrittsdaten und Produktionsentscheidungen dürfen beim späteren Austausch nicht durch einen erneuten Skriptimport ungeprüft überschrieben werden. Konkrete Zuordnung/Identitäten und Richtung des Austauschs mit dem existierenden Tool festlegen, statt eine Schnittstelle zu erfinden.

**Status:** Planung aktualisiert. Kein neuer Produktionsmodul-, Datenbank- oder Migrationsauftrag; keine externen Tooldaten abgerufen oder verändert.

## I34 – Zuschaltbarer Schreibmaschinensound

**Anwenderwunsch vom 21.12.2026:** Als freiwillige kreative Atmosphäre und akustische Rückmeldung beim Schreiben echte Schreibmaschinenanmutung ermöglichen. Der Anwender empfindet Tastenklackern und Schlittenrücklauf als möglicherweise inspirierend; es ist keine fachliche Pflichtfunktion und kein Ersatz für Diktat.

- Einfach **ein-/ausschaltbar**, etwa unter Einstellungen; konkrete Menüposition noch nicht entschieden. Eigene Lautstärkeregelung, vollständig stumm schaltbar. Andere Musik-/Systemlautstärke nicht eigenmächtig verändern.
- Abwechslungsreiche Tippgeräusche statt identischem Klang jeder Taste. Ein kleiner Satz unterschiedlicher kurzer Tastenaufnahmen ist eine mögliche Umsetzung; genaue Zahl, Klangquelle und Variation noch nicht festgelegt. Kein großer Soundeditor oder feste Klangpalette als bereits bestätigt ausgeben.
- **Enter** beim eigentlichen Schreiben soll die Anmutung eines Schlittenrücklaufs auslösen. Gewöhnliches Tippen erzeugt Tastenklänge. Reine Zeilenumbrüche durch automatischen Textsatz sind keine gedrückte Entertaste. Genaue Behandlung von Leertaste, Rücktaste, gehaltenen Tasten und Touch/Diktat vor Implementierung passend zum tatsächlich getätigten Schreiben festlegen, ohne beim Diktieren ein künstliches Tastaturfeuerwerk zu erfinden.
- In der Schreibfläche wirksam, nicht bei jedem Einstellungsfeld, Menüklick, Speichern, Import, automatischer Analyse oder Wiedergabe einer Undo-Historie. Keine zusätzlichen System-/UI-Geräusche aus dieser Funktion ableiten. Gewünschte Reichweite auf weitere Texteingaben erst klären.
- Kurze lokal verfügbare, rechtlich nutzbare Klangdateien vorbereiten/laden; kein Netzabruf je Tastendruck. Im späteren Auftrag tatsächliches Audiofreigabeverhalten des Browsers, Offlinepaket, Lautstärkebegrenzung und reaktionsschnelle Eingabe prüfen.
- Der Sound darf die bestehende Schreiblatenz, Cursor-/Undo-Funktion und Fokusbedienung nicht beeinträchtigen. Keine Mikrofon-/KI-/Serverabhängigkeit und keine Änderung von Skript-/Projekttext oder Ausgaben.
- **Abgrenzung I15:** Akustischer Schreibmaschinensound und visueller Typewriter-Modus (Schreibzeile auf ungefähr konstanter Bildschirmhöhe) sind getrennte, unabhängig optionale Wünsche. Keine Kopplung der beiden Funktionen voraussetzen.

**Status: Vorgemerkt, noch kein Implementierungsauftrag.** Ausschließlich Web/PWA. Vor einem konkreten Auftrag kleine hörbare Klangprobe und Bedienumfang festlegen; keine vorhandenen Sounddateien oder fertige Integration behaupten.


### Laufender Implementierungsstand der Folgeüberarbeitung

B33 und direkt anschließend B34 sind im eigenen Arbeitszweig implementiert und gezielt gegen tatsächliche gespeicherte Dateien geprüft. Die gemeinsame Forge-Fläche, schlichte rechte Liste, drei Notizansichten, eigenes Kontextmenü, bewusste Übernahme in Dialog/SFX/Musik/Atmo sowie derselbe Rechtschreibworker in allen Ideen-/Notizflächen sind eingebaut. Bisherige lokale Prüfungen bestätigen insbesondere gemeinsame Historie/IDs, Dialogabbruch, Fokusgeometrie, unabhängige Positionen, mehrzeilige Texte, Wörterbuch und Ausgabeausschluss. Vollständige Browser-/Produktions-/PWA-Qualifikation, Integration und öffentliche Lieferung sind noch nicht abgeschlossen. Historische Nachweise oben bleiben erhalten; [aktueller Vertrag](SKRIPTNOTIZEN.md), [Arbeitsstand](COORDINATION_FORGE_REFINEMENT.md).

### Klangauswahl durch Hörprobe bestätigt, 22.12.2026

Der Anwender wählt **Tastenanschläge aus Probe A + Schlittenrücklauf aus Probe C**. Probe B, der ursprüngliche Rücklauf A/B und Rücklauf D sind nicht die gewählte Kombination. Kein Bedarf, die eigene Schreibmaschine aufzunehmen.

- Tasten: sechs Varianten aus Nox_Sound „Foley_Object_Typewriter_Keys_&_Return_Mono_NTG4.wav“, https://freesound.org/people/Nox_Sound/sounds/550340/ ; geprüfte Quelle CC0. Die geschnittenen Anschläge a-1 bis a-6 aus der gelieferten Probe unverändert als Klangreferenz erhalten.
- Rücklauf C: ramsamba „Typewriter Carriage Return.wav“, https://freesound.org/people/ramsamba/sounds/318686/ ; geprüfte Quelle CC0. Die angenommene Version ist Mono 48 kHz, Highpass 90 Hz, Lowpass 6500 Hz, Tempo ×1,45, Randfades, Spitzenpegel 0,24 gegenüber Tastenspitze 0,48; Länge etwa 0,804 s. Nicht ungefragt wieder gegen die unbearbeitete oder laute Originalaufnahme austauschen.
- Quellen für Hörproben waren öffentlich angebotene HQ-MP3-Vorschauen. Die daraus dekodierten WAVs sind keine verlustfreien Original-WAVs. Bei späterer Verwendung anderer Quelldateien den bestätigten Klang erhalten.
- Gesichert: STROMSCRIPT-Schreibmaschinen-Hoerproben.zip (Library-ID libfile_fde3_f-631ae8b4aed081918520d025353a5f1d_71c74d5df65c81919718fae4f52f8507) enthält anschlag-a-1.wav bis anschlag-a-6.wav und Quellenbeleg. STROMSCRIPT-Ruecklaufvarianten-CD.zip (Library-ID libfile_fde3_f-5ee5227ab3d481918bfcc14625176ef9_71c74d5df65c81919718fae4f52f8507) enthält ruecklauf-C.wav samt Bearbeitungsbeleg. Hörreferenz STROMSCRIPT-Soundprobe-C.mp3 (Library-ID libfile_fde3_f-3a48f51f821c8191830c2b2378a49ac8_71c74d5df65c81919718fae4f52f8507) kombiniert bereits diese Auswahl.
- Diese Library-Referenzen allein garantieren keinen Zugriff externer Entwickler. Vor einem konkreten Implementierungsauftrag die ausgewählten Audiodateien über einen tatsächlich erreichbaren Projektweg bereitstellen und genau benennen.

**Status:** Klangauswahl bestätigt und gesichert. Noch keine Appintegration oder Veröffentlichung des Schreibmaschinensounds; Bedienumfang vor Auftrag abschließen.


### Bedienung bestätigt, 22.12.2026

**Werkzeuge → Schreibmaschinensound …** öffnet ein kleines Fenster nach I39 mit Aktivierungsschalter, gemeinsamem Lautstärkeregler, × oben rechts und Schließen unten rechts. Kein eigener Toolbarbutton. Ein/Aus und Lautstärke gerätebezogen merken; zunächst ausgeschaltet. Lautstärke verändert Anschläge und Rücklauf gemeinsam unter Erhalt des bestätigten Mischverhältnisses A/C. Kein Soundeditor oder Auswahlmenü für die verworfenen Hörproben erforderlich.


## I35 – Optionaler Startbildschirm und „Über STROMSCRIPT“

### Maßgebliche Gesamtfassung – für die nächste Änderungsrunde freigegeben, 21.12.2026

**Ausdrücklicher aktueller Anwenderauftrag:** Alles nachstehend Vereinbarte in den nächsten passenden Entwicklungsauftrag aufnehmen und mit dieser Änderungsrunde einbauen. I35 ist damit keine nur nachrangige unverbindliche Idee mehr. Bereits vorrangig eingeordnete Korrekturen B33/B34 bleiben erhalten. Dies ist die konsolidierte aktuelle Fassung; die weiter unten erhaltenen Einzelnotizen dokumentieren die Herleitung und werden bei Widerspruch durch diese Fassung ersetzt.

**Fenster und Zugänge**

- Ein gestaltetes, mittiges Start-/Über-Fenster über dem Arbeitsbereich, im dunklen Grau-/Schwarz-Look der Homepage. Geeignete responsive Größe für Desktop und iPad; das 4:3-Nutzermotiv mit Gesichtern, Händen und fertigem Slogan vollständig erhalten. Frühere ca. 680 × 500 px waren eine erste Größenidee, kein Auftrag zum Abschneiden des Motivs.
- Beim Start optional anzeigen; **„Beim Start anzeigen“** als dauerhaft gemerkte Auswahl. Dasselbe Fenster jederzeit unter **Hilfe → Über STROMSCRIPT** erneut öffnen können.
- Über Schaltfläche **„Weiter“** beim Start beziehungsweise **„Schließen“** beim erneuten Aufruf sowie ×/Escape jederzeit sofort schließen. Die Animation erzwingt keine Wartezeit und legt kein neues Dokument an. Vorhandenes Dokument-/Wiederherstellungsverhalten erhalten.
- Ruhige weiche Überblendung; bei aktivierter Systempräferenz zur Bewegungsreduktion eine statische Ansicht. Genaue Zeiten vernünftig im ruhigen Charakter umsetzen; die diskutierten ca. eine Sekunde Überblendung/fünf bis sechs Sekunden Standzeit sind Entwurfsrichtwerte. Kein eigener allgemeiner Freigabestopp wegen noch nicht numerisch festgelegter Sekundenwerte.

**Abfolge**

1. **Zuerst reine Titelansicht:** weißes Doppelring-Emblem, darunter **STROMSCRIPT** als kompakte Wortmarke, dazu tatsächliche Programmversion und **© 2026 Stromschlag Productions** auf dunklem Hintergrund. Diese Ansicht zunächst einige Sekunden stehen lassen.
2. **Danach George und Steven:** in die vom Anwender selbst gesetzte Fassung **George&Steven_Info(1).webp** überblenden. Die darin bereits enthaltenen großen weißen Bohemian-Typewriter-Großbuchstaben samt dunklem Schatten **unverändert übernehmen**: **LET THEM HEAR IT, / DON'T TELL THEM.** Kein erneutes ungefähres Nachsetzen und keine zusätzliche doppelte Sloganzeile über dieses Bild legen.
3. **Logo im Figurenmotiv:** im oberen Bereich bei den Köpfen mit weicher Abdunklung zeitweise das weiße Doppelring-Emblem und die STROMSCRIPT-Wortmarke einblenden; darunter kleiner **Stromschlag Productions**. Der fertige Slogan bleibt sichtbar. Keine harte Trennkante zwischen abgedunkeltem und unverändertem Bildbereich.
4. Wieder sanft zur vollständigen Figurenansicht zurückblenden; ruhige wiederkehrende Folge, solange geöffnet. Die anfängliche reine Titelansicht darf dabei nicht wegfallen. Logos und Produktionsname als getrennte Ebenen umsetzen, das Nutzerbild selbst erhalten.

**Schriften, Texte und Daten**

- Produktwortmarke **STROMSCRIPT in Segoe UI Bold, Großbuchstaben, enger Laufweite**; Homepage-Referenz **−0,05 em / Photoshop-Laufweite −50**. Einheitlich im Start-/Über-Fenster und in der linken Seitenleiste. Kleinere Darstellung auf Lesbarkeit prüfen.
- Der **Slogan** bleibt die fertige weiße **Bohemian-Typewriter**-Gestaltung im Nutzerbild; nicht auf Segoe umstellen. Gold-Beige und die kleinere gemischt geschriebene Assistentenvorschau sind verworfen.
- Verbindliche Copyrightzeile: **© 2026 Stromschlag Productions**. **Keine** Zeile „Ein Programm von Lars Eickstädt“ und keine persönliche Registrierungszeile.
- Version aus dem tatsächlich laufenden Web-Produktstand ableiten, keine Beispielnummer fest einbauen. Keine laufenden Credits oder erfundene Mitwirkendenliste ergänzen.
- Segoe-Wortmarke auf allen Geräten gleich darstellen; nur ein CSS-Fontstack mit lokalen Systemschriften genügt nicht. Für feste Produktnamen hochwertige transparente **Wortmarkengrafiken** verwenden oder einen tatsächlich passend lizenzierten Einbettungsweg nachweisen. Die bloße Verfügbarkeit einer Segoe-Datei erlaubt keine öffentliche Webfont-Verteilung. Die geprüfte Microsoft-Unterscheidung zwischen fertiger Wortgrafik und Fontdatei steht unten.
- Kein pauschaler Austausch der UI-/Skriptschrift, keine Änderung an PDF-Geometrie, Spielzeitberechnung, Schreibfluss oder Datenwegen. Die separate Homepage wird mit diesem STROMSCRIPT-Auftrag nicht umgebaut.

**Maßgebliche Ressourcen und Übergabe**

- Doppelring-Master aus dem vorhandenen Repository-Paket verwenden, nicht das vereinfachte Einzelring-App-Icon als großes Hauptlogo.
- Ausschließlich die **neueste Nutzerfassung** `George&Steven_Info(1).webp` verwenden. Library-ID: `libfile_fde3_f-640950de15fc8191af05d0dcf5e4ed13_71c74d5df65c81919718fae4f52f8507`. Sie ersetzt das frühere `George&Steven_Info.webp` und beide Assistentenvorschauen.
- **Ressourcen jetzt im Repository bereitgestellt:** [assets/branding/startscreen/README.md](../assets/branding/startscreen/README.md) nennt alle Dateien, Maße und Prüfsummen. Das unveränderte Nutzerbild liegt als `assets/branding/startscreen/george-steven-slogan-approved.webp` vor (2048 × 1536 px, 248.458 Bytes, SHA-256 `0972f51720ab81e0ee2290b4a6fbf98fe4c49bbd2941fd0f7b76e69e710d12c7`). Die fertigen Segoe-UI-Bold-Wortgrafiken `stromscript-wordmark-segoe-white.png` und `stromschlag-productions-wordmark-segoe-white.png` liegen im selben Ordner; transparente PNGs, Laufweite −0,05 em. Diese Ressourcen verwenden statt erneut Anhänge oder Schriftdateien beim Anwender anzufordern. Keine Segoe-/Bohemian-Fontdatei wird dadurch öffentlich verteilt.
- Der Slogan ist im freigegebenen Bild bereits enthalten; für diesen Einbau wird deshalb keine Bohemian-Webfont-Verteilung benötigt.
- Passende Web-Prüfungen inklusive Offline-/Updateweg und sichtbarer Bild-/Schriftabnahme mit den tatsächlich verwendeten Ressourcen; vollständige Integration, Web/PWA-Veröffentlichung und öffentliche Nachprüfung gemäß AGENTS.md/AUFTRAGSSTANDARD.md, ohne erneute Schlussfreigabe. Keine Windows-Builds.

**Getrennt erhaltene Zusatzidee:** „Letztes Dokument / Neues Dokument / Leer starten“ bleibt eine ergänzende Startverhaltensidee und wird nicht stillschweigend mit diesem reinen Start-/Über-Fenster eingeführt. Der vorliegende abgestimmte Umfang kann unabhängig davon geliefert werden.

**Vollständig geliefert am 21.12.2026:** Start-/Über-Fenster, feste Originalwortmarken und Menüordnung als Programm `c0ded29b4918a1f6847991e91d065b67b17dcda4` veröffentlicht und öffentlich nachgeprüft. Originalgrafiken, Titel-/Bild-/Logofolge, dauerhafte Gerätewahl, sofortiges Schließen, reduzierte Bewegung, Touch und echte installierte Offline-PWA geprüft. [Vertrag](MENUES_STARTFENSTER.md), [Liefernachweis](RESULT_20261221_I29_I35_WEB.md). Die folgenden Einzelnotizen bleiben Entwicklungshistorie und Ressourcenbelege.

### I35 – geprüfte Logoressourcen, 21.12.2026

Repository-Dateien, Originalpaket-Inhaltsverzeichnis, Vergleichsvorschau und aktuelle Web-Verweise geprüft:

- Originalpaket: [assets/branding/stromscript-white/STROMSCRIPT-Emblem-Paket.zip](../assets/branding/stromscript-white/STROMSCRIPT-Emblem-Paket.zip). Enthält die transparenten weißen Varianten **Doppelring-Emblem** und **vereinfachtes Einzelring-App-Symbol**, jeweils 16 bis 1024 px sowie einen Master mit 1254 × 1254 px. PNG-Raster, keine SVG-Vektorquellen in diesem Paket.
- Detailreichste geeignete Quelle für eine größere Start-/Über-Darstellung: im ZIP `STROMSCRIPT-Emblem-Paket/emblem/stromscript-emblem-master-1254.png`; ebenfalls vorhanden `emblem/stromscript-emblem-1024.png`. Diese Quellen beim späteren Einbau aus dem Paket übernehmen statt eine kleine Seitennavigationsgrafik hochzuskalieren.
- Aktueller linker Markenkopf: `web/public/branding/stromscript-white/emblem-256.png` mit `emblem-512.png` als 2x-Quelle, aus `web/src/workshop.ts`.
- App-/PWA-Symbol ist eine andere, vereinfachte Variante: `web/public/branding/stromscript-white/stromscript-1024.png` ist **1024 × 1024 px**, aber das **Einzelring-App-Symbol**, nicht das Doppelring-Emblem. Das Manifest verwendet davon die 192-/512-px-Fassungen.
- Der Schriftzug **STROMSCRIPT** ist im Markenkopf echter Text in **Selawik Bold**, separat vom Bildzeichen: `fonts/Selawik-Bold.ttf`, Webfont `web/public/fonts/Selawik-Bold.woff2`; bestätigt in `web/src/workshop.css`. Dies dokumentiert den bisherigen Istzustand; die aktuelle Entscheidung unten ersetzt Selawik für die Wortmarke durch Segoe UI Bold. Keinen Schriftzug aus einem Vorschau-/Vergleichsbild ausschneiden.
- [Vorhandene Vergleichsvorschau](../assets/branding/stromscript-white/STROMSCRIPT-Emblem-Vorschau.png), 1100 × 650 px, zeigt links das Doppelring-Emblem und rechts das App-Symbol. Sie ist eine Übersichtsgrafik, nicht der transparente Logo-Master.
- Ursprüngliche Empfehlung war Doppelring-Master plus Selawik-Schriftzug. **Durch die jüngste Anwenderentscheidung ersetzt: Doppelring-Master plus Segoe-UI-Bold-Wortmarke**, kompakte Laufweite, auf dunklem Hintergrund. Bewährte vereinfachte Iconvariante für kleine App-/Browser-Symbole erhalten.

### I35 / I19 – kompakte Laufweite des Produktnamens, 21.12.2026

**Bestätigter Gestaltungswunsch:** Der Anwender möchte für den STROMSCRIPT-Produktnamen den eng zusammengeschobenen Charakter der großen Überschrift auf seiner Stromschlag-Productions-Homepage berücksichtigen. Schriftfamilie allein erklärt diesen Look nicht; negative Laufweite ist ein wesentlicher Teil der Referenz.

- Vom Anwender direkt aus dem Browser kopierte Referenz: `.hero h1 { font-size: clamp(38px, 6vw, 70px); line-height: 1.05; letter-spacing: -.05em; margin: 16px 0 24px; }`. Die Homepage verwendet die Systemschriftliste `system-ui, -apple-system, 'Segoe UI', sans-serif`. Diese Referenz betrifft die große Hero-Überschrift; nicht mit dem anders formatierten kleinen Kopf-Schriftzug `.brand` verwechseln.
- `letter-spacing: -0.05em` reduziert die Laufweite um 5 % der Schriftgröße pro Zeichenabstand (bei 70 px entsprechend 3,5 px). In Photoshop entspricht das als zusätzlicher Tracking-/Laufweitenwert **−50**; Kerning einzelner Buchstabenpaare ist davon zu unterscheiden.
- Geprüfter aktueller Repository-Stand: `#workshop-brand strong` in `web/src/workshop.css` verwendet **Selawik Bold (700)** bei separater UI-abhängiger Größe und Zeilenhöhe 1.1. In den geprüften Regeln für diesen Markenkopf ist **keine gezielte negative letter-spacing-Einstellung** vorhanden. Eine schon erfolgte Übernahme der Homepage-Laufweite nicht behaupten.
- Bei der nächsten Logo-/Startbildschirm-Vorschau normalen Abstand und **−0,05 em als Referenz** am tatsächlichen Wort STROMSCRIPT vergleichen. Für die kleinere Seitenleistenfassung die Lesbarkeit gesondert beurteilen; der exakte endgültige Wert je Größe ist noch nicht visuell abgestimmt.
- **Aktualisierte ausdrückliche Entscheidung vom 21.12.2026:** Für die STROMSCRIPT-Wortmarke Segoe UI Bold statt Selawik verwenden, in Großbuchstaben mit kompakter Laufweite; siehe die nachstehende verbindliche Präzisierung. Die bisherige Offenhaltung der Fontfamilie ist damit ersetzt. Systemunabhängige Darstellung ist gewünscht; technische Bereitstellung entsprechend den nachstehenden Nutzungsrechten wählen.
- Laufweite ausschließlich an der Wortmarke behandeln, nicht global an Menüs, Skripttext, PDF oder Formularen ändern. Keine horizontale Bild-/Textverzerrung als Ersatz für Laufweite.
- Status: Referenz und gewünschte Richtung gesichert; hier nur Codeprüfung und Planung, noch keine Oberflächenänderung ausgeführt.

### I35 / I19 / I22 – Segoe UI als verbindliche Wortmarkenschrift, 21.12.2026

**Jüngste ausdrückliche Anwenderentscheidung; ersetzt die bisherigen Selawik-Empfehlungen für das Branding:**

- **STROMSCRIPT in Segoe UI Bold, Großbuchstaben, mit enger Laufweite.** Für die linke Seitenleiste sowie das künftige Start-/Über-/Titelbild dieselbe Schrift und denselben Gestaltungscharakter verwenden. Referenz bleibt `letter-spacing: -0.05em` (Photoshop-Laufweite −50); an kleinen Größen sichtbar auf Lesbarkeit prüfen.
- Der Markenname soll auf Windows, iPad und anderen Geräten in der gewählten Segoe-Schrift erscheinen, unabhängig von installierten Systemschriften. Eine reine CSS-Fallbackliste erfüllt diese gestalterische Vorgabe nicht.
- Der Anwender möchte auch seine Stromschlag-Productions-Homepage künftig entsprechend festlegen. Diese Äußerung ist hier als markenübergreifendes Ziel dokumentiert; ein separater Homepage-Umbau wurde nicht in diesem Chat beauftragt.
- **Umfang:** feste Markenschriftzüge. Daraus keinen Auftrag zum Austausch der Skriptschrift, der gesamten UI-Schrift, PDF-Schriften oder Dokumentgeometrie ableiten. Vorhandenes Emblem bleibt erhalten.

**Geprüfter Bereitstellungspunkt, nicht mit freier Font-Verteilung verwechseln:**

Microsoft unterscheidet in seiner [Font redistribution FAQ](https://learn.microsoft.com/en-us/typography/fonts/font-faq) zwischen fertigen Grafiken aus Schrift und dem Mitliefern von Schriftdateien. Laut Abschnitten „Web“ und „Redistribution“ sind Windows-Fontdateien nicht allein aufgrund ihrer Installation für Webfont-Selfhosting/App-Verteilung freigegeben; für Segoe UI sind erweiterte Rechte über Monotype erhältlich. Segoe UI Variable ist dabei separat eingeschränkt. Keine entsprechende Zusatzlizenz ist im Rahmen dieser Prüfung nachgewiesen.

Der Abschnitt mit der Frage „Can I include graphic files ... in my game or apps ... for a logo or banner?“ erlaubt dagegen fertige Bilder ganzer Wörter/Phrasen, unter den dort genannten Voraussetzungen. **Empfehlung für die festen Produktnamen:** eine hochwertige transparente Wortmarkengrafik aus Segoe UI Bold mit der vereinbarten Laufweite erzeugen und lokal/offline mitliefern. So bleiben die Buchstabenformen auf allen Geräten identisch, ohne Fontdateien als Webfont zu verteilen. Kein Bitmap-Alphabet, Glyphenatlas oder konvertierter Font.

Ein echtes eingebundenes Segoe-Webfont bleibt eine alternative technische Lösung, falls dafür passende Rechte vorliegen. Eine bei Microsoft erreichbare Fontdatei oder deren Einbettungsflags allein nicht als allgemeine Weiterverteilungslizenz behandeln.

**Status:** Schriftwahl und kompakter Markenlook bestätigt und im Katalog gesichert. Bereitstellung als fertige Wortmarkengrafik ist der hieraus entwickelte Umsetzungsvorschlag; noch keine eingebaute Logo-/Startbildschirmänderung behaupten.

## I36 – „Fehler finden“: manuelle Skript- und Formatprüfung für Hörspiele

**Ausdrücklicher Anwenderwunsch vom 21.12.2026, anhand des bisherigen Fade-In-Arbeitsablaufs:** Der Anwender startet eine Prüfung während des Schreibens oder vor der Skriptauslieferung. Besonders wichtig sind echte leere Absätze, die beim normalen Lesen unsichtbar bleiben. Die Prüfung soll sinnvolle strukturelle Auffälligkeiten finden, ohne Hörspieltexte nach strengen US-Filmdrehbuch-Konventionen zu beanstanden.

### Start, Fenster und direkte Korrektur

- Ein bewusst aufrufbarer Menüpunkt, gewünschte Bezeichnung **„Fehler finden …“**; genaue Zuordnung zu Bearbeiten/Werkzeuge beziehungsweise anderer bestehender Menügruppe bei I29 sinnvoll abstimmen. Kein zusätzlicher Navigationshauptbereich erforderlich.
- Ein schwebendes **nicht modales** Prüffenster wie im geschilderten Beispiel: aktueller Befund verständlich beschrieben, **Vor/Zurück** zwischen Fundstellen und Schließen. Während das Fenster offen ist, bleibt der Skripteditor vollständig zur Korrektur bedienbar.
- Die aktuelle Fundstelle im Skript sichtbar anspringen und eindeutig kenntlich machen. Von dort aus kann der Anwender unmittelbar löschen, ändern oder umformatieren und anschließend weiterprüfen. Die Navigation darf keine Änderungen allein durch den Besuch ausführen.
- Nach Korrektur den Befund gegen den aktuellen Dokumentstand neu prüfen. Eine beseitigte Auffälligkeit verschwindet aus den Fundstellen; nicht mit einer veralteten Liste weiterarbeiten. Verbleibende Positionen und Vor/Zurück nach Änderungen, Undo/Redo und Dokumentwechsel korrekt behandeln. Hintergrundaktualisierung ohne dauernden Fokus-/Cursorsprung.
- Bei keinen verbleibenden Befunden verständlich melden, nicht endlos zwischen alten Fundstellen springen. Keine automatische pauschale Bereinigung, keine ungefragte Entfernung absichtlicher Inhalte.

### Wichtigster Prüffall: echte Leerabsätze

- Leere Skriptabsätze und nur aus Leerraum bestehende Skriptabsätze erkennen, etwa einen leeren Handlung-/Action-Absatz mitten im Dialogablauf. Formatierungsabstand, automatisch erzeugter Seitenraum, weicher Zeilenumbruch und tatsächlicher leerer Absatz sind unterschiedliche Dinge.
- Gewünschte automatische Abstände, insbesondere kompakte Atmo-/SFX-/Musikgruppen aus B31 und die regulären Außenabstände, nicht als Leerzeilenfehler behandeln oder entfernen.
- Der Anwender nennt selbst zwei/drei absichtliche Leerabsätze vor „Ende“/„THE END“. Diese können als Fundstellen sichtbar werden, müssen aber manuell entschieden werden können. Keine automatische Löschung, kein neuer inhaltlicher Fehler und keine Änderung der Ende-/Nachspannregel allein wegen dieser Beobachtung.
- Notizkästen, ausgeblendete Skriptnotizen, nicht vorhandene Skriptanteile, technisch notwendige leere Editor-Start-/Endzustände und Titelblattabstände nicht ungeprüft als leere Textabsätze des Hörspiels melden.
- Ungewollte Leerzeichen und weitere tatsächlich sinnvolle Format-/Strukturprüfungen sind ergänzende mögliche Kategorien. Den endgültigen ersten Regelumfang fachlich eingrenzen und nachvollziehbar benennen; nicht alle Fade-In-Kategorien oder strenge Standardformat-Vorgaben pauschal übernehmen. Schwerpunkt bleibt die Leerabsatzsuche.

### Ausdrücklich zulässige Hörspielstruktur

- Eine **Spielanweisung/Sprechanweisung darf am Ende eines Takes stehen**, ohne dass danach erneut Dialog derselben Rolle folgen muss.
- Beispiel: Rolle A spricht „Was ich noch sagen wollte …“, danach steht **„(wird unterbrochen)“**, anschließend beginnt Rolle B. Das ist gültig und **darf nicht als Fehler oder Warnung behandelt werden**.
- Spielanweisungen zwischen mehreren Dialogteilen desselben Takes bleiben ebenfalls zulässig. Keine Umwandlung solcher Anweisungen in Handlung/Action verlangen.
- Keine unerwünschte Standardprüfung „auf jede Spielanweisung muss Dialog folgen“. Auch keine pauschalen Layout-, Schrift- oder Ausdruckswarnungen allein aus US-Filmskriptregeln ableiten.
- Prüfregeln richten sich nach den tatsächlich vereinbarten STROMSCRIPT-Hörspielverträgen. Ungewöhnliche, aber erlaubte Autorengestaltung von tatsächlich kaputter Struktur unterscheiden. Keine grammatische, dramaturgische oder KI-basierte Textkritik aus diesem Auftrag ableiten.

### Erhalt und spätere Abnahme

- Bestehendes Schreiben, Auswahl, Undo/Redo, echte Rollenidentitäten, Skriptnotizen und deren unabhängige Positionen erhalten. Die Prüfung verändert weder Text noch Projekt allein durch ihren Start; normale explizite Korrekturen laufen über die vorhandene Bearbeitung.
- Keine Änderung von Schrift/PDF-Geometrie, Spielzeitformeln, Ende-Abgrenzung, persönlichen Wörterbüchern oder Produktionsdaten. Keine Pflichtprüfung vor Schreiben/Speichern/Export.
- Synthetische Abnahmen: echter leerer Action-Absatz, mehrere/weißraumgefüllte Absätze, reguläre Formatabstände, absichtliche Leerabsätze vor Ende, nachgestellte „wird unterbrochen“-Anweisung, laufende Korrektur mit verschwundener Fundstelle, Undo/Redo, Vor/Zurück, keine Befunde, Dokumentwechsel und lange Skripte. Private Aufnahme und reale Hörspieltexte nicht veröffentlichen.

**Status:** Der spätere ausdrückliche Folgeauftrag hat diese Vormerkung ersetzt. Gemeinsam mit I02 vollständig Web/PWA geliefert und öffentlich nachgeprüft: Programm `f099464cf263257d1c9eced20e99d0eb1dd802ea`, erfolgreicher Web-Lauf `50928512556`, öffentliche Abnahme `157268160851`. Genau zwei manuelle Hinweiskategorien, direkte Korrektur und sichere Aktualisierung; B33/B34 und Editorverträge erhalten. [Liefernachweis und Grenzen](RESULT_SUCHEN_ERSETZEN_FEHLER_FINDEN_WEB.md).

### I35 – George und Steven als Bildmotiv mit Slogan, 21.12.2026

**Bestätigte Bild-/Textanordnung aus dem Design-Chat:**

- Der Anwender hat **George&Steven_Info.webp** als Bild für den Start-/Über-Entwurf bereitgestellt. Beide Figuren stehen im Werkstattmotiv mit sichtbaren Gesichtern und ausgestreckten Händen; das Bild nicht mit den bisherigen kleinen Porträt-/Transparentassets verwechseln.
- Slogan exakt **„Let them hear it, don't tell them.“**, mittig über den Händen auf Brusthöhe, unterhalb der Gesichter. Gesichter und Hände erkennbar lassen. Ursprünglich Gold-Beige; nach der ersten Vorschau wünscht der Anwender wegen der geringen Hervorhebung eine neue Prüffassung in **Weiß mit der echten Bohemian Typewriter** (siehe unten). Logo und STROMSCRIPT bleiben weiß.
- Als erste **noch nicht abgenommene Platzierungsvorschau** wurde der Slogan zweizeilig angeordnet: „Let them hear it,“ / „don't tell them.“. Der Umbruch und die konkrete Größe sind Entwurfsentscheidungen; die finale präzise Schrift-/Farbsetzung folgt nach gestalterischer Abstimmung.
- Animationsidee des Anwenders: dunkle Titelansicht und George-/Steven-Motiv sanft abwechselnd ein-/ausblenden. Der Vorschlag, Logo und Programminformationen dabei stehen zu lassen, sowie genaue Zeiten/Schließverhalten sind noch nicht endgültig abgestimmt. Keine bereits implementierte Animation behaupten.
- Quelldatei derzeit als private Chat-/Library-Anlage vorhanden: Library-ID `libfile_fde3_f-dae9e8062cf48191bb65b6afd4ae68b2_71c74d5df65c81919718fae4f52f8507`. Kein Repository-Dateipfad und kein automatischer Zugriff anderer Codex-Sitzungen nachgewiesen. Vor einem Entwicklungsauftrag das Original über einen autorisierten, für den ausführenden Entwickler tatsächlich erreichbaren Ressourcenweg bereitstellen. Dieser Katalogeintrag veröffentlicht keine Bilddatei.
- Die erzeugte Bildvorschau ist eine Gestaltungshilfe. Beim späteren Einbau Originalbild plus präzise gesetzte Sloganebene verwenden; kein aus einer KI-Vorschau entnommener Schriftzug als verifizierte Segoe-Wortmarke.

### I35 – Sloganvorschau in Weiß mit echter Bohemian Typewriter, 21.12.2026

Nach der gold-beigen Vorschau meldet der Anwender: Der Slogan hebt sich zu wenig ab. Als nächste Prüffassung wünscht er **Weiß** und ausdrücklich die **echte Bohemian Typewriter**.

- Originaldatei in den gespeicherten Dateien wiedergefunden und lokal anhand des Fontnamens validiert: **Bohemian typewriter / Regular**, `Bohemian Typewriter.ttf`, 170.444 Bytes, Library-ID `libfile_fde3_f-7ab10a0f4eb08191b7cda7de74a334e1_71c74d5df65c81919718fae4f52f8507`, Version 0.
- Eine neue exakte Satzvorschau auf dem unveränderten Originalfoto wurde erstellt: weißer zweizeiliger Slogan, Original-TTF als Textebene, dezenter dunkler Schatten. Originalfont-Einbettung im internen Satzdokument geprüft; keine generativ angenäherte Schrift als Original ausgegeben.
- **Abgrenzung:** Diese Typewriter-Schrift betrifft den **Slogan**, nicht die bestätigte Segoe-UI-Bold-Wortmarke STROMSCRIPT. Der konkrete Weißentwurf ist noch nicht persönlich abgenommen.
- Die Originalschrift ist privat vorhanden; ihre öffentliche Webfont-/Repository-Verteilung ist dadurch nicht freigegeben. Bei späterer Umsetzung private Fontdatei und feste Textgrafik unterscheiden. Die ältere I13-Notiz zur unbestätigten Originalverfügbarkeit ist für die hier wiedergefundene Library-Datei präzisiert; ein Drive-Ablageort/Drive-Fontabgleich bleibt weiterhin unbestätigt.

### I35 – vom Anwender gesetzte Großbuchstabenfassung als maßgebliches Bild

**Ausdrücklich vom Anwender am 21.12.2026 zur Verwendung bestimmt:** die neue Anlage **George&Steven_Info(1).webp**, Library-ID `libfile_fde3_f-640950de15fc8191af05d0dcf5e4ed13_71c74d5df65c81919718fae4f52f8507`.

- Diese vom Anwender selbst bearbeitete Fassung ist ab jetzt die maßgebliche Bildvorlage. Ihr bereits gesetzter weißer Bohemian-Typewriter-Slogan in **Großbuchstaben**, größerer Schrift und mit dunklem Schatten wird **unverändert übernommen**. Sie ersetzt die vorherige gold-beige sowie die kleinere weiß gemischt geschriebene Assistentenvorschau.
- Sichtbarer Wortlaut der gelieferten Bildvorlage: **„LET THEM HEAR IT,“ / „DON'T TELL THEM.“**. Dies ist die bestätigte Großbuchstaben-Darstellung des bereits vereinbarten Slogans, kein neuer Slogan.
- Originalbild nicht generativ neu zeichnen, Texte nicht erneut ungefähr nachsetzen, keine andere Version aufgrund eines älteren Library-IDs/Dateinamens benutzen. Bei späterer Ressourcenbereitstellung genau diese neue Anlage für den ausführenden Entwickler tatsächlich zugänglich machen. Der Katalogeintrag allein ist kein Dateizugriff und veröffentlicht das Bild nicht.
- Neue Animations-/Kompositionsfrage des Anwenders: im oberen Bildbereich bei den Köpfen zeitweise das STROMSCRIPT-Logo einblenden, darunter den Produktionsnamen **Stromschlag Productions**. Die genehmigte Bildfassung dient dabei als Grundlage.
- Als noch abzustimmender Gestaltungsvorschlag: oberer Bildbereich mit weichem Verlauf abdunkeln; dort weißes Doppelring-Emblem, darunter STROMSCRIPT in kompakter Segoe-UI-Bold-Wortmarke und kleiner der Produktionsname. Der bereits im Bild vorhandene Slogan bleibt unverändert sichtbar. Danach wieder sanft zur vollständigen Figurenansicht zurückblenden.
- Genaue Positionen, Größen, Schreibweise der zusätzlichen Produktionszeile und Ablauf/Zeiten sind noch nicht visuell abgenommen. Keine bereits fertig umgesetzte Animation behaupten.

### I35 – bestätigte Startreihenfolge und Copyrightzeile, 21.12.2026

**Aktuelle Präzisierung des Anwenders:**

1. Beim Öffnen erscheint **zunächst die reine Logo-/Titelansicht** im vorgesehenen Fenster: weißes STROMSCRIPT-Doppelring-Emblem in angemessener Größe, darunter die STROMSCRIPT-Wortmarke in kompakter Segoe UI Bold auf dunklem Hintergrund. Tatsächliche Version und Copyright gehören zu dieser Programminformation.
2. **Erst nach einer gewissen Standzeit** folgt die bereits besprochene George-und-Steven-Sequenz. Die vom Anwender gesetzte Anlage `George&Steven_Info(1).webp` bleibt dafür maßgeblich; der große weiße Bohemian-Slogan ist darin fertig enthalten.
3. Die zuvor besprochene spätere Logo-/Produktionsnamen-Einblendung im oberen Bildbereich bleibt Teil des Entwurfs; diese Figuren-/Logo-Sequenz ersetzt nicht die anfängliche reine Titelansicht.

- Copyrightzeile: **© 2026 Stromschlag Productions**.
- **Keine Zeile „Ein Programm von Lars Eickstädt“** und keine andere persönliche Autoren-/Registrierungszeile. Dieser ausdrückliche Wunsch ersetzt den entsprechenden früheren Assistentenvorschlag.
- Tatsächliche Programmversion verwenden; Versionsnummer und Buildbezug beim späteren Auftrag aus dem aktuellen Produkt ableiten.
- Konkrete Sekundenwerte für anfängliche Standzeit, Überblendung, folgende Standzeiten und Wiederholung sind noch nicht endgültig abgestimmt. Das Fenster darf durch die Animation keinen erzwungenen Warteablauf zum Weiterschreiben erhalten.
- Historischer Stand vor dem konkreten I29/I35-Auftrag: Ablauf und Textangaben waren als Gestaltungsvorgabe gesichert. Die inzwischen erfolgte Lieferung ist oben nachgewiesen.

## I13 – Bohemian Typewriter ohne manuelles Nachladen verfügbar machen, 21.12.2026

Der Anwender bekräftigt: Die bisherige Aktion „Bohemian Typewriter lokal laden …“ ist keine akzeptable Dauerlösung. Die originale Überschriftenschrift ist im KADAITCHA-Profil gewünscht, soll aber automatisch verfügbar sein, etwa über die bewusst genutzte private Drive-Ablage oder eine tatsächlich geeignete andere bestehende Bereitstellung. Keine erneute manuelle Dateisuche auf jedem Gerät als Erfüllung ausgeben.

Vor Umsetzung aktuelle Originaldatei, Nutzungs-/Bereitstellungsgrundlage, vorhandenen Font-Speicherweg und private Drive-Anbindung prüfen. Keine private Fontdatei ungeprüft öffentlich verteilen. Automatisches Laden/Caching und Editor/PDF/Neustart/Offlinefall konkret klären. Der Anwender nennt als Alternative, die manuelle Sonderlösung entfallen zu lassen, wenn kein vernünftiger automatischer Weg entsteht. Das ist keine bereits beschlossene Ersetzung der originalen Schrift durch einen beliebigen Font. Kein zusätzlicher Account-/Cloudzwang und keine neue Fontverwaltung beauftragt. Eigener bestehender Layoutpunkt I13, kein doppelter neuer Auftrag.

**Status:** Erneut als notwendige Überarbeitung vorgemerkt. Der Menüumbau darf diesen noch ungelösten Schriftweg nicht allein durch Umbenennung als erledigt ausgeben.

### Bestätigte nächste Richtung: einmalige Einrichtung und privater Drive-Abruf, 22.12.2026

Der Anwender bestätigt diesen Weg als sinnvollen nächsten Schritt, gemeinsam mit der oben erfassten I36-Folgekorrektur. Noch kein ausführender Implementierungsauftrag; Umfang zunächst weiter planen.

- Originale TTF-/OTF-Datei einmal bewusst auswählen. Bestehende Prüfung und lokale Speicherung weiterverwenden; anschließend über STROMSCRIPT privat in den bereits gewählten STROMSCRIPT-Drive-Bereich hochladen.
- STROMSCRIPT legt den passenden Ressourcenbereich automatisch an; der vorgeschlagene sichtbare Unterordner heißt „Schriften“. Kein manuelles Anlegen oder Einsortieren durch den Anwender verlangen. Eindeutige appverwaltete Dateiidentität verwenden, nicht nur den Dateinamen.
- Auf weiteren Geräten nach gültiger Verbindung zum selben Drive-Konto automatisch finden, herunterladen, prüfen und lokal zwischenspeichern. Nach Erstabruf offline und nach Neustart ohne Dateiauswahl verfügbar. Eine erforderliche erneute Google-Anmeldung nicht als garantiert vermeidbar darstellen.
- Einrichtung auch ohne Drive weiterhin lokal nutzbar; kein neuer Cloudzwang für das Schreiben. Bereits vorhandene lokale Schrift nicht ungefragt hochladen; Upload ist Teil der bewussten Einrichtung.
- KADAITCHA-Überschriftengestaltung erhalten; Courier-Skripttext und andere Layoutprofile nicht global ändern. Editor, Vorschau, PDF, Neustart und Offlinefall mit derselben Originalschrift prüfen. Keine öffentliche Fontdatei im Entwicklungsrepository oder Apppaket ablegen.
- Bestehende Drive-Berechtigungen und Kontobindung konkret prüfen; einen von Hand auf Drive kopierten Font nicht ohne Prüfung als automatisch für die App zugänglich voraussetzen. Wechsel des Kontos, fehlende/gelöschte Ressource und unterbrochene Downloads sauber behandeln.
- Kompakte Bedienung „Bohemian Typewriter einrichten …“ und verständlicher Verfügbarkeitsstatus statt allgemeiner Schriftverwaltung. Quellprüfung: bestehender lokaler Cache „stromscript-bohemian-local“ und Wiederladen sind bereits vorhanden; fehlend ist insbesondere die Drive-Bereitstellung.


## I37 – Nativen Export für Fade In untersuchen

**Anwenderwunsch:** STROMSCRIPT-Skripte bei Bedarf wieder im vorhandenen Fade In weiterbearbeiten können. Dafür einen geeigneten **Export als Fade-In-Datei** prüfen. Das ergänzt die vorhandenen Import-/Fountain-/PDF-Wege; es ist keine schon umgesetzte Exportfunktion.

- Vor einem Implementierungsauftrag das tatsächlich verwendete aktuelle Fade-In-Dokumentformat und die konkrete Interoperabilität recherchieren/prüfen. Nicht allein aus der Dateiendung oder einem alten Importadapter auf verlustfreien Export schließen.
- Die Hörspieltypen Atmo/SFX/Musik und normale Rollen/Dialoge/Spielanweisungen sowie Formatierung und Nummern nachvollziehbar abbilden. Nicht unterstützte Elemente transparent behandeln; keine stillen Textverluste.
- Skriptnotizen, Beratungsdaten und private Bewerber-/Produktionsmetadaten nicht ungefragt in reine Skriptausgaben aufnehmen. Quelldateien und STROMSCRIPT-Projekt erhalten.
- Eine tatsächliche Öffnungs-/Weiterbearbeitungsprobe in Fade In ist für später behauptete Interoperabilität nötig. Kein bloß selbst eingelesener Export als unabhängige Fremdprogrammabnahme ausgeben.

**Status:** Wunsch und notwendige Untersuchung erfasst, noch kein Entwicklungsauftrag und keine Zusage vollständiger Formatkompatibilität. Bezug I09/I17. Nicht stillschweigend mit der allgemeinen Menübereinigung implementieren.

### I35 – tatsächlich übergabefähige Projektressourcen, 21.12.2026

Auf die ausdrückliche Nachfrage des Anwenders, ob der nächste Fachchat/Codex bereits auf die Bilder zugreifen kann, sind die Ressourcen jetzt im aktuellen Produktbranch `feature/web-workplace-publication` bereitgestellt:

- **Unveränderte aktuelle Nutzerdatei:** [george-steven-slogan-approved.webp](../assets/branding/startscreen/george-steven-slogan-approved.webp). Bytegleich zu `George&Steven_Info(1).webp`, 2048 × 1536 px, SHA-256 `0972f51720ab81e0ee2290b4a6fbf98fe4c49bbd2941fd0f7b76e69e710d12c7`. Kein nachgeneriertes Bild, keine ältere Sloganversion.
- **Feste Wortmarke:** [stromscript-wordmark-segoe-white.png](../assets/branding/startscreen/stromscript-wordmark-segoe-white.png), Segoe UI Bold, Großbuchstaben, −0,05 em, transparent weiß.
- **Produktionsname als gleiche Wortgestaltung:** [stromschlag-productions-wordmark-segoe-white.png](../assets/branding/startscreen/stromschlag-productions-wordmark-segoe-white.png), gleiche Schrift/Laufweite. Die gemischt geschriebene Copyrightzeile bleibt separater Text wie vereinbart.
- [Ressourcenbeleg und genaue Übergabehinweise](../assets/branding/startscreen/README.md). Doppelring-Originalpaket ist bereits im Repository vorhanden und dort verlinkt.
- Dies ist eine Ressourcen-/Dokumentationsbereitstellung für den nächsten Entwicklungsauftrag. Die nächste ausführende Sitzung liest diese konsolidierte I35-Fassung und den aktuellen Produktstand; kein automatischer Sitzungsstart oder bereits eingebautes Startfenster wird behauptet.


## I02 / I36 – konkreter Folgeauftrag: Suchen/Ersetzen und Fehler finden

Aktueller ausdrücklicher Implementierungsauftrag ersetzt die älteren Aussagen „noch nicht beauftragt“ für diesen Umfang. Ausgangspunkt ist der aktuelle Produktbranch nach I29/I35, nicht main. [Bedienung, Suchbegriffe und Tastenkürzel](hilfe/14-suchen-fehler-finden.md), [Prüf- und Integrationsstand](COORDINATION_FIND_REPLACE.md).

Umgesetzt: Bearbeiten → Suchen und Ersetzen …, dieselbe Lupe/Strg+F, Strg+H mit Ersetzen. Normale absatzweise Unicode-Suche, gesamte Skript-/Element-/gesicherte Auswahlbereiche, sichtbare Treffer, kein stiller Umlauf. Endliche Sammelersetzung als ein Undo-Schritt; lokale Auszeichnung des ersten Trefferzeichens; IDs und Metadaten bleiben erhalten. Rollenzeilen sind suchbar und aus Text-Ersetzen ausgenommen; UUID-spezifischer Zugang zur vorhandenen Umbenennung. Verborgene Treffer werden auf ausdrückliche Navigation sichtbar gemacht.

Werkzeuge → Fehler finden …: echte leere/weißraumgefüllte Absätze und separat abschaltbare gewöhnliche Mehrfachleerzeichen, direktes Korrigieren im nicht modalen Fenster, aktualisierte Befunde/Undo. Layout, weiche Umbrüche und schemaerforderlicher alleiniger Startabsatz werden nicht als Leerabsätze beanstandet. Nachgestellte Spielanweisungen sind zulässig; keine automatische Bereinigung oder US-Filmprüfung. Asynchrone, abbrechbare Prüfung mit wiederverwendeten unveränderten Absätzen. Kein Format-/Tempo-/Schriftwechsel, keine Übertragung.

**Status: vollständig geliefert und öffentlich nachgeprüft.** Programm `f099464cf263257d1c9eced20e99d0eb1dd802ea`, serieller Web-Lauf `50928512556` erfolgreich, öffentliche Abnahme `157268160851` erfolgreich. Vollständige Browsermatrix 979 bestanden; gebautes Werkzeugpaket 38/38; Offline, Update, PDF, Undo, Leistung, alle Zoomstufen und tatsächliche installierte öffentliche PWA bestanden. Die allgemeine Hilfe einschließlich ihrer neueren Größen-/Maximierungsfunktion ist erhalten und gemeinsam integriert. [Liefernachweis, Bedienung und Grenzen](RESULT_SUCHEN_ERSETZEN_FEHLER_FINDEN_WEB.md).

### Ausdrückliche Bedienkorrekturen während dieser Lieferung

Unter Ansicht direkt als erster Eintrag **Layout-Profil** mit CALVARIA Classic / KADAITCHA Compact, ohne zusätzliche Untermenüebene. Danach Formatfarben, Take-Nummern, Bohemian Typewriter lokal laden …, erste Trennlinie; übrige Gruppen erhalten. Eine leere Rollenzeile bleibt ohne Vorschlagsliste, bis ein passender Namensanfang eingegeben wird. Nur passende Rollen vorschlagen, beim Löschen des Anfangs wieder schließen; bestehende bewusste Übernahme und Rollenidentitäten erhalten. Dies ersetzt die ältere automatische Auswahl im leeren Rollenfeld. Umsetzung und Hilfe sind im selben Programm `f099464` vollständig qualifiziert, veröffentlicht und öffentlich nachgeprüft, einschließlich erster Offline-Nutzung beider Engines und tatsächlicher installierter PWA. [Liefernachweis](RESULT_SUCHEN_ERSETZEN_FEHLER_FINDEN_WEB.md).

### I34 – Ausgewählte Audiodateien für den ausführenden Codex bereitgestellt

Die bestätigten sechs A-Anschläge und der bearbeitete Rücklauf C liegen jetzt im Produktbranch unter `assets/audio/typewriter-approved/`. README.md enthält Quellen-/CC0-Nachweise und Bearbeitung, manifest.json die Dateiprüfsummen. Kein erneutes Beschaffen oder Nachfordern beim Anwender nötig. Diese Ressourcenbereitstellung ist noch keine Appintegration. Der nächste konkrete Auftrag umfasst I36-Folgekorrektur, I13-Drive-Schriftweg, CAST-Darstellung/Toolbar und I34 samt vollständiger Web/PWA-Lieferung.


## I13 / I18 / I29 / I34 / I36 · konkreter Auftrag: vier Verbesserungen

Der ausdrückliche Implementierungsauftrag ersetzt die vorherige reine Vormerkung für dieses Paket. Maßgeblich sind reine Blau-/Orange-Textmarker ohne Kontur/Balken, Cursor statt automatischer Fehlerauswahl und umlaufende Fehlernavigation; Bohemian einmalig lokal einrichten und bewusst privat über den bestehenden Drive-Bereich bereitstellen, auf weiteren verbundenen Geräten automatisch prüfen/cachen; normale `CAST:`-Zeile mit regulärem Zeilenabstand und projektbezogener Links-/Rechtsausrichtung; zusätzlichen Spielanweisungs-Toolbarbutton entfernen, Strg+Enter/Menu erhalten; bestätigte sechs A-Anschläge plus Rücklauf C mit gerätebezogenem Ein/Aus und gemeinsamer Lautstärke.

Ältere dunkle Fehlerkonturen, fehlender Fehlerumlauf und der zusätzliche Klammerbutton sind für dieses Paket ausdrücklich ersetzt. Endliche Textsuche/Sammelersatz bleiben unverändert. Keine private Fontverteilung im öffentlichen Programm und kein automatischer Upload vorhandener lokaler Schrift in ein anderes Konto. Der bestehende Fenster-/Szenenfokus-/Speicherstandard bleibt erhalten.

**Aktueller Stand: vollständig geliefert und öffentlich nachgeprüft.** Programm `1871ace265dc424c7bdb1528e32787d7b689af07`, serieller Web/PWA-Lauf `51173143560` erfolgreich einschließlich öffentlicher Abnahme `158109647580`. Alle 19 PR-Prüfungen, vollständige Matrix, Produktions-/öffentliche Featurefälle, tatsächliche PWA, Offline/Update/PDF und unveränderte Leistungsgrenzen bestanden. [Koordination](COORDINATION_FOUR_IMPROVEMENTS.md), [Liefernachweis und persönliche Testgrenzen](FOUR_IMPROVEMENTS.md).
### Ergänzung zum laufenden Viererpaket: Rechtsklick-Eigentümerschaft · I02 / I29

Zusätzlich ausdrücklich beauftragt: gelegentlich überlagertes Browser-Kontextmenü auf einem zweiten Rechner untersuchen und im selben Web/PWA-Lauf mitliefern. Tatsächlicher lokaler Befund: Ein erster vertrauenswürdiger Skriptrechtsklick war unterdrückt, der folgende Rechtsklick im am Body angehängten App-Menü dagegen nicht (`cancelable=true`, `defaultPrevented=false`). Eigene Menücontainer einschließlich Vorschlägen, Trennlinien und Untermenüs übernehmen dieses ursprüngliche Ereignis nun synchron. Skript, beide Ideenpool-Hosts, Skriptnotizen und deren neu aufgebaute Ansichten sind betroffen; normale Eingaben außerhalb der übernommenen Flächen behalten Browser-Standardbehandlung. Keine globale Rechtsklicksperre. Chromium/WebKit haben die vier neuen Fälle im Entwicklungs- und Produktionsstand bestanden; echte X11-Rechtsklicks in der installierten Chrome-PWA bestätigen die Menüübernahme und native Behandlung eines normalen Vergleichsfelds. Gemeinsam mit dem Viererpaket in Programm `1871ace265dc424c7bdb1528e32787d7b689af07` integriert, veröffentlicht und öffentlich in Chromium/WebKit sowie in der installierten Chrome-PWA qualifiziert; öffentlicher Prüfjob `158109647580` erfolgreich. Betriebssystem/Browser des zweiten Rechners sind nicht gesichert; die konkrete Lücke beweist nicht sämtliche dortigen Ursachen.
