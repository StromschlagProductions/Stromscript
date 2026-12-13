# STROMSCRIPT 0.2 DEV
## CLASSIC REFINEMENT & LIVE TIMELINE

Repository:
https://github.com/StromschlagProductions/Stromscript

Weiterentwicklung der bestehenden Version 0.1 DEV.

Die erste Windows-Version wurde vom Hauptanwender gestartet und einer ersten Sichtprüfung unterzogen. Das technische Fundament ist vorhanden, die Anwendung entspricht jedoch hinsichtlich Gestaltung, Formatierung und hörspielspezifischer Funktionen noch nicht den endgültigen Anforderungen.

Führe eine grundlegende Überarbeitung der bestehenden Anwendung durch. Keine Neuentwicklung von Grund auf.

Berücksichtige sämtliche bestehenden Projektvorgaben, insbesondere AGENTS.md und die bisherige Entwicklungsdokumentation.

---

# 1. Verbindliche Prioritäten

1. Professionelles klassisches Hörspiellayout.
2. Intuitiver Schreibkomfort.
3. Automatische Szenen- und Take-Nummerierung.
4. Zuverlässige Seitendarstellung.
5. Druck und PDF-Export.
6. Hochwertige Benutzeroberfläche.
7. Automatische hörspielspezifische Auswertungen.
8. Erste mathematische Live-Spielzeitberechnung.

Der bisherige Grundsatz bleibt unverändert:

**Der Autor schreibt. Das Programm organisiert, berechnet und analysiert. Nicht umgekehrt.**

Keine Causality-artige Komplexität. Keine verpflichtende Datenpflege.

---

# 2. Exaktes CALVARIA-Layout übernehmen

Die folgenden Werte wurden direkt aus dem originalen Fade-In-Dokument CALVARIA ausgelesen.

Diese Werte sind keine Schätzungen und ersetzen das bisherige angenäherte Standardlayout.

## Seiteneinstellungen

- Papierformat: DIN A4.
- Seitenbreite: 210 mm.
- Seitenhöhe: 297 mm.
- Oberer Seitenrand: 24,8 mm.
- Unterer Seitenrand: 22,6 mm.
- Linker Seitenrand: 29,9 mm.
- Rechter Seitenrand: 29,9 mm.
- Grundschrift: Courier Prime.
- Schriftgröße: 12 pt.
- Grundzeilenabstand: 6 Zeilen pro Inch, entsprechend 12 pt.
- Elementabstandsfaktor: 1,15.
- Seitenzahlen oben rechts.
- Seitenzählung beginnend bei 1.
- Seitenzahlenformat: Zahl mit nachfolgendem Punkt.

Alle Einstellungen innerhalb der Anwendung in Millimetern statt Inch darstellen.

DIN A4 ist der verbindliche Standard.

## Absatzdefinitionen

Alle nachfolgenden Einzüge beziehen sich auf den jeweiligen Seitenrand.

| Element | Linker Einzug | Rechter Einzug | Schrift |
|---|---:|---:|---|
| Szenenüberschrift | 0 mm | 0 mm | Courier Prime 12 pt, fett, unterstrichen |
| Handlung | 0 mm | 0 mm | Courier Prime 12 pt |
| Rollenname | 63,5 mm | 0 mm | Courier Prime 12 pt |
| Dialog | 33 mm | 25,4 mm | Courier Prime 12 pt |
| Sprecher-Regie | 50 mm | 30 mm | Courier Prime 12 pt |

Wichtige Besonderheit:

Der Rollenname wird im CALVARIA-Layout nicht tatsächlich zentriert. Er ist linksbündig und besitzt einen festen linken Einzug von 63,5 mm.

Dadurch beginnen alle Rollennamen exakt an derselben horizontalen Position. Diese traditionelle Drehbuchgestaltung ist ausdrücklich erwünscht.

Originale Absatzabstandsparameter:

- Szenenüberschrift: spacebefore 2.0.
- Handlung: spacebefore 1.0.
- Rollenname: spacebefore 1.0.
- Sprecher-Regie: spacebefore 0.0.
- Dialog: ursprüngliche Standarddefinition ohne zusätzlichen expliziten spacebefore-Wert.

Die Fade-In-Abstandsparameter sind hinsichtlich ihrer tatsächlichen Auswirkung korrekt nachzubilden und nicht ungeprüft als Millimeterwerte zu interpretieren.

Szenenüberschriften, Rollennamen und Sprecher-Regie sollen mit dem folgenden zugehörigen Absatz zusammengehalten werden.

Keine automatische neue Seite bei jeder Szene im CALVARIA-Profil.

---

# 3. Alternative Layoutprofile

Implementiere eine Architektur für frei umschaltbare Layoutprofile.

## CALVARIA Classic

Verbindliches Standardlayout gemäß Abschnitt 2.

## KADAITCHA Compact

Originalwerte:

- DIN A4.
- Seitenränder oben 24,8 mm, unten 22,5 mm, links und rechts 29,9 mm.
- Courier Prime 12 pt.
- Szenenüberschrift: Bohemian Typewriter 14 pt, unterstrichen.
- Rollenname: linksbündig, fett, kein zusätzlicher Einzug.
- Dialog: links 20 mm, rechts 0 mm.
- Sprecher-Regie: links und rechts jeweils 20 mm, kursiv.
- Szenennummer links.
- Take-Nummer links.
- Neue Szene beginnt im Original auf einer neuen Seite.

Die im Original teilweise verwendeten Farben sind optional und sollen nicht zwangsweise übernommen werden.

## Hybrid

- CALVARIA-Dialoglayout.
- Optionale Bohemian-Typewriter-Szenenüberschriften.
- Weitere individuelle Einstellungen.

Der Wechsel des Layoutprofils darf niemals den Skriptinhalt verändern.

Benutzerdefinierte Profile sollen dauerhaft gespeichert werden können.

Bohemian Typewriter muss lokal importierbar bleiben. Keine ungeprüfte öffentliche Weiterverbreitung der Schriftdatei.

---

# 4. Automatische Großschreibung

Szenenüberschriften und Rollennamen müssen automatisch in Großbuchstaben dargestellt werden.

Beispiel:

Eingabe:

`int. labor - nacht`

Darstellung:

`INT. LABOR - NACHT`

Eingabe:

`Darius`

Darstellung:

`DARIUS`

Der Anwender darf nicht gezwungen werden, dafür die Umschalttaste oder Feststelltaste zu verwenden.

Die Funktion muss mit Autovervollständigung, deutschen Sonderzeichen, Einfügen von Text und Undo/Redo korrekt zusammenarbeiten.

---

# 5. Automatische Szenen- und Take-Nummerierung

Diese Funktion ist für Hörspielskripte unverzichtbar.

## Szenennummerierung

- Automatisch.
- Fortlaufend ab 1.
- Standardmäßig links neben der Szenenüberschrift.
- Aktualisierung bei Einfügen, Löschen und Verschieben.

## Take-Nummerierung

- Automatisch.
- Dokumentweit fortlaufend ab 1.
- Kein Neustart bei einer neuen Szene.
- Standardmäßig rechts neben dem Rollennamen im CALVARIA-Layout.
- Links im KADAITCHA-Layout.
- Position konfigurierbar.

Ein Take besteht aus einem bestätigten Rollenabsatz mit zugehörigem Dialog beziehungsweise Sprecher-Regie.

Mehrere Dialogabsätze innerhalb desselben Takes dürfen keine zusätzlichen Take-Nummern erzeugen.

Leere, nicht bestätigte Rollenvorschläge dürfen keine endgültige Take-Nummer erhalten.

Die Nummerierung muss aus der Dokumentstruktur abgeleitet werden und darf nicht als manuell zu pflegender Text im Dialog stehen.

Berücksichtige die spätere Möglichkeit, Nummerierungen nach Freigabe eines Produktionsskripts zu fixieren.

Sämtliche Nummern müssen auch korrekt in der PDF-Ausgabe erscheinen.

---

# 6. Zoom und Seitendarstellung

Die bisherige Zoomfunktion ist nicht zufriedenstellend.

Implementiere:

- Standardzoom 150 %.
- Prozentuale Zoomanzeige.
- Direkte Eingabe eines Prozentwerts.
- Plus- und Minus-Schaltfläche.
- Zoomregler oder vergleichbare kompakte Steuerung.
- Strg + Mausrad.
- Sinnvolle Zoomstufen.
- Dauerhafte Speicherung der letzten Einstellung.

Entscheidend:

**Der Zoom verändert ausschließlich die Bildschirmdarstellung.**

Er darf niemals verändern:

- Zeilenumbrüche.
- Seitenumbrüche.
- Seitenanzahl.
- Dokumentformat.
- Tatsächliche Schriftgröße im PDF.
- Druckbild.

Bei hohen Zoomstufen muss der Anwender komfortabel durch das Dokument navigieren können.

Die Seitendarstellung muss tatsächlichen A4-Proportionen entsprechen.

---

# 7. Skriptelemente vereinfachen

Die bisherige Liste enthält unnötige Elemente.

Aus dem normalen Schreibworkflow entfernen:

- Übergang.
- Notiz.

Bestehende Dokumente mit diesen Elementtypen müssen weiterhin verlustfrei geöffnet werden können. Keine Datenverluste durch die Vereinfachung.

Vorgesehene Arbeitsgrundlage:

- Szene.
- Handlung.
- Rolle.
- Dialog.
- Sprecher-Regie.
- Atmo.
- Geräusch.
- Musik.

Die endgültigen deutschen Bezeichnungen werden gegebenenfalls nach weiteren Praxistests angepasst.

Enter- und Tabulatorregeln entsprechend überarbeiten.

Die Bedienung muss kontextabhängig bleiben und darf nicht verlangen, bei jedem Absatz manuell durch sämtliche Elementtypen zu schalten.

Bestehende intelligente Rollenvorschläge erhalten und verbessern.

---

# 8. Professionelle Benutzeroberfläche und Branding

Die derzeitige Oberfläche ist ein erster funktionaler Entwurf und soll gestalterisch deutlich aufgewertet werden.

## Gestaltungsrichtung

- Hochwertige, spartanische Desktop-Anwendung.
- Dezente helle und dunkle Grautöne.
- Ruhige, professionelle Arbeitsumgebung.
- Weiße Skriptseiten mit schwarzer Schrift.
- Klassisches Drehbuchschriftbild.
- Keine bunten Dashboard-Elemente.
- Keine überladenen Seitenleisten.

## Branding

Untersuche die vorhandenen öffentlichen StromschlagProductions-Repositorys nach dem bereits verwendeten originalen Stromschlag-Audio-Logo und der etablierten visuellen Identität.

Insbesondere:

https://github.com/StromschlagProductions/StromschlagProductions.github.io

Verwende nach Möglichkeit das vorhandene Originalbranding.

Kein erfundenes Ersatzlogo, wenn das Original verfügbar ist.

Integriere einen hochwertigen, klaren STROMSCRIPT-Schriftzug.

STROMSCRIPT soll visuell zur bestehenden Stromschlag-Produktfamilie passen, ohne wie ein Audio-Plugin auszusehen.

## Werkzeugleiste

Ersetze beziehungsweise ergänze textlastige Bedienelemente durch hochwertige, konsistente Symbole.

Insbesondere:

- Neues Dokument.
- Öffnen.
- Speichern.
- Drucken.
- PDF.
- Rückgängig.
- Wiederholen.
- Suchen.
- Fett.
- Kursiv.
- Fokusmodus.

Verwende verständliche Tooltips und zugängliche Beschriftungen.

Keine unnötige Verdoppelung von Menüfunktionen.

Die normale Schreibansicht bleibt bewusst minimalistisch.

---

# 9. Automatische Szenenbesetzung

Implementiere eine automatisch generierte Liste der tatsächlich sprechenden Figuren einer Szene.

Beispiel:

SZENE 12 – INT. LABOR – NACHT

DARIUS, IRMGARD, ERZÄHLER

Diese Liste:

- Wird automatisch aus den vorhandenen Takes ermittelt.
- Aktualisiert sich unmittelbar bei Änderungen.
- Enthält jede tatsächlich sprechende Rolle nur einmal.
- Berücksichtigt keine bloßen Erwähnungen in Handlungsbeschreibungen.
- Darf keine manuelle Pflege erfordern.
- Ist optional einblendbar.
- Kann in der PDF-Ausgabe erscheinen.

Die genaue Position und Formatierung soll über das Layoutprofil einstellbar sein.

Die Gestaltung bleibt zurückhaltend und klassisch.

---

# 10. Drucken und professioneller PDF-Export

Implementiere eine zuverlässige Dokumentausgabe.

- Druckfunktion.
- Druckvorschau.
- PDF-Export.
- DIN A4.
- Originale Seitenränder.
- Korrekte Schriftarten.
- Korrekte Szenen- und Take-Nummern.
- Seitenzahlen.
- Zuverlässige Seitenumbrüche.
- Vektorbasierten beziehungsweise durchsuchbaren Text verwenden.
- Schriftarten unter Beachtung ihrer Einbettungsrechte einbetten.

Keine abgeschnittenen Nummern oder Textzeilen.

Verhindere insbesondere, dass ein Rollenname alleine am Ende einer Seite steht und der zugehörige Dialog erst auf der nächsten Seite beginnt.

Editor und PDF sollen dasselbe verbindliche Layoutmodell verwenden.

Vergleiche die tatsächliche PDF-Ausgabe mit der Seitendarstellung und dokumentiere verbleibende Abweichungen.

---

# 11. Rollenverwaltung und Berichte

Erstelle die erste funktionale Grundlage einer automatisch aus dem Skript entstehenden Rollenverwaltung.

Keine verpflichtende vorherige Figurenanlage.

Unterscheide zwischen:

- Rolle beziehungsweise Figur.
- Zugeordnetem Sprecher.

Ein Sprecher kann mehrere Rollen übernehmen.

## Berichte

Vorgesehen sind:

- Vollständiges Gesamtskript.
- Rollenskript mit hervorgehobenen Dialogen.
- Sprecherskript für eine oder mehrere zugeordnete Rollen.
- Export ausgewählter Szenen.
- Takelisten.
- Rollenübersicht.
- Besetzungsübersicht.
- Szenenübersicht.
- Anzahl der Takes pro Rolle.
- Anzahl der Wörter pro Rolle.
- Szenen, in denen eine Rolle spricht.
- Geschätzte Sprechdauer.
- Geräuschbericht.
- Atmosphärenbericht.
- Musikbericht.
- Sammelexport aller Sprecherunterlagen.

Implementiere zunächst die zuverlässig realisierbaren Kernberichte auf Basis des vorhandenen Dokumentmodells.

Besonders wichtig sind Rollenskript, Szenenexport, Rollenübersicht und Take-Statistik.

Die Berichte werden über ein separates Menü aufgerufen. Keine zusätzliche permanente Überladung der Schreibansicht.

Nicht implementierte Berichtstypen eindeutig als offen dokumentieren.

---

# 12. LIVE TIMELINE ENGINE

Entwickle eine erste eigenständige mathematische Spielzeitprognose speziell für Hörspiele.

Diese Funktion besitzt hohe Priorität und soll langfristig eines der wichtigsten hörspielspezifischen Alleinstellungsmerkmale von STROMSCRIPT werden.

## Hintergrund

Die traditionelle Faustregel von einer bis anderthalb Minuten pro Skriptseite ist zu ungenau und vom gewählten Layout abhängig.

Ein anderes Hörspielprogramm, ACTORIST, berichtet von ersten empirischen Prognoseabweichungen im Bereich von ungefähr 1–2 Prozent.

Beispiele der dort berichteten Tests:

- Prognose 16:05, tatsächliche Spielzeit 16:19.
- Prognose 48:57, tatsächliche Spielzeit 49:46.

Die zugrunde liegende Formel ist unbekannt.

Entwickle ein eigenes Verfahren. Keine Übernahme oder Nachahmung einer unbekannten proprietären Formel.

Die berichteten Ergebnisse sind eine interessante Zielorientierung, kein nachgewiesener allgemeiner Genauigkeitsstandard.

## Mathematische Untersuchung

Untersuche unterschiedliche automatisch erfassbare Merkmale:

- Gesprochene Wörter.
- Zeichenanzahl.
- Silbenanzahl.
- Satzanzahl.
- Satzlängen.
- Satzzeichen.
- Anzahl der Takes.
- Sprecherwechsel.
- Regieanweisungen.
- Pausenhinweise.
- Handlungsbeschreibungen.
- Geräuschanweisungen.
- Atmosphären.
- Musik.
- Szenenwechsel.

Berücksichtige statistisch, dass Musik, Geräusche und Atmosphären häufig parallel zur Sprache stattfinden.

Diese dürfen nicht grundsätzlich vollständig zur Sprechdauer addiert werden.

Untersuche beispielsweise folgende Modellklassen:

1. Wortbasierte Sprechzeit als Baseline.
2. Silbenbasierte Sprechzeit.
3. Sprechzeit mit statistischen Zuschlägen für Pausen und Sprecherwechsel.
4. Mehrvariablenmodell für sprachliche und inszenatorische Merkmale.
5. Individuell kalibrierbares Modell.

Die endgültige mathematische Methode ist anhand nachvollziehbarer Kriterien auszuwählen.

Vermeide unnötig komplexe Modelle, insbesondere solange nur wenige echte Referenzproduktionen verfügbar sind.

## Anforderungen

- Keine KI erforderlich.
- Vollständig offline.
- Keine laufenden Kosten.
- Unabhängig vom Seitenlayout.
- Keine manuellen Zeitangaben erforderlich.
- Keine Bewertung von Szenen durch den Anwender.
- Automatische Aktualisierung beim Schreiben.
- Transparente Dokumentation der Berechnungsgrundlagen.
- Spätere individuelle Kalibrierung.

## Anzeigen

Berechne getrennt:

- Geschätzte reine Sprechzeit.
- Geschätzte Gesamtspielzeit des geschriebenen Skripts.
- Geschätzte Laufzeit einzelner Szenen.
- Geschätzte Spielposition an der aktuellen Cursorposition.
- Optionaler Fortschritt relativ zu einer frei wählbaren Zielspielzeit.

Die Cursorposition muss sich auf die tatsächliche Position innerhalb des Skripts beziehen, nicht ausschließlich auf die Gesamtdauer der aktuellen Szene.

Im normalen Schreibmodus genügt eine dezente Anzeige in der Statusleiste.

Beispielsweise:

`Spielposition ≈ 12:34 | Skript ≈ 28:16`

Eine ausführlichere Szenenübersicht soll separat aufrufbar sein.

Keine permanent eingeblendete komplexe Timeline.

## Genauigkeit und Kalibrierung

Bereite eine Kalibrierungsmöglichkeit anhand bereits fertig produzierter Hörspiele vor.

Zukünftig können Originalskripte mit den tatsächlichen Gesamt- und Szenenlaufzeiten verglichen werden.

Untersuche dabei auch unterschiedliche Inszenierungsstile.

Trenne Kalibrierungsdaten und unabhängige Testdaten.

Bewerte sowohl absolute als auch prozentuale Abweichungen und die Genauigkeit kumulierter Zwischenpositionen.

Synthetische Testskripte dienen lediglich der technischen Prüfung.

Ohne reale Referenzproduktionen darf keine bestimmte Prognosegenauigkeit behauptet werden.

Kennzeichne die erste Engine entsprechend als vorläufiges, noch nicht individuell kalibriertes Prognosemodell.

Langfristiges Forschungsziel: möglichst geringe Abweichung, idealerweise im niedrigen einstelligen Prozentbereich.

---

# 13. Zukünftige Roadmap ergänzen

Seit dem ersten Entwicklungsauftrag wurden weitere gewünschte Module besprochen.

Diese jetzt verbindlich dokumentieren und architektonisch berücksichtigen, aber noch nicht vollständig implementieren.

## LIVE DICTATION

- Lokale deutsche Spracherkennung.
- Vorzugsweise Whisper beziehungsweise whisper.cpp.
- Direktes Diktieren in das geöffnete Skript.
- Rollenwechsel über Zifferntasten.
- Automatische Rollenübernahme aus der bestehenden Szene.
- Keine erneute Rollen- oder Szenenanlage.
- Optionaler Modus.
- Keine Störung des normalen Schreibbetriebs.

Funktionsreferenz:
https://talkingdraft.com/

## WEB EDITION

Eine separate Browser-Version wird bereits parallel entwickelt.

Beide Versionen müssen langfristig hinsichtlich Dokumentformat, Layout, Tastatursteuerung und abgeleiteten Auswertungen kompatibel sein.

## GOOGLE DRIVE SYNC

- Optionale direkte Google-Drive-Anbindung.
- Ein gemeinsamer aktueller Dokumentstand auf mehreren Geräten.
- Keine manuellen Uploads oder Downloads.
- Automatische Synchronisation.
- Konflikterkennung.
- Sichere lokale Offline-Zwischenspeicherung.

## GIT BACKUP

- Optionale automatische Sicherung in ein separates privates GitHub-Repository.
- Versionshistorie.
- Sicherung bei Sitzungsende.
- Regelmäßige Zwischensicherungen.
- Keine Speicherung privater Hörspiele im öffentlichen Entwicklungsrepository.

## DRAMATURGY

- Optionale Erzählmodelle.
- Zeitbezogene Orientierung anhand der Live Timeline.
- Inhaltliche Orientierung optional auch ohne Zielspielzeit.
- Keine verpflichtende Beat-Verwaltung.
- Keine manuelle Spannungsbewertung.
- Später mögliche semantische KI-Analyse.

## Weitere Module

- Titelblatt-Editor.
- Fade-In-Import.
- Deutsche Offline-Rechtschreibprüfung.
- Persönliches Wörterbuch.
- Projektwörterbuch.
- Thesaurus und konfigurierbare Nachschlagewerke.

---

# 14. Kompatibilität und parallele Entwicklung

Die Web-Version wird parallel in einem eigenen Entwicklungsbereich bearbeitet.

Keine unkoordinierten Änderungen an deren Dateien.

Dokumentiere gemeinsame verbindliche Verträge für:

- Skriptelemente.
- Dokumentformat.
- Layoutprofile.
- Nummerierung.
- Tastatursteuerung.
- Spielzeitberechnung.

Die mathematische Spielzeit-Engine muss so spezifiziert werden, dass sie später auch in der Web-Version mit identischen Ergebnissen implementiert werden kann.

Vorhandene `.stromscript`-Dokumente aus Version 0.1 DEV müssen weiterhin geöffnet werden können.

Keine Datenverluste durch Formatmigration.

---

# 15. Tests

Führe neben den bestehenden Tests insbesondere folgende neue Prüfungen durch:

- Exakte A4-Abmessungen.
- Korrekte CALVARIA-Einzüge.
- Automatische Großschreibung.
- Szenennummerierung.
- Dokumentweite Take-Nummerierung.
- Nummerierung nach Einfügen, Löschen und Verschieben.
- Mehrabsatzdialoge.
- Layoutwechsel ohne Inhaltsänderung.
- Zoom ohne Umbruchänderung.
- Automatische Szenenbesetzung.
- Rollenstatistiken.
- PDF-Ausgabe.
- Position der Nummerierungen im PDF.
- Zusammenhalten von Rolle und Dialog.
- Rückwärtskompatibilität.
- Live-Spielzeitberechnung.
- Aktualisierung der Spielzeit bei Änderungen.
- Identische Spielzeit bei unterschiedlichen Layoutprofilen.
- Umfangreiche Skripte mit mindestens 150 Seiten.

Visuelle Kontrolle anhand tatsächlich gerenderter Seiten und Screenshots.

Keine erfundenen Testresultate.

---

# 16. Auslieferung

Erstelle nach erfolgreicher Implementierung eine vollständige portable Windows-x64-DEV-Version.

Vorgesehener Paketname:

`STROMSCRIPT-v0.2-DEV-Windows-x64.zip`

Bereitstellung als GitHub-Prerelease.

Liefere:

- Direktlink zum Download.
- SHA256-Prüfsumme.
- Git-Commit.
- Entwicklungsbericht.
- Tatsächlich implementierte Funktionen.
- Tatsächlich ausgeführte Tests.
- Screenshots der überarbeiteten Oberfläche.
- Beispiel-PDF mit synthetischem Skript.
- Dokumentation der Spielzeitformel.
- Bekannte Einschränkungen.
- Aktualisierte Roadmap.

Keine offiziellen stabilen Releases.

Keine privaten Skripte, nicht freigegebenen Schriftdateien oder Zugangsdaten veröffentlichen.

Keine Änderungen an anderen Repositorys oder an der bestehenden Homepage.

Arbeite selbstständig bis zu einer tatsächlich benutzbaren DEV-Version.

Bei technischen Schwierigkeiten sind zuverlässige Kernfunktionen höher zu priorisieren als die vollständige Umsetzung sämtlicher Zusatzfunktionen.

**STROMSCRIPT soll durch diese Überarbeitung deutlich professioneller, besser lesbar und hörspielspezifischer werden, ohne an Einfachheit zu verlieren.**