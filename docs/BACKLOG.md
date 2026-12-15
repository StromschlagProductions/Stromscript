# STROMSCRIPT – Produktkatalog und Sammelliste

Stand der Rekonstruktion und Übernahme: **15.12.2026**.

## Verbindlicher Einstieg für die weitere Arbeit

Diese Datei ist die maßgebliche, versionierte Sammlung der erhaltenen Funktionsideen, Beobachtungen und offenen Entscheidungen. Sie gehört zum Repository und ist auch in einem lokalen Checkout vorhanden. [Issue #6](https://github.com/StromschlagProductions/Stromscript/issues/6) ist die zugehörige Eingangsstelle und verweist auf diesen Katalog.

**Vor einer neuen Aufgabe lesen:** diesen Katalog, `AGENTS.md`, den konkreten Auftrag und die für die Aufgabe relevanten Verhaltens-/Dateiformatverträge. Bei älteren Arbeitsbranches den aktuellen Katalog auf main nachlesen, ohne lokale Arbeit zurückzusetzen oder fremde Änderungen ungeprüft zu übernehmen.

**Sammeln ist keine Implementierungsfreigabe.** Die aktuelle ausdrückliche Anweisung des Anwenders bestimmt den Arbeitsumfang. Bestehende Wünsche bei Änderungen erhalten; Widersprüche oder nicht erfüllbare Anforderungen offen benennen. Vor einer Integration prüfen, ob eine Funktion vorhanden, nur vorbereitet, ungeprüft oder noch fehlend ist. Eine bestandene technische Prüfung ersetzt keine persönliche Abnahme.

## Pflege

- Neue bestätigte Wünsche und Beobachtungen mit stabiler Kennung hier ergänzen, sobald sie übernommen werden. Bestehende Kennungen nicht neu vergeben.
- Erledigungen mit Version, Commit oder Prüfnachweis kennzeichnen; Details und Quellen nicht stillschweigend entfernen.
- Bei Übergaben die relevanten Kennungen und offenen Entscheidungen nennen.
- Im Abschlussbericht angeben, welche Katalogpunkte berührt wurden und ob dieser Katalog aktualisiert wurde.
- Issue #6 als Eingang/Verweis erhalten. Es gibt keine zweite unabhängig gepflegte Vollfassung des Katalogs.
- Private Skripte oder Screenshots nicht ungefragt öffentlich übernehmen.
- Der Anwender muss sich weder eine Issue-Nummer merken noch den Katalog für jeden neuen Entwickler erneut kopieren.
- Bereits laufende Sitzungen sehen Änderungen nicht automatisch; dort muss der neue Stand einmal eingelesen werden.

Die Sammlung wurde aus dem verfügbaren Gesprächsverlauf, früheren Gesprächstreffern und den unten genannten Projektunterlagen rekonstruiert. Sie ist keine Zusicherung, dass sämtliche jemals geführten Gespräche vollständig zugänglich waren. Historische Dokumente und Berichte bleiben erhalten.

## Aktueller Rahmen

- Veröffentlichung 0.6.4 DEV: [Abschlussbericht](https://github.com/StromschlagProductions/Stromscript/blob/main/docs/ERGEBNIS_064.md). Persönliche Abnahme offen; automatisierte Prüfungen ersetzen sie nicht.
- Claude arbeitet laut Anwender am separat beauftragten Tauri-Prototyp mit Sonnet. Eigener Branch und getrenntes Arbeitsverzeichnis, Windows-Testpaket, Langskriptmessung, sichere lokale Dateien/Sicherungen, Druck-/PDF-Vergleich. Kein Merge oder Release aus diesem Auftrag. Noch keine Entscheidung zur Ablösung von Qt.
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
| B08 | Wechselnde Schriftschärfe (weich/scharf je nach Cursorposition, Klicks und Schreiben) und scheinbar verschobener Text, Web **und** Tauri; Abschnitt unten. | 15.12.2026: im Tauri-Prototyp reproduziert, Korrekturkandidat nur für Tauri (Lauf 49634121698), persönliche Prüfung offen. Am selben Abend auch in der öffentlichen Web-Anwendung nach Strg+F5 beobachtet; Web-Ursache und -Korrektur offen. |

Neue Beobachtungen fortlaufend ergänzen: kurze Beschreibung, Web/Desktop, Version, tatsächliches und gewünschtes Verhalten, gegebenenfalls Reproduktion. Bereits behobene Punkte mit Nachweis kennzeichnen statt stillschweigend entfernen.

## Erhaltene Funktionsideen

Diese Punkte bleiben erhalten; die Reihenfolge ist noch keine Freigabe zur Umsetzung.

| Kennung | Bereich | Erhaltenes Ziel |
| --- | --- | --- |
| I01 | Laufzeit / Live-Timeline | Gesamtdauer, aktuelle Szene und Zeitposition am Cursor; optionale Zielspielzeit. Dialogtempo, Pausen und parallele akustische Ereignisse berücksichtigen, anhand realer Produktionen kalibrieren. |
| I02 | Sprache | Deutsche Offline-Rechtschreibung, eigene/Projekt-/Serienwörterbücher, Synonyme und formatbewahrendes Suchen/Ersetzen. |
| I03 | GEORGE / STEVEN | Optionale lokale Stoff-/Figuren-/Kontinuitätshilfe und akustische Inszenierung; getrenntes Projektgedächtnis, Vorschläge erst nach bewusster Übernahme. Storyforge wiederverwenden, lokale Ollama-Anbindung. |
| I04 | Fassungen und Lektorat | Benannte, durchschaltbare Fassungen eines Projekts, struktureller Vergleich und Wiederherstellung einzelner Szenen/Takes, dezente eigene Notizen und Lektoratskommentare. Details in der Rekonstruktion unten. |
| I05 | Casting und Textausgabe | Vollständiger bearbeitbarer HörTalk-Casting-Aufruf aus Vorlage als BBCode/HTML/Text, einschließlich Cover, Projektangaben, Rollen und gewählten Probedialogen; Abschluss- und Sprecheranschreiben. Bestehende Bewerber-/Castingverwaltung erhalten und ausbauen. Details unten. |
| I06 | Sprecherunterlagen, Übersichten und Produktion | Vollständige Sprecher-PDFs mit Hervorhebung (gewünscht gelb), Sammelausgabe, mehrere Rollen je Sprecher, relevante Szenen mit Kontext, Nachaufnahme-Unterlagen; Rollen-/Besetzungs-/Szenenübersichten und Berichte mit Takes, Wörtern, Seiten und Sprechzeiten. Bereits implementierte Teile verbessern; Vorhandenes und Fehlendes vor Umsetzung abgleichen. |
| I07 | Whisper / Diktat | Optionales lokales deutsches Live-/Dialog-/Szenen-Diktat, Rollenwechsel per Zifferntasten, 0 für Handlung/Regie, direkte Formatierung, optionale Füllwort-/Versprecherbehandlung, keine ungefragte Umformulierung. Details unten. |
| I08 | Dramaturgie / Creative Room / Erzählmodelle | Save the Cat, Heldenreise, Drei-Akt-Struktur, Story Circle und eigene Mystery-Modelle als wählbare, optionale Hilfen. Orientierung inhaltlich und bei vorhandener Zeitbasis zeitlich; bereits geschriebenes und geplantes Material unterscheidbar. Keine verpflichtenden Karteikarten, Beats, Pop-ups oder manuellen Spannungswerte. Freies Schreiben bleibt Standard. |
| I09 | Sicherung und Austausch | Verständliche Wiederherstellung älterer Fassungen, optionale private Sicherung und verlässlicher Rückweg in andere Schreibprogramme; FDX-Export als zu prüfende Rückversicherung. |
| I10 | Seitenumbrüche | Saubere Gruppen aus Rolle, Spielanweisung und Dialog; optionale neue Seite bei Szenenbeginn. Aktuellen Funktionsstand vor Änderungen prüfen. |

| I11 | Dual Dialog | Zwei Sprecherblöcke wahlweise nebeneinander auf gleicher Ausgangshöhe oder wieder untereinander darstellen. Konkrete Anforderungen siehe unten. |
| I12 | Anbindung an das andere Produktionstool | Zusammenarbeit/Datenaustausch mit dem eigenen Produktionstool erhalten und konkretisieren; im bisherigen Kontext Control Room genannt. Welches Tool und welche aktuelle Schnittstelle maßgeblich sind, vor einem Entwicklungsauftrag bestätigen. Keine erfundene vorhandene Integration. |
| I13 | Layout und Titelblatt | CALVARIA Classic, KADAITCHA Compact und optionale Mischgestaltung; individuelle Schriften und Titelblätter mit frei angeordneten Grafiken, Logos und Textfeldern/Vorlagen. Vorhandene Funktionen erhalten und nach Bedarf verbessern. |

| I14 | Produktionsfortschritt und Musikplanung | Optional Fortschritt für Schnitt, Atmo, SFX, Musik und Mix; Score-/Musikplanung; Warnung bei Änderungen an bereits geschnittenen Takes. Aus früherer Gesprächsrecherche rekonstruiert, noch kein neuer Auftrag. |
| I15 | Typewriter- und Fokusmodus | Ablenkungsfreies Schreiben; optionaler Typewriter-Modus als erhaltenes Ziel. Nicht mit dem schon vorhandenen Fokusmodus gleichsetzen; genaue Typewriter-Ausgestaltung noch offen. |
| I16 | Fixierte Produktionsnummern | Nach Freigabe Take-Nummern fixieren können, statt durch spätere Einfügungen alle Produktionsreferenzen umzunummerieren. Historisch ausdrücklich als späteres Merkmal dokumentiert. |
| I17 | Intelligentes Einfügen und Austausch | Strukturiertes Kopieren/Einfügen, HTML-Auszeichnungen, Fountain und Hörspielzeilen; bewusste Alternative zum Einfügen im aktuellen Format; Quellen/Metadaten erhalten. Bereits vorhandene Wege erhalten, Interoperabilität mit Fremdprogrammen gesondert absichern. |
| I18 | Schreibnavigation und Register | Mehrere Dokumente mit eigenem Undo/Cursorzustand, Szenen verschieben und anspringen, vollständige Szenenüberschriften, getrennte UI-/Skriptgröße. Bereits vorhandene Funktionen bei einem Plattformwechsel nicht verlieren. |

## I11 – Dual Dialog: neue konkrete Anforderung vom 15.12.2026

**Anwendungsfall:** Zwei Figuren setzen gleichzeitig an, unterbrechen sich, hören auf und beginnen erneut. Die Überlagerung soll bereits im Skript lesbar werden, auch wenn Sprecher getrennt aufnehmen.

- Zwei zusammengehörige Rollen-/Spielanweisungs-/Dialogblöcke stehen nebeneinander und beginnen auf derselben Höhe.
- Einfacher, gut erreichbarer Befehl zum Einschalten und zum Zurückstellen auf die Darstellung untereinander. Die genaue Position im Menü oder in der Werkzeugleiste später abstimmen.
- Text, Rollen, Sprechzusätze und Spielanweisungen bleiben bei der Umschaltung erhalten. Keine Umwandlung in eine Grafik.
- Der beschriebene mehrfache Wechsel/erneute gleichzeitige Einsatz muss darstellbar sein; eine bloß einmalige Gegenüberstellung zweier Namen reicht nicht.
- Die beabsichtigte Gleichzeitigkeit und ihre Bedeutung für die Laufzeitschätzung berücksichtigen; eine bloße Änderung der Ansicht darf die geschätzte inhaltliche Dauer nicht ändern. Genaue Überlagerungsregel später spezifizieren.
- Bei späterer Umsetzung Bearbeitung, Undo/Redo, Seitengrenzen, Speichern/Wiederöffnen, PDF und Sprecherunterlagen mitprüfen. Erhalt vorhandener Dual-Dialog-Informationen beim Import sowie Darstellung in Austauschformaten prüfen; aktueller Implementierungsstand nicht untersucht.
- Status: **gesammelt, noch nicht zur Implementierung beauftragt.**

## B07 – Web-Kontextmenü: Untermenüs abgeschnitten, Scrollbalken statt Überlagerung

Am 15.12.2026 durch Anwender mit Screenshot konkretisiert: Rechtsklick im Web-Editor öffnet das Kontextmenü. Beim Öffnen eines Untermenüs (unter anderem Fountain-/Format-Einträge; Beschriftungen im Screenshot teilweise verdeckt) wird dieses abgeschnitten. Horizontale und vertikale Scrollbalken erscheinen im Menübereich. Das Untermenü soll außerhalb der Fläche des Elternmenüs über dem Editor sichtbar und bedienbar sein.

- Reproduktion: Web-Editor → Rechtsklick im Skript → Eintrag mit Untermenü öffnen.
- Erwartung: Vollständiges Untermenü als darüberliegende Menüfläche; nahe Bildschirmrändern nach links/oben ausweichen. Kein horizontales Scrollen zum Erreichen eines Untermenüs.
- Bei tatsächlich zu langen Listen darf die jeweilige Liste vertikal scrollen, ohne ihre Untermenüs abzuschneiden.
- Mausweg zwischen Eltern- und Untermenü muss funktionieren; Außenklick, Auswahl und Escape müssen zuverlässig schließen. Tastaturbedienung mitprüfen.
- Derselbe sichtbare Fehlertyp wurde zuvor beim Datei-/Import-Menü gemeldet. Ob dieselbe technische Ursache vorliegt, ist noch nicht durch Codeprüfung festgestellt.
- Bei späterer Korrektur Datei-Menüs **und Rechtsklick-Kontextmenüs** sowie deren Untermenüs im Editor und an Bildschirmrändern gemeinsam prüfen. Prüfen, ob eine gemeinsame Menüimplementierung die getrennten Fehlerstellen vermeiden kann.
- Ein Tauri-Fenster übernimmt den Web-Editor; das Verpacken allein behebt diesen Web-Fehler nicht.
- Screenshot liegt im privaten Chat vor; nicht öffentlich in dieses Issue hochgeladen.
- Status: **gesammelt und konkretisiert, noch keine Implementierung beauftragt.**

## B08 – Wechselnde Schriftschärfe und scheinbare Textverschiebung (Web und Tauri)

Von Anwender am 15.12.2026 beobachtet, zuerst im Tauri-Prototyp, nach Strg+F5 auch in der öffentlichen Web-Anwendung. Die frühere Entwarnung („Browser stabil, nur Tauri betroffen“, „Schrift unverändert lassen“) ist **überholt**.

- Beobachtung: Beim Schreiben und Cursorwechsel werden einzelne Wörter („erklärt“), Rollennamen (LOTTE) und die Besetzungszeile abwechselnd weich und scharf; im Web zusätzlich scheint sich Text zu verschieben. Besonders deutlich in einem neuen „Unbenannt“-Dokument mit kurzem eingefügtem Text; im importierten langen CALVARIA-Skript zunächst scharf.
- Messung Tauri (WebView2, echte App, synthetischer Text, 100 % und 125 % Bildschirmskalierung, neu angelegt und importiert; Lauf 49632631491): `will-change: transform` auf `#paper` (Geschwindigkeitskorrektur 0.6.3) schaltet die ClearType-Glättung der skalierten Fläche ab. Nicht berührte Absätze sind grau geglättet; Absätze, in denen der Cursor war, werden neu gezeichnet und zeigen ClearType. Ohne die Ebene ist die Glättung überall gleich; die Eingabegrenzen blieben in WebView2 bei 224 Seiten eingehalten. Ersatzebenen (`translateZ(0)`, `backface-visibility`, `will-change: opacity`) lösten es nicht oder verfehlten die Grenzen. CSS `zoom` ist wegen abweichender Seitenübergänge ausgeschlossen (PERFORMANCE_063).
- Tauri-Korrekturkandidat: `will-change` nur unter `body.native-shell` zurückgenommen (Commit 48d058d, PR #7). Persönliche Prüfung offen. Fenster mit 150 % Skalierung wurden nicht gemessen.
- Web: **Ursache nicht bestätigt.** Dieselbe Ebene (`will-change: transform` plus `transform: scale`) ist die erste Prüfspur, ebenso Rasterung, Compositing, Pixelpositionen und aktive Absätze. Die Tauri-Korrektur wird nicht ungeprüft auf den Browser übertragen: dort wurde die Ebene für die Tippgeschwindigkeit eingeführt. Zu prüfen: gleicher Kurztext und gleiche Cursoraktionen mit und ohne Ebene, Schärfe, Positionsstabilität und Schreiblatenz am langen Dokument gemeinsam, in Edge/Chrome unter Windows.
- Messstand Web (15.12.2026, Edge unter Windows direkt gestartet, 100 % und 125 %, Läufe 49641780233 und 49643456599): Schärfe und Textposition in allen Zuständen (Klicks, Pfeiltasten, Neuladen) pixelgleich, kein Verschieben, kein Wechsel weich/scharf. **Der Fehler ist dort nicht reproduziert**; mögliche Ursache in der Umgebung des Anwenders (Grafikbeschleunigung, Skalierung 150 %, Browser), nicht ermittelt. Ohne die Ebene verfehlt der Browser die Eingabegrenzen deutlich (längstes Zeichen 358 bis 393 ms bei 1280 × 720 und 1920 × 1080, Grenze 200 ms); mit Ebene 40 bis 57 ms. Deckende Fläche ohne Schatten und `translateZ(0)` ändern die Glättung in Tauri nicht. Die Tauri-Korrektur (ohne Ebene) hält die Grenzen auch im 1920 × 1080-Fenster (längstes Zeichen 85 ms, Lauf 49645254435). Eine Web-Korrektur ist **nicht** bereitgestellt: ohne Reproduktion nicht prüfbar. Nächster Schritt (nicht beauftragt): Umschalter für die Ebene in der Web-Vorschau, damit der Anwender in seinem Browser vergleicht, plus Angabe von Browser, Version, Skalierung und Grafikkarte.
- Erstaktivierung gegen erneutes Zeichnen (Tauri/WebView2 mit Ebene, Lauf 49648854074, 100 %): Absätze 2 und 4 starten grau-weich und werden nach dem ersten Klick ClearType-scharf, die Absätze 1, 3, 5 und 6 bleiben in allen Zuständen grau. Erzwungenes Neuzeichnen vor der ersten Aufnahme (gleicher Inhalt per `setContent`, kurzes Umschalten von `will-change` oder `opacity`) zeigt die Absätze 2 und 4 sofort scharf, ändert aber an den übrigen nichts. Damit ist die Anfangszustand-Spur (grau bis zum Neuzeichnen, danach stabil) bestätigt, die Vermutung „Tabwechsel macht alles scharf“ aber nur teilweise: Mit Ebene bleibt die Glättung ungleich, ein kleines Neuzeichnen allein ist keine Korrektur. Ohne Ebene sind alle Absätze von Anfang an gleich scharf (nur Tauri).
- Erwartung: durchgehend scharfe und stabile Schrift bei 150 %, auch beim Klicken und Schreiben, bei weiterhin flüssiger Eingabe (B04).
- Status: **offen für Web und Tauri; keine ungeprüfte Veröffentlichung.**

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
- Berichte: Gesamtskript, Rollen-/Sprecherskripte, Takelisten, Rollen-/Sprecher-/Besetzungs-/Szenenübersichten, Besetzungsmatrix, Schauplätze, Credits, Dialogübersicht, SFX-/Geräusch-, Atmo-, Musik- und zusammenfassender Sounddesignbericht.
- Kennzahlen je Rolle: Takes, Wörter, beteiligte Szenen und geschätzte Sprechdauer.
- CSV, Zwischenablage und PDF erhalten; XLSX und spezialisierte mehrspaltige PDF-Berichte sind historisch als offene Erweiterungen benannt.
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

### I07 – Lokales Diktieren

Rekonstruierte Nutzerwünsche und AUFTRAG_02:

- Lokales deutsches Live-, Dialog- oder Szenendiktat, vorzugsweise Whisper/whisper.cpp.
- Direkt in das geöffnete Skript diktieren und passend formatieren.
- Rollen aus der aktuellen Szene automatisch verfügbar machen, keine erneute Rollenanlage.
- Rollenwechsel per Zifferntasten; **0 für Handlung/Regie**.
- Füllwort-/Versprecherbehandlung als Option, keine eigenmächtige Umformulierung.
- Freiwilliger Modus, normale Tastatureingabe darf nicht beeinträchtigt werden.
- Schlanke Web-Nutzung unterwegs mit demselben Dokument war ebenfalls gewünscht; lokale KI/Diktat sind dadurch keine Pflichtfunktionen des Browsers.

### I01 – Laufzeit und Live-Timeline

Aus AUFTRAG_02 und Masterplan:

- Reine Sprechzeit, Gesamtspielzeit, einzelne Szenen und tatsächliche Position am Cursor getrennt schätzen.
- Optionale Zielspielzeit und Fortschritt; ausführlichere Szenenübersicht separat, normale Anzeige dezent.
- Keine Seiten-Minuten-Pauschale. Wörter/Silben, Satzzeichen, Pausen, Sprecher-/Szenenwechsel, Tempo und inszenatorische Merkmale untersuchen.
- Atmo/SFX/Musik und Dual Dialog können parallel laufen; keine blinde Addition.
- Offline, ohne KI und ohne Pflicht-Zeitmarkierungen oder Szenenbewertungen.
- Individuelle Kalibrierung anhand fertiger Produktionen; Gesamt-, Szenen- und kumulierte Zwischenzeiten vergleichen.
- Unsicherheit, absolute/prozentuale Fehler und unterschiedliche Inszenierungsstile ausweisen. Niedriger einstelliger Prozentfehler ist Forschungsziel, keine zugesicherte Genauigkeit.

### I09 / I13 / I15–I18 – Weitere erhaltene Ziele und Bestandsschutz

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
- Qt-Ablösung erst nach praktisch überzeugendem Prototyp entscheiden.
- Nächste Funktionsintegration erst anschließend gezielt auswählen.
- Begriffe in der historischen Roadmap, etwa KOKOPELLI, sind hier keine neu bestätigten Anforderungen.
