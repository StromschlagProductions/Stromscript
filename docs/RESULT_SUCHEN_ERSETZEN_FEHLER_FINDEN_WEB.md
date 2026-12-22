# Suchen/Ersetzen und Fehler finden · Web/PWA-Lieferung

**Vollständig Web/PWA geliefert:** integriert, veröffentlicht und an der tatsächlichen öffentlichen Adresse nachgeprüft. Suchen/Ersetzen (I02), Fehler finden (I36), direkte Profilwahl und stille leere Rollenzeilen sind enthalten.

- Öffentliche Adresse: https://larseickstaedt.de/Stromscript/
- Tatsächlich öffentlich gelieferter Programmcommit: `f099464cf263257d1c9eced20e99d0eb1dd802ea`.
- Produktbranch: `feature/web-workplace-publication`.
- Kanonischer Veröffentlichungslauf: [50928512556](https://github.com/StromschlagProductions/Stromscript/actions/runs/50928512556).
- Öffentlicher Versionsbeleg: https://larseickstaedt.de/Stromscript/build-info.json — erwartete Programmquelle `f099464cf263257d1c9eced20e99d0eb1dd802ea` bestätigt; Programmeinstieg `/Stromscript/assets/main-0D4FLTcN.js`.

## Bedienung

**Bearbeiten → Suchen und Ersetzen …**, die vorhandene Lupe oder **Strg+F** öffnen dieselbe kompakte Suche. **Strg+H** blendet sofort Ersetzen ein. Vorherige/Nächste, Enter/Umschalt+Enter im Suchfeld und Escape sind verfügbar. Unter macOS wird Cmd+F unterstützt; Cmd+H bleibt beim Betriebssystem. Die bestehenden Rechtschreibkürzel Alt+L und Strg+M bleiben erhalten.

Gesucht wird absatzweise im gesamten Skript, auch in ausgeblendeten Inhalten. Alternativ sind vorhandene Elementarten oder eine vor dem Öffnen gesicherte Auswahl wählbar. Groß-/Kleinschreibung und ganze Wörter sind Optionen. Keine Treffer, Suchanfang und Suchende werden angezeigt; es gibt keinen stillen Umlauf. Ein ausdrücklich angewählter verborgener Treffer wird mit einem Hinweis sichtbar gemacht. Ideenpool, Skriptnotizen, Titelblatt und Verwaltungsdaten gehören nicht zu dieser Skriptsuche.

Einzelersatz und endlicher Sammelersatz erhalten Elementkennungen, Metadaten und lokale Auszeichnung. Der Ersatz übernimmt die Auszeichnung des ersten Trefferzeichens. Leerer Ersatz ist erlaubt. „Alle ersetzen“ verwendet eine feste Treffermenge und bildet einen gemeinsamen Undo-Schritt; neu eingefügter Suchtext wird nicht erneut verarbeitet. Rollenzeilen sind suchbar, werden aber aus normalem Text-Ersetzen ausgenommen und im Ergebnis gezählt. Echte Umbenennung führt UUID-spezifisch zur bestehenden Rollenverwaltung. Vollständige Szenenüberschriften bleiben gespeichert großgeschrieben.

**Werkzeuge → Fehler finden …** startet manuell Hinweise auf echte leere beziehungsweise nur aus Leerraum bestehende Absätze und auf separat abschaltbare mehrfache gewöhnliche Leerzeichen. Das Fenster sperrt den Editor nicht. Direkte Korrekturen und Undo/Redo aktualisieren Befunde ohne fortlaufende Fokusübernahme. Regulärer Layoutabstand, weiche Umbrüche und der alleinige schemaerforderliche Startabsatz werden nicht als Leerabsätze beanstandet. Nachgestellte Spielanweisungen sind zulässig; kein automatisches Bereinigen.

**Ansicht** beginnt unmittelbar mit **Layout-Profil** und der Auswahl **CALVARIA Classic / KADAITCHA Compact**, ohne zusätzliche Untermenüebene. Danach folgen Formatfarben, Take-Nummern und Bohemian Typewriter lokal laden …, anschließend die erste Trennlinie. Die vorhandenen Profile, Speicherhandler und Geometrien bleiben erhalten.

**Eine leere Rollenzeile bleibt ruhig**, auch bei Strg+Leertaste. Erst ein eingegebener passender Namensanfang zeigt passende vorhandene Rollen. Unpassender Anfang oder Löschen der Eingabe schließt die Liste. Pfeile, Tab, Escape, Großschrift und Rollen-UUIDs bleiben erhalten; Enter im leeren Feld weist keine Rolle zu.

## Schutz und behobene Befunde

Such- und Prüfmarkierungen bleiben flüchtig und fehlen in Projektdatei, Druck und PDF. Asynchrone Arbeit ist an Dokumentinstanz und Version gebunden; verlassene Dokumente erhalten keine verspätete Navigation oder Ersetzung. Unveränderte Absätze werden wiederverwendet, lange Prüfungen in abbrechbaren Portionen verarbeitet. Dateiformat, Schrift, PDF-Geometrie und `hoerspieltempo/1` bleiben erhalten. Keine Skriptübertragung, kein Modell, ausschließlich Web/PWA.

Gezielt reproduziert und behoben: vollständig gelöschte Auswahl weitete sich aus; Sammelersatz aus dem Ideenpool verlor Skript-Undo-Fokus; verworfene Unicode-/Ganzwortkandidaten übersprangen spätere Treffer; nachgestellte Großschreibtransaktionen verschoben Suchfortsetzung und gespeicherte Auswahl. Die Nachprüfungen vergleichen tatsächlichen Text, Auswahl, Formatierung und Zuordnungen.

Ein vorhandener Zeitleistenfehler entfernte bei asynchronem Neuzeichnen den angeklickten „+n“-Knopf. Die Korrektur erhält seine DOM-Identität und aktualisiert seine Listeneinträge. Die ursprüngliche Fünfzig-Gedanken-Assertion bleibt erhalten. Ein zusätzlicher echter Mausablauf hält den Zeiger über eine Größenänderung gedrückt und vergleicht anschließend Texte, Ideenkennungen und Planung. Ein einzelner älterer WebKit-Stressfehler blieb in 48 zusätzlich aufgezeichneten Gesten nicht reproduzierbar; daraus wird keine gesicherte Ursache abgeleitet. Die ursprünglichen unveränderten Fälle bleiben in der finalen Abnahme aktiv.

Die unabhängig hinzugekommene Hilfevergrößerung wurde erhalten. Ihr Maximierungstest erwartete fälschlich immer 1440 × 1000 Pixel, obwohl die vollständige Suite mit 1280 × 720 lief. Der Test vergleicht nun weiterhin exakt mit dem tatsächlich vorliegenden Viewport; keine Toleranz, Leistungsgrenze oder übrige Assertion wurde gelockert.

## Hilfe und Integration

Gemeinsame versionierte Quelle [14 · Suchen und Fehler finden](hilfe/14-suchen-fehler-finden.md) für allgemeine Hilfe und beide neuen Kurzhilfen. Abgeglichen sind Kapitel 02, 03, 06, 07, 10, 11, 13 und Synonyme; die Zeitleistenhilfe erklärt „+n“. Die unabhängig entwickelte gesamte Programmhilfe einschließlich ihrer neueren Textgröße-/Maximierungsfunktion ist erhalten. Keine zweite Inhaltsquelle.

Reguläre Integration über PR61, PR63 und PR64; die gezielte PR62-Korrektur ist über die gemeinsame Abstammung enthalten. Keine erzwungenen Pushes, keine Windows-Builds, keine konkurrierende manuelle Veröffentlichung. Der finale Programmcommit ist von PR-Prüfzusammenführungen und nachträglichen Dokumentationscommits zu unterscheiden.

## Prüfbelege

- Tatsächlicher kanonischer Build, ursprünglicher Job `157224096210`: vollständige Chromium-/WebKit-Suite **979 bestanden**, **157 bestehende bedingte Ausnahmen**. Gebaute Werkzeugabnahme **38/38 insgesamt (19 je Engine)**, gebaute Hilfe **22/22**, integrierte Offline-, Update-, PDF- und Rückfallprüfungen bestanden. Schreiblatenz P95 **84 ms** über 432 Zeichen bei unveränderter Grenze **120 ms**. Die abschließende PR64-Qualifikation bestand zusätzlich beide 224-Seiten-Budgets bei 125 % und 150 %.
- Fachabnahme: gebautes Produktionspaket **38/38 insgesamt** in beiden Engines, tatsächlich installierte Chrome-PWA mit nativen Strg+F/H/Z/Y und Offline-Neustart. Dies ist Vorqualifikation, kein öffentlicher Versionsbeleg.
- Gezielte Abnahme: Auswahlgrenzen, Unicode/ß/SS und Satzzeichen, gemischte Auszeichnung, tatsächliche Downloads, exakte Sammel-Undo-Aktion, Rollen-/Szenenkennungen, verborgene Inhalte, Dokumentwechsel, 1.600 Absätze, schmale Touchansicht und unabhängiger PDF-Text-/Geometrievergleich bei aktiven Markierungen.
- Tatsächliche Aufnahmen der Suche, direkten Fehlerkorrektur, schmalen Oberfläche, direkten Profilwahl sowie stiller/gefilterter Rollenzeilen wurden geprüft. Hilfe-Maximierung wurde bei beiden tatsächlich verwendeten Viewports geprüft und aufgenommen.
- Kanonischer Veröffentlichungslauf **50928512556 erfolgreich**: Build, tatsächliche Eingabe bei allen angebotenen Zoomstufen, Deployment und öffentliche Prüfung. Erfolgreicher Build, Zoomprüfung und Deployment wurden beim gezielten öffentlichen Wiederholungslauf übernommen und nicht erneut ausgeführt.
- [Tatsächliche öffentliche Prüfung, Job **157268160851**](https://github.com/StromschlagProductions/Stromscript/actions/runs/50928512556/job/157268160851), Versuch 2: **sämtliche verpflichtenden Schritte erfolgreich**. Erwartete Programmquelle und Programmeinstieg, 90 Paketdateien, öffentliche Suche/Ersetzung/Formatprüfung samt Datei-/PDF-Invarianten und Offline-Erstbenutzung in Chromium/WebKit, direkte Menüwahl, stille Rollenzeile, gemeinsame Abläufe und Hilfe. Tatsächlich installierte öffentliche Chrome-PWA mit nativen Strg+F/H/Z/Y, Zwischenablage und Offline-Neustart bestanden. [Öffentliches Abnahmeartefakt](https://github.com/StromschlagProductions/Stromscript/actions/runs/50928512556/artifacts/17500261677).

Der erste öffentliche Versuch meldete bei genau einem WebKit-Start eine nicht geladene Originalschrift; die Dateiintegrität und die übrigen sieben Menüfälle bestanden. Die genaue Ursache ist nicht belegt. Ausschließlich dieser fehlgeschlagene öffentliche Job wurde auf unverändertem Programm wiederholt. Danach bestanden alle ursprünglichen öffentlichen Prüfungen; keine Assertion, Zeit- oder Leistungsgrenze wurde gelockert. Kein erneuter Build und kein erneutes Deployment.

Der große abschließende öffentliche Gesamtlog ließ sich über den verbundenen Logabruf nicht übertragen (`Transport closed`). Der überprüfte Nachweis besteht aus dem tatsächlichen quellgebundenen öffentlichen Job mit allen erfolgreichen Schritten, dem zuvor gelesenen öffentlichen Versions-/Dateinachweis und dem offiziellen Abnahmeartefakt. Öffentliche Screenshots aus diesem nicht übertragenen Log werden hier nicht als persönlich angesehen ausgegeben; die tatsächlichen lokalen Oberflächenaufnahmen wurden geprüft.

## Praktische Grenzen

Textsuche innerhalb einzelner Absätze, keine regulären Ausdrücke. Rollenverwaltung bleibt für echte Umbenennungen zuständig. Fehler finden bietet genau zwei begrenzte Hinweiskategorien, keine automatische Bereinigung oder allgemeine Qualitätsgarantie. Automatisierte WebKit-/Touchprüfung ersetzt keine persönliche Abnahme auf einem physischen iPad.

Eine bereits geöffnete PWA kann bis zum Schließen aller STROMSCRIPT-Fenster noch die vorherige Programmfassung verwenden. Danach erneut öffnen, um die wartende Aktualisierung zu laden; private Browserdaten nicht löschen.
