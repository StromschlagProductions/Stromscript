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
| KADAITCHA-Schrift | Courier Prime 12 pt bleibt erhalten; feste Einbindung der originalen Bohemian Typewriter zusätzlich verlangt, Originaldatei/Verteilungsgrundlage und Umsetzung noch offen (Nachtrag 16.12.). | Manuelles Nachladen als endgültige Erfüllung; Profil ohne Bohemian zum Schreiben/PDF sperren; ungeprüfte Fontverteilung. |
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
| B07 | Web-Rechtsklickmenü schneidet Untermenüs ab und zeigt Scrollbalken. | Konkreter Nutzerbefund, offen; Details unten. |
| B08 | Tauri-Schärfe ändert sich beim Cursorwechsel, besonders in neuem Dokument mit eingefügtem Text; Browser laut Vergleich stabil. | Wieder offen: dynamischer Darstellungs-/Abnahmemangel; Ursache ungeklärt. |
| B09 | Beim Wechsel zwischen Dokumentreitern wird das weiße Papier kurz grau und danach wieder weiß. | In Web und Tauri vom Anwender gemeldet; Qt laut Vergleich nicht betroffen. |
| B10 | Alle Dokumente schließen können; kein automatisch erzwungenes „Unbenannt“-Skript. | Konkreter Nutzerwunsch; Umsetzung noch nicht erfolgt. |
| B11 | Ansichtswechsel zwischen Seiten und fortlaufender Darstellung mit konstanter Schaltflächenbreite. | Fester Icon-Button wie in der bisherigen Desktop-App gewünscht; Beschriftung prüfen. |
| B12 | Spielanweisung mitten in einem laufenden Dialog schnell einfügen und beim selben Sprecher weiterschreiben. | Konkreter Bedienwunsch; direktes Tastenkürzel vorgeschlagen, noch nicht implementiert. |
| B13 | Letzte Projekte direkt als senkrechtes Untermenü unter Datei statt zentralem Auswahldialog. | Neuer bestätigter Bedienwunsch vom 16.12.2026; Umsetzung offen. |
| B14 | Tab im leeren Dialog nach einer Rolle führt zur Sprechanweisung; nach geschriebenem Dialog bleibt Tab → SFX. | Folge-PR #12 umgesetzt und gezielt einschließlich Undo/Redo geprüft; persönliche Prüfung offen. |
| B15 | Ein gemeinsames Projekt zu Hause/Arbeit: normales Speichern mit lokaler Sicherung und automatischem Drive-Abgleich. | Folge-PR #12: gemeinsamer normaler Speicherweg und kompakte Öffnen-Liste umgesetzt; echter persönlicher Gerätewechsel und Legacy-Sonderfälle offen. |
| B16 | Exportname aus Projektname; im gewählten Ordner ausschließlich bewusst gespeicherte Projekt-/Exportdateien. | Folge-PR #12 teilweise umgesetzt: Exportnamen, interne Windows-Sicherungen und vergängliche Windows-Sperren. Crash-Temporärdateien/Unix-Locks offen, keine vollständige Abnahme. |
| B17 | Schriftbild soll Fade In bei identischem Font entsprechen; keine künstliche Verdickung. | Windows-Vergleich 4d61233 / Draft-PR #15 technisch qualifiziert; Original-12-pt-GDI, Raster, PDF und alle Zoommatrizen bestanden. Persönliche Abnahme offen. |
| B18 | KADAITCHA Compact: vorne/links stehende Take-Ziffern fett, einschließlich PDF. | Draft-PR #15: echtes Bold links in Compact auf Bildschirm/PDF umgesetzt und geprüft; andere Profile/Dialogschrift erhalten. Auf main nicht übernommen. |

Neue Beobachtungen fortlaufend ergänzen: kurze Beschreibung, Web/Desktop, Version, tatsächliches und gewünschtes Verhalten, gegebenenfalls Reproduktion. Bereits behobene Punkte mit Nachweis kennzeichnen statt stillschweigend entfernen.

## Erhaltene Funktionsideen

Diese Punkte bleiben erhalten; die Reihenfolge ist noch keine Freigabe zur Umsetzung. Der Status beruht auf den genannten Berichten und bisherigen Übergaben. Bei teilweise vorhandenen Bereichen sind Erweiterungswünsche von der bestehenden Funktion zu unterscheiden.

| Kennung | Bereich | Erhaltenes Ziel | Status beim Abgleich |
| --- | --- | --- | --- |
| I01 | Laufzeit / Live-Timeline | Gesamtdauer, aktuelle Szene und Zeitposition am Cursor; optionale Zielspielzeit. Dialogtempo, Pausen und parallele akustische Ereignisse berücksichtigen, anhand realer Produktionen kalibrieren. | Szenen-Timeline und B-Erzählmodelle im gemeinsamen Feature-Stand integriert; Berichte [TIMELINE_RESULT.md](TIMELINE_RESULT.md) und [NARRATIVE_TIMELINE_RESULT.md](NARRATIVE_TIMELINE_RESULT.md). B17-Integration, Kalibrierung und Markus-Qualitätsvergleich offen. |
| I02 | Sprache | Deutsche Offline-Rechtschreibung, eigene/Projekt-/Serienwörterbücher, Synonyme und formatbewahrendes Suchen/Ersetzen. | Vorbereitet auf separatem Branch; Integration offen. |
| I03 | GEORGE / STEVEN | Optionale lokale Stoff-/Figuren-/Kontinuitätshilfe und akustische Inszenierung; getrenntes Projektgedächtnis, Vorschläge erst nach bewusster Übernahme. Storyforge wiederverwenden, lokale Ollama-Anbindung. | Separates Modul vorbereitet; Editorintegration und echte kreative Abnahme offen. |
| I04 | Fassungen und Lektorat | Benannte, durchschaltbare Fassungen eines Projekts, struktureller Vergleich und Wiederherstellung einzelner Szenen/Takes, dezente eigene Notizen und Lektoratskommentare. Details in der Rekonstruktion unten. | Separates Modul vorbereitet; Integration und gewünschter Gesamtworkflow offen. |
| I05 | Casting und Textausgabe | Vollständiger bearbeitbarer HörTalk-Casting-Aufruf aus Vorlage als BBCode/HTML/Text, einschließlich Cover, Projektangaben, Rollen und gewählten Probedialogen; Abschluss- und Sprecheranschreiben. Bestehende Bewerber-/Castingverwaltung erhalten und ausbauen. Details unten. | Castingverwaltung vorhanden; Aufruf-/Anschreibengenerator weiterhin offen. |
| I06 | Sprecherunterlagen, Übersichten und Produktion | Vollständige Sprecher-PDFs mit Hervorhebung (gewünscht gelb), Sammelausgabe, mehrere Rollen je Sprecher, relevante Szenen mit Kontext, Nachaufnahme-Unterlagen; Rollen-/Besetzungs-/Szenenübersichten und Berichte mit Takes, Wörtern, Seiten und Sprechzeiten. Bereits implementierte Teile verbessern; Vorhandenes und Fehlendes vor Umsetzung abgleichen. | Berichte/Verwaltung teilweise vorhanden; weitergehende PDF-/SOLO-/Batch-Wünsche abgleichen. |
| I07 | Whisper / Diktat | Optionales lokales deutsches Live-/Dialog-/Szenen-Diktat, Rollenwechsel per Zifferntasten, 0 für Handlung/Regie, direkte Formatierung, optionale Füllwort-/Versprecherbehandlung, keine ungefragte Umformulierung. Details unten. | Erhaltener Wunsch; keine fertige Integration nachgewiesen. |
| I08 | Dramaturgie / Creative Room / Erzählmodelle | Save the Cat, Heldenreise, Drei-Akt-Struktur, Story Circle und eigene Mystery-Modelle als wählbare, optionale Hilfen. Orientierung inhaltlich und bei vorhandener Zeitbasis zeitlich; bereits geschriebenes und geplantes Material unterscheidbar. Keine verpflichtenden Karteikarten, Beats, Pop-ups oder manuellen Spannungswerte. Freies Schreiben bleibt Standard. | Freiwillige Modellwahl und eigene/Mystery-Schemata mit Timeline im Feature-Stand B integriert; [Ergebnis und Prüfgrenzen](NARRATIVE_TIMELINE_RESULT.md). Weitergehender Creative Room und KI-Unterstützung separat offen. |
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
| I19 | Einklappbare linke Bereichsnavigation | Nur Projektkopf und kurze Navigationsliste; Details im eigenen Arbeitsbereich, gleitendes Auf-/Zuklappen. | Menüstand aus PR #13 mit Story Room direkt unter Skript in PR #17. |
| I20 | Projekttitel und optionales Cover | Projektnamen und optional wählbares Titel-/Coverbild im Kopf der linken Leiste anzeigen. | Neu gesammelt; genaue Gestaltung offen. |
| I21 | Grundlegende Architekturprüfung und Konsolidierung | Gesamten Schreib-/Darstellungs-/Analyse-/Speicherweg nachvollziehbar durchleuchten; strukturelle Mängel gezielt neu aufbauen. | Vom Anwender verlangt; nach laufendem Auftrag, vor weiteren großen Modulintegrationen. |
| I22 | Dunkler Gehäuselook mit leichten Verläufen | Weißes Papier und Formatfarben erhalten; aktive Tabs/Szenen nach neuer Korrektur neutral grau statt Gold/Braun. | Erster Entwurf nicht freigegeben; Auswahlkorrektur angefordert. |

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

**Offener Liefermangel:** Beim Teststand 78339af fehlt der linke Logokopf in der gelieferten Aufnahme; rechts verbliebenes Toolbarlogo ersetzt ihn nicht. Navigationspunkte beginnen zu hoch, seitliche Bewegung wird vom Anwender als ruckartig bemängelt. I19 bleibt gestalterisch abgelehnt, bis diese konkreten Korrekturen sichtbar geprüft sind.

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

## B08 – Dynamisch wechselnde Schriftunschärfe im Tauri-Prototyp: wieder offen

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

## B09 – Graues Aufblitzen des Papiers beim Dokumentwechsel

**Erststart-Hotfix öffentlich · 17.12.2026:** Nach ausdrücklichem „veröffentlichen!“ wurde ausschließlich der gemeinsame 14-Zeilen-Produktfix aus PR #24 auf die bisherige öffentliche Webbasis übernommen. Öffentlicher Programmstand `7afb399`; [direkte HTTPS-Prüfung 50081130597](https://github.com/StromschlagProductions/Stromscript/actions/runs/50081130597) erfolgreich, 125/150 % ohne dunkle Startbilder. [Veröffentlichungsbericht einschließlich Leistungsdaten und Grenzen](https://github.com/StromschlagProductions/Stromscript/blob/b9e54aa/docs/PAPER_WEB_PUBLICATION.md). Kein main-Merge, kein Release, keine Veröffentlichung weiterer Integrationsfunktionen. Andere Abnahmen bleiben offen.

**Neue Erststart-Reproduktion und Korrektur · 17.12.2026:** Nach Browser-Neuladen bleibt sichtbarer Skripttext eines langen wiederhergestellten Dokuments mehrere Sekunden auf dunklem Hintergrund. Separater Folgebranch `fix/paper-reload-white` auf aktuellem gemeinsamen PR-23-Stand; Produktcommit `3b27572` stellt den weißen provisorischen Papierhintergrund synchron vor dem ersten vollständigen Layout her, auch bei tiefer wiederhergestellter Scrollposition. Keine Schrift-/Zoom-/Umbruchänderung, kein Textverstecken oder neuer Analyseauftrag. Natürlicher 224-Seiten-Neuladetest vor der Korrektur mit 166/130 dunklen Zwischenbildern bei 125/150 % negativ, danach beide Fälle ohne dunkle Bilder bestanden. Gebautes Chromium-/WebKit-Paket, echte weiße Bildpunkte schon vor dem fertigen Umbruch, finale dunkle Seitengaps, Text/Undo und warme Tabwechsel im abschließenden Lauf 50072571726 bestanden. 125/150-%-Schreibmatrix hält alle unveränderten Grenzen, P95 28/28 ms. Folge-PR #24 enthält den Fix; öffentliche Web-App noch nicht umgestellt. [Ursache, Programmstand und Nachweise](PAPER_RELOAD_RESULT.md). B09 bleibt nach Teilübergängen getrennt; keine pauschale B08-/Schriftfreigabe. Öffentliche Webumschaltung weiterhin getrennt.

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

**Arbeitsplatz-Webstand · 17.12.2026:** Auf dem tatsächlichen Story-Room-Code
`398ced1` und dessen Anschlussbericht `3412eee` arbeitet der eigene Branch
`feature/web-workplace`. Vorhandener gemeinsamer Projekt-/Drive-Kern bleibt die
Grundlage. Ergänzt sind integritätsgeprüfte, bis zum Schließen der alten Tabs
wartende Browserupdates und ein veröffentlichungsfreier Paket-/Prüfweg. Der
[Arbeitsplatzbericht](WEB_WORKPLACE_RESULT.md) trennt gebaute Browserprüfungen mit
simuliertem Google-Dienst vom noch fehlenden echten Windows-/Google-/Browser-Nachweis.
Ein neuer extern verifiziert erreichbarer Webstand und eine öffentliche Umschaltung
sind damit nicht behauptet. B16 (PDF-Projektname), I01/I08 (Story Room ohne KI),
I19/I22 (vorhandene Navigation/dunkle Oberfläche) werden mitgeprüft; B17 bleibt
unabhängig. Die auf main dokumentierte WebKit-Bewegungsprüfung wird mit
ursprünglichen Grenzen wiederholt; ein teurer Schatten-Neuaufbau wird während
der Browserbewegung pausiert (Nachweise im Bericht). Dieser Anschlussnachweis
ersetzt keine der offenen fachlichen,
gestalterischen oder probabilistischen Abnahmen.

**17.12.2026 · Webversion am Arbeitsplatz.** Der [Anschlussauftrag für Codex A](WEB_WORKPLACE_AUFTRAG.md) führt die Browserbereitstellung und den geräteübergreifenden Arbeitsablauf auf dem gemeinsamen Stand von PR #17 zusammen. Ziel ist der direkte Browseraufruf ohne Installation. Die Desktop-Schriftabnahme ist davon unabhängig. Die Dokumentation des Auftrags ist kein Startnachweis einer externen Sitzung und keine Freigabe zur öffentlichen Umschaltung.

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

### B17 · Unsichtbare Skriptschrift im portablen Gesamtstand 0363e40

**Neuer Auftrag vom 17.12.2026:** CALVARIA lädt mit Szenen und Wortzahl; die gesamte Skriptschrift bleibt unsichtbar. Ergänzendes privates Bild bestätigt „GDI-Ausgabe unterbrochen · Eingabe geschützt“. Nativen Dienst, Übertragung und tatsächliche Ausgabe ohne Entwicklerwerkzeuge am vollständig entpackten portablen Paket prüfen; klare Fehleranzeige statt scheinbar benutzbarem leerem Skript. Bestätigten originalen GDI-Zeichenweg erhalten; korrigierte portable ZIP, kein Installer.

Umsetzung auf eigenem Branch `fix/portable-gdi-start`, [PR #27](https://github.com/StromschlagProductions/Stromscript/pull/27). Gemeinsamer Gesamtstand aus #23 plus bestehender Papier-Startfix #24 bleibt Basis. Das Originalpaket zeigt den langen synthetischen Testtext auf dem Testsystem auch ohne CDP sichtbar; der konkrete Anwenderausfall ist dort bisher **nicht natürlich reproduziert**. Eine unabhängige negative Gegenprobe bestätigt aber einen Fehler in der Startreihenfolge: Das Pufferereignis allein lässt bereits einen Zeichenauftrag beginnen, bevor die native Registrierung bestätigt ist. Wartebedingung, Fehlerweitergabe und deutlich sichtbarer Eingabeschutz korrigiert; Qt/GDI-Rasterer, Originalfonts, 12 pt, Fachfunktionen und Speicherung erhalten. 16 gezielte lokale Verträge bestanden; das ist kein Windows-Rasternachweis. **Abschließend Programm `69899dd` als portable ZIP ausgeliefert:** [Windowslauf 50127145689](https://github.com/StromschlagProductions/Stromscript/actions/runs/50127145689) vollständig erfolgreich: normale Bedienung ohne Entwicklerwerkzeuge, sichtbare Schrift/Schreiben/Undo/Neustart bei 125/150 %, verständlicher und datenschützender Fehlerfall, vier native Fälle, zwölf Bildschirm-/PDF-Vergleiche und beide unveränderten Schreibmatrizen. 48 Paketdateien vor/nach den Tests identisch. Der konkrete Anwenderauslöser und ein zusätzlich beobachteter früher leerer Gesamtfenster-Start bleiben getrennt offen. Tatsächlicher Paketnachweis und endgültiger Lieferstatus stehen in [PORTABLE_GDI_START_RESULT.md](PORTABLE_GDI_START_RESULT.md). Keine vollständige Ursachen- oder Schriftfreigabe aus der Gegenprobe ableiten.


### B17 · Startfehler der Windows-Schriftausgabe am Arbeitsplatz, 17.12.2026

**Beobachtung beim lokalen Start von `4d61233`.** Windows meldet für `stromscript-gdi.exe` beim Laden der mitgelieferten `gdi/Qt6Core.dll` den fehlenden Einsprungpunkt `SetThreadDescription`. Die neue Schriftausgabe ist dort nicht nutzbar. Windows-Version der ausführenden Sitzung und konkrete DLL-Importkette sind ungeklärt. Der Screenshot und der darin sichtbare persönliche Pfad bleiben privat.

Der [Paketbau](https://github.com/StromschlagProductions/Stromscript/blob/4d612336c4585d9aa48d8f89cb40dea87dd07b01/.github/workflows/b17-native-surface.yml) verwendet Qt 6.8.3 und Windows Server 2022. [Qt 6.8](https://doc.qt.io/qt-6.8/windows.html) nennt für Windows 10 mindestens Version 1809. Laut [Microsoft](https://learn.microsoft.com/windows/win32/api/processthreadsapi/nf-processthreadsapi-setthreaddescription) ist die Funktion auf Windows Server 2016, Windows 10 LTSB 2016 und Windows 10 1607 nur über dynamisches Laden zur Laufzeit aus KernelBase.dll verfügbar. Eine ältere Windows-Umgebung ist eine plausible Ursache. Die Fehlermeldung allein belegt weder die Betriebssystemversion noch eine fehlende Schriftdatei.

**Einordnung des Anwenders vom 17.12.2026.** Für die Arbeit im Büro ist die Webversion vorgesehen. Die Meldung hält fest, dass sich die neue Desktop-Schrift auf diesem Rechner derzeit nicht beurteilen lässt. Daraus ergibt sich weder ein Auftrag für einen automatischen Wechsel der Schriftausgabe noch eine Voraussetzung für die Zusammenführung von B17 und Story Room. Die persönliche Beurteilung des Desktop-Schriftbilds bleibt offen.

**Bestätigte Anforderung vom 16.12.2026:** Die Schrift soll im direkten Vergleich mit Fade In eins zu eins dieselbe hochwertige, kräftig-kompakte Wirkung haben. Der Anwender empfindet STROMSCRIPT bei gleicher gewählter Schrift und 150 % als dünner/feiner und weniger angenehm. Eine erreichte stabile Schärfe allein ist keine gestalterische Abnahme. Keine künstliche Fettschrift, Konturen, Schatten, Ersatzschrift oder Veränderung von Dokumentschriftgröße und Ausgabe als Kaschierung.

**Von B08 trennen:** Der Anwender berichtet zuletzt, dass das frühere cursorabhängige Weich-/Scharfwerden im leeren Dokument bislang nicht mehr auffällt. B17 betrifft das dauerhaft andere Schriftbild. Keine erneute Layeränderung allein aufgrund dieser ästhetischen Differenz ohne Leistungs-/Stabilitätsvergleich.

**Quell-/Binärprüfung am Vergleichsstand 5f4550f:** Skriptbasis 12pt/12pt Courier Prime; regulärer @font-face mit eigener Regular-TTF, echte getrennte Bold/Italic/BoldItalic-Dateien. Die Regular-Datei nennt Courier Prime Regular Version 3.018, OS/2-Gewicht 400, SHA-256 72f793376f8e2841656bf21d77a5de010f2929bd6956a22ee848ad0c7eb978af. Repositorydateien fonts/ und web/public/fonts/ sind je Schnitt blobgleich. Keine Verdünnung/Deckkraftabsenkung oder Textkontur/-schatten im geprüften gewöhnlichen Skriptpfad. Papier wird per transform:scale vergrößert; Tauri nimmt will-change zurück. Statisch untersuchte hochgeladene Fade-In-EXE enthält GDI-/GDI+-Textimporte (CreateFontIndirectW/GdipDrawString); dies beweist allein weder den tatsächlich benutzten Textpfad noch seine Rasterparameter.

**Noch kein Ursachenbeweis:** Dieselbe angezeigte Fontbezeichnung ist kein Byte-/Versionsnachweis der tatsächlich von Fade In geladenen lokalen Datei. Diese Datei bzw. ihr tatsächlicher Hash und die Laufzeit-Fontauswahl von WebView2 wurden hier noch nicht am Benutzerrechner abgeglichen. Größe/Strichstärke/Pixelraster und Layoutbreite getrennt vergleichen; ähnliche Gesamthöhe des Blocks beweist keine identische Geometrie, im gelieferten Bild weichen Umbrüche ab.

**Vorgehen:** Zuerst begrenzter tatsächlicher Font-/Schnitt-/Maßstabsvergleich und Laufzeitprüfung der benutzten Fonts; dann nur belegte Ursache korrigieren. Erster Diagnoseabschnitt mit vereinbartem 30-Minuten-Arbeitsbudget statt unbegrenzter CSS-Versuchsreihe; Budget ist keine Fertigstellungszusage. Exaktes Gleichheitsziel beibehalten, technische Erreichbarkeit nicht ungeprüft versprechen. Vorher-/Nachherbild bei identischem Font, Inhalt, Ausschnitt, DPI und Maßstab; Eingabe, Cursor, Zoom und PDF erhalten. Private Referenzbilder/Anwendertexte nicht veröffentlichen. Unabhängige Featureentwicklung nicht durch offene Hardwarediagnose vollständig blockieren.

**Status:** Persönliche Schriftbildabnahme offen. Die nachfolgende ausdrücklich beauftragte Integration wird auf Draft-PR #15 umgesetzt und gemessen; konkrete Phasenbefunde und offene Leistungsgrenzen stehen in der Integrationsfortsetzung und B17_LINE_PIPELINE.md. Keine Fertigmeldung durch einen Engine-Namen oder eine reine Schriftprobe.

**Neueste persönliche Rückmeldung nach Gesamtaufnahme STROMSCRIPT/Fade In (d660602):** Der Anwender bewertet das Schriftbild weiterhin als schlechter. Keine B17-Abnahme und kein positiver Vorher-/Nachher-Nachweis. Die Aufnahme wurde im Zusammenhang mit dem vorgeschlagenen Start ohne GPU gepostet; dessen tatsächliche Aktivierung ist in diesem Chat nicht ausdrücklich bestätigt und darf aus dem Bild nicht als bewiesen gelten. Eine wirksame oder unwirksame GPU-Hypothese daraus nicht endgültig ableiten.

### Integrationsauftrag nach dem Menüabschluss, 16.12.2026

Isolierter Folgebranch `feature/b17-native-surface`, Draft-PR #15, Basis Menüprogramm `b826f34`. Referenz von Claude ausdrücklich `0e06526` / Lauf 49891779903; dessen 284-Seiten-Leistungswerte gelten nicht für die neue Integration. Erste Umsetzung erprobt einen gebündelten Qt-/GDI-Zeichendienst im aktuellen Tauri-Editor, ohne paralleles Qt-Dokumentmodell oder zweite Produktschiene. Originale Courier Prime und echte 12 pt; keine künstliche Verdickung/Größenanpassung/Ersatzschrift. Dienst kompiliert und direkter Engine-/Font-/Rastertest besteht; erste integrierte EXE baubar, erster Funktionstest am leeren Arbeitsbereich fehlgeschlagen, Korrektur `a5f0849` wird geprüft. **Nicht als fertiges B17 melden.** Teilweise Web-Dekorationen, Scroll-/Navigationsfallback, Rastervergleich, neue Schreib-/PDF-/Startzeitnachweise bleiben offen. Details und tatsächlicher Endstatus in B17_INTEGRATION_RESULT.md. Bestehende Arbeitsversion erhalten; Zweistundengrenze beachten.

B17-Zwischenstand **b1ea4e9**: aktuelle Tauri-App mit gebündeltem Qt/GDI-Dienst startet; echter Eingabe-/Clipboard-/Undo-/Scroll-/Projektwechseltest bei 125/150 % bestanden. Vergleichspaket und echter Screenshot in B17_INTEGRATION_RESULT.md. **Nicht fertig:** Szenenunterstreichung sichtbar verloren, Dekorationen teilweise WebView2, Scroll-/Navigationsfallback, 38 verworfene bei 38 übernommenen Bildern im Funktionstest. Erste Leistungsprüfung war wegen entfallenem B17-Schalter kein gültiger GDI-Nachweis und brach am Web-OAuth-Mock ab. Wiederholung mit unverändertem b1ea4e9-Paket, erhaltener Query/aktiver Engine und bestehender nativer Matrix in Lauf 49903954756; Quittung offen bis tatsächlicher Abschluss. Startup UI 5.964 ms, erste GDI-Bereitschaft nach synthetischem Import 6.595 ms, Instrumentierungsgrenzen beachten. Keine B17-Freigabe; frühere übrige Anforderungen erhalten.

**B17-Endquittung dieses Arbeitslaufs:** Gültige Wiederholung 49903954756 mit aktivem GDI und unverändertem Programm b1ea4e9 scheitert bei beiden Hauptzoomstufen: **P95 2.882 ms (125 %) / 2.868 ms (150 %), Grenze 120 ms**, 17/15 Grenzverletzungen, jeweils 224 Seiten und 32 Zeichen über bestehende native Fälle. Der bearbeitbare Versuch ist **nicht alltagstauglich und keine fertige B17-Lösung**. Ganzbild-Projektion/Transport und verworfene Arbeit müssen vor Integration strukturell überarbeitet werden; die genaue Kostenaufteilung bleibt zu profilieren. Kein pauschales Scheitern von GDI ableiten: Claudes direkter Qt/GDI-Vergleich bleibt erfolgreich. Screenshot, startbares Versuchspaket und rohe Messquittungen im Ergebnisbericht. Unterstreichung, Dekorationen, Scroll-/Navigationsfallback, neue PDF-/Drive-/Ressourcenprüfung und persönliche Abnahme offen. Bestehende Arbeitsversion unverändert erhalten; kein Merge/Release/Produktdeployment. Zweistundengrenze eingehalten.

**B17-Fortsetzung nach neuem Nachtauftrag:** Die frühere Zweistundengrenze ist für diese Fortsetzung ausdrücklich aufgehoben. Zeilen-/Positions-/Rastercaches und binäre RGBA-Übertragung ersetzen die Ganzbild-PNG-Brücke; Original-GDI-Einzelglyphen und unabhängige eingebettete PDF-Geometrie bestehen auf `cb1686e` und `57b78f4`. B18 linksseitiger echter Compact-Bold ist darin umgesetzt, globale B17-Freigabe weiterhin offen. Gültige neue Messung des `57b78f4`-Pakets (49937660063): lange unveränderte Matrix P95 167/318 ms bei 125/150 %, deshalb **nicht fertig**. Feste längere CDP-Eingabe/Löschwiederholung besteht getrennt (P95 105,6/95,4 ms); kalter Dokumentbereich und parallele PDF-Erstausgabe bleiben Leistungshürden. Zusätzliche WebView2-Schriftfragmente an Rechtschreibmarkierungen konkret isoliert, nächste begrenzte Transport-/Markierungskorrektur in Prüfung. Keine Budgetlockerung, Schriftverdickung oder öffentliche Übernahme. Details einschließlich negativer Läufe und Prüfgrenzen in B17_LINE_PIPELINE.md; ursprüngliche Arbeitsversion bleibt erhalten.

**B17 weiterer Nachtstand:** e52d173 hält die ursprünglichen nativen Glyphen-/Bedienungs-, zwölf unabhängigen PDF- und elf Datei-/Konfigurations-/Ressourcenprüfungen ein, verfehlt aber weiterhin die Schreibgrenzen mit P95 140/248 ms (125/150 %). Keine Freigabe. Folgekorrektur ersetzt viele sichtbare Zeilen-Canvas-Flächen durch begrenzte Übernahme beschädigter Rechtecke in einer stabilen Anzeige; Originalzeilen bleiben gecacht, Text/Dokument/Undo/Speicherung gemeinsam. Dazu präzise Originalvorschübe für den belegten Chrome-160-Rundungsfehler und korrekte Font-/Maßstabsbereitschaft. Elf gezielte lokale Prüfungen bestanden, tatsächlich neue Windows-Glyphen-/Leistungs-/PDF-Qualifikation steht aus. Ressourcenänderung und Grenzen ausdrücklich in B17_LINE_PIPELINE.md; kein stillschweigender Abschluss.

## B18 – KADAITCHA Compact: linke Take-Ziffern fett

**Ausdrücklicher Formatwunsch vom 16.12.2026 nach direktem Fade-In-Vergleich:** Im Layoutprofil KADAITCHA Compact sollen die vorne/links stehenden Take-Ziffern fett gezeichnet werden. Betroffen sind die Take-Nummern, nicht pauschal Szenen- oder Seitennummern. Dieselbe beabsichtigte Formatierung im Editor und in der PDF-Ausgabe vorsehen, echten vorhandenen Bold-Schnitt verwenden. Keine pauschale Verdickung des Dialogtexts und keine künstlichen Kontur-/Schatteneffekte.

Der bisher geprüfte CSS-Pfad setzt Take-Dekorationen auf font-weight:normal. Die konkrete linke Nummernformatierung gezielt korrigieren, andere Profile nicht stillschweigend mitändern. Nummerierung, Positionierung, Text und Undo erhalten.

**Status:** Auf main weiterhin offen; auf isoliertem Draft-PR #15 mit echtem Bold links in Compact auf Bildschirm und PDF umgesetzt und gezielt geprüft. Keine pauschale Freigabe des noch offenen B17-Gesamtwegs. Getrennt von B17: Diese ausdrücklich gewünschte echte Fettschrift der Nummern ist keine Freigabe zur künstlichen Verdickung des gesamten Schriftbilds.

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

#### Gemeinsamer Stand nach PR #20, #21 und #22

**Gemeinsame Integration #20 + #21 + #22, 17.12.2026:** Eigener Folgebranch `integration/story-runtime-current`, Draft-[PR #23](https://github.com/StromschlagProductions/Stromscript/pull/23), vereint #20 / `0d24e4a` mit genau den fehlenden Deltas aus #21 / `10b6803` und #22 / `ae3e6f4`. Eine tatsächlich gebaute Windows-ZIP aus Programm `0363e40`, EXE `STROMSCRIPT.exe`, alle neuen Funktionen samt ursprünglicher GDI-Ausgabe bedienbar; Standard bleibt unverändert `runtime-analysis/1`, probabilistischer Kandidat nur optionaler Vergleich. 75 Modultests, 24 neue gebaute Chromium/WebKit-Fälle, sechs Offline-/Drive-/Updatefälle und zehn neue echte Windowsfälle bestanden; native GDI-/PDF-/Datei-/18-Projektprüfungen, 125/150-%-Schreibmatrix und feste Schreib-/Löschfolgen ebenfalls. **Volle Leistungsfreigabe offen:** PDF während fester Eingabe P95 130,7 statt höchstens 120 ms, drei lange Löschläufe mangels notwendiger Controllergenauigkeit nicht qualifizierbar. Kein Grenzwert gelockert, negative Messungen erhalten. Eine gemeinsame ZIP, echte Windows-Aufnahmen, genaue Quellen/Prüfsummen und konkrete technische Restarbeiten: [COMBINED_STORY_RUNTIME_RESULT.md](COMBINED_STORY_RUNTIME_RESULT.md). Persönliche/Fachmodell-/Live-Drive-Abnahmen separat erhalten. I01/I08/I18/I19 und B17/B18 berührt; kein Release, main-Merge oder Webdeployment. Die folgende Tabelle beschreibt die Herkunft vor diesem Anschluss.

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


#### Zuschaltbare Erzählmodell-Ebene auf der Szenen-Timeline – 16.12.2026

**Feature-Stand Auftrag B:** Auf `feature/narrative-timeline-overlays`, Code `86c6876`,
[PR #17](https://github.com/StromschlagProductions/Stromscript/pull/17), sind die fünf
Modellvarianten und eigene/Mystery-Schemata tatsächlich mit As abgegrenzter Timeline
(`0afbb9b`, PR #16) verbunden. Modellwahl, getrennte Zeitbasis, maßstäbliche
Phasenbänder, Orientierungspunkte, qualitative Erklärungen und validierbare eigene
Schemata sind im gemeinsamen Browser-/Tauri-Frontend implementiert. Lokale
Ansichtseinstellungen bleiben vom Manuskript getrennt. Browser-/Offline-/PDF- und
Cursor-/Auswahl-/Undo-Prüfungen selbst bestanden; gebündelte Windows-/CI-Nachweise im
[Ergebnisbericht](NARRATIVE_TIMELINE_RESULT.md). Die Windows-Funktion und der
unabhängige PDF-Vergleich bestehen; eine vollständige Windows-Latenzfreigabe bleibt
wegen 75-%-Ausreißern aus. Kontrollmessungen zeigen Ausreißer auch im unveränderten
Vorgänger (50 %); keine identische Ursache oder gelockerte Grenze wird behauptet.
Der gemeinsame PR bleibt als Entwurf gesichert. Modellreferenzen sind keine erkannten
Wendepunkte. [Varianten, Quellen und eigene Annahmen](NARRATIVE_MODELS.md), einschließlich
der blockierten externen Primärquellenprüfung. Mit B17 noch nicht integriert, kein
Merge/Release/Deployment; keine Kalibrierung oder neue KI-Integration beansprucht.
I01 und I19 sind durch den gemeinsamen Timeline-Stand berührt, I03 bleibt optional.


**Neue konkrete Verbindung von I03/I08 und I01:** Der Anwender möchte ein Erzählmodell auswählen und dessen dramaturgische Phasen, Orientierungspunkte und mögliche Wendepunktbereiche über/oberhalb der farbigen Szenenbalken auf derselben Timeline einblenden können. So lässt sich freiwillig vergleichen, wie die eigene Geschichte zeitlich zum gewählten Schema steht. Es handelt sich um eine Analysehilfe im über I19 erreichbaren Hauptarbeitsbereich, nicht um eine neue Pflichtstruktur des Skripts.

- Die bereits bestätigten Modelle erhalten: **Save the Cat, Hero's Journey/Heldenreise, Drei-Akt-Struktur, Story Circle und eigene Mystery-Modelle**. Weitere Modelle über einen erweiterbaren Modellkatalog ergänzen können. Keine vollständige Liste aller je erwähnten Modelle oder „tausender“ implementierter Schemata behaupten; gesicherte vorhandene Definitionen und gewünschte Erweiterungen getrennt führen.
- Schema-Ebene unabhängig ein-/ausblendbar; Szene, Dauer und kumulierter Zeitbezug bleiben lesbar. Ein Wechsel des Modells verändert weder Skripttext noch Szenenreihenfolge, Laufzeitprognose oder verbindlichen Kanon. Freies Schreiben ohne gewähltes Modell bleibt vollständig möglich.
- Bei vorhandener geschätzter Gesamtspielzeit oder bewusst gesetzter Zielspielzeit lassen sich modellabhängige relative Phasen auf die gemeinsame Minutenachse beziehen. Die verwendete Bezugsbasis sichtbar machen; eine vorläufige Laufzeitschätzung und ein unvollständiges Skript nicht als fertige Gesamtstruktur ausgeben. Ohne Zeitbasis bleiben qualitative Hinweise zu Inhalt und Struktur nutzbar.
- Modellpositionen als Orientierung bzw. modellabhängige Bereiche anzeigen, nicht als universell richtige feste Minuten oder automatisch erkannte Tatsachen. Keine starren Warnungen, Pop-ups oder „Fehler“-Wertungen allein wegen einer Abweichung vom Schema.
- **GEORGE / Story Architect** kann den gewählten Rahmen mit Figurenentwicklung, Konflikten, Wendepunkten, Treatment und Skriptbezügen verbinden; hilfreiche Fragen und nachvollziehbare Vorschläge geben. **STEVEN / Director** kann dieselben Szenen hinsichtlich hörbarer Vermittlung, Inszenierung, Rhythmus, Spannung, Pausen und Übergängen besprechen. Beide verwenden denselben aktuellen Dokument-/Szenenbezug und kennzeichnen Interpretation/Vorschlag gegenüber bestätigtem Kanon. Keine eigenmächtige Textänderung oder automatische Umformung in ein Schema.
- Modellreferenz, grafische Einblendung und alle sonstigen geeigneten Fachfunktionen sollen unabhängig von KI im gemeinsamen Web-/Desktop-Kern funktionieren. Weitergehende GEORGE-/STEVEN-Auswertung bleibt eine umfassende optionale Ergänzung über fachlich geeignete Bereiche hinweg. STORYFORGE und eine lokale Ollama-Anbindung sind vorgesehene Bausteine, keine pauschale Desktop-Beschränkung der Fachfunktionen; keine kostenpflichtige Voraussetzung und kein obligatorischer Cloudtransfer.
- Keine manuelle Beat-, Spannungs- oder Figurenpflege voraussetzen. Eine Zeitproportion allein ist keine automatisch ermittelte Spannungskurve. Spätere analytische Zuordnungen müssen ihre Herkunft/Unsicherheit erkennbar lassen und dürfen nicht als sichere Szenenerkennung vorgetäuscht werden.
- Vorhandenen Spielzeitadapter wiederverwenden; zusätzliche Modell-/KI-Analyse nicht auf den kritischen Tastaturpfad legen. Nur zur passenden Dokumentidentität und Revision gehörige Ergebnisse anzeigen; bei ausgeblendeter Ansicht unnötige Berechnung vermeiden.

**Status nach Auftrag B:** Modellvarianten und Erklärungen im abgegrenzten gemeinsamen Feature-Stand implementiert und mit As Timeline verbunden; Nachweise oben. Persönliche Gestaltungsabnahme, B17-Zusammenschluss und produktive Bereitstellung sind damit nicht behauptet.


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

**Lieferstand Auftrag A:** Auf `feature/scene-timeline` als echte Web-/Tauri-Arbeitsansicht umgesetzt: Timeline-Eintrag, zeitproportionale Szenenbalken, Minutenachse, Gesamtspielzeit und Tabelle. Derselbe Runtime-Host bedient Fußanzeigen und Timeline; dokument-/revisionsgebundener Snapshot- und Achsenvertrag für B. Geprüfter Feature- und Integrationsstand: [TIMELINE_RESULT.md](TIMELINE_RESULT.md). Noch nicht mit B oder B17 zusammengeführt und nicht produktiv veröffentlicht. Fachliche Kalibrierung/ACTORIST-Gleichstand bleiben offen.

**Aktueller Umsetzungsauftrag vom 16.12.2026:** Auf ausdrücklichen Wunsch jetzt zwei zusätzliche Entwickler parallel zu B17 einsetzen: A implementiert die nutzbare Szenen-Timeline, B die Erzählmodelle und anschließend deren gemeinsame Feature-Integration. Verbindliche Aufgabenabgrenzung, Codebasis, Schnittstelle und Nachweise: [PARALLEL_TIMELINE_AUFTRAG.md](PARALLEL_TIMELINE_AUFTRAG.md). Frühere Aussagen, diese Ideen starteten noch keinen Auftrag, beschreiben den damaligen Stand. Diese Dokumentation startet keine externen Sitzungen automatisch; Produktcode ist dadurch noch nicht umgesetzt.

#### Szenen-Timeline nach ACTORIST-Referenz – konkretisiert am 16.12.2026

**Nächste Entwicklungsstufe · eigener B-Stand vom 17.12.2026:** Auf Basis von
PR #18 / `ef4f9d9` ist die interaktive Szenen- und Figurenanalyse in
`feature/story-room-scene-analysis`, [PR #21](https://github.com/StromschlagProductions/Stromscript/pull/21),
implementiert: gekoppelte Balken-/Tabellenwahl, expliziter Szenensprung und normale
Rückkehr, aktuelle Schreibszene am aktiven Auswahlende, Kurzinfos, optionale
Figurenspuren und überschneidungsbewusste Zeitaufschlüsselung. Der Nachtrag auf
`e7eee79` ist ebenfalls umgesetzt: vollständige, zentrierte Phasentitel bei
unveränderter Schriftgröße und gemeinsamer, inhaltsabhängiger Reihenhöhe. Auftrag:
[STORY_ROOM_ANALYSE_AUFTRAG.md](STORY_ROOM_ANALYSE_AUFTRAG.md); tatsächlicher
Programm-/Prüf-/Buildstand mit echten Aufnahmen:
[STORY_ROOM_ANALYSIS_RESULT.md](STORY_ROOM_ANALYSIS_RESULT.md).
Die Figurenmarkierung belegt Sprechtext, keine durchgehende Anwesenheit. Dialog
und Erzähler bleiben ohne eindeutiges Typmerkmal gemeinsame Sprechzeit. Zeitkern,
Projektformat, Drive und Schrift/GDI bleiben erhalten. Die B-Vergleichsversion ist
kein gemeinsamer B17-Windows-Build; dessen Integration liegt beim Hauptentwickler.
I01 / I08 / I18 / I19 berührt. Ältere Abschnitte darunter bewahren ihren jeweiligen
historischen Stand. Die aktuellen Auftrags-/Integrationshinweise auf main
`ab5650d` wurden gelesen; fremde Arbeitsbranches und öffentliche Workflows bleiben
unverändert.

**Story Room · Anschlussstand 17.12.2026:** Auf ausdrücklichen Auftrag jetzt der
Menüpunkt **Story Room direkt unter Skript**, bei erhaltener Bereichs-ID 6. Er öffnet
direkt die integrierte Timeline. Führende Nullen einschließlich korrekter Nummerierung
mit Vorspann, kleiner aufklappbarer Hilfe-Button mit dem vollständigen gelieferten
Text, verständliche geschätzte Spielzeit und zurückhaltende Übersicht sind auf
`feature/narrative-timeline-overlays` / PR #17 implementiert. Modelloptionen,
Erläuterungen, Quellen und Rechenspannen erscheinen nur auf Wunsch. Verbindlicher
Auftrag: [TIMELINE_HILFE.md](TIMELINE_HILFE.md); tatsächlicher Code-/Build-/Prüfstand
und echte Appbilder: [STORY_ROOM_RESULT.md](STORY_ROOM_RESULT.md). Die neue
Menübezeichnung ersetzt „Timeline“ als Navigationseintrag; ältere Nachweise unten
beschreiben ihren damaligen Stand. Keine Änderung am parallelen Schrift-/GDI-Umbau,
keine neue Qt-Fachimplementierung und kein Merge/Release/Deployment.

#### Story Room und Windows-Schriftausgabe zusammenführen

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
- Die frühere Bedienergänzung ist durch [STORY_ROOM_ANALYSE_AUFTRAG.md](STORY_ROOM_ANALYSE_AUFTRAG.md) konkret beauftragt und im oben benannten eigenen B-Stand implementiert. Klick wählt in der Übersicht; Doppelklick oder „Im Skript öffnen“ springt bewusst. Die normale Rückkehr erhält die Schreibposition.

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


## Arbeitslauf 16.12.2026 – Folge-PR #12, begrenzte Umsetzung

Eigenes Arbeitsverzeichnis und `feature/navigation-workflow`, auf PR #11 (`5e06974`, Programm `d660602`) aufbauend. Aktuelle Regeln und main-Katalog bis `8bb9c8e` eingelesen. Zwei-Stunden-Budget: 16:13:36–18:13:36 UTC. Kein Merge, Release oder produktives Deployment. Die öffentliche Anwendung bleibt unverändert. Ausführliche Nachweise, unveränderte Grenzen und verbleibende Arbeiten: [NAVIGATION_RESULT.md](NAVIGATION_RESULT.md).

- **I19 als neue Testfassung umgesetzt:** reine Navigation links ab Fensteroberkante, Pfeil und tatsächlicher Projektname auf Menüleistenhöhe, auch eingeklappt. Menü, Werkzeuge, Dokumenttabs und Editor teilen die Platzverschiebung. Bestehende Verwaltungen im getrennten Hauptbereich; Skript erhält Auswahl, Scrollanker und Undo. Umkehrbare Bewegung, Tastaturzugang, reduzierte Bewegung, schmale Fenster. Keine persönliche gestalterische Abnahme behauptet.
- **B14 umgesetzt und gezielt geprüft:** nach Rolle/Enter führt Tab im leeren Dialog zur Spielanweisung, danach Dialog desselben Takes. Geschriebener Dialog/Tab bleibt SFX. Ctrl+Enter bleibt erhalten.
- **B15 erster durchgängiger gemeinsamer Speicherweg umgesetzt:** normales Speichern mit Geräteabgleich, persistierter expliziter Freigabeabsicht, gemeinsamer kompakter Öffnen-Liste, Wiederaufnahme nach Offlinephase, getrennten lokalen/Datei-/Cloudquittungen. Kein ungefragtes Hochladen alter Bestände bei Anmeldung. Native geschützte Anmeldung kann ohne Browserdialog wiederaufgenommen werden; Kontowechsel und späte Ergebnisse bleiben geprüft. Persönlicher echter Google-Zweigeräteablauf und seltene Legacy-Zuordnungen bleiben offen. Bestehende Konfliktschutzmechanismen bleiben erhalten.
- **B16 teilweise umgesetzt:** auftragsgebundene Projektnamen für Ausgaben; neue Windows-Sicherungen intern, exklusive Windows-Sperre am selben Handle beim Schließen entfernt. Nichtleere/fremde Sperrdateien und echte alte Sicherungen werden nicht pauschal gelöscht. Sicherer Umgang mit nach Prozessabbruch liegengebliebenen atomaren Temporärdateien noch offen; persistentes Unix-Lockverhalten unverändert. Daher keine vollständige B16-Abnahme.
- **B17 begrenzt untersucht, nicht gelöst:** tatsächlich geladener Courier-Prime-Regular-Schnitt, 16 px/12 pt, Gewicht 400 bestätigt. Kein belastbarer bytegenauer Vergleich zur tatsächlich von Fade In geladenen lokalen Datei und dessen Rasterpfad. Keine künstliche Verdickung und keine neuen Papier-/Schrifteinstellungen.
- **I05 erste benutzbare Generatorstufe umgesetzt:** Rollen und Probetakes auswählen, Castingaufruf erzeugen, vollständig bearbeiten, BBCode/HTML/Text kopieren und exportieren. Bestehende Projektdaten, keine zweite Rollenhaltung, keine Veröffentlichung. Abschluss-/Sprecherbriefe und lokale eingebettete Coverübernahme bleiben offen; öffentliche HTTPS-Coveradresse wird unterstützt.
- **B18 bleibt offen:** neu auf main präzisierter echter Bold-Schnitt ausschließlich für linke KADAITCHA-Take-Ziffern samt PDF; keine beiläufige Schriftänderung in diesem Lauf.

Windows-Leistungsgrenzen bleiben unverändert. Bestandenes Testteilgebiet ist keine persönliche Abnahme. Bekannte 50/75-%-Probleme, nicht abgeschlossene Windows-Vorgängervergleiche und Fontnachweise werden ausdrücklich im Ergebnisbericht geführt. Neue Hosting-Suche unterbleibt; HTTPS-Vorschau bleibt blockiert.


Abschlussquittung Programm `78339af` / Folge-PR #12: Web 417 bestanden, 107 bedingt übersprungen; native Dienst-/Dateiprüfungen und 18-Projekte-Dauerlauf bestanden. Windows mit aktivierter Spielzeit: 100/125/150/200 % bestehen, **50/75 % bleiben mit P95 145/146 ms über 120 ms**, Gesamtjob daher rot. Separater fester Vorgängervergleich, Bewegung 125/150 % und tatsächliche native Dateibindung 125/150 % bestehen. Keine Grenzlockerung; B17/B18, vollständiges B16 und weitere I05-Briefe bleiben wie oben offen. Artefakt-/Messlinks und genaue Grenzen in NAVIGATION_RESULT.md.


## Oberflächenfolgeauftrag 16.12.2026 – PR #13

Eigener Folgebranch `feature/brand-navigation` auf PR #12 (`9c275b1`, Programm `78339af`). Neueste main-Präzisierungen bis `17fcc8e` gelesen; Claudes parallele Schriftuntersuchung bleibt unberührt. Umfang ausschließlich Markenkopf, Anordnung/Bewegung und Auflösung des zusätzlichen Werkzeugdialogs. Kein Merge, Release oder produktives Deployment.

Die neueste direkte Vorgabe ersetzt ältere Projektkopf-Varianten: Links oben ausschließlich originales weißes Stromschlag-Audio-Logo und **„STROMSCRIPT“ vollständig in Großbuchstaben**. Keine Wiederholung des Projekttitels, keine Zusatzmetadaten. Rechts kein Ersatzbranding. Die neueste direkte Präzisierung ersetzt die frühere bündige Anordnung: Navigationszeilen beginnen eine vorhandene Zeilenhöhe tiefer als die rechte Skriptoberkante; der höhere Markenkopf zentriert Logo/Wortmarke. Rechte Kopfzeilen und Editor rücken nicht nach unten. Pfeil auf oberer Menüleistenhöhe. Weiche umkehrbare Bewegung um 500 ms, gemeinsame linke Kante der rechten Umgebung, kontinuierliche Breite und unveränderte zentrierte Blattgröße. Bei sehr schmalen Fenstern bis 700 px bleibt eine bewusst abweichende temporäre Überlagerung mit erreichbarem Pfeil; dies ist keine persönliche Abnahme.

**Teststand `fd7930e`:** Anordnung, 500-ms-Bewegung und reguläre Menüzugänge statt `toolbar-more` umgesetzt. 24 gezielte Prüfungen im Vorstand, anschließend 11 Navigations-/Bewegungsprüfungen einschließlich echter App-Aufnahmen am eingefrorenen Endstand sowie die UI-100/150/200-Kopfprüfung bestanden. Typ-/Produktionsbuild und Web-Testpaket bestanden. Die neue Breitenbeobachtung liest ausschließlich die äußere Arbeitsfläche/den bestehenden Rahmen; Öffnen/Schließen verändert weder Dokument noch Auswahl/vertikalen Scrollstand und löst keine zusätzliche Vollanalyse, Absatzmessung oder Dokumentablage aus. Einzelheiten und Messquittungen in [BRAND_NAVIGATION_RESULT.md](BRAND_NAVIGATION_RESULT.md).

**Offene Originaldateien:** Die im Chat gezeigte/benannte `StromschlagAudioLogo.webp` (780 × 772) liegt hier noch nicht als zugängliche Originaldatei vor. Die Testfassung zeigt ausdrücklich provisorisch das bisherige 202 × 200-PNG, weiß per Filter und mit unveränderten Proportionen. Die aktuelle Größen-/Originaldateianforderung ist dadurch nicht vollständig erfüllt. Die originale Bohemian-Typewriter-TTF/OTF fehlt ebenfalls. Ihre neu verlangte feste Einbindung ohne Zusatzinstallation/Dateiauswahl, einschließlich Neustart/PDF, ist deshalb **blockiert**; keine Ersatzschrift eingebunden. Courier Prime 12 pt bleibt unverändert. Persönliche Sichtabnahme weiterhin offen; frühere B14–B18- und I05-Restarbeiten bleiben erhalten.

Die direkte jüngste Korrektur des Anwenders lautet ausdrücklich **STROMSCRIPT**, alle Buchstaben groß; sie ersetzt die zwischenzeitliche falsche Interpretation des Assistenten als „Stromscript“. Keine Änderung der Skriptschrift.


Bereitstellung PR #13 / Programm `fd7930e`: Windows-Artefakt `STROMSCRIPT-Markenkopf-Windows` aus Lauf `49886024785` verfügbar. Lokale finale 224-Seiten-Schreibprüfung 125/150 % P95 57/58 ms, unabhängige finale CI-Webprüfung 44/33 ms, jeweils alle unveränderten Grenzen bestanden. Ein früher lokaler Zwischenlauf hatte 238 ms längstes Zeichen und 614 ms Stau; Ursache nicht abschließend belegt, Rohdaten bleiben im Ergebnisbericht. Original-WebP/Bohemian und persönliche Abnahme weiterhin offen; keine pauschale Fehlerfreiheits-/Performancefreigabe.


Aktueller Menüstand **`b826f34`**: zusätzlicher Kopfplatz und um eine Zeilenhöhe tiefere Navigation umgesetzt; 12 lokale gezielte Chromium-Prüfungen und vier fokussierte WebKit-CI-Fälle (kalter Wechsel, Bewegung 125/150 %, schmale Menüwege) bestanden. Die ResizeObserver-Rückkopplung der Kopfzeilen wird außerhalb ihrer Zustellung aktualisiert; fehlgeschlagene reine Zentrierungs-RAF-/Cacheversuche sind im Ergebnisbericht dokumentiert. Windows-Paket und echte neue Aufnahmen dort verlinkt. Persönliche Bewegungsabnahme, Original-WebP und feste Original-Bohemian-Einbindung bleiben offen. B17 nun als eigener Hauptauftrag auf isoliertem Folgebranch/PR #15 begonnen; Qt-/GDI-Referenz `0e06526` / Lauf 49891779903 ist keine Leistungsquittung dieser Integration. Keine zweite Qt-Produktlinie, kein Merge/Release/Produktdeployment.

Endquittung Web `b826f34` / Lauf 49896400451: **423 bestanden, 107 bedingt übersprungen**, zusätzliche fokussierte WebKit-Fälle, Offlinepaket, 18-Projekte-Ressourcenlauf und PDF/Eingabe/Undo bestanden; 125/150 % P95 **34/26 ms**, alle unveränderten Grenzen. Native Windows-Endquittung und unabhängiger PDF-Vergleich getrennt ergänzen. Diese Menümessungen sind kein B17-Nachweis.

Menüstand `b826f34`: Windows-Lauf 49896400668 einschließlich Dateisicherheit, B08-Softwaretest, parallelem PDF/Eingabe/Undo, 18-Projekte-Ressourcenlauf und **unabhängigem Windows-/Chromium-PDF-Vergleich erfolgreich**. Native 150 % P95 37 ms/32 Zeichen, 125 % 56 ms/8 Zeichen; weitere Stufen 100/200/50/75 % bestehen. Stichprobengrößen und historische Fehlmessungen im Ergebnisbericht; keine pauschale B17-/Gestaltungsabnahme.


**B17-Fortsetzung – Rasteridentität und unabhängiger Import-Löschfall:** b22879c erhält Original-GDI-Pixel und korrekten eingefrorenen Ausgabe-/Undo-Zustand, verfehlt jedoch lange Schreibmatrix (P95 130/140 ms) und Wiederholungslöschen (rund 900 ms). Nachfolgender Quellstand behebt nachgewiesene Renderer-Schreibschutzübersteuerung und geräteabhängige PDF-Metrikrundung; beide separat geprüft. Konkreter Cachefehler bei wachsender Zeilenkapazität reproduziert und behoben: Rückkehr zum identischen Text benötigt keine neue Rasteranfrage, alte Pixel werden nachweislich gelöscht. Neuer fester 20-ms-Löschfall prüft zusätzlich vorhandenen importierten Text ohne vorherige Tippcache-Erwärmung. 13 gezielte lokale Fälle bestanden; vollständiger tatsächlicher Windows-Nachweis dieses Folgeprogramms steht aus. Keine Grenzlockerung, kein neuer Loopback-Produktdienst; negativer Diagnoseversuch entfernt, Nachweise in B17_LINE_PIPELINE.md erhalten. Gesamtziel noch offen; ursprüngliche Arbeitsversion bleibt verfügbar.


**B17 7144cb7 / nächster Rückkanalversuch:** tatsächlicher Windows-Lauf 49966996123 besteht Originalpixel, zwölf aktuelle unabhängige PDF-Geometriefälle, elf Datei-/Konfigurations-/Ressourcenfälle und funktionales Undo/Redo. Er bleibt bei langer Eingabe (P95 146/158 ms) und importiertem Wiederholungslöschen (699/1.119 ms) negativ. Keine Fertigmeldung. Folgende begrenzte Korrektur ersetzt ausschließlich die verzögerte Pixelantwort durch einen anonymen, für JS nur lesbaren WebView2-Puffer; feste native Engine, Originalfont, gemeinsame Dokument-/Undo-/Speicher-/Spielzeitlogik bleiben erhalten. Neue Empfangs-/Fehler-/Lebensdauer- und kontrollierte Löschsimulation lokal bestanden, echte Windows-Qualifikation noch ausstehend. Zusatzressource bis 33 MiB Mapping pro Fenster und höchstens 64 ausstehende Befehlsquittungen, Details und Grenzen in B17_LINE_PIPELINE.md. Kein Netzwerkdienst/CSP-Umbau, Merge/Release/öffentliches Deployment.


**B17 3bd46df / Empfang und richtige Fertigquittung:** nativer Schrift-/Bedienungs- und zwölfteiliger PDF-Nachweis bestanden, Tippen und warme Löschfolge bestehen, aber importiertes Löschen bleibt bei 669/621 ms negativ. Lange 125-%-Matrix besteht, 150 % P95 122 ms und ein Zeichen 243 ms bleiben über den unveränderten Grenzen. Parallele Ausgabe/Undo besteht. Ressourcenlauf nach drei Dokumenten wegen fehlendem nächsten Projekt-Tab abgebrochen, Ursache offen; zehn übrige Datei-/Konfigurationsfälle bestanden. Folgekandidat behebt reproduziertes Liegenbleiben bereits veröffentlichter Pixel bei verzögerten Timern durch zusätzlichen Empfang am Bildtakt und verhindert nachgewiesene verfrühte Quittungen neuer Absätze vor ihrer Sichtbarkeitsermittlung. Originalzeichner, Layout-/Framebündelung und Speicherlogik bleiben erhalten. Tatsächlich neuer Windows-Leistungs-/Ressourcennachweis erforderlich; B17 weiterhin offen. Einzelheiten/negative Kontrollversuche in B17_LINE_PIPELINE.md.


**B17 – Fertigmeldung statt verzögerter Pixelabholung:** Der genaue ec107b7-CPU-Vergleich (Prüfstand eea9977 / 49978878474) belegt keinen Vorteil; keine Übernahme der diagnostischen Kontextänderung. Der folgende Programmversuch meldet fertig veröffentlichte Originalpixel unmittelbar aus dem nativen Host, prüft zusätzlich die Fenster-/Puffergeneration und quittiert die Annahme getrennt vom tatsächlichen Bild. Höchstens ein nativer Austausch gleichzeitig, Fehler-/Timeout-/Lebensdauerschutz erhalten. Sieben lokale Empfangsfälle und Produktionsbuild bestanden; neuer tatsächlicher Windows-Nachweis erforderlich. Keine B17-Abnahme und keine Veränderung an Originalfont, 12 pt, Papier, Undo oder Speicherlogik. Details und negative Befunde in B17_LINE_PIPELINE.md.


**B17 – struktureller Fortschritt bei fortlaufender Eingabe:** Programm 8bdbe9c / Lauf 49979873673 besteht erstmals die tatsächliche lange native 125/150-%-Matrix (P95 90/112 ms), Originalpixel, aktuelle PDF-Vergleiche und alle elf Sicherheits-/Sitzungsfälle. Kaltes Wiederholungslöschen bleibt 1.155/1.645 ms negativ, PDF-Eingabe ein Zeichen 121 statt höchstens 120 ms. Ursache konkret: jede der 16/24 fertigen kalten Antwortversionen wird nach weiterer Eingabe verworfen. Der Folgestand hält eine laufende Projektion bis zur Übernahme unverändert und kompiliert dann die neueste zusammengefasste Autorenrevision. Die tatsächlich gezeigte ältere Revision wird eigenständig bestätigt, niemals als neuester Text. Gezielte Dokument-/Positions-/Framebuffer-Gegenprobe und feste lokale Löschfolge bestehen (130,6 ms, kein Verwerfen); tatsächliche Windows-Qualifikation folgt. Keine Abnahme aus lokaler Simulation; Grenzen, Originalfont und gemeinsamer Autorenzustand unverändert. Details in B17_LINE_PIPELINE.md.


**B17 – 3e4bd18 / sichtbarer Vorderstand:** Tatsächlicher Windows-Lauf 49982404888 besteht beide langen Matrizen und erstmals die vollständige formale Taktfolge; PDF während Eingabe bleibt 128,8 ms > 120 ms. Originalpixel, aktuelle PDF-Geometrie und sämtliche elf Sicherheits-/Sitzungsfälle bestehen. Eine stärkere Frame-Gegenprobe widerlegt jedoch die bisherige reine Empfangsquittung als vollständigen sichtbaren Nachweis: Vor dem nächsten fertigen Raster wurden schon alte Pixel mit neuen Positionen vermischt. Daher keine Abnahme aus den grünen Taktzahlen. Folgestand hält die vorhandene eine Displayfläche als kohärenten Vorderstand bis zur nächsten vollständigen Revision, prüft dessen Identität und erhält reine Bewegung ohne Skalierung. Tatsächlicher Rollenbereichswechsel während ausstehender Antwort sowie Text/Auswahl/Scroll/Undo abgesichert; 18 lokale Invarianten bestehen. Grenzen unverändert, erneute Windows-Qualifikation nötig. Details und genaue negative/positive Gegenproben in B17_LINE_PIPELINE.md.


**B17 – benutzbarer nativer Vergleichsstand 4d61233:** Windows-Lauf 49984511894 vollständig erfolgreich einschließlich Originalpixeln, aktueller PDF-Geometrie, unveränderten 125/150-%-Matrizen (P95 84/119 ms), gültiger kalter Löschfolge (160/112 ms), PDF während Eingabe (maximal 94 ms, richtiger Snapshot/Undo) und allen elf Sicherheits-/18-Projekt-Sitzungsfällen. Sichtbarer Vorderstand und Projektion bleiben kohärent, tatsächliche Frames und Rollenbereichswechsel mit Gegenproben geprüft. Startbares Paket und kompakter Bericht in B17_CURRENT_RESULT.md. Zusätzliche Zoomprüfung am selben unveränderten Paket und persönliche Schriftabnahme bleiben getrennt offen; keine vollständige Produktfreigabe, kein Merge/Release/Produktdeployment. Historische negative Messungen bleiben erhalten.


**B17 – ergänzende Zoomquittung und Übergabe:** Prüfstand 54c21dc / Lauf 49986375446 verwendet nach VERSION-/EXE-SHA256-Prüfung exakt Programm 4d61233. Originalpixel/Bedienung und unveränderte lange Schreibmatrix zusätzlich bei 100/200/50/75 % bestanden (P95 64/75/107/109 ms, je 32 Zeichen). Keine Einschränkung oder Entfernung der kleinen Stufen nötig, kein neuer Programmbau. Eindeutig bezeichnetes Windows-Paket STROMSCRIPT-B17-GDI-4d61233-Windows und alle Nachweise in B17_CURRENT_RESULT.md. Technisch benutzbarer B17-Vergleichsstand; persönliche Schriftabnahme, fehlendes Original-Bohemian und separate WebKit-Navigationsfehler bleiben offen. Keine pauschale Produktfreigabe und keine Rücknahme früherer Anforderungen. Unveränderte breite Browserprüfung dokumentiert drei Menü-Bewegungsfälle; keine Nebenreparatur oder gelockerte Kriterien. Der abschließende Dokumentationsstand verändert keinen Programmcode.


**Gemeinsame Integration #15 + #18 begonnen:** Eigener Branch `integration/current-web-native`. PR #15 (Programm 4d61233, Bericht acb741b) und PR #18 (Programm 055bb9c, Bericht ef4f9d9, einschließlich #16/#17) über gemeinsamen Vorfahren 1dd4741 genau einmal zusammengeführt. Aktuelle main-Anforderungen bis 4c47474 erhalten. Typprüfung, Produktionsbuild und 21 gezielte lokale gemeinsame Fälle bestanden; tatsächliche neue Windows-/Browserpaketprüfung folgt. Ein Runtime-Dienst, GDI erhalten, Browserupdates ausschließlich im Browser; Testadapter und Testauswahl beider Seiten vereinigt. Gemeinsamer Nachweis in INTEGRATED_WINDOWS_RESULT.md. Keine Übernahme früherer Leistungswerte als Integrationsquittung, kein Merge nach main, Release oder Webdeployment.


**Gemeinsamer integrierter Windows-Teststand – 17.12.2026:** Programm `3c5bbea303a190186c56ea1408861083ff1d023c`, Draft-PR #20, vereinigt PR #15 und #18 einschließlich #16/#17. Ein Runtime-Dienst, native originale Courier Prime mit echten 12 pt, gesamte dunkle Navigation, Story Room/Timeline/fünf Modelle/Hilfe, Projekt-/Casting-/Sprecherausgaben sowie gemeinsamer Speicher-/Drive-Weg erhalten. Rechte Szenentitel wie nachgereicht 14,4 px × UI-Skalierung bei unverändertem Gewicht/Nummern/Seitenangaben; keine Skript-/PDF-Schriftänderung. Zusätzlich realen nativen Quittungsrückstau aus längerer Eingabe behoben, Schutzgrenze 64 beibehalten, HTTP-/Body-Lebensdauer höchstens ein eigener Zeichenauftrag. Alle sechs langen Matrizen, feste Taktfolge, PDF-Eingabe und 320-fache Löschprobe in abschließenden Prüfungen am identischen Paket bestanden; 501 Browserfälle plus gebaute Browser-/native PDF-/Datei-/18-Projekt-Nachweise. Frühere negative Sitzungsergebnisse ausdrücklich erhalten; ihre gesamte Ursache nicht bewiesen. Persönliche Freigaben, fehlendes Original-Bohemian und private Live-Drive-Abnahme bleiben getrennt offen, keine perfekte Fehlerfreiheit behauptet. Ein eindeutig bezeichnetes Windows-ZIP und echte Aufnahmen in [INTEGRATED_WINDOWS_RESULT.md](INTEGRATED_WINDOWS_RESULT.md). Kein Merge nach main, Release oder Webdeployment.
