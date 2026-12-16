# STROMSCRIPT – Produktkatalog und Sammelliste

Stand: **15.12.2026**, auf Veröffentlichungsstand **0.6.4 DEV / 80c3bfb** abgeglichen. Der Abgleich betrifft Anforderungen und dokumentierte Statusangaben; er ist keine erneute vollständige Code- oder persönliche Funktionsabnahme.

## Verbindlicher Einstieg für die weitere Arbeit

Diese Datei ist die maßgebliche, versionierte Sammlung der erhaltenen Funktionsideen, Beobachtungen und offenen Entscheidungen. Sie gehört zum Repository und ist auch in einem lokalen Checkout vorhanden. [Issue #6](https://github.com/StromschlagProductions/Stromscript/issues/6) ist die zugehörige Eingangsstelle und verweist auf diesen Katalog.

**Vor einer neuen Aufgabe lesen:** diesen Katalog, `AGENTS.md`, den konkreten Auftrag und die für die Aufgabe relevanten Verhaltens-/Dateiformatverträge. Bei älteren Arbeitsbranches den aktuellen Katalog auf main nachlesen, ohne lokale Arbeit zurückzusetzen oder fremde Änderungen ungeprüft zu übernehmen.

**Sammeln ist keine Implementierungsfreigabe.** Die aktuelle ausdrückliche Anweisung des Anwenders bestimmt den Arbeitsumfang. Bestehende Wünsche bei Änderungen erhalten; Widersprüche oder nicht erfüllbare Anforderungen offen benennen. Vor einer Integration prüfen, ob eine Funktion vorhanden, nur vorbereitet, ungeprüft oder noch fehlend ist. Eine bestandene technische Prüfung ersetzt keine persönliche Abnahme.

## Pflege

- Neue bestätigte Wünsche und Beobachtungen mit stabiler Kennung hier ergänzen, sobald sie übernommen werden. Bestehende Kennungen nicht neu vergeben.
- Erledigungen mit Version, Commit oder Prüfnachweis kennzeichnen; Details und Quellen nicht stillschweigend entfernen.
- Bei Übergaben die relevanten Kennungen und offenen Entscheidungen nennen.
- Dieser begleitende Planungs-/Abnahmechat pflegt Anforderungen und formuliert Aufträge. Programmänderungen führt der ausdrücklich beauftragte Entwickler aus. Keine eigene parallele Implementierung aus einer hier geäußerten Dringlichkeit ableiten; bei einer ausdrücklich gewünschten Änderung dieser Zuständigkeit neu abstimmen.
- Im Abschlussbericht angeben, welche Katalogpunkte berührt wurden und ob dieser Katalog aktualisiert wurde.
- Issue #6 als Eingang/Verweis erhalten. Es gibt keine zweite unabhängig gepflegte Vollfassung des Katalogs.
- Private Skripte oder Screenshots nicht ungefragt öffentlich übernehmen.
- Der Anwender muss sich weder eine Issue-Nummer merken noch den Katalog für jeden neuen Entwickler erneut kopieren.
- Bereits laufende Sitzungen sehen Änderungen nicht automatisch; dort muss der neue Stand einmal eingelesen werden.

Die Sammlung wurde aus dem verfügbaren Gesprächsverlauf, früheren Gesprächstreffern und den unten genannten Projektunterlagen rekonstruiert. Sie ist keine Zusicherung, dass sämtliche jemals geführten Gespräche vollständig zugänglich waren. Historische Dokumente und Berichte bleiben erhalten.

## Welche Vorgaben gelten heute?

1. Aktuelle ausdrückliche Anwenderentscheidungen haben Vorrang. Danach gelten die aktuellen Verhaltens-/Dateiformatverträge und die belegten Änderungen der neuesten Version.
2. Historische Aufträge und Berichte dienen als Quellen. Ihre alten Zeitpläne, Versionsfreigaben, Formulierungen und technischen Lösungsversuche sind **keine erneut auszuführenden Aufträge**.
3. Der Eintrag „vorhanden“ beschreibt einen dokumentierten Funktionsstand, keine Zusicherung der Fehlerfreiheit. Offene Abnahme und gemeldete Fehler bleiben separat sichtbar.
4. Eine vorbereitete Branch-Implementierung ist weder in die Anwendung integriert noch automatisch persönlich abgenommen.
5. Als Vorschlag oder Prüfidee gekennzeichnete Ausgestaltungen sind keine bestätigten Produktentscheidungen.

### Ersetzte Vorgaben – nicht wieder einführen

| Thema | Aktuell maßgeblich | Überholter Stand |
| --- | --- | --- |
| Skriptzoom | Dropdown 50/75/100/125/150/200 %, Standard 150 %, pro Gerät; UI-Skalierung getrennt. | Freies Skript-Prozentfeld, Plus/Minus, Spin-Pfeile und beliebige Zwischenwerte. |
| Szenenbesetzung | Optional, linksbündig, blau, ohne Rahmen unter dem Szenenkopf. | Rechtsbündige Besetzung, verkleinerte Schrift oder gerahmter „Besetzungskasten“. |
| KADAITCHA-Schrift | Courier Prime funktioniert ohne Zusatzinstallation; Bohemian Typewriter ist freiwillig lokal nutzbar. | Profil ohne Bohemian Typewriter zum Schreiben/PDF sperren. |
| Szenenbeginn | Projektweite neue Seite optional, zunächst aus; zusätzliche Einstellung je Szene. | Jede neue KADAITCHA-Szene zwingend auf einer neuen Seite. |
| Takes | Nicht leere Rolle erhält sofort eine abgeleitete Take-Nummer; weitere zugehörige Dialogabsätze erzeugen keinen zusätzlichen Take. | Erst nach vorhandenem Dialog eine Take-Nummer vergeben. |
| Speichern | Direktes Speichern am gewählten Hauptziel; Drive bevorzugt, lokale Alternative; Öffnen und letzte Projekte mit Ziel. | Erst in einem Verwaltungsdialog „nach Drive übernehmen“ müssen. |
| Sichtbare Drive-Ablage | Lesbare aktuelle Projektdateien im gewählten Projekte-Ordner, interne Identitäten nicht im Dateinamen; ältere Fassungen getrennt zugänglich. | UUID-Projektordner und kryptische Pflicht-Unterordner als normaler Arbeitsablauf. |
| Rendering und Geschwindigkeit | Aktuelle, gemessene Lösung und gemeinsame unveränderte Leistungsgrenzen erhalten. | Verworfenes Rendering allein aufgrund alter Architekturtexte wiederherstellen. |
| Architektur | Entwicklungsrichtung bestätigt: gemeinsamer Web-Editor für Browser und Tauri; PR #7 noch zu integrieren, Qt bleibt Rückfallversion. | Parallel neue Produktfunktionen in zwei unabhängigen Editoren entwickeln oder Tauri schon als vollständig fertig ausgelieferten Ersatz behandeln. |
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
| B07 | Web-Rechtsklickmenü schneidet Untermenüs ab und zeigt Scrollbalken. | I21-Testzweig: gemeinsame Top-Layer-Untermenüs und Tastaturpfade implementiert; Chromium/WebKit geprüft, persönliche Abnahme offen. |
| B08 | Wechselnde Schriftschärfe (weich/scharf je nach Cursorposition, Klicks und Schreiben) und scheinbar verschobener Text, Web **und** Tauri; Abschnitt unten. | 15.12.2026: im Tauri-Prototyp reproduziert, Korrekturkandidat nur für Tauri (Lauf 49634121698), persönliche Prüfung offen. Am selben Abend auch in der öffentlichen Web-Anwendung nach Strg+F5 beobachtet; Web-Ursache und -Korrektur offen. |
| B09 | Beim Wechsel zwischen Dokumentreitern wird das weiße Papier kurz grau und danach wieder weiß. | I21-Testzweig: nachgewiesene generationsübergreifende Papier-/Rahmeninkonsistenz strukturell beseitigt; kalte Erstaktivierung und warme Rückkehr getrennt geprüft. Persönliche Sichtabnahme und Zusammenhang mit B08 offen. |
| B10 | Alle Dokumente schließen können; kein automatisch erzwungenes „Unbenannt“-Skript. | I21-Testzweig: echter leerer Zustand einschließlich Neustart, Neu/Öffnen und Schließschutz implementiert; Browsergesamtprüfung sowie wiederholtes Schließen aller großen Projekte in echter Windows-App bestanden. Persönliche Abnahme offen. |
| B11 | Ansichtswechsel zwischen Seiten und fortlaufender Darstellung mit konstanter Schaltflächenbreite. | I21-Testzweig: festes Icon, Tooltip und zugänglicher Zustand implementiert; Nachbargeometrie bei UI 100/150/200 % geprüft, persönliche Abnahme offen. |
| B12 | Spielanweisung mitten in einem laufenden Dialog schnell einfügen und beim selben Sprecher weiterschreiben. | I21-Testzweig: Strg/Cmd+Enter mit erhaltenem Resttext, Take und Undo implementiert; beide Profile geprüft, persönliche Abnahme offen. |
| B13 | Letzte Projekte direkt als senkrechtes Untermenü unter Datei statt zentralem Auswahldialog. | Folge-Teststand 5f4550f: umgesetzt, Chromium/WebKit und echte Windows-App geprüft; persönliche Abnahme offen. Siehe UI_COMPARISON.md. |
| B14 | Tab im leeren Dialog nach einer Rolle führt zur Sprechanweisung; nach geschriebenem Dialog bleibt Tab → SFX. | Bestätigter Bedienwunsch vom 16.12.2026; Umsetzung offen. |
| B15 | Ein gemeinsames Projekt zu Hause/Arbeit: normales Speichern mit lokaler Sicherung und automatischem Drive-Abgleich. | Manuelle Umwandlung/Übernahme/Upload als Normalablauf abgelehnt; gemeinsame Projektöffnung und kompakte Liste, Umsetzung offen. |
| B16 | Exportname aus Projektname; im gewählten Ordner ausschließlich bewusst gespeicherte Projekt-/Exportdateien. | Keine zusätzlichen sichtbaren oder versteckten Begleitdateien oder automatischen Sicherungsordner; sicherer Bestandsschutz intern, Korrektur offen. |
| B17 | Schriftbild soll Fade In bei identischem Font entsprechen; keine künstliche Verdickung. | 12 pt und Courier Prime Regular 3.018/400 bestätigt; Laufzeit-Font-/Rastervergleich und gestalterische Abnahme offen. |

Neue Beobachtungen fortlaufend ergänzen: kurze Beschreibung, Web/Desktop, Version, tatsächliches und gewünschtes Verhalten, gegebenenfalls Reproduktion. Bereits behobene Punkte mit Nachweis kennzeichnen statt stillschweigend entfernen.

## Erhaltene Funktionsideen

Diese Punkte bleiben erhalten; die Reihenfolge ist noch keine Freigabe zur Umsetzung. Der Status beruht auf den genannten Berichten und bisherigen Übergaben. Bei teilweise vorhandenen Bereichen sind Erweiterungswünsche von der bestehenden Funktion zu unterscheiden.

| Kennung | Bereich | Erhaltenes Ziel | Status beim Abgleich |
| --- | --- | --- | --- |
| I01 | Laufzeit / Live-Timeline | Gesamtdauer, aktuelle Szene und Zeitposition am Cursor; optionale Zielspielzeit. Dialogtempo, Pausen und parallele akustische Ereignisse berücksichtigen, anhand realer Produktionen kalibrieren. | Unveränderter Kern/Adapter aus 97578b9 im I21-Testzweig integriert; optionale Anzeige mit revisionsgebundenem Worker. Kalibrierung, weitere Produktwünsche und Markus-Qualitätsvergleich offen. |
| I02 | Sprache | Deutsche Offline-Rechtschreibung, eigene/Projekt-/Serienwörterbücher, Synonyme und formatbewahrendes Suchen/Ersetzen. | Vorbereitet auf separatem Branch; Integration offen. |
| I03 | GEORGE / STEVEN | Optionale lokale Stoff-/Figuren-/Kontinuitätshilfe und akustische Inszenierung; getrenntes Projektgedächtnis, Vorschläge erst nach bewusster Übernahme. Storyforge wiederverwenden, lokale Ollama-Anbindung. | Separates Modul vorbereitet; Editorintegration und echte kreative Abnahme offen. |
| I04 | Fassungen und Lektorat | Benannte, durchschaltbare Fassungen eines Projekts, struktureller Vergleich und Wiederherstellung einzelner Szenen/Takes, dezente eigene Notizen und Lektoratskommentare. Details in der Rekonstruktion unten. | Separates Modul vorbereitet; Integration und gewünschter Gesamtworkflow offen. |
| I05 | Casting und Textausgabe | Vollständiger bearbeitbarer HörTalk-Casting-Aufruf aus Vorlage als BBCode/HTML/Text, einschließlich Cover, Projektangaben, Rollen und gewählten Probedialogen; Abschluss- und Sprecheranschreiben. Bestehende Bewerber-/Castingverwaltung erhalten und ausbauen. Details unten. | Castingverwaltung vorhanden; Aufruf-/Anschreibengenerator weiterhin offen. |
| I06 | Sprecherunterlagen, Übersichten und Produktion | Vollständige Sprecher-PDFs mit Hervorhebung (gewünscht gelb), Sammelausgabe, mehrere Rollen je Sprecher, relevante Szenen mit Kontext, Nachaufnahme-Unterlagen; Rollen-/Besetzungs-/Szenenübersichten und Berichte mit Takes, Wörtern, Seiten und Sprechzeiten. Bereits implementierte Teile verbessern; Vorhandenes und Fehlendes vor Umsetzung abgleichen. | Berichte/Verwaltung teilweise vorhanden; weitergehende PDF-/SOLO-/Batch-Wünsche abgleichen. |
| I07 | Whisper / Diktat | Optionales lokales deutsches Live-/Dialog-/Szenen-Diktat, Rollenwechsel per Zifferntasten, 0 für Handlung/Regie, direkte Formatierung, optionale Füllwort-/Versprecherbehandlung, keine ungefragte Umformulierung. Details unten. | Erhaltener Wunsch; keine fertige Integration nachgewiesen. |
| I08 | Dramaturgie / Creative Room / Erzählmodelle | Save the Cat, Heldenreise, Drei-Akt-Struktur, Story Circle und eigene Mystery-Modelle als wählbare, optionale Hilfen. Orientierung inhaltlich und bei vorhandener Zeitbasis zeitlich; bereits geschriebenes und geplantes Material unterscheidbar. Keine verpflichtenden Karteikarten, Beats, Pop-ups oder manuellen Spannungswerte. Freies Schreiben bleibt Standard. | Erhaltener Wunsch; Teilideen im separaten Kreativmodul, kein vollständiger Editorworkflow nachgewiesen. |
| I09 | Sicherung und Austausch | Verständliche Wiederherstellung älterer Fassungen, optionale private Sicherung und verlässlicher Rückweg in andere Schreibprogramme; FDX-Export als Prüfidee aus Claudes Audit, noch keine bestätigte Produktentscheidung. | Drive/Export/Wiederherstellung vorhanden; zusätzliche Sicherungs-/Austauschwünsche getrennt offen. |
| I10 | Seitenumbrüche | Saubere Gruppen aus Rolle, Spielanweisung und Dialog; optionale neue Seite bei Szenenbeginn. Aktuellen Funktionsstand vor Änderungen prüfen. | Grundregeln und Szenenoptionen seit 0.6 dokumentiert; erhalten und persönlich prüfen. |
| I11 | Dual Dialog | Zwei Sprecherblöcke wahlweise nebeneinander auf gleicher Ausgangshöhe oder wieder untereinander darstellen. Konkrete Anforderungen siehe unten. | Neu gesammelt; Umsetzung nicht beauftragt. |
| I12 | Anbindung an das andere Produktionstool | Zusammenarbeit/Datenaustausch mit dem eigenen Produktionstool erhalten und konkretisieren; im bisherigen Kontext Control Room genannt. Welches Tool und welche aktuelle Schnittstelle maßgeblich sind, vor einem Entwicklungsauftrag bestätigen. Keine erfundene vorhandene Integration. | Erhaltenes Integrationsziel; Schnittstelle und tatsächliche Abnahme offen. |
| I13 | Layout und Titelblatt | CALVARIA Classic, KADAITCHA Compact und optionale Mischgestaltung; individuelle Schriften und Titelblätter mit frei angeordneten Grafiken, Logos und Textfeldern/Vorlagen. Vorhandene Funktionen erhalten und nach Bedarf verbessern. | Profile und Titelblattgestaltung vorhanden; Erweiterungen/Hybrid gesondert prüfen. |
| I14 | Produktionsfortschritt und Musikplanung | Optional Fortschritt für Schnitt, Atmo, SFX, Musik und Mix; Score-/Musikplanung; Warnung bei Änderungen an bereits geschnittenen Takes. Aus früherer Gesprächsrecherche rekonstruiert, noch kein neuer Auftrag. | Erhaltener Wunsch; keine fertige Integration nachgewiesen. |
| I15 | Typewriter- und Fokusmodus | Ablenkungsfreies Schreiben; optionaler Typewriter-Modus als erhaltenes Ziel. Nicht mit dem schon vorhandenen Fokusmodus gleichsetzen; genaue Typewriter-Ausgestaltung noch offen. | Fokusmodus vorhanden; Typewriter-Ausgestaltung offen. |
| I16 | Fixierte Produktionsnummern | Nach Freigabe Take-Nummern fixieren können, statt durch spätere Einfügungen alle Produktionsreferenzen umzunummerieren. Historisch ausdrücklich als späteres Merkmal dokumentiert. | Erhaltener Wunsch; keine vorhandene Nummernsperre nachgewiesen. |
| I17 | Intelligentes Einfügen und Austausch | Strukturiertes Kopieren/Einfügen, HTML-Auszeichnungen, Fountain und Hörspielzeilen; bewusste Alternative zum Einfügen im aktuellen Format; Quellen/Metadaten erhalten. Bereits vorhandene Wege erhalten, Interoperabilität mit Fremdprogrammen gesondert absichern. | Grundfunktionen vorhanden; Fountain-Korrektur PR #2 noch offen. |
| I18 | Schreibnavigation und Register | Mehrere Dokumente mit eigenem Undo/Cursorzustand, Szenen verschieben und anspringen, vollständige Szenenüberschriften, getrennte UI-/Skriptgröße. Bereits vorhandene Funktionen bei einem Plattformwechsel nicht verlieren. | Vorhandener Bestand, bei Wechsel erhalten. |
| I19 | Einklappbare linke Werkstattleiste | Projektname, Bereiche und kompakte Übersichten; vorhandene Verwaltung und Ausgaben direkt erreichbar, Szenen rechts erhalten. | Testfassung d660602 auf PR #10, Folge-PR #11: benutzbar; Webprüfungen erfolgreich. Windows-P95 bei 125/200 % 126/128 ms > 120 ms, Leistungsabnahme offen. Castingtextgenerator fehlt. Siehe WORKSHOP_RESULT.md. |
| I20 | Projekttitel und optionales Cover | Projektnamen und optional wählbares Titel-/Coverbild im Kopf der linken Leiste anzeigen. | Neu gesammelt; genaue Gestaltung offen. |
| I21 | Grundlegende Architekturprüfung und Konsolidierung | Gesamten Schreib-/Darstellungs-/Analyse-/Speicherweg nachvollziehbar durchleuchten; strukturelle Mängel gezielt neu aufbauen. | Prüfung PR #8, zusammenhängende Testumsetzung PR #9. Gesamturteil, Nachweise und ausdrückliche offene Abnahmen in ARCHITECTURE_RESULT.md; keine Produktfreigabe. |
| I22 | Gemeinsames dunkles Gehäuse | Leicht plastische Web-/Tauri-Oberfläche, neutralgraue Auswahl, sichtbare sparsame Grünakzente und weiße Originalmarke; weißes Papier und Skriptfarben erhalten. | Teststand 5f4550f, vollständige Web-/Windows-/PDF-Prüfungen erfolgreich; persönliche Gestaltungssicht offen. Folge-PR #10, siehe UI_COMPARISON.md. |

## I19 – Einklappbare linke Leiste: schneller Zugang zur Produktion

Neue Anwenderidee vom 15.12.2026 nach Vergleich anderer Skriptoberflächen:

- Links eine vollständig ein-/ausklappbare Leiste als geordneter Zugang zu Rollen, Casting/Bewerbern, bereits vergebenen Rollen, Sprecherkoordination, Casting-Textgenerator sowie Berichten/Sprecherunterlagen.
- Rechts die bestehende Szenenübersicht erhalten. Kein Storyboard oder sonstige nicht gewünschte Zusatzbereiche.
- Direkte verständliche Beschriftungen statt ausschließlich verschachtelter Textmenüs oder einer überfüllten Symbolleiste.
- Bei Nichtgebrauch soll die linke Leiste vollständig verschwinden und Platz zum Schreiben freigeben. Ein gut erreichbarer Pfeil/Schalter zum Wiederöffnen bleibt sichtbar. Bereiche bedienen, ohne das Skript ständig durch große Verwaltungsdialoge zu verdecken.
- Vom Anwender am 15.12. anhand zweier Celtx-Screenshots präzisiert: oben links der tatsächliche Projekt-/Skripttitel, darunter die geordneten Arbeitsbereiche. „Sirius“ auf den Referenzen ist ein Beispiel-Projekttitel, keine Funktionsbezeichnung. Die Screenshots liegen im privaten Chat; kein öffentlicher Upload erfolgt.
- Bestehende Daten und Verwaltungsfunktionen weiterverwenden. Vor einer Umsetzung entscheiden, welche Details sinnvoll in die Seitenleiste passen und welche einen eigenen Arbeitsbereich benötigen.
- „Werkstatt“ ist eine vorläufige Bezeichnung des Bedienentwurfs, keine festgelegte Produktbenennung.
- Gewünschter Arbeitsablauf für solche Gestaltungsentscheidungen: zunächst rasch einen separaten anklickbaren Entwurf zeigen, Rückmeldung einarbeiten, anschließend erst den tatsächlichen Editorumbau und dessen vollständige Absicherung beauftragen.
- Status: Erste echte Integration im ausdrücklich beauftragten Folgebranch `feature/workshop-sidebar` auf PR #10. Fünf Bereiche, kompakte aktive Projektübersichten, vorhandene Verwaltung und Berichte angebunden; Castingtextgenerator ausdrücklich noch nicht vorhanden. Projektname enthalten, optionales I20-Cover später. Gerätebezogener Klappzustand, kleine Fenster als reversible Überlagerung. Nachweise und Grenzen in WORKSHOP_RESULT.md; persönliche Abnahme offen.

## I20 – Projekttitel und optionales Titelbild

Neue Idee vom 15.12.2026 im Zusammenhang mit I19:

- Im Kopf der linken Leiste den aktuellen Projekt-/Skriptnamen anzeigen.
- Optional ein vom Anwender gewähltes Titel-/Coverbild daneben oder darüber vorsehen. Kein Pflichtbild und kein Einrichtungsdialog als Voraussetzung zum Schreiben.
- Beziehung zu bereits vorhandenen Titelblattbildern bei Umsetzung klären; das Seiten-/Drucklayout nicht allein durch die Auswahl eines Navigationsbildes ändern.
- Status: gesammelt, keine Implementierung beauftragt.

## Übergabe zwischen Planung und laufender Implementierung

Die hier festgehaltenen Entscheidungen stammen aus der Produktplanung und persönlichen Abnahme. Ein anderer laufender Chat erhält neue Nachrichten oder Repository-Änderungen nicht automatisch.

- Der abgeschlossene Tauri-Prototyp-Auftrag erprobte den vorhandenen Web-Editor als Windows-Hülle. Die positive Sichtprüfung führt jetzt zur bestätigten gemeinsamen Entwicklungsrichtung. I19/I20 und weitere Bedienungsänderungen brauchen weiterhin einen konkreten Folgeauftrag.
- Vor der nächsten Bedienungs-/Funktionsentwicklung die relevanten Katalogpunkte aus dem aktuellen main in einen konkreten Auftrag übernehmen und ihren Eingang beim ausführenden Entwickler bestätigen lassen.
- Bei Übergabe genau benennen, welche Punkte jetzt umgesetzt und welche bewusst zurückgestellt werden; keine bloße allgemeine Zusicherung „alles berücksichtigt“.
- Bei Wahl der gemeinsamen Web-Grundlage die Bedienungsänderungen dort umsetzen und Browser sowie Desktop-Hülle prüfen. Keine parallele unabhängige Neuerfindung dieser Oberfläche in mehreren Threads.
- Entwürfe im Gespräch sind Entscheidungshilfen. Eine Integration ist erst durch einen konkreten Implementierungs- und Abnahmenachweis belegt.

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
- Screenshot liegt im privaten Chat vor; nicht öffentlich ins Repository hochgeladen.
- Status: **gesammelt und konkretisiert, noch keine Implementierung beauftragt.**

## B08 – Wechselnde Schriftschärfe und scheinbare Textverschiebung (Web und Tauri)

**Neue Reproduktion im laufenden I21-Auftrag:** Nach Strg+F5 zuerst „Unbenannt“ aktiv; LOTTE, „erklärt“ und blaue Besetzung wechseln beim Cursorwechsel weich/scharf. Wechsel zum langen importierten CALVARIA: kurz graues Papier, danach scharf. Rückkehr zum unveränderten „Unbenannt“: dauerhaft scharf. Anfangszustand vor JEDEM vorbereitenden Tabwechsel erfassen und getrennt mit erneuter Aktivierung vergleichen. Tabwechsel oder erzwungenes Neuladen sind keine Benutzerlösung. Software-GPU-/CI-Grenzen widerlegen die Anwenderbeobachtung nicht. B08 bleibt bis geeignetem technischen Nachweis und persönlicher Bestätigung offen.

Von Anwender am 15.12.2026 beobachtet, zuerst im Tauri-Prototyp, nach Strg+F5 auch in der öffentlichen Web-Anwendung. Die frühere Entwarnung („Browser stabil, nur Tauri betroffen“, „Schrift unverändert lassen“) ist **überholt**.

- Beobachtung: Beim Schreiben und Cursorwechsel werden einzelne Wörter („erklärt“), Rollennamen (LOTTE) und die Besetzungszeile abwechselnd weich und scharf; im Web zusätzlich scheint sich Text zu verschieben. Besonders deutlich in einem neuen „Unbenannt“-Dokument mit kurzem eingefügtem Text; im importierten langen CALVARIA-Skript zunächst scharf.
- Messung Tauri (WebView2, echte App, synthetischer Text, 100 % und 125 % Bildschirmskalierung, neu angelegt und importiert; Lauf 49632631491): `will-change: transform` auf `#paper` (Geschwindigkeitskorrektur 0.6.3) schaltet die ClearType-Glättung der skalierten Fläche ab. Nicht berührte Absätze sind grau geglättet; Absätze, in denen der Cursor war, werden neu gezeichnet und zeigen ClearType. Ohne die Ebene ist die Glättung überall gleich; die Eingabegrenzen blieben in WebView2 bei 224 Seiten eingehalten. Ersatzebenen (`translateZ(0)`, `backface-visibility`, `will-change: opacity`) lösten es nicht oder verfehlten die Grenzen. CSS `zoom` ist wegen abweichender Seitenübergänge ausgeschlossen (PERFORMANCE_063).
- Tauri-Korrekturkandidat: `will-change` nur unter `body.native-shell` zurückgenommen (Commit 48d058d, PR #7). Persönliche Prüfung offen. Fenster mit 150 % Skalierung wurden nicht gemessen.
- Web: **Ursache nicht bestätigt.** Dieselbe Ebene (`will-change: transform` plus `transform: scale`) ist die erste Prüfspur, ebenso Rasterung, Compositing, Pixelpositionen und aktive Absätze. Die Tauri-Korrektur wird nicht ungeprüft auf den Browser übertragen: dort wurde die Ebene für die Tippgeschwindigkeit eingeführt. Zu prüfen: gleicher Kurztext und gleiche Cursoraktionen mit und ohne Ebene, Schärfe, Positionsstabilität und Schreiblatenz am langen Dokument gemeinsam, in Edge/Chrome unter Windows.
- Messstand Web (15.12.2026, Edge unter Windows direkt gestartet, 100 % und 125 %, Läufe 49641780233 und 49643456599): Schärfe und Textposition in allen Zuständen (Klicks, Pfeiltasten, Neuladen) pixelgleich, kein Verschieben, kein Wechsel weich/scharf. **Der Fehler ist dort nicht reproduziert**; mögliche Ursache in der Umgebung des Anwenders (Grafikbeschleunigung, Skalierung 150 %, Browser), nicht ermittelt. Ohne die Ebene verfehlt der Browser die Eingabegrenzen deutlich (längstes Zeichen 358 bis 393 ms bei 1280 × 720 und 1920 × 1080, Grenze 200 ms); mit Ebene 40 bis 57 ms. Deckende Fläche ohne Schatten und `translateZ(0)` ändern die Glättung in Tauri nicht. Die Tauri-Korrektur (ohne Ebene) hält die Grenzen auch im 1920 × 1080-Fenster (längstes Zeichen 85 ms, Lauf 49645254435). Eine Web-Korrektur ist **nicht** bereitgestellt: ohne Reproduktion nicht prüfbar. Nächster Schritt (nicht beauftragt): Umschalter für die Ebene in der Web-Vorschau, damit der Anwender in seinem Browser vergleicht, plus Angabe von Browser, Version, Skalierung und Grafikkarte.
- Erwartung: durchgehend scharfe und stabile Schrift bei 150 %, auch beim Klicken und Schreiben, bei weiterhin flüssiger Eingabe (B04).
- Status: **offen für Web und Tauri; keine ungeprüfte Veröffentlichung.**

<details>
<summary>Erhaltener früherer Befund und Prüfauftrag (durch den aktuellen Stand ergänzt)</summary>

### Historischer Vorbefund vor dem Browserbefund

**Neuester Nutzerbefund vom 15.12.2026:** Die Schärfe ändert sich in Tauri abhängig von Cursorposition und Klicks. Einzelne Wörter, Absätze, Rollenname oder Besetzung wirken dann weich oder ausgefranst. Im Browser bleibt die Schrift bei vergleichbaren Cursorbewegungen laut Anwender gleich scharf.

- Importiertes CALVARIA sah zunächst scharf aus, vergleichbar mit Fade In, Web und der bisherigen Qt-Ausgabe.
- Deutlich beobachtet in einem neuen „Unbenannt“-Dokument mit eingefügtem Text. Beim Cursor bei „erklärt“ wirkt dieses Wort unschärfer als der Rest; auch LOTTE und die Besetzungsanzeige wurden als wechselnd unscharf beschrieben.
- Erwartung: konstante Schärfe beim Klicken, Cursorblinken, Wechseln des aktiven Absatzes und Schreiben.
- Der Screenshot dokumentiert einen Zustand; die zeitliche Veränderung ist der konkrete Nutzerbericht und muss reproduziert werden.
- **Status: wieder offener Darstellungs-/Abnahmemangel der Desktop-Ausgabe.** Die zwischenzeitliche Entwarnung aus dem statischen Vergleich ist überholt.
- Die bestätigte Entwicklungsrichtung Web/Tauri bleibt bestehen. Eine unvermeidliche Grenze von Tauri ist nicht nachgewiesen; eine erfolgreiche Korrektur ebenfalls nicht.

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


</details>

Aktuelle Abnahmepriorität des Anwenders für I21/B08: 125 und 150 % sind Hauptarbeitsgrößen, 100 % gelegentlich, 200 % selten. 50/75 % bleiben mit unveränderten Grenzen geprüft. Sollten nach Behebung der strukturellen Dekorationsschleife ausschließlich diese unteren Stufen auffällig bleiben, als Einschränkung dokumentieren; kein unbegrenzter Aufschub des Gesamtabschlusses und kein Entfernen oder stilles Umdeuten der Stufen als Fehlerbehebung.

## B09 – Graues Aufblitzen des Papiers beim Dokumentwechsel

Nutzerbeobachtung vom 15.12.2026:

- Zwischen bereits geöffneten Skripten über die Dokumentreiter wechseln.
- In der **Web-Version und im Tauri-Prototyp** erscheint der Papierhintergrund kurz grau, bevor er wieder weiß wird.
- In der bisherigen **Qt-Desktop-Version** tritt das nach Aussage des Anwenders nicht auf.
- Erwartung: Die Skriptseite bleibt beim Tabwechsel durchgehend weiß. Kein grauer Zwischenzustand oder sichtbares Aufblitzen.
- Gemeinsamen Web-Editor als mögliche Fehlerstelle untersuchen; Ursache noch nicht bestimmt. Nicht pauschal als Tauri- oder Schriftproblem behandeln.
- Bei einer späteren Korrektur mehrfaches Wechseln zwischen kurzen und langen Dokumenten, Seiten-/fortlaufende Ansicht und den üblichen Arbeitszoom prüfen. Cursor, Scrollposition, Undo-Zustand, Fokus und Eingabegeschwindigkeit erhalten.
- Status im ausdrücklich beauftragten I21-Testzweig: **nachgewiesene Papier-/Rahmeninkonsistenz durch zusammengehörige Seitenpräsentation beseitigt**. Erstaktivierung ohne vorbereitenden Tabwechsel und spätere Rückkehr getrennt geprüft. Persönliche Sichtabnahme weiter offen; B08-Ursache daraus nicht abgeleitet. Technische Nachweise in ARCHITECTURE_IMPLEMENTATION.md und Gesamturteil in ARCHITECTURE_RESULT.md.

## B10 – Alle Dokumente schließen: echter Zustand ohne offenes Skript

Nutzerwunsch vom 15.12.2026:

- Auch das letzte Dokument darf geschlossen werden. Danach bleibt die Anwendung geöffnet, ohne Dokumentreiter, Papier, Cursor oder angefangene Szene 1.
- Kein automatisch neu angelegtes „Unbenannt“-Dokument als Ersatz.
- Erst eine bewusste Aktion „Neu“, „Öffnen“, „Importieren“ oder Wiederöffnen legt ein Dokument an/öffnet es. Kein Pflicht-Startassistent.
- Speichern/Verwerfen/Abbrechen bei ungesicherten Änderungen erhalten. Fehlgeschlagenes oder abgebrochenes Speichern schließt das Dokument nicht.
- Zustand ohne Dokument muss beim späteren Wiederöffnen eines Skripts und bei einem Neustart einer bewusst leeren Sitzung sinnvoll funktionieren; bestehende lokale Wiederherstellung erhalten.
- Status: im ausdrücklich beauftragten I21-Testzweig implementiert und gezielt geprüft; siehe ARCHITECTURE_IMPLEMENTATION.md. Historische gestoppte Code-Lesung ist keine aktuelle Umsetzungsgrenze. Noch keine persönliche Produktabnahme.

## B11 – Seitenansicht / fortlaufende Ansicht: ruhiger, konstanter Button

Nutzerbeobachtung vom 15.12.2026:

- Der derzeitige beschriftete Schalter wechselt zwischen „Seiten“ und „Fortlaufend“. Dadurch ändert sich seine Breite und benachbarte Werkzeuge verschieben sich.
- Erwartung: konstante Schaltflächenbreite, keine springenden Abstände beim Umschalten.
- Bevorzugte Referenz: der feste Icon-Button in der bisherigen Qt-Desktop-Werkzeugleiste. Einheitliche Gestaltung mit den übrigen Werkzeugen.
- Verständlicher Tooltip, zugänglicher Name und eindeutige Zustandsanzeige. „Seitenansicht“ / „Fortlaufende Ansicht“ sind mögliche klare Bezeichnungen; endgültige Gestaltung bei der nächsten Oberflächenrunde prüfen.
- Beide Ansichten bleiben erhalten; Umschalten verändert keinen Skriptinhalt.
- Im Zusammenhang mit der späteren linken Navigation die gesamte Anordnung prüfen, diesen konkreten Breitenfehler aber nicht von einem kompletten Oberflächenneubau abhängig machen.
- Status: B11 im I21-Testzweig als festes Icon mit Tooltip, zugänglichem Namen und Zustand implementiert. Nachbargeometrie bei UI 100/150/200 % geprüft; persönliche Abnahme offen.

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

Status: **im ausdrücklich beauftragten I21-Testzweig implementiert**: Strg/Cmd+Enter im Dialog, erhaltener Resttext und Take, gezielte Undo-/Grenz-/Formatwechselprüfungen bestanden. Gemeinsame Chromium-/WebKit-Gesamtprüfungen erfolgreich; persönliche Prüfung bleibt offen.

## B13 – Letzte Projekte als direktes Untermenü

**Bestätigter Bedienwunsch vom 16.12.2026:** Die bisherige zentrale Dialogbox „Letzte Projekte“ mit nebeneinander angeordneten Projektbuttons ist umständlich. Gewünscht ist stattdessen **Datei → Letzte Projekte → senkrechte Liste**, entsprechend dem vom Anwender gezeigten Fade-In-Beispiel. Ein Projekt direkt aus dem Untermenü wählen; kein zusätzlicher mittiger Auswahldialog.

Projektname als gut lesbarer Haupteintrag; nötige Ziel-/Herkunftsinformation verständlich, ohne die Liste mit langen technischen Statusangaben zu überladen. Vorhandene Projektidentitäten, Wiederherstellung und Schutz ungesicherter Änderungen erhalten. Das Untermenü muss wie bei B07 korrekt überlagern und an Bildschirmrändern erreichbar bleiben.

**Status:** Im beauftragten Folgebranch `feature/dark-shell-recent-projects` umgesetzt: direkte vertikale Top-Layer-Liste mit sicheren Projekt-IDs, schmutzigen Tabs, Wiederöffnung, langen Namen, Bildschirmrändern und Tastaturbedienung geprüft. Kein Auswahldialog. Persönliche Abnahme offen; Nachweise in [UI_COMPARISON.md](UI_COMPARISON.md). Nur synthetische App-Screenshots verwenden; private Vorlagen bleiben privat.

## B14 – Tab im leeren Dialog führt zur Sprechanweisung

**Bestätigter Bedienwunsch vom 16.12.2026:** Gewohnter Fade-In-Ablauf: Rollenname → Enter → leerer Dialog → Tab → leere Spiel-/Sprechanweisung. Hier ist Strg+Enter dem Anwender zu umständlich; Tab soll unmittelbar funktionieren.

- Im noch leeren Dialog unmittelbar nach einem Rollenabsatz führt Tab zur Sprechanweisung statt zu SFX. Keine neue Rolle und kein neuer Take; Cursor zwischen den dargestellten Klammern.
- Enter am Ende der Sprechanweisung führt zum Dialog desselben Sprechers/Takes zurück.
- Am Ende eines bereits geschriebenen Dialogs bleibt Tab → SFX ausdrücklich erhalten.
- B12/Strg+Enter für das Einfügen einer Sprechanweisung mitten in vorhandenem Dialog bleibt zusätzlich erhalten. Bestehenden Text und Auszeichnungen nicht löschen oder umdeuten.
- Abnahmefolge: Rolle eingeben, Enter, Tab, Anweisung schreiben, Enter, Dialog schreiben, Tab → SFX; Undo/Redo und bestehende Vorschlagsbedienung berücksichtigen. Keine pauschale Neubelegung von Tab in anderen Kontexten.

**Status:** Gesammelt, Umsetzung offen; gezielte Ergänzung für den gemeinsamen Web-/Tauri-Editor. Kein paralleler Programmeingriff durch den Planungs-/Abnahmechat.

## B15 – Ein Projekt, normales Speichern, automatischer Geräteabgleich

**Verbindliche Präzisierung vom 16.12.2026:** Die erste Beschreibung als kompaktere Drive-Verwaltung plus Speicherzielwahl greift zu kurz und ist als Hauptlösung überholt. Der Anwender lehnt das Prinzip getrennter „lokaler“ und „Drive-Dokumente“ im normalen Arbeitsablauf ab. Er will zu Hause schreiben und speichern und auf der Arbeit am selben Projekt weiterarbeiten, ohne Umwandlung, Hochladen, manuelle Übernahme oder bewusstes Synchronisieren. Eine Google-Verwaltung mit „Neues Drive-Dokument“ ist kein normaler Projekteinstieg.

**Gewünschter Standard nach einmaliger Einrichtung/Anmeldung:** Ein gemeinsames Projekt mit stabiler Identität. Neues Skript oder importierter Text wird im gewöhnlichen Arbeitsfluss benannt/gespeichert und bei aktivierter geräteübergreifender Ablage automatisch dieser zugeordnet; nicht erst durch einen gesonderten „nach Drive übernehmen“-Befehl. Normales Speichern und automatische Sicherung erhalten den Text lokal und veranlassen den dauerhaften automatischen Cloudabgleich. Bestehende Projektzuordnung bei weiterem Bearbeiten erhalten; keine neue Datei/Identität je Speicherung oder Gerätewechsel erzeugen. Zu Hause Desktop und auf der Arbeit Browser öffnen dasselbe Projekt über gemeinsame Öffnen-/Letzte-Projekte-Wege.

Intern dürfen und müssen lokale Dauerhaftigkeit, ausstehende Übertragung und bestätigte Cloudfassung getrennt bleiben. Oberfläche und Normalablauf zeigen aber ein Projekt. Nicht nur das aktive oder schon cloudmarkierte Dokument über „Speichern unter“ in einen anderen Dokumenttyp verwandeln. Eine ausdrückliche rein lokale Arbeitsweise sowie unabhängige Exporte/Kopien bleiben bewusst wählbare Alternativen; Kontoverbindung allein erteilt keine pauschale Freigabe, alte private Bestände automatisch hochzuladen. Bereits vorhandene lokale Projekte bei der nächsten bewussten normalen Speicherentscheidung verständlich einbeziehen; keine automatische Zusammenführung nach bloßem Namen.

**Offline/Fehler:** Eingaben lokal dauerhaft erhalten; Uploadabsichten über Neustart hinweg bewahren und bei wiederhergestellter Verbindung selbstständig fortsetzen. „Auf allen Geräten verfügbar“ bzw. bestätigter Cloudstand nur nach tatsächlicher Bestätigung. Solange neue Änderungen nur lokal sind, dies knapp und sichtbar benennen; beim Beenden erforderlichenfalls warnen bzw. sichere Fortsetzungsoption anbieten. Ausgeschaltete Rechner können nichts übertragen; keine Garantie eines aktuellen Standes am anderen Gerät ohne Netzwerkübertragung. Der Anwender darf nicht regelmäßig einen Verwaltungsdialog prüfen müssen. Gleichzeitige Geräteänderungen und Identitäts-/Kontokonflikte ohne stillen Textverlust behandeln.

**Zusätzlicher Listenbefund bleibt gültig:** Die gezeigten überhohen Projektkarten sind für 50–100 Dateien ungeeignet. Gemeinsamen Projektöffner als kompakte such-/sortierbare Liste gestalten; Versionsdetails erst bei Bedarf. Konto-/Technikeinstellungen vom Normalablauf trennen. Keine automatischen Löschungen, Umbenennungen oder Verschmelzung gleichnamiger Projekte.

**Abnahme:** Neues/importiertes Projekt → normales Speichern → anderes Gerät öffnen → dort ändern/speichern → am ersten Gerät wieder aufnehmen, ohne „Übernehmen“, „Hochladen“ oder „Jetzt synchronisieren“. Zusätzlich Offlineeingabe, Neustart, Wiederverbindung, offene lokale Änderungen beim Empfang, zwei Geräte und unterbrochene Übertragungen prüfen. Der vorhandene Datei-/Revisions-/Konfliktkern soll wiederverwendet werden.

**Status:** Produktanforderung präzisiert, Umsetzung offen; ersetzt die vorgeschlagene bloße Zielauswahl als vollständige Lösung. Screenshotreferenzen bleiben privat. Bereits dokumentierte Regel „Drive bevorzugt, direkt speichern ohne Verwaltungsübernahme“ wird hier konkretisiert.

## B16 – Exportname aus Projektname; ausschließlich bewusst gespeicherte Dateien im Zielordner

**Nutzerbefund vom 16.12.2026:** Nach Fade-In-Import und Speicherung trägt das Projekt korrekt seinen Namen, der PDF-Export schlägt jedoch generisch „Drehbuch.pdf“ vor. Zusätzlich entstehen auf dem Desktop neben Projektdatei und PDF Dateien mit „.stromscript-lock“. Beides ausdrücklich unerwünscht.

**Quellnachweis am Vergleichsstand 5f4550f:** web/src/refinement.ts übergibt beim PDF-Auftrag fest „Drehbuch.pdf“; auch Fountain nutzt einen generischen Namen. desktop-tauri/src-tauri/filestore/src/lib.rs legt neben jedem Schreibziel .<Dateiname>.stromscript-lock an und lässt die Datei absichtlich bestehen. Der Betriebssystem-Lock wird beim Freigeben/Prozessende gelöst; die verbleibende Datei ist kein Fehlerprotokoll und bedeutet allein keine weiterhin aktive Sperre. Punktpräfix versteckt Dateien unter Windows nicht verlässlich. Kein bestätigter Beleg für neue Sperrdateien bei jedem Speichern desselben Ziels.

**Verbindliche jüngste Präzisierung des Anwenders:** Im gewählten Speicher-/Exportordner dürfen ausschließlich die bewusst gespeicherten Projekt- bzw. Exportdateien dauerhaft liegen. Keine zusätzlichen technischen Dateien, weder sichtbar noch versteckt: keine Lock-/Log-/Metadatenbegleiter oder zurückbleibenden temporären Dateien. Auch automatisch daneben angelegte Sicherungsordner sind damit keine akzeptierte Standardlösung. Ausblenden oder ein Punktpräfix erfüllt die Anforderung ausdrücklich nicht. Versions-/Wiederherstellungsschutz intern verwalten; gesondert vom Anwender gewählte Sicherungsziele sind eine eigene bewusste Entscheidung. Vorhandene echte Sicherungen nicht ungefragt löschen. Bereits erzeugte eigene technische Altartefakte sicher bereinigen, ohne aktive Sperren anderer Prozesse zu unterlaufen. In Drive dürfen ebenfalls keine solchen technischen Begleiter veröffentlicht werden; eine bisherige Übertragung ist nicht nachgewiesen und muss überprüft werden.

**Erforderliche Korrektur:** PDF standardmäßig <Projektname>.pdf vorschlagen, z. B. KADAITCHA.pdf. Benutzbaren Dateinamen normalisieren, generischen Fallback nur bei tatsächlich fehlendem Namen. Projektname gemeinsam mit Text und Ausgabeparametern beim Start des Ausgabeauftrags festhalten; kein Nachlesen aus einem nach Tabwechsel anderen Projekt. Entsprechende Namenslogik bei weiteren Exportformaten konsistent berücksichtigen.

Native Sperrkoordination so gestalten, dass reguläres Speichern/Exportieren keine zusätzlichen dauerhaften technischen Begleitdateien im gewählten Benutzerordner hinterlässt. Dateiversionsprüfung, Schutz konkurrierender Prozesse, atomarer Ersatz und Sicherungen bleiben erforderlich. Aktive Lockdateien nicht schlicht nach jedem Schreiben unlinken: Der Quellkommentar benennt die dadurch entstehende getrennte Lockidentität. Eine saubere Windows-/prozessübergreifende Lösung verwenden und eventuell nötige interne Zustände außerhalb der sichtbaren Exportdateien verwalten, ohne Mehrbenutzer-/Zielidentität zu verlieren. Keine pauschale Löschung fremder oder möglicherweise verwendeter Dateien.

**Abnahme:** benanntes/importiertes/unbenanntes Projekt, PDF-Auftrag mit anschließendem Tabwechsel, mehrfaches Speichern desselben Ziels, zwei Schreiber, Fehler/Abbruch/Prozessende und Aufräumen eigener Altartefakte prüfen. Keine technischen Dateien neben normaler PDF/Projektdatei zurücklassen. Bestehende Projekt-/Exportinhalte erhalten.

**Status:** Bestätigter Bedienbefund, im Code eingegrenzt; Korrektur offen. Keine parallele Programmänderung durch diesen Planungschat.

## B17 – Schriftbild im direkten Vergleich mit Fade In

**Bestätigte Anforderung vom 16.12.2026:** Die Schrift soll im direkten Vergleich mit Fade In eins zu eins dieselbe hochwertige, kräftig-kompakte Wirkung haben. Der Anwender empfindet STROMSCRIPT bei gleicher gewählter Schrift und 150 % als dünner/feiner und weniger angenehm. Eine erreichte stabile Schärfe allein ist keine gestalterische Abnahme. Keine künstliche Fettschrift, Konturen, Schatten, Ersatzschrift oder Veränderung von Dokumentschriftgröße und Ausgabe als Kaschierung.

**Von B08 trennen:** Der Anwender berichtet zuletzt, dass das frühere cursorabhängige Weich-/Scharfwerden im leeren Dokument bislang nicht mehr auffällt. B17 betrifft das dauerhaft andere Schriftbild. Keine erneute Layeränderung allein aufgrund dieser ästhetischen Differenz ohne Leistungs-/Stabilitätsvergleich.

**Quell-/Binärprüfung am Vergleichsstand 5f4550f:** Skriptbasis 12pt/12pt Courier Prime; regulärer @font-face mit eigener Regular-TTF, echte getrennte Bold/Italic/BoldItalic-Dateien. Die Regular-Datei nennt Courier Prime Regular Version 3.018, OS/2-Gewicht 400, SHA-256 72f793376f8e2841656bf21d77a5de010f2929bd6956a22ee848ad0c7eb978af. Repositorydateien fonts/ und web/public/fonts/ sind je Schnitt blobgleich. Keine Verdünnung/Deckkraftabsenkung oder Textkontur/-schatten im geprüften gewöhnlichen Skriptpfad. Papier wird per transform:scale vergrößert; Tauri nimmt will-change zurück. Statisch untersuchte hochgeladene Fade-In-EXE enthält GDI-/GDI+-Textimporte (CreateFontIndirectW/GdipDrawString); dies beweist allein weder den tatsächlich benutzten Textpfad noch seine Rasterparameter.

**Noch kein Ursachenbeweis:** Dieselbe angezeigte Fontbezeichnung ist kein Byte-/Versionsnachweis der tatsächlich von Fade In geladenen lokalen Datei. Diese Datei bzw. ihr tatsächlicher Hash und die Laufzeit-Fontauswahl von WebView2 wurden hier noch nicht am Benutzerrechner abgeglichen. Größe/Strichstärke/Pixelraster und Layoutbreite getrennt vergleichen; ähnliche Gesamthöhe des Blocks beweist keine identische Geometrie, im gelieferten Bild weichen Umbrüche ab.

**Vorgehen:** Zuerst begrenzter tatsächlicher Font-/Schnitt-/Maßstabsvergleich und Laufzeitprüfung der benutzten Fonts; dann nur belegte Ursache korrigieren. Erster Diagnoseabschnitt mit vereinbartem 30-Minuten-Arbeitsbudget statt unbegrenzter CSS-Versuchsreihe; Budget ist keine Fertigstellungszusage. Exaktes Gleichheitsziel beibehalten, technische Erreichbarkeit nicht ungeprüft versprechen. Vorher-/Nachherbild bei identischem Font, Inhalt, Ausschnitt, DPI und Maßstab; Eingabe, Cursor, Zoom und PDF erhalten. Private Referenzbilder/Anwendertexte nicht veröffentlichen. Unabhängige Featureentwicklung nicht durch offene Hardwarediagnose vollständig blockieren.

**Status:** Persönliche Schriftbildabnahme offen; gezielte Ursachenklärung ausdrücklich beauftragt. Die Prüfung dieses Planungs-/Abnahmechats hat noch keinen eindeutigen Laufzeit-Ursachenbeweis erbracht und keine Programmdatei verändert.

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

Status: **Architekturprüfung in PR #8 dokumentiert; ausdrücklich beauftragter Teststand 326e556 in Draft PR #9 umgesetzt und automatisch geprüft.** Der Auftrag umfasst den gemeinsamen Kern, Ablage, Darstellung, Plattformdienste und den ersten Runtimeadapter. Fertige Teilabschnitte und verbleibende Grenzen sind in ARCHITECTURE_IMPLEMENTATION.md getrennt ausgewiesen; Die eigenständig ausführbaren Reparaturen/automatischen Prüfungen sind abgeschlossen; B08 und externe Produktabnahmen bleiben offen. I21 erhält keine pauschale Produktfreigabe.

Erster Modulanschluss im I21-Testzweig: Der vorbereitete Spielzeitadapter aus `97578b9` ist unverändert übernommen und optional in der vorhandenen Navigatoranzeige erreichbar. Hintergrundberechnung, revisionsgebundene Antwortübernahme und gecachte Cursor-/Szenenprojektion; keine neue Seitenleiste oder Änderung des Rechenkerns. Prognosegüte/Markus-Vergleich bleiben offen. Prüfungen und Plattformgrenzen in ARCHITECTURE_IMPLEMENTATION.md; kein pauschaler Abschluss von I01/I21.

Native Drive-Anbindung im I21-Testzweig implementiert: fester Systembrowser-OAuth-/Pickerdienst, gemeinsame Konto-/Dokumentkoordination und vorhandenes Revisions-/ETag-/Rückleseprotokoll, benutzergebunden geschützte erneuerbare Anmeldung. Kein zweiter Desktopeditor, keine pauschalen Dateisystem-/Shellrechte. Synthetische Dienst-/Brückenprüfungen sowie Windows-Bau einschließlich DPAPI-/Dateiprüfungen erfolgreich; echte Google-Konto-/Client-/Picker-/CORS-Abnahme bleibt extern offen. Keine Cloud-Einstellungen geändert. Echter Windows-Anwendernachweis eaf9803: invalid_request wegen fehlendem Desktop-client_secret bestätigt. Einmalige lokale Einrichtung über Auswahl der originalen installed-JSON des vorhandenen Google-Desktop-Clients ergänzt; danach ohne Umgebungsvariablen oder Neustart. Windows-DPAPI schützt die lokale Konfiguration; echte Anmeldung nach Einrichtung bleibt separat zu bestätigen. Einzelheiten und Restabhängigkeiten in ARCHITECTURE_IMPLEMENTATION.md.

Weitere I21-Konsolidierung: Verwaltungsdialoge sind an ihre Dokumentinkarnation gebunden; fokussierte Texte werden vor ausdrücklichem Speichern/Wechsel übernommen, späte Bild-/UI-Aktionen verwerfen kein fremdes Projekt. Eine integrierte PDF-/Tippmessung hat eine bisher übersehene 3,35-s-Blockade aufgedeckt; Ausgabe erfolgt jetzt in einem eigenen Worker mit begrenzten ausdrücklichen Aufträgen und nativer Zustellbarriere. Mehrfaches Öffnen/Bearbeiten/Speichern/Schließen von 18 großen Projekten ist in Chromium und echter Windows-App geprüft. Kein Stunden-/Hardware-/Google-Vollnachweis daraus abgeleitet.

HTTPS-Testvorschau vorerst blockiert; auf ausdrücklichen Nutzerwunsch keine weitere Hostingsuche. Startbare Windowsartefakte und getrenntes lokales Webpaket werden geliefert, öffentliche Anwendung und main bleiben unverändert. Gesamtentscheidung und priorisierter Übergang: ARCHITECTURE_RESULT.md. B08 und persönliche/externe Abnahmen verschwinden dadurch nicht aus dem Katalog.

Reale native Anmeldung mit a84a9ab: Anwender bestätigt Google-Zustimmung und erfolgreichen Loopbackrückkanal, danach HTTP 400 am Google-Token-Endpunkt. Bestätigter Anmeldefehler, kein allgemeiner Drive-Speicherfehler. Der alte Build verwarf die konkrete Fehlerantwort. Nachfolgeimplementierung wertet ausschließlich erlaubte OAuth-Fehlercodes/feste Ursachen aus und lädt eine gebundene native installed-Konfiguration getrennt von Web und Projektdateien. Fehlendes client_secret bleibt ohne konkrete Serverdiagnose eine Hypothese. Private Kontodaten und Screenshots werden nicht in den Katalog übernommen; tatsächliche erneute Anmeldung bleibt zu bestätigen.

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

### I21 · unveröffentlichte Testumsetzung

[Draft PR #9](https://github.com/StromschlagProductions/Stromscript/pull/9), eigener Branch `feature/architecture-consolidation`. Fortschritt, feste Quellen und Prüfgrenzen in [ARCHITECTURE_IMPLEMENTATION.md](ARCHITECTURE_IMPLEMENTATION.md). Dokument-/Clipboard-/Speicherquittungskern sowie erste inkrementelle Browserablage geprüft; weitere Speicher-/Darstellungs-/Plattformarbeiten laufen. B07–B12 und I21 nicht pauschal erledigt. Keine öffentliche Veröffentlichung, kein Merge nach main, keine vollständige Produktfreigabe.

### I21 · weitere Nachweise und fremder Branchfortschritt

Weitere Testabschnitte: gemeinsame Seitenpläne und begrenzte Absatzmetriken je offenem Editorzustand, abgegrenzte UI-Projektionen, grant-/versionsgebundene native Dateiziele, prozessübergreifende Schreibsperren, konkrete CSP und Befehlsrechte. Lokale Nachweise und noch ausstehende Plattform-/Lebensdauer-/Drive-/Runtimearbeiten stehen getrennt in ARCHITECTURE_IMPLEMENTATION.md. Der bekannte Windowsstand f577c57 ist erfolgreich; Browser-CI hatte eine offene WebKit-Reaktivierung, der folgende Stand zusätzlich einen inzwischen gezielt korrigierten Statistik-Initialisierungsfehler. B08 und I21 bleiben offen.

B07: Kontext-Untermenüs verwenden im Testzweig dieselbe Top-Layer-Platzierung wie die Hauptmenüs; Scroll-Clipping, kleine Fenster und Tastaturpfade mit zweistufigem Escape bei UI 100/150/200 % geprüft. B11: feste Iconbreite ohne Verschiebung von Profil-/Zoomnachbarn geprüft. Zwölf betroffene bestehende/neue Prüfungen bestanden; keine persönliche Designfreigabe behauptet.

Nach erneutem Remoteabgleich liegt `prototype/tauri-desktop` bei **8f66d8242dddd0fcb119c5a46a3efa9714c938fb**, nicht mehr bei 1c2b177. Die zwei zusätzlichen Commits 9b9b0c3/8f66d82 betreffen ausschließlich eine Diagnose, deren Workflow und diesen Katalog. Claudes dort dokumentierter Lauf 49648854074 zeigt unter Tauri mit Ebene selektive Schärfung nach Neuzeichnen: Absätze 2/4 werden scharf, andere bleiben weich. Das ist Claudes Nachweis, kein eigener Webnachweis und keine Bestätigung, dass ein echter Tabwechsel alle Absätze schärft. Diagnose-Nudges vor der ersten Aufnahme erfassen einen anderen Versuchsfall als der hier geforderte unveränderte Anfangszustand. Nicht als Reparatur übernommen; die echte Erstaktivierungs-/Rückkehrfolge bleibt erhalten. Keine fremde laufende Messung abgebrochen.


### I21 · fester Teststand 326e556

Gemeinsamer Kern, Ablage-/Dateiquittungen, Dialog-/Auftragslebensdauer, Seitenkoordination, PDF-Worker, begrenzte Dekorationskorrektur, native Desktop-Einrichtung und optionaler unveränderter Spielzeitadapter geprüft. PR 49766163197: 362 Browserfälle erfolgreich, 100 ausdrücklich bedingt übersprungen; Windows 49766163246 einschließlich echter Datei-/DPAPI-/Einrichtungsfälle und unabhängigem PDF-Vergleich erfolgreich. Alle sechs Skriptzoomstufen bestehen unveränderte Schreibbudgets; Hauptgrößen 125/150 % P95 45/47 ms. Kein Nachweis beliebiger GPU-/DPI-Kombinationen und keine persönliche B08-Abnahme. Aktuelle Quellen, Testversion und verbleibende Grenzen in ARCHITECTURE_RESULT.md und ARCHITECTURE_IMPLEMENTATION.md. Keine öffentliche Veröffentlichung oder Zusammenführung. B13 gehörte nicht zum Grundumbau 326e556; die spätere getrennte Umsetzung steht im Folgeabschnitt I22/B13.


## I22 – Gemeinsames dunkles Gehäuse (begrenzter Folgeauftrag)

App-Basis **326e556**, Folgebranch auf dessen Dokumentationsstand c5954c2. Kopf-/Werkzeugleisten und Buttons leicht plastisch mit statischen Anthrazitverläufen und Kanten; Seitenleisten ruhiger, Menüs/Dialoge derselben Materialsprache. Aktive Dokumenttabs, aktuelle Szene und ausgewählte Menüeinträge einschließlich Letzte Projekte **neutralgrau/anthrazit**, Markierung #AAB4BE. Das ersetzt hierfür ausdrücklich den zunächst vorgeschlagenen Gold-/Braunton. Signalgrün #77C4A2 sichtbar und sparsam für eingeschaltete Funktionen/kleine Akzente; Erfolgsgrün #79D5A0 nur für bestätigte Verbindung bzw. bestätigtes Speicherziel, beides getrennt. Stromschlag-audio-Originalmarke in der Leiste weiß.

Papier #FFFFFF, vorhandene Skriptfarben, Typografie, Geometrie, Zoom, Umbrüche, PDF und Druck erhalten. Keine Animationen, Unschärfe oder neuen Compositing-Regeln auf Papier/Text. Kein Bau der Werkstattleiste I19/I20. Nur separater Testbranch, Vergleichsbuild und Folge-PR; keine Veröffentlichung oder Zusammenführung. Offene Abnahmen des Grundumbaus einschließlich B08 und echter Google-Anmeldung bleiben unabhängig offen. [Nachweise](UI_COMPARISON.md).


### I19 – Abgrenzung der ersten benutzbaren Fassung

60-Minuten-Arbeitsbudget ab 14:53 UTC. Celtx-Anordnung als Referenz für schmale Projektnavigation mit echten Beschriftungen, keine Kacheln oder Symbolsammlung. Höchstens 20 Rollen als kompakte Vorschau, vollständige Daten in bestehender Verwaltung; keine Formulare in die schmale Navigation quetschen. Reine Bereichsauswahl liest einen bereits gebildeten Index und erzeugt weder Dokumentänderung noch zusätzliche Vollanalyse. Vorhandene Dokument-/Dialog-/Ausgabeabsicherung wiederverwenden. B14, B15, B16, B17 (Schriftvergleich) und sämtliche offenen B08-/Grundumbauabnahmen bleiben erhalten und durch I19 unerledigt. Keine künstliche Schriftverdickung, keine Renderänderung nebenbei, kein I20-Cover, kein neuer Castingtextgenerator, keine Veröffentlichung oder Zusammenführung.


### I19 – Ergebnis des 60-Minuten-Abschnitts

Benutzbarer Programmstand d660602, Folge-PR #11; echte Aufnahmen (offen/geschlossen/Rollenverwaltung), Windows-Testversion mit Commitdatei. Rollen/Besetzung, Bewerbungsübersicht, Koordination und vorhandene Sprecher-/Berichtsausgaben angebunden; Castingtextgenerator ehrlich als fehlend markiert. Web: 388 bestanden, 106 bedingt übersprungen, Schreibbudgets 125/150 % bestanden. Windows: Funktions-/Datei-/UI-/Ressourcen-/PDF-Prüfungen bestanden, aber 125/200 % überschreiten P95 mit 126/128 ms die unveränderte 120-ms-Grenze. I19 deshalb als Testfassung mit offener Leistungsabnahme führen, nicht pauschal erledigen. Priorisierte Restliste und feste Quellen in WORKSHOP_RESULT.md. Keine zusätzliche Funktion am Budgetende, keine Schriftkaschierung oder parallele B14–B17-Reparatur.
