# Gemeinsame Schreibregeln · Praxistest 0.4

**B33, 21.12.2026:** Rollennamen und vollständige Szenenüberschriften werden tatsächlich groß geschrieben und gespeichert. Frühere historische Erhaltungsvorgaben für gemischte native Namensfelder sind dafür ersetzt; normale Prosa und importierte Originalnachweise bleiben unverändert.


Die reguläre Auswahl ist Szene, Atmo, SFX, Musik, Regiehinweis, Rolle, Spielanweisung und Dialog. Strg+1 bis Strg+8 folgen dieser Reihenfolge. Alte IDs bleiben erhalten, Regiehinweis erhält ID 10. Handlung, Übergang und Notiz sind weiterhin als Altbestand bearbeitbar.

Enter am Absatzende führt Szene → Atmo, Atmo/SFX/Musik/Regiehinweis → Rolle, Rolle/Spielanweisung → Dialog, Dialog → Rolle. Ein leeres Element wechselt mit Enter in denselben Folgetyp, ohne einen zusätzlichen Absatz anzulegen. Innerhalb von Text teilt Enter unter Beibehaltung des Typs. Eine Auswahl wird zuerst ersetzt. Umschalt+Enter fügt einen weichen Umbruch ein.

Tab nach geschriebener Rolle oder Spielanweisung erzeugt Spielanweisung beziehungsweise Dialog. Nach geschriebenem Dialog entsteht am Ende dieses Absatzes ein neues SFX-Element. Der geschriebene Text wird nicht umformatiert. Umschalt+Tab im geschriebenen Dialog erzeugt einen neuen Rollenabsatz am Absatzende. Leere Folgeabsätze nach Dialog wechseln SFX → Atmo → Musik → Regiehinweis → Szene → Rolle. Nach Szene gilt Atmo → SFX → Musik → Regiehinweis → Rolle. Umschalt+Tab folgt dem jeweiligen Zyklus rückwärts. Markierte Texte werden mit Tab nicht verändert. Diese Regeln sind ausdrücklich eine Praxistest-Version.

Rollenvorschläge erscheinen erst nach einem nicht leeren passenden Namensanfang; eine leere oder nur mit Leerraum gefüllte Rollenzeile bleibt ohne Liste, auch bei Strg+Leertaste. Passende Vorschläge bevorzugen den vorherigen Gesprächspartner. Pfeile wählen, Escape verwirft und Tab übernimmt einen Präfix. Enter führt im leeren Rollenfeld ohne Namensübernahme zum Dialog. Ein getippter Präfix bleibt bei Enter als eigener Name erhalten. Manuelle Rollen stehen nach passender Eingabe sofort für Vorschläge bereit. B33-Großschrift und Rollen-UUIDs bleiben erhalten.

Seiten- und Fortsetzungsmarken im Web sind abgeleitete Editor-Dekorationen. Sie erzeugen keine Absätze, Takes oder Undo-Schritte. Ein Ansichtswechsel verändert keine semantischen Textdaten. F6 schaltet den Navigator, F11 den Fokusmodus. Browser können Strg+Tab und Funktionstasten abfangen, deshalb bleiben anklickbare Register und Menübefehle vorhanden.

## Ergänzungen 0.4.1

Web-Hauptmenüs sind gegenseitig ausschließend. Überfahren wechselt bei geöffnetem Menü zum Nachbarn. Escape, Außenklick und Auswahl schließen sie; ein Außenklick wird nicht abgefangen. Ein eigenes Kontextmenü bietet nur verfügbare Schreibfunktionen.

Die Vorschlagsliste steht direkt am Cursor. Szenen bieten INT., EXT., INT./EXT., vorhandene Überschriften/Schauplätze und bekannte beziehungsweise bereits verwendete Zeitangaben. Rollen verwenden weiterhin Register und Gesprächspartnerfolge. Tab übernimmt zuerst einen sichtbaren Vorschlag. Pfeile wählen, Escape verwirft, Strg+Leertaste öffnet erneut.

Strg+C kopiert ausgewählte native Elemente einschließlich Fett/Kursiv/Unterstreichen, Strg+V fügt intelligent ein. Native Elemente haben Vorrang, danach HTML-Struktur und Textauszeichnung, Fountain und erkennbare Hörspielzeilen. Nicht erkannte Inhalte behalten das aktuelle Format. Eindeutige Rollenfolgen und Effektpräfixe benötigen keine Fountain-Syntax. Ein Einfügen bildet einen Undo-Schritt. Importierte Dateien öffnen ein neues Dokument; der ursprüngliche Dateipfad ist kein Speicherziel.

Strg+Umschalt+C kopiert Fountain, Strg+Umschalt+V fügt Fountain ein. Strg+Alt+V fügt ohne Strukturerkennung im aktuellen Absatzformat ein. Die fortlaufende Ansicht verwendet deshalb nun Strg+Alt+A. Im Web stehen Menü- und Kontextmenüeinträge zusätzlich zu den Tastenkürzeln bereit. Bei verweigertem Clipboard-API-Zugriff erscheint ein Textfeld für den bewussten manuellen Transfer; normales Strg+V verwendet direkt das Paste-Ereignis des Browsers.

B/I/U und Strg+B/I/U bearbeiten Textauszeichnungen. Die automatische Unterstreichung einer Szenenüberschrift bleibt eine Darstellungseigenschaft und wird nicht als manuell gesetzte Unterstreichung gespeichert.

Bis 0.4.1 war der Besetzungskasten eine abgeleitete Dekoration mit weißem Hintergrund und dünnem rechteckigem Rahmen. Ab 0.4.2 gilt die folgende rahmenlose Darstellung. Die Sprechrollen stehen linksbündig und umbrechen in Courier Prime 12 pt. Er erzeugt keine Absätze, Takes oder kopierten Zwischenablagetexte. Editor und PDF reservieren seine Höhe. Ausblenden verändert keinen Skriptinhalt.


## Ergänzungen 0.4.2

Rolle ist in beiden Profilen Courier Prime, fett, schwarz und großgeschrieben. Individuelle alte Rollenfarben bleiben gespeichert, werden aber nicht angewendet. Dialog bleibt normal, Spielanweisung blau und kursiv. Das Absatzformat gilt auch für importierte Dokumente und PDF, unabhängig von manuellen Textauszeichnungen.

Unter jeder Szene steht optional die abgeleitete blaue 12-pt-Zeile „BESETZUNG:“ mit fettem Präfix und normal gesetzten Großbuchstabennamen. Sie hat weder Rahmen noch Hintergrund, bricht automatisch um und erzeugt keine Takes, Textabsätze oder eigenen Undo-Schritte.

Die rechte Seitenleiste enthält ausschließlich den Szenennavigator. Klick navigiert, Ziehen zeigt eine Einfügelinie und verschiebt die vollständige Szene einschließlich ihrer Elemente und Metadaten. Am Rand scrollt die Liste automatisch; Escape bricht vor dem Ablegen ab. Eine abgeschlossene Verschiebung ist ein Undo-/Redo-Schritt. Alle Nummern, Seiten und Auswertungen werden neu aus der Dokumentreihenfolge berechnet. Stabile Absatz- und Rollen-UUIDs bleiben erhalten. Eine Nummernsperre war bisher nicht implementiert und wird nicht neu eingeführt.

Rollenverwaltung, Casting und Koordination sind echte Registerkarten. Rollen zeigt nur Name, Umbenennen, Reihenfolge und Löschen. Eine Rolle mit Skriptvorkommen kann dort nicht gelöscht werden. Beim Löschen unbenutzter Rollen mit Verwaltungsdaten wird konkret bestätigt. Casting zeigt zuerst die Übersicht und erst nach Auswahl eine einzelne Rollendetailansicht. Direkte Sprecherzuweisung erzeugt keine Bewerbung. Personen werden über ihre UUID gemeinsam von Besetzungen und Credits referenziert. Koordination bietet vier direkt bedienbare Statusfelder; Notizen, Termine und Retakes stehen in der Detailansicht. Schauplätze sind unter Werkzeuge separat erreichbar.


## Ergänzungen 0.4.3

Ein nicht leerer Rollenabsatz erzeugt sofort einen automatisch nummerierten Take, bereits während der Eingabe und nach Übernahme eines Vorschlags. Dialogtext ist dafür keine Voraussetzung. Weitere Spielanweisungen und Dialogabsätze bis zur nächsten Rolle/Szene gehören zu diesem Take. Leere Rollen sind unnummeriert. Neuordnen, Löschen und Einfügen berechnen die Reihenfolge unmittelbar neu; UUIDs bleiben stabil. Eine explizite Nummernsperre war bisher nicht vorhanden und wird nicht vorgetäuscht.

Tab nach einer geschriebenen Rolle öffnet eine Spielanweisung mit einem abgeleiteten blauen kursiven Klammerpaar in einer Zeile. Der eigentliche Textcursor steht zwischen den angezeigten Klammern; sie werden nicht doppelt in den Text geschrieben. Eigene bereits vorhandene öffnende/schließende Klammern werden einzeln berücksichtigt. Enter führt zum Dialog. Bei leerer Spielanweisung wird derselbe Absatz umgewandelt, sodass kein leerer Klammerabsatz zurückbleibt.

Skriptzoom (Statusleiste, 50–300 %) und Oberflächenskalierung (Ansicht, 75–250 %) sind voneinander unabhängig und getrennt dauerhaft gespeichert. Beide besitzen Vorgaben 100/110/125/150/175/200 %, freie numerische Eingabe und Plus/Minus in fünf Prozentpunkten. Auch Strg+Mausrad verändert den Skriptzoom in Fünferschritten. Oberflächenskalierung betrifft Menüs, Dialoge, Tabellen, Navigator und Vorschläge; sie verändert keine Skriptpunkte, Millimeter oder PDF-Positionen.

Das native UI verwendet anwendungsweit Fusion, eine explizite helle Palette und zentrale Stylesheets. Seiten bleiben weiß, Titelblatttexte ausdrücklich schwarz. Datei-/Farbdialoge werden als kontrollierte Qt-Dialoge dargestellt. Windows-Systemdesign beeinflusst nicht die App-Palette. Web erzwingt ebenfalls helle Formularfarben. UI-Grundschrift 16 px, Dialogüberschrift 22 px, Register 16 px, Tabellenkopf 15 px, Rollenname 17 px fett/groß, sekundäre Angaben mindestens 14 px und Aktionssymbole 20 px, jeweils vor Oberflächenskalierung.

Standard-Skriptfarben: Atmo #008000, SFX #D00000, Spielanweisung/Besetzung #0000CC, Musik #C00090, Regiehinweis #555555, Szene/Rolle/Dialog #000000. Individuelle Formatfarben bleiben möglich; individuelle Rollenfarben werden weiterhin nicht angewendet. Web-Formatfarben werden auch im Projekt gespeichert und beim PDF berücksichtigt.


## Ergänzung 0.5

Die Werkzeugleiste folgt den fünf gemeinsamen Gruppen in `shared/toolbar.json`; Browserdruck bleibt im Menü. Der Skriptzoom ist jetzt oben erreichbar. Unten gibt es keine durchgehende Statusleiste. Der Navigator enthält standardmäßig eine kompakte Speicheranzeige; über „Anzeige“ sind Seite, Szene, Take und Wörter unabhängig dauerhaft auswählbar. Fehler und Konflikte bleiben auch bei geschlossenem Navigator oben sichtbar.

Der Trennbalken hat keine künstliche Breitenbegrenzung. Beide Arbeitsbereiche lassen sich vollständig schließen und über den weiterhin erreichbaren Griff wieder öffnen. Die Aufteilung wird lokal gespeichert; sie verändert den Skriptzoom nicht. Seiten bleiben im verfügbaren Restbereich zentriert. Die native Arbeitsfläche besitzt nur äußere Scrollleisten und echte 22-Pixel-Zwischenräume; A4-Druckpositionen bleiben unverändert.

KADAITCHA ist mit eingebetteter Courier Prime sofort schreib- und exportierbar. Seine Szenenüberschrift verwendet 14 pt; jede weitere Szene beginnt eine neue Seite. Die lokale Bohemian Typewriter ist eine freiwillige Schriftwahl. Ihr Fehlen sperrt weder Bearbeitung noch PDF. Ein exakter metrischer Abgleich mit der proprietären Originalschrift wird nicht zugesichert.

Die Absatzbefehle links/zentriert/rechts/Blocksatz gelten für den aktuellen Absatz oder die ausgewählten Absätze innerhalb der vorhandenen Einzüge. „Profilausrichtung wiederherstellen“ entfernt die individuelle Abweichung. Beide Anwendungen speichern diese Einstellung und berücksichtigen sie im PDF. Die UI bleibt neutral, die kräftigen Skriptfarben bleiben erhalten.

## Ergänzung 0.6

Strg+S speichert am gewählten Hauptziel. Beim ersten Speichern werden Projektname und Ziel gewählt; initial ist Drive vorausgewählt, spätere bewusste Vorgaben werden wiederverwendet. Eine Übernahme im Verwaltungsdialog ist kein erforderlicher Schritt mehr. Importname wird Dokumentname. Öffnen bietet Drive und lokale Dateien; letzte Projekte zeigen den Ort. Downloadkopien und Export verändern die Zuordnung nicht. Im Web ist das lokale Hauptziel ausdrücklich der Browser; Windows verwendet eine lokale Datei.

Kontoverbindung und Dokumentbestätigung werden getrennt angezeigt. Ein aktives Konto ist keine Skriptsicherung. Neue Eingaben entfernen die Bestätigung des früheren Drive-Stands. Lokale Wiederherstellung, ausstehende Uploads, Fehler und Konflikte bleiben kenntlich. Erst Rücklesen der aktuellen Drive-Datei bestätigt den Stand. Ein Reiter mit ungesicherten Änderungen bietet Speichern/Verwerfen/Abbrechen; fehlgeschlagene oder abgebrochene Speicherung schließt ihn nicht. Die automatische Speicherung des betroffenen Dokuments pausiert während dieser Rückfrage. Bereits übertragene Fassungen bleiben erhalten.

Seitenumbrüche halten Szenenkopf/Besetzung beim Anfang, Rollen mit anschließender kurzer Spielanweisung und zwei vorhandenen Dialogzeilen sowie kurze Spielanweisungen vollständig zusammen. Lange Texte haben begrenzte Ausweichregeln. Das projektweite „Jede Szene auf einer neuen Seite beginnen“ ist zunächst aus, auch in KADAITCHA Compact. Einzelne Szenen können „Seitenumbruch vor dieser Szene“ speichern. Beide Angaben gelten für Ansicht, PDF und nativen Druck. Reiner Ansichtszoom beeinflusst sie nicht.

## Korrektur 0.6.1 · verbindliche Tastaturzustände

Vorschläge sind eine Auswahlhilfe und tragen ohne Bestätigung keine Rolle in den Text ein. Eine bestätigte Rolle und ein selbst geschriebener Name verwenden dieselben Folgeregeln. Die Anzeige des Absatzformats ergibt sich aus dem tatsächlichen Absatz, nicht aus dem letzten Tastendruck.

| Zustand | Taste | Ergebnis genau dieses Tastendrucks |
| --- | --- | --- |
| Rolle, Cursor am Ende, sichtbarer Vorschlag | Tab ohne Umschalt | Gewählten Namen als reinen Text übernehmen. Derselbe Absatz bleibt Rolle, Cursor am Namensende, Vorschlagsliste zu. Kein weiterer Formatwechsel. |
| Nicht leere Rolle, kein offener Vorschlag | Tab | Neue leere Spielanweisung am Absatzende; `()` sofort in einer Zeile, Cursor zwischen den Klammern. Gilt auch direkt nach einer Übernahme. |
| Rolle mit vollständigem Namen oder getipptem Präfix | Enter am Ende | Zum Dialog. Ein getippter Präfix wird als eigener Name erhalten und nicht durch einen anderen Vorschlag ersetzt. |
| Leere Rolle | Fokus/Formatwechsel/Strg+Leertaste | Keine Vorschlagsliste; erst ein passender eingegebener Namensanfang zeigt Kandidaten. |
| Leere Rolle | Enter | Leerer Dialog im selben Absatz, keine automatische Rollenvergabe. |
| Leere Spielanweisung | Enter oder Tab | Derselbe Absatz wird Dialog; keine leeren Klammern im Skript. |
| Geschriebene Spielanweisung | Enter/Tab am Ende | Neuer Dialog; kein zusätzliches Klammerpaar. |
| Sichtbare Vorschläge | Pfeil oben/unten | Nur Auswahl ändern, noch keinen Namen schreiben; am Listenende umlaufen. |
| Sichtbare Vorschläge | Escape | Nur Liste schließen; Text, Typ und Auswahl erhalten. |
| Rolle/Szene mit Vorschlägen | Strg+Leertaste | Vorschlagsliste am Cursor erneut öffnen. |
| Markierter Text | Tab/Umschalt+Tab | Keine Namensübernahme, keine Text- oder Formatänderung. |
| Markierter Text | Enter | Auswahl entfernen und einmal den normalen Enter-Übergang ausführen; dieser Tastendruck bestätigt keinen Rollenvorschlag. |
| Cursor innerhalb eines Absatzes | Enter | Absatz teilen, Typ beibehalten; am Absatzende gelten die Folgetypen. |
| Geschriebene Rolle/Spielanweisung | Tab | Zum Absatzende wechseln und den vorgesehenen Folgeabsatz erzeugen; vorhandenen Text nicht umformatieren. |
| Skript | Umschalt+Enter | Gewünschter weicher Zeilenwechsel, keine Vorschlagsübernahme. |
| Skript | Umschalt+Tab | Rückwärtszyklus gemäß gemeinsamem Vertrag, niemals Vorschlagsübernahme. Geschriebener Dialog erzeugt einen Rollenabsatz am Ende. |
| Laufende Eingabemethoden-Komposition | Enter/Tab | Eingabemethode übernimmt; keine STROMSCRIPT-Vorschlagsübernahme oder intelligente Formatumschaltung. |
| Bestätigter Name / Folgeabsatz | Rückgängig/Wiederholen | Textübernahme und nachfolgender Formatwechsel bleiben getrennte Bearbeitungsschritte. Abgeleitete Klammern und Seitenflächen erzeugen keine eigenen Schritte. |

Leere Klammern sind Darstellungszeichen, keine gespeicherten Zeichen. Im Web besitzen sie vor der ersten Eingabe zwei nicht editierbare Dekorationen mit dem logischen Cursor dazwischen. Sobald Text eingegeben wird, gilt dieselbe Textposition. Eigene bereits vorhandene Klammern werden weiterhin nicht verdoppelt. Windows zeichnet das Klammerpaar um die native Textcursorposition.

Ohne Namenspräfix bleibt die Rollenvorschlagsliste geschlossen. Bei passendem Namensanfang werden bisherige Rollen vor dem Cursor derselben Szene nach ihrem letzten Auftreten sortiert; die zuletzt sprechende Rolle wird hinter die übrigen passenden kürzlich beteiligten Rollen derselben Szene gestellt. Danach folgen weitere passende bekannte Rollen, alphabetisch als nachrangige Ordnung. Beim Szenenwechsel wird die lokale Folge neu ermittelt. `Da` bevorzugt DARIUS auch dann, wenn DARIUS zuletzt gesprochen hat. Der aktuelle Web-Prüfvertrag steht in `web/tests/fixtures/role-prefix-web.json`; die ältere gemeinsame Qt/Web-Fixture bleibt als historischer Beleg der eingefrorenen Windowsfassung erhalten.

Ein vollständig bekannter Rollenname blendet weitere Verlängerungsvorschläge aus: Auch wenn zusätzlich DARIUS SENIOR bekannt ist, führt Tab nach vollständig geschriebenem DARIUS direkt zur Spielanweisung. Weitere eingegebene Buchstaben können die Vorschlagsliste wieder eingrenzen.

## Bedienkorrektur 0.6.4

Der Skriptzoom verwendet ausschließlich das kompakte Dropdown mit50/75/100/125/150/200%. Die frühere freie Eingabe und Plus-/Minus-Bedienung entfallen für den Skriptzoom. Standard150%; die Auswahl wird auf dem Gerät gespeichert und auch beim Dokumentwechsel verwendet. Alte Zwischenwerte werden auf die nächstgelegene Stufe gerundet, Gleichstand zur größeren Stufe. Die freie Oberflächenskalierung und der Titelblattzoom bleiben unabhängig. Skalierungstechnik, Textfluss, PDF und Druckmaße bleiben erhalten.

Szenenzeiten stammen aus `shared/studio.json`. Nur die bewusste Übernahme eines Zeitvorschlags vereinheitlicht den abschließenden Trenner zu genau ` - `. Vorhandene Szenen werden nicht automatisch umgeschrieben. Vorgaben umfassen auch MITTAG, NACHMITTAG, KURZ DARAUF und GLEICHZEITIG. Weitere frei geschriebene Zeiten bleiben erhalten und können wieder vorgeschlagen werden. Das Vorschlagsfenster bemisst sich nach dem längsten Eintrag und weicht am Bildschirmrand aus.

Web-Untermenüs folgen dem aktuellen Maus-/Tastaturpfad. Escape schließt zunächst das Untermenü mit Fokus auf dessen Überschrift, danach das Hauptmenü. Die Panelbegrenzung und Darstellung über anderen Oberflächen bleiben erhalten.

### Dateimenü · Aufräumen vom 17.12.2026 (B19)

Fünf durch feine Trennlinien gegliederte Gruppen: Neu/Öffnen/Letzte Projekte;
Speichern/Speichern unter/Downloadkopie/lokale Sicherungen; Import/Export;
PDF-Vorschau/Drucken/Titelblatt; Google Drive. PDF und Fountain stehen jeweils
genau einmal im Untermenü „Exportieren“. Drive-Verbindung, Dokumente/Einstellungen
und Synchronisieren stehen unter „Google Drive“, mit kurzen kontextbezogenen
Beschriftungen. Vorhandene Befehls-IDs, Dateidialoge, Speicherziele, Tastenkürzel
und Werkzeugleistenknöpfe bleiben erhalten. Untermenüs verwenden die bestehende
überlagernde Menüführung; lange Texte dürfen im schmalen Fenster umbrechen.


## I21-Testzweig · bewusst leere Sitzung (B10)

Ein frischer Arbeitsbereich und eine bewusst ohne offene Dokumente beendete Sitzung bleiben leer: keine Dokumentreiter, kein Papier, kein editierbarer Cursor und keine abgeleitete Szene 1. Neu, Öffnen/Import oder bewusstes Wiederöffnen aktivieren ein Dokument. Dokumentbezogene Schreib-/Ausgabebefehle sind ohne Dokument deaktiviert; Neu/Öffnen und die lokale Ablage bleiben erreichbar. Geräteansicht und Identität eines später geöffneten Dokuments bleiben unabhängig vom leeren Zustand.

Schließen behält die bisherigen Entscheidungen Speichern/Verwerfen/Abbrechen. Fehlgeschlagene oder abgebrochene Speicherung schließt nicht. Bereits vorhandene lokale Wiederherstellung und bewusst geschlossener Bestand bleiben bedarfsgerecht erreichbar; „kein Dokument geöffnet“ bedeutet keine Löschung dieser Daten. Beschädigte Altbestände bleiben unangetastet und erhalten wie bisher einen ausdrücklich angekündigten getrennten Wiederherstellungsbereich.

## I21-Testzweig · Spielanweisung innerhalb eines Takes (B12)

Strg+Enter (auf macOS Cmd+Enter) im Dialog fügt eine leere Spielanweisung am Cursor ein. Der vorhandene Text davor und danach sowie seine Auszeichnungen bleiben erhalten; eine vorhandene Auswahl wird ersetzt. Der Cursor steht zwischen den abgeleiteten Klammern. Es entsteht keine neue Rolle und kein neuer Take. Der Befehl steht auch unter Bearbeiten und ist außerhalb eines einzelnen Dialogabsatzes deaktiviert.

Enter am Ende einer Spielanweisung setzt einen bereits folgenden Dialog am Textanfang fort, statt einen zusätzlichen leeren Dialog davor zu erzeugen. Eine dabei leere Spielanweisung wird mit dem folgenden Dialog verbunden. Ohne folgenden Dialog gilt der bisherige Enter-Übergang zum Dialog. Enter mitten in einem Text, normales Enter am Dialogende (nächste Rolle), weicher Umbruch mit Umschalt+Enter und IME-Eingabe behalten ihre Verträge. Unbestätigte Vorschläge sind keine Textläufe und werden beim Formatwechsel nicht eingefügt; absichtlich eingegebene oder bestätigte Namen werden dabei nicht pauschal gelöscht.

## I21-Testzweig · native Dateiversionen

Ein im Dateidialog gewähltes Projektziel bleibt dem Dokument mit der tatsächlich gelesenen oder geschriebenen Dateiversion zugeordnet. Eine zwischenzeitlich geänderte Datei wird nicht still überschrieben, auch nicht beim Speichern während des Fensterschließens. Der Text im Editor bleibt erhalten; „Speichern unter …“ kann ihn unabhängig sichern. Eine ausdrücklich geöffnete Sicherung bleibt ein eigener Reiter. Speichert sie in das Originalziel, werden bekannte ältere Reiter desselben Ziels als Dateikonflikt gekennzeichnet. Die ältere Fassung erhält dadurch keine Quittung für den neueren Dateiinhalt.

Dateierfolg und zusätzliche Ablage-/Sicherungsbereinigung werden getrennt gemeldet. Altbestände ohne native Zielfreigabe/Versionswert brauchen beim nächsten Speichern erneut eine bewusste Zielauswahl. Diese Appdatenmigration ändert das Autoren-Dateiformat nicht.


## B14 / I19 – Folge-PR #12 (Web/Tauri)

Nach einer nichtleeren Rolle → Enter im unmittelbar folgenden leeren Dialog erzeugt Tab eine Spielanweisung desselben Sprechers/Takes. Enter setzt danach den Dialog fort. Der bestehende Ablauf nach geschriebenem Dialog bleibt Tab → SFX; Ctrl+Enter bleibt für eine Spielanweisung im bestehenden Dialog verfügbar. Ein sichtbarer Rollenvorschlag hat weiterhin Vorrang bei Tab.

Die linke Werkstattnavigation ist eine Geräteeinstellung und keine Skriptänderung. Pfeil und tatsächlicher aktiver Projektname stehen in der obersten Anwendungszeile auch eingeklappt. Bereiche öffnen vorhandene besitzergebundene Verwaltungsfunktionen im Hauptbereich. Skript führt zum erhaltenen Editor zurück; reine Bereichsauswahl erzeugt weder Text-/Undo-Änderungen noch eine zusätzliche Vollanalyse.

## Story Room · interaktive Szenenanalyse (I01/I08/I18/I19)

Der Story Room kennzeichnet die Szene am aktiven Ende der Skriptauswahl. Ein Klick
auf Balken oder Tabellenzeile wählt ausschließlich in der Übersicht. Doppelklick
auf Balken/Szenenbezeichnung und „Im Skript öffnen“ springen bewusst zur anhand
stabiler ID frisch aufgelösten Szene. Eine normale Rückkehr über Skript erhält die
ursprüngliche Auswahl und Scrollposition; eine verzögerte Wiederherstellung darf
einen ausdrücklichen Sprung nicht rückgängig machen. Beide Wege erhalten Undo.

Figuren und Spielzeitaufschlüsselung sind freiwillig und zunächst zugeklappt.
Figurenspuren belegen Sprechtext mit Wörtern in der betreffenden Szene, keine
lückenlose Anwesenheit. Leere Takes und reine Namensnennungen sind keine Auftritte.
Weitere Dialogabsätze erzeugen keinen zusätzlichen Take. Die Zeitauswertung zählt
zeitgleiche Belegung je Kategorie einmal; Gesamt-/Szenendauer bleiben Werte des
bestehenden Kerns. Dialog und Erzähler bleiben ohne eindeutiges Typmerkmal gemeinsame
Sprechzeit. Neue Anzeigen erzeugen keine Projektfelder und keine Autorenänderung.

## Import und Fortsetzungsrollen · Codex A, 17.12.2026

Bei fachlich erkannten Importrollen und vollständigen Szenenüberschriften gilt nun
tatsächliche deutsche Großschreibung, einschließlich frei geschriebener Zeitangaben.
Die ältere Aussage zur unveränderten Rohschreibweise gilt weiter für native
Autorenbestände ohne Importherkunft, nicht für diese ausdrückliche B21-Korrektur.
Ein noch unmarkierter älterer nachweislicher Import erhält beim Laden einmalig
einen rückgängig machbaren Korrekturschritt; seine Rollen-UUIDs und gespeicherten
Zuordnungen bleiben. Der automatische versionierte Abschluss gilt auch bei bereits
großem Originaltext und bleibt nach Undo erhalten. Gültige ältere Originalquittungen
werden als bereits erledigt übernommen. Später geschriebene Szenen und Rollen
werden bei abgeschlossenen Projekten nicht beim Öffnen erneut normalisiert.

Gleiche sichtbare Rollenlabels sind kein eindeutiger Identitätsschlüssel. Kleine
Korrekturen und bekannte Sprechzusätze erhalten die zuvor beobachtete Absatzbindung;
eine begrenzte Bearbeitungsherkunft erlaubt die Rückkehr nach vorübergehend anderem
Text auch über Neustart und Undo/Redo hinweg. Ein wirklich anderer unbekannter
Grundname darf weiterhin eine neue Rolle werden; eindeutige bekannte Rollen bleiben
wählbar. Bekannte UUIDs nativer Absatzkopien bleiben erhalten. Schon falsch
abgespeicherte Zuordnungen werden nicht anhand von Namensähnlichkeit repariert.

Abgeleitete Fortsetzungsrollen verwenden reguläre Courier Prime Bold 12 pt,
Schwarz und den Profileinzug. Bildschirm und PDF planen zusätzliche Höhe langer
Namen gemeinsam ein. Die Labels erzeugen keine Rollenabsätze, Takes oder Undo-Schritte.


## Seitenübersicht (I27)

Das Rasterwerkzeug neben Skriptzoom/Fokus zeigt die vollständige Ausgabe des aktiven Profils, einschließlich des vorhandenen Titelblatts. Ansicht → Seitenübersicht → Klein/Groß wählt mit Häkchen eine dauerhafte Gerätepräferenz. In der Werkzeugleiste bleibt der Vierseiten-Schalter; während der Übersicht ist der normale Skriptzoom dort ausgeblendet. Skriptzoom und Vorschaugröße bleiben getrennt. Thumbnails sind reine Ansichten. Der Rollenreiter bietet hier Mehrfachauswahl „Hervorheben“, beim Schreiben weiterhin Solo/Mute. Die Hervorhebungsauswahl gehört zur laufenden Dokumentinstanz, die Größe zur Geräteeinstellung; beide gehören nicht zur Datei, Zwischenablage oder Ausgabe. Der geöffnete rechte Reiter bleibt erhalten.

Ein erneuter Werkzeugklick stellt die Schreibansicht mit bisherigem Zoom, Auswahl und Filter wieder her. Ein Seitenklick löst eine Block-ID samt Textoffset gegen das aktuelle Dokument auf. Liegt diese Stelle hinter Solo/Mute, wird die nächste sichtbare Skriptstelle nach (sonst vor) dem Ziel gewählt und der Ersatz im Hinweis benannt. Es wird keine vollständige Seitennummer als Auszugsseitennummer interpretiert. Ein Dokumentwechsel schließt alte Verwaltungsformulare; deren Ereignisse dürfen kein neues Dokument bearbeiten.

## I02 · deutsche Rechtschreibung (Prüfbranch 20.12.2026)

Die eigene lokale Hunspell-Prüfung markiert unbekannte Wörter ausschließlich als flüchtige Inline-Dekorationen. Nach 450 ms Schreibpause prüft ein Worker den aktuellen Stand; veraltete Antworten und IME-Zwischenstände werden nicht eingespielt. Beim Tippen nur Dekorationen geänderter Absätze verwerfen; unveränderte Markierungen und ihre Positionen erhalten. Keine automatische Korrektur oder Skriptänderung durch Prüfbefunde.

Rechtsklick auf ein markiertes Wort bietet Vorschläge, Einmal ignorieren und Wort lernen, neben den bisherigen Kontextbefehlen. Touch: Cursor setzen, Bearbeiten → Wortaktionen. Korrektur ist genau ein normaler Undo-/Redo-Schritt und erhält übrige Textläufe/Absatz-IDs/Rollenbindung. Explizite Rollennamen werden über die Rollenverwaltung geändert. Einmal ignorieren ist an Dokument, Absatz, vollständigen Absatztext und Position gebunden.

Strg+Umschalt+F7 lernt ohne Dialog, Strg+Umschalt+F8 wählt die nächste Fundstelle. Mac: Control, gegebenenfalls Fn. Am Ende verständliche Meldung ohne automatischen Umlauf. Menü und Hilfe nennen dieselben Belegungen. Ein persönliches Wörterbuch gilt projektübergreifend, wird sofort atomar lokal gespeichert und ist getrennt von Autoren-/Ausgabedaten. Verwaltung und optionaler bewusst gebundener Drive-Abgleich: [RECHTSCHREIBUNG.md](RECHTSCHREIBUNG.md). Browserprüfung bei aktiver eigener Prüfung deaktiviert; Abschalten beendet Worker/Markierungen.

## I03 / I23 / I24 · manuelle externe Ideenberatung

Die gemeinsame Ideenliste erhält einen flüchtigen Auswahlmodus (Kästchen, Bereich, alle/keine, Anzahl/Fertig), unabhängig von Strg und von Bearbeiten/Griffen. Zugang bei George/Steven öffnet einen gemeinsamen Auftragsdialog; standardmäßig keine Auswahl, kein Modell, lose Notizen in Poolreihenfolge und normaler Antwortumfang. Die vollständige Vorschau ist prüfbar/bearbeitbar. Ein gespeicherter Auftrag hält den tatsächlich kopierten Prompt und damalige Ideen-Snapshots fest.

Externe Antworten werden als begrenzte Daten geprüft und als vollständiges, helles Notizbuch mit einer Lesefläche angezeigt. Keine automatische KI-Abfrage oder automatische Ideenübernahme. Vorschläge sind anfangs abgewählt; jede bewusste Auswahl wird nach erneuter Zielprüfung als ein Ideen-Undo-Schritt inklusive Übernahmeständen angewendet. Konflikte blockieren unverändert; eine ausdrücklich neue Alternative erhält aktuellen Autorentext. Originalantwort, Herkunft, Gründe/Vorbehalte und Recherche bleiben erhalten. Projektwechsel sperrt auch verspätete Dialogaktionen. Vollständiges Verhalten: [IDEAS_CONSULTATION.md](IDEAS_CONSULTATION.md). Pausierter Ollama-Versuch und spätere Autorenhinweise sind unabhängiger Folgeumfang.

## B30 / I28 · Minutenanzeige und Formatfarben

Geplante Gedanken zeigen bei geeigneter Zeitbasis Minuten zuerst, mit Hinweis auf Planungszielzeit oder aktuelle Skriptschätzung. Ohne Zeitbasis bleibt die relative Planung. Ziehvorschau, Ablegen, Punktdetail und Ideenhinweise nutzen dieselbe Darstellung; gespeichert bleibt der relative Anteil, ohne Skriptänderung oder neuen Undo-Schritt durch eine reine Analyseantwort.

Ansicht → Formatfarben enthält Standard, Monochrom, Custom 1, Custom 2. Die eigene Palette wird projektbezogen mitgespeichert, Änderungen erfolgen über den bestehenden Layout-/Undo-/Speicherweg. Standard und Monochrom erhalten die beiden eigenen Sätze. Monochrom zeigt auch die abgeleitete Szenenbesetzung schwarz, ohne deren Geometrie zu ändern. Ein Dokumentwechsel beendet den Farbdialog; seine alten Bedienelemente können kein anderes Dokument ändern. [Bedienung und Speichervertrag](PLANMINUTEN_FORMATFARBEN.md).


## I30 / I32 / B31 · Rollennamen und akustische Gruppen

Bekannte Namen des aktuellen Projektrollenbestands und gesprochener Rollen werden ausschließlich innerhalb Atmo/SFX/Musik als Großschrift projiziert. Originaltext und vorhandene Auszeichnungen bleiben erhalten; native Datei, Fountain und normale Zwischenablage enthalten weiterhin die Autorenschreibweise. PDF/Druck verwenden denselben Namensabgleich. Eine Nennung erzeugt weder Rolle, Take noch Besetzung/Kanal. IME-Kompositionen werden nach Abschluss nachgeführt; normale Eingaben aktualisieren nur betroffene Klangabsätze.

Rollen & Besetzung bietet „Rollenliste einfügen …“: eine Zeile pro Name, Vorschau, fallunabhängiger Dubletten-/Mehrdeutigkeitsabgleich, einmalige Sammelaktion im vorhandenen Register. Abbrechen und veraltete Dokumentformulare schreiben nichts. Undo und gezielte Listenrücknahme ändern nur betroffene neue UUIDs und schützen inzwischen veränderte/verwendete Rollen sowie fremde Metadaten.

Zwischen unmittelbar benachbarten Atmo/SFX/Musikabsätzen entfällt der zusätzliche innere Absatzabstand. Außenabstände, einzelne Absätze und innerer Zeilenabstand bleiben erhalten. Manuelle Leerabsätze werden nicht gelöscht. In Solo/Mute/Auszügen zählt die sichtbare Folge; Szenentrenner und sichtbare Stichwortabsätze unterbrechen die Gruppe. Daraus folgende andere Seitenumbrüche sind ausdrücklich beauftragt. [Vollständiger Vertrag](ROLLENNAMEN_ROLLENLISTE_KLANGABSTAENDE.md).

### I31 / I33 / B32: Ideen unmittelbar im Skript

Der gemeinsame Ideenpool besitzt in beiden Hosts ein App-Kontextmenü, erreichbar über Rechtsklick, Umschalt+F10 oder kurzen Tipp auf den bestehenden Griff. Es gibt keinen zusätzlichen „Ideenaktionen“-Button. „Als Rolle übernehmen“ verwendet die relevante mehrteilige Auswahl beziehungsweise das tatsächlich angeklickte Wort und speichert nach B33 Großschrift. Identitäten, strukturierte Zwischenablage und verweigertes Ausschneiden bleiben geschützt; keine dauerhafte Erfolgsmeldung oder zusätzliche Rücknahmezeile. Allgemeines Undo bleibt verfügbar.

Rechts stehen Kurzansicht und unmittelbar die Ideenliste; zusätzliche Auswahl-/Beratungs- oder Forge-Wechselbuttons entfallen. Im Forge-Hauptbereich folgen auf Porträts/gemeinsamen Beratungseinstieg die einzige Ideenliste samt bedarfsweiser Mehrfachauswahl, die zuschaltbare vorhandene Zeitleiste und aufklappbare Szenenzeiten/Spielzeitaufschlüsselung. Gesamtzeit steht leise im Kopf, Modell-/Szenen-/Planinformationen bleiben erhalten. Kein zweiter Ansichtswechsel und keine Skriptplatzierung aus dem Forge-Hauptbereich.

Ziehen am rechten Ideengriff ins Skript oder „Im Skript platzieren …“ mit anschließendem Klick/Touch bzw. Enter platziert dieselbe Idee zwischen Absätzen. Escape bricht ab. Erneute Platzierung verschiebt dieselbe Notiz. Das Skript-Kontextmenü legt „Skriptnotiz hinzufügen …“ am tatsächlichen Klickort an und fokussiert den gemeinsamen Text. Nachbar-/Bereichslöschung erhält Platzierungen; Undo/Redo stellt die Position zusammen mit dem Text wieder her. Während aktiver Platzierung öffnet das Fokussieren des Skripts keine Rollenauswahl; nach Abbruch gelten normale Vorschläge wieder.

Notizaktionen stehen ausschließlich im App-Kontextmenü der Fläche beziehungsweise ihrem kleinen Menüknopf: Umgesetzt/Als offen markieren, Umplatzieren, Entfernen (nur Platzierung), Umgesetzte ausblenden. Fokussieren öffnet weder eine zusätzliche Zeile noch einen inneren Rahmen oder zusätzliche Höhe. Die beibehaltene Fläche nutzt system-ui normal 12 pt, normale Inhaltsbreite, helles Grau und ausschließlich Skriptzoom. Lange Texte wachsen ohne inneren Scrollbalken. Umgesetzt ist kräftig grün mit Statuswort; Planzeit kleiner im vorhandenen Pool-Grün.

„Übernehmen als“ erzeugt vollständigen regulären Dialog/SFX/Musik/Atmo-Inhalt an der Notizgrenze. Dialog verlangt vorhandene, ausdrücklich gewählte Rolle. Abbruch bleibt atomar. Skriptkopie plus Umgesetztstatus sind ein differenzieller Undo-/Redo-Vorgang; Quelle, Planung und Herkunft bleiben unabhängig erhalten. Nur die bewusste Skriptkopie zählt regulär in Analyse und Produktion.

„Skriptnotizen ▾“ bleibt ein fester Menübutton: Skript und Notizen, Nur Skript, Nur Notizen sowie der gemeinsame Umgesetztfilter. Nur Skript erhält die reguläre Geometrie ohne Restflächen; Nur Notizen zeigt kompakt platzierte Notizen in Dokumentreihenfolge mit Szenenorientierung und ohne Leerpapier oder unplatzierte Ideen. Ansichten werden pro Dokument gespeichert und verändern keine regulären Ausgaben. Alle bearbeitbaren Ideen-/Notizflächen nutzen die vorhandene eigene Rechtschreibung, das gemeinsame persönliche Wörterbuch und aktive Wortziele samt Lern-/Ignorier-/Shortcutvertrag. Asynchrone Aktionen werden gegen Text, Fokus und Projekt geprüft.

Geplante Zeit und Skriptplatzierung bleiben unabhängig. Positionslabels mit gültiger Zeitbasis lauten kompakt „Geplant bei ca. 54:08 min“, ohne Quellenzusätze. Ohne Zeitbasis bleibt relative Planung erhalten. Der frühere Anteil-/Prozentdialog entfällt. „Auf Zeitleiste platzieren …“/„Direkt verschieben …“ aktiviert die vorhandene Spur; Pointer/Touch oder Pfeile, Home/End und Enter verschieben direkt, Escape verwirft die Vorschau. Projektwechsel verwerfen alte Gesten und schützen zurückgehaltene Bedienelemente vor Zugriff auf ein anderes Projekt.

## I29 / I35 · bereinigte Menüs und optionales Startfenster

[Befehlszuordnung, Gerätewahl und unveränderte Fachgrenzen](MENUES_STARTFENSTER.md). Bearbeiten bündelt Standardaktionen und Rechtschreibung; direkte Schreibwerkzeuge und Kontext-/Tastaturwege bleiben erhalten. Layoutprofil und manueller Schriftzugang stehen unter Ansicht. Das Start-/Über-Fenster öffnet kein Dokument und ändert weder Wiederherstellung noch Autorenhistorie. Die Startwahl ist eine reine Geräteeinstellung.


## B33 · Großschreibung beim tatsächlichen Schreiben

Neue Rollen, Umbenennungen, Listen und Übernahme aus Ideen verwenden denselben deutschen Unicode-Großschriftweg. Im Skript werden nur geänderte Rollen-/Szenenabsätze nachgeführt; Marken und die UTF-16-Cursorposition bleiben auch bei `ß` → `SS` erhalten. Eine IME-Komposition wird erst nach Abschluss korrigiert. Der zusätzliche frühere CSS-Texttransform entfällt für diese bereits kanonisch gespeicherten Textfelder, damit die native Eingabe keine zweite Zeichenabbildung verwendet. Schrift, Größe und Profileinzüge ändern sich nicht.

Bestehende Namen erhalten beim erstmaligen Installieren einen einmaligen gemeinsamen Korrekturschritt. UUIDs und Rollenbeziehungen bleiben unverändert; Undo/Redo ist möglich und der dauerhafte Abschlussbeleg verhindert erneutes Umschreiben nach Undo/Wiederöffnen. Vorhandene Importnormalisierung und ihre Original-/Abschlussbelege bleiben getrennt erhalten. Neue normale Eingaben bleiben an die tatsächliche Anlage-/Änderungsaktion gebunden; es gibt keinen ständig laufenden Altbestands-Umschreiber.


## I02 / I36 · Suchen, Ersetzen und manuelle Formatprüfung

[Gemeinsame versionierte Bedienhilfe](hilfe/14-suchen-fehler-finden.md) wird aus derselben Datei in beide nicht modalen Fenster eingebunden. Bearbeiten → Suchen und Ersetzen …, Lupe/Strg+F und Strg+H verwenden genau einen Suchzustand; Werkzeuge → Fehler finden … ersetzt das Suchfenster durch die manuelle Prüfung. Escape schließt, der Editor bleibt bedienbar.

Suche/Prüfung betrachten ausschließlich Skriptabsätze und werden verzögert in abbrechbaren, zwischen Absätzen abgebenden Batches aktualisiert; unveränderte ProseMirror-Absätze verwenden Text-/Treffercaches. Tastentransaktionen ordnen lediglich vorhandene Dekorationen und den gesicherten Auswahlbereich neu zu. Keine Volltextprüfung synchron pro Anschlag. Navigation ist ausdrücklich; spätere Ergebnisse dürfen beim Schreiben keinen Fokus übernehmen oder ein verlassenes Entry verändern. Auswahlende/-anfang werden bei Bearbeitung abgebildet; ein geleerter Bereich bleibt leer, Undo/Redo stellt die zugehörigen Grenzen wieder her.

Sammelersetzung verwendet eine endliche Momentaufnahme in einer Texttransaktion, getrennt von vorheriger/nachfolgender Autorenhistorie. Die erste Zeichenauszeichnung gilt für den gesamten Ersatz; nicht betroffene Marken, Typen, Absatz-/Szenenkennungen und fremde Felder bleiben erhalten. Rollenabsätze sind vom normalen Ersetzen ausgenommen und führen zur bestehenden Verwaltung; B33-Großschrift bleibt verbindlich. Nach einer Ersetzung gehört Undo zum Skript, auch bei Einstieg aus dem Ideenpool. Rein visuelle Treffer/Prüfhinweise sind nicht exportierbar und verändern keine Absatzgeometrie.

## I40 – Szenenfokus (Web/PWA)

Ein EditorState hält weiterhin das vollständige autoritative Skript. Der optionale Schalter über der rechten Szenenliste führt die stabile Überschriften-ID ausschließlich im dokumentbezogenen Sitzungszustand. Sichtbarkeitsdekorationen und Bildschirmseitenplan schneiden die gewählte Szene aus; unabhängige Rollenfilter bleiben erhalten. Ausgaben und normale Speicherung lesen weiterhin das vollständige Dokument.

Strg+A umfasst im Szenenfokus nur den Szenentext. Randlöschung und gewöhnliche Transaktionsschritte schützen ausgeblendete Nachbarn; ungerichtete native Auswahlen werden auf die Szene begrenzt. Bewusste globale Fundstellen und Ersetzungen heben die Ansicht im selben Transaktionsschritt auf. Szenenstrukturänderungen und außerhalb liegende historische Schritte dürfen sicher zur Gesamtansicht zurückkehren. Umordnen verfolgt die stabile ID. F11 und der noch offene Typewriter-Modus bleiben getrennt. Siehe `web/tests/scene-focus.spec.ts` und Hilfe „Nur die aktuelle Szene bearbeiten“.


## I13 / I18 / I34 / I36 · bestätigtes Folgepaket

Diese aktuelle Vorgabe ersetzt die historischen Aussagen zu „BESETZUNG:“ mit fettem Präfix: Abgeleitet wird `CAST: NAME, NAME …`, vollständig normal und standardmäßig blau, mit einer regulären Skriptzeile Abstand nach dem Titel. Links-/Rechtsausrichtung gilt für die ganze Zeile innerhalb des Inhaltsbereichs und wird als `project.layout.castAlignment` gespeichert; fehlend bleibt links. Rollenfolge und IDs bleiben erhalten, lange Listen brechen um. Editor, Übersicht, PDF und Druck verwenden dieselbe Wahl. Kein echter Absatz als Abstand. Der zusätzliche Klammerbutton neben dem Formatwähler entfällt; Strg+Enter und der Bearbeiten-Menübefehl bleiben.

Fehler finden beginnt an/ab dem bisherigen Cursor und läuft in beide Richtungen im Kreis. Die gewählte gerätebezogene Farbe füllt sämtliche Fundstellen einheitlich, ohne Konturen oder Balken. Navigation setzt einen zusammengeklappten Cursor; normale manuelle Auswahl bleibt möglich. Laufende Prüfungen dürfen weder alte Positionen auflösen noch einen bearbeiteten Cursor fortlaufend übernehmen. Die Textsuche bleibt ohne automatischen Umlauf und Sammelersatz endlich.

Optionaler Schreibmaschinensound verwendet ausschließlich die bestätigten sechs A-Anschläge und den gemischten Rücklauf C. Nur bewusste tatsächliche Skripteingaben lösen ihn aus; kein Einfügen/Import/Undo, keine Verwaltungs-/Notiz-/Suchfelder oder Hintergrundarbeit. Audio wartet nicht vor der Texteingabe und erzeugt keine Wiedergabeschlange. Standard aus, Gerätelautstärke separat vom System. Die Bohemian-Einrichtung verwendet weiterhin denselben lokalen FontSlot und Cache; gültige lokale Schrift übersteht fehlende oder ungültige Drive-Ressourcen.

## I41 / I45 / I44 und B35–B39 · gemeinsames Web-Paket

Idea Lab ist Abschnitt 7, in der Darstellung vor Skript, und funktioniert ohne Projekt. Es besitzt seinen eigenen einfachen Absatzeditor; Enter erzeugt keinen weiteren Gedanken. Die Projekttabs und die Skriptformatleiste sind währenddessen verborgen. Projektzustände, Selektion und Skripthistory bleiben beim Wechsel erhalten. Eigene lokale Schreibwarteschlangen überleben das Schließen der Ansicht. Die Bereichswahl ist pro Tab gebunden; ein anderer Tab darf keine laufende Notizeingabe in einen anderen Konto-/Rootbereich umschalten. Statusmeldungen unterscheiden lokale Dauerhaftigkeit und vollständigen Drive-Abgleich. Große Hintergrundschritte warten vor dem Dekodieren auf eine Schreibpause im Skript. Speichervertrag und Lösch-/Konfliktregeln: [IDEA_LAB_SYNC.md](IDEA_LAB_SYNC.md).

Sammlungs-/Notizgriffziehen mutiert erst beim gültigen Ablegen; Escape, Pointerabbruch und ungültige Ziele erhalten den Bestand. Tastatur und Touch erreichen dieselben Aktionen über die eigenen Kontextmenüs. Browsermenüs werden ausschließlich für die originalen Ereignisse auf diesen eigenen Menüflächen unterdrückt; die Textarea behält ihr natives Textmenü. Löschen bleibt wiederherstellbar, Sammlungslöschung ist gruppiert. Bewusste Projektkopien verwenden denselben Ideeneditor und dessen History, erhalten die Quelle und setzen weder Modell- noch Zeit-/Skriptpositionen.

Story Forge behält die eine vorhandene Gedankenliste und zeigt optional Stationen links davon. Erklärungsanzeige und Gedankenfilter sind getrennt. Hover, Fokus und Ziehen ändern nur die Erklärung; während eines Griffs bleiben Quelle, Filter und Zielgeometrie stabil. Die gemeinsame Modellwahl liegt oberhalb der Gedanken und ist ohne Zeitleiste erreichbar. Zuordnung, eigene Planzeit und Skriptnotizposition sind unabhängig; das Entfernen einer Planzeit entfernt keine Modellzuordnung. Custom-Schema-Entwürfe werden bei externer Modellaktualisierung nicht still ersetzt. Ihre offene Bearbeitung hält eine Projektlease; die bestätigte Bibliothek und stabilen IDs reisen mit dem Projekt. Rechts zeigt eine rein lesende Gruppierungsprojektion dieselben Texte; Auswahl eines Gedankens führt zu dessen ursprünglichem Editor, keiner zweiten Textablage.

Vorherige/Nächste in Suche und Fehlerprüfung verwenden denselben bestehenden Viewport-Owner wie Zoom/Seitennavigation, mit mittiger Zielausrichtung im tatsächlich unverdeckten Skriptbereich. Dokumentgrenzen schließen den nur für Szenensprünge vorhandenen Bildschirmnachlauf aus. Spätere Pagination darf keine gegenläufige Randpositionierung ausführen. Trefferselektion, kollabierter Fehlercursor, Farben, Umlauf und Undo bleiben erhalten. Beide Werkzeuge behalten × und Schließen, ihre lange Zusatzhilfe entfällt.

Nur-Notizen wird genau einmal mit `--view-zoom` skaliert; Kästen, Eingaben, Menüs und Abstände teilen die Geometrie. UI-Skalierung und Skriptzoom bleiben unabhängig. Die beauftragten Oberflächenschriftwerte gelten normal bei 100 % UI; Rollen und linke Navigation behalten ihre bisherigen Gewichte. Mit gültiger Bohemian stehen Compact-Szenennummer und Titel normal in 14 pt/16 pt auf derselben Grundlinie; nur der Titel ist unterstrichen. Alle Ausgaben verwenden dieselbe Schrift und Nummernspalte. Take-/Classic-/CAST-Gestaltung und Spielzeitmodell bleiben erhalten.

Bohemian-Verfügbarkeit folgt dem geprüften tatsächlich geladenen FontFace. Lokale Dauerhaftigkeit und aktuell rückgelesene private Drive-Bestätigung sind getrennt; Speichern ist bis zum eindeutigen Abschluss einfach laufend. Ein abgeschlossener unveränderter Zustand bietet keinen erneuten notwendigen Save. Hilfe → Was ist neu? und Über/Start nutzen die geladene, mit dem Offlinepaket gebündelte Produktversion. Historische gleiche Versionsnummern werden nicht nachträglich umetikettiert.

## 0.7.1 DEV · bestätigte Nachbesserung

Die spätere Menüentscheidung ersetzt den oben historisch erhaltenen Bearbeiten-Zugang zur Spielanweisung: Der Eintrag entfällt, Strg+Enter und die Enter-/Tab-Verträge bleiben erhalten. Ansicht beginnt mit Oberflächenskalierung, Skriptzoom, Fokus, rechter/linker Leiste und Übersicht; nach einem Trenner folgen die ausgabewirksamen Layoutbefehle. Seiten/fortlaufend bleibt am Toolbarbutton und Strg+Alt+A. F6 schaltet rechts, ausschließlich Umschalt+F6 links; zusätzliche Modifier, Wiederholung und modale Fenster lösen keinen zweiten Toggle aus. Auswahl und Schreibfokus bleiben bestehen.

Werkzeuge → Titelblatt-Editor öffnet die Gestaltung. Der vorhandene Titelblatt-Toolbarbutton verwendet den bisherigen dokumentbezogenen hideCover-Ansichtszustand. Inhalte, cover.enabled und Ausgabe werden dadurch nicht geschrieben. Ohne verfügbares Titelblatt ist der Anzeigenbutton deaktiviert. Nach dem Schließen eines dokumentgebundenen Fensters wird eine bereits zum aktuellen Skript zurückgekehrte Browserauswahl mit der bestehenden Editor-Auswahl synchronisiert, falls sie außerhalb des Editors liegt. Dokumentwechsel, andere aktive Eingaben und weitere modale Fenster erhalten ihren Fokus; dabei entstehen keine Dokument- oder Undo-Schritte.

Idea Lab verwendet die freigegebene lokale warmgraue Palette mit zusammenhängendem Titel-/Schreib-/Statusbereich, sichtbaren Anlegeaktionen und inneren Ordner-/Dokumentsymbolen. 18-px-Text und vorhandene Speicherwege bleiben erhalten. Forge beginnt links und nutzt die verfügbare Breite; die stabile Erklärung liegt rechts über der einen Gedankenliste. Die vorhandene Stationsprojektion erscheint nun auch dort und im gemeinsamen Notizkasten, in beiden Notizansichten mit Skriptzoom. Eigene Planzeit und Skriptplatzierung bleiben unabhängig. Die Sortiergeste räumt bei neuem Start, verlorenem Capture, Abbruch, Fokus-/Sichtbarkeits-/Bereichs-/Dokumentwechsel ihre eigenen Flächen und Handler auf; nur ein reguläres Ablegen ordnet um.

## 0.7.2 DEV · Ansicht, Lesbarkeit und Spaltentrenner

Diese Regeln ersetzen die Menüreihenfolge und die Idea-Lab-Schriftwerte aus 0.7.1. Ansicht: Oberflächenskalierung, Skriptzoom, Fokusmodus, rechte und linke Seitenleiste, Seitenübersicht, ein Trennstrich, Layoutprofil, Formatfarben, Take-Nummern, Szenenbesetzung, Seitenumbrüche. Die Oberflächenskalierung bietet 85–125 % in Fünferschritten direkt im Menü. Ein früher gespeicherter anderer Wert (75–250 %) bleibt wirksam und erscheint als zusätzlicher Eintrag „… % (bisher)“, bis ein angebotener Wert gewählt wird. Szenenbesetzung bündelt `layout.cast` und `layout.castAlignment` in einer Auswahl; „Ausgeblendet“ schreibt nur `cast` und behält die Ausrichtung. Verschiebt eine Layoutänderung Menüköpfe unter den ruhenden Zeiger, öffnet das kein Nachbarmenü.

Die Bohemian-Einrichtung liegt unter Datei → Google Drive. Das Menü und „Dokumente und Einstellungen“ zeigen denselben geprüften lokalen Zustand und öffnen dasselbe Fenster.

`web/src/pane-splitter.ts` ist der gemeinsame Trenner für Hauptnavigation, Idea Lab und Modellstationen. Breiten liegen getrennt im lokalen Browserspeicher (`stromscript-workshop-width`, `stromscript-lab-list-width`, `stromscript-forge-stations-width`), ohne UI-Faktor gespeichert, nie im Projekt oder auf Drive. Fenster- und Skalierungsänderungen begrenzen nur die Anzeige, nicht die gemerkte Breite. Escape, Fokus-/Captureverlust, Zeigerabbruch und Bereichswechsel stellen die vorherige Breite wieder her. Der rechte Navigator behält seinen eigenen bestehenden Splitter. Beim Ändern der Hauptnavigation bleiben Schreibposition, Auswahl und Fokus erhalten.

## 0.7.3 DEV · I46 Fade-In-Import

Ein neuer Absatz nach einer importierten Zeile übernimmt deren Abstand, Einzug, Farbe und Seitenumbruch nicht. Wird die Zeile in ein anderes Format umgewandelt, folgt sie ganz diesem Format. „Seitenumbrüche …“ schaltet zusätzlich den Umbruch vor dem Absatz an der Schreibmarke. „Hinweise zum Import“ ist ein gewöhnliches STROMSCRIPT-Fenster und erscheint nur unmittelbar nach dem Import aus Fade In, FDX, Fountain oder Text.

## V1.0 · B44 Zeilenumbruch

Editor und PDF verwenden dieselben Regeln: Das Leerzeichen am Zeilenende belegt keinen Platz und erzeugt keine Zeile. Eine Zeile kann nach einem Leerzeichen sowie nach Bindestrich, Gedankenstrich oder Auslassungspunkten vor einem Buchstaben enden. Zusammenhängende Zeichen bleiben auch dann zusammen, wenn Teile davon anders ausgezeichnet sind, etwa Wort und schließende Klammer. Prüfung: `web/tests/release100.spec.ts`.

## V1.7 · optionale Kreativbereiche

Die vier Core-Plugins werden programmweit gewählt. Bei frischem Profil aus, bei bestehendem Profil an; spätere Wahl bleibt bestehen. Abschalten sichert laufende Entwürfe und entfernt alle Zugänge des Bereichs. Der gemeinsame Ideeneditor bleibt als Daten-/Historienmodell für Skriptnotizen verfügbar. Platzierte Notizen bleiben unabhängig bearbeitbar. Der eigentliche Skripteditor, Diktieren, Schreibklang und reguläre Werkzeuge sind fest. Szenenüberschriften verwenden `text-decoration-skip-ink: none` und einen gleichmäßigen Abstand von `0.1em` ausschließlich auf ihrem Titelspan; Szenennummer, 14-pt-Bohemian und Geometrie bleiben unverändert.
# V1.8: unabhängige Bibliotheksarbeitsbereiche und Diktatbelegung

API-2-Erweiterungen können den allgemeinen eingebetteten Bibliotheksarbeitsbereich deklarieren. Er ist ohne Skript nutzbar und verbirgt Skripttabs, Formatleiste und rechte Skriptseite wie Idea Lab. Bestehende Editorinstanz, Dokument, Auswahl, Scrollanker und Undo bleiben erhalten. Nur bewusst ausgelöste tatsächliche Quellsprünge wechseln das Projekt. Archivtext besitzt eigene automatische Sicherung; aus der Bibliothek wird keine verborgene Skripthistorie rückgängig gemacht. Die API-1-Formularansichten bleiben kompatibel.

Neu diktierte Innen-/Außenszenen erben ausschließlich beim synchronen Anlegen der neuen Überschrift die aktuelle dokumentgebundene Rollentastenbelegung einschließlich noch nicht sprechender Rollen. Bereits vorhandene Szenenbelegungen – auch leere oder manuell umsortierte – bleiben autoritativ. Die bloße Tastenbelegung erzeugt keine Takes/Szenenbesetzung. Unabhängige Projekte erben sie nicht. Späte Erkennung bleibt an ihre vorhandenen Einfügestellen gebunden.
