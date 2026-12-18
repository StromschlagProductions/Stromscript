# Haupt-Codex – Gemeinsame Browserdarstellung, Integration und fertige Lieferung

## Gezielter Abschlussauftrag vom 18.12.2026 – späteren roten PR-Lauf klären

Die gemeinsame Quelle b995f90f ist als portable Windows-DEV und Webfassung veröffentlicht. Der erfolgreiche Veröffentlichungsabschluss 50166688595 wird nicht zurückgenommen. Danach scheiterte jedoch der allgemeine PR-Lauf [50167471919](https://github.com/StromschlagProductions/Stromscript/actions/runs/50167471919) auf af7db361: 564 Browserfälle bestanden, 132 bedingt ausgenommen, zwei Ausführungen desselben controls064-long.spec.ts-Falls (Chromium/WebKit) fehlgeschlagen. Andere Jobs inklusive Schreibmatrix 125/150 % bestanden. Seitdem war bei der lesenden Prüfung kein neuer Lauf aktiv oder vorgemerkt. Der Anwender beauftragt jetzt den begrenzten fachlichen Abschluss dieser Abweichung.

1. Zunächst genau web/tests/controls064-long.spec.ts in Chromium und WebKit mit der regulären synthetischen Testkonfiguration reproduzieren. Fehlerstelle 83: expect(point).not.toBeNull(). Der Test wechselt Profil/Zoom, ruft für einen Dialogabsatz p.scrollIntoViewIfNeeded() auf und sucht unmittelbar danach ein reales Textrechteck vollständig im Hauptviewport. An dieser Stelle wird null geliefert; der eigentliche Mausklick sowie Eingabe/Undo wurden in diesen beiden fehlgeschlagenen Durchgängen noch nicht ausgeführt.
2. Tatsächliche Absatz-/Zeichenrechtecke, viewport/scrollTop, Layoutzustand und Status des temporären Zoomankers direkt vor/nach diesem Scrollversuch sowie in den folgenden Frames lesen. Das Zusammenspiel eines aktiven semantischen Zoomankers mit einem rein automatisierten Scrollbefehl ist eine plausible Hypothese, keine bewiesene Ursache. Mit einer getrennten echten Benutzerbedienfolge (normales Scrollen/Mausrad, tatsächlicher Zielklick, Schreiben/Undo) abgleichen. Auch Layout-/Font-Antworten und Fokusfolge berücksichtigen.
3. Kann normale Benutzerbedienung tatsächlich blockieren oder das Ziel wegziehen, den begrenzten Produktfehler korrigieren. Ist nachweislich nur die Prüfansteuerung falsch, ausschließlich diese an den beabsichtigten realen Bedienweg anpassen. Nicht null akzeptieren, Bedienelemente direkt per Editor-API statt Maus auswählen, den Fall überspringen, Toleranzen/Timeouts pauschal erhöhen oder B20 zum Bestehen abschalten. Kein rein synthetisches Freigabesignal als angebliches echtes Benutzerereignis ausgeben.
4. Beide Varianten des bislang fehlgeschlagenen Falls und die betroffenen B20-/Navigations-/Undo-Verträge erfolgreich ausführen. Anschließend die vorgeschriebenen PR-Prüfungen an einem eingefrorenen Abschlussstand laufen lassen; nicht wahllos sämtliche alten Windows-/GDI-Workflows wiederholen. Die übrigen unverändert bestandenen Paket-/Veröffentlichungsnachweise wiederverwenden, wenn ihr Produktbezug nachweislich gleich bleibt.
5. Sind nur Test-/Dokumentationsdateien geändert, die ausgelieferte Anwendung b995f90f beibehalten und Produktgleichheit belegen. Bei erforderlicher Produktkorrektur betroffene Web-/Windowswege qualifizieren und eine neue eindeutig bezeichnete gemeinsame Version regulär veröffentlichen. Keine bestehende Release-Datei oder Tags überschreiben.
6. Im Abschlussbericht den späteren roten Lauf samt tatsächlicher Ursache und neuem Ergebnis ergänzen. Die allgemeine Behauptung „alles grün“ ist bis zu diesem Abschluss nicht zutreffend. Die veröffentlichte Version und die frühere bestandene Veröffentlichungsqualifikation sind davon getrennt zu benennen.

B08 bleibt davon unabhängig: Die zuvor beobachtete leichte wechselnde Web-Schärfe wurde nicht gleichartig reproduziert. Vorhandene Fontlade-/Aktivierungsdiagnose und tatsächliche Prüfgrenze knapp dokumentieren; ohne neuen reproduzierbaren Befund keine weitere offene Render-/Modellstudie anfangen oder eine garantierte Schärfebehebung behaupten.

Diese Ergänzung ist der Abschluss des bestehenden Hauptauftrags. A und B sind bereits integriert und benötigen keinen neuen Auftrag. B23, B24, A4-/Millimeter-Feinabstimmung, Dual Dialog und Ollama bleiben gesonderte Folgearbeiten. Die Dokumentation startet oder benachrichtigt die andere Sitzung nicht automatisch.


## Aktuelle Präzisierung: GEORGE und STEVEN bereits sichtbar zeigen

Der Anwender möchte die beiden bereitgestellten Porträts schon in der kommenden Oberfläche sehen. Ihre reine visuelle Einbindung braucht keine fertige Ollama-Anbindung. Die frühere Auftragsbedingung „nur bei bereits nutzbarem Assistentenbereich, sonst lediglich Material dokumentieren“ war zu eng und ist damit ersetzt.

Da Codex Bs Fachaufgabe bereits abgeschlossen und integriert ist, übernimmt der Haupt-Codex diese kleine Ergänzung im gemeinsamen Lieferstand:
- Originalporträts aus assets/assistants/george-steven-original.webp klein und dezent mit den Namen GEORGE und STEVEN im bestehenden Story-Room-Kopfbereich zeigen. Bei schmaler Ansicht ohne Überdeckung umbrechen; Arbeitsfläche, Zeitachse und Skripteditor nicht verdrängen.
- Bildmaterial nicht verzerren oder ungefragt ersetzen. Keine neue Navigation, zusätzliche Klickstrecke, leere Chatmaske oder deaktivierte KI-Knöpfe. Keine laufende KI, Antwortfunktion oder Ollama-Verbindung behaupten; zunächst eine visuelle Kennzeichnung.
- Gemeinsame Web-/Desktop-Anzeige und Offlineverfügbarkeit liefern. Das tatsächlich referenzierte WebP im Produktionscache berücksichtigen; aktuell muss web/scripts/offline.mjs dafür um den passenden Assettyp ergänzt werden, soweit noch erforderlich.
- Eine gezielte echte UI-/Offline-Bildprüfung genügt für diese Ergänzung; keine weitere Schrift-/KI-Forschungsrunde daraus ableiten. Im Abschluss eine tatsächliche Story-Room-Aufnahme mit beiden sichtbaren Porträts zeigen.

Status: beauftragt und dokumentiert, noch keine sichtbare Umsetzung durch diesen Planungs-Chat. Die andere Sitzung wird durch diese Dateipflege nicht automatisch benachrichtigt.

**Verbindlicher Rahmen:** [Gemeinsamer Auftrag vom 17.12.2026](AUFTRAG_20261217_GEMEINSAM.md), aktuelles docs/BACKLOG.md auf main und AGENTS.md. Katalogbezug B08/B17, I19 sowie Integration der Ergebnisse B20/B21/B22 und Fortsetzungsrollen. Dies ist ein Umsetzungs- und Lieferauftrag, keine neue allgemeine Architekturstudie.

## Dein Ergebnis

Liefere eine aktuelle STROMSCRIPT-Desktop-App mit derselben gemeinsamen Browserdarstellung wie die Web-App, ohne separaten Qt/GDI-Zeichendienst. Alle neuesten Funktionen und Codex Bs Menüumstellung bleiben enthalten. Integriere A und B und veröffentliche danach genau einen qualifizierten portablen Windows-DEV-Download sowie die entsprechende Webfassung über die bestehenden Wege. Kein Installer.

## 1. Gemeinsamen Stand sichern

Als geprüfter Ausgangspunkt liegt release/story-room-menu auf 56cadbc65f53a4fb54d39c06a7f71683540a6dc7 vor: Menüstand #25 plus bisheriger öffentlicher Papierfix, mit den Funktionen aus #23. Vor Start aktuelle Heads und laufende Veröffentlichung erneut lesen; nicht blind ältere Programmstände oder fertige Dokumentation darüberlegen. Die Tabelle im gemeinsamen Auftrag benennt sämtliche Quellen.

Erstelle einen eigenen Integrationszweig, z. B. integration/browser-display-current. Kurze nachvollziehbare Erhaltungsliste aus tatsächlichen Programmdiffs anlegen: #23 Story Room/Spielzeitvergleich, #25 Menüs, #24 weißes Papier, vorhandene Datei-/Drive-/Exportfunktionen. Der Anwender berichtet ausdrücklich, dass seine neueste Fassung auch Bs Änderungen enthält; diese dürfen bei keiner Auswahl der Basis verloren gehen. Neuere belegte Änderungen außerhalb der aufgeführten Commits ebenfalls erhalten.

A und B starten unabhängig mit demselben Basisstand. Veröffentliche den Startcommit deines Integrationszweigs für ihre späteren PR-Ziele; auf externe Chatkommunikation oder Zustimmung zu Routineentscheidungen nicht warten. Keine fremden laufenden Jobs abbrechen.

## 2. Den separaten GDI-Weg vollständig aus dem aktuellen Produkt entfernen

Im Tauri-Produkt dieselbe normale editierbare DOM-/Browser-Textebene wie im Web verwenden. GDI-Helferstart und Handshake, SharedBuffer-/IPC-Zeichenkanäle, transparente Originaltexte, zusätzliche native Pixel-/Auswahl-/Caret-Ebenen, GDI-Eingabesicherung, Retry-/Fehlermeldungen, GDI-Status und zugehörige Paketkopien aus dem produktiven Start-/Darstellungsweg entfernen. Der Fehler „Die gewählte Originalschrift ist im Zeichendienst nicht verfügbar“ soll nicht weiter über einen anderen GDI-Fix behandelt werden.

GDI-spezifische Abhängigkeiten, Qt-DLLs und Ressourcen aus diesem neuen Tauri-Paket nehmen, sofern ausschließlich dem Dienst zugehörig. Historische Berichte, Quellen und die unabhängige Qt-Rückfallversion erhalten. Tauri-Dateidienste, OAuth, gespeicherte Schriftressourcen für normale Browser-/PDF-Ausgabe und sonstige unabhängige Fachfunktionen nicht mitentfernen. Aktuelle Sicherheitseinstellungen erhalten.

Im Fenstertitel und Produktnamen STROMSCRIPT anzeigen, keine „B17 Qt/GDI integration experiment“-Bezeichnung. Vorhandene Original-Logos bewahren; das bereits gemeldete Taskleisten-/Produktnamenproblem I19 im aktuellen Paket abgleichen und mit vorhandenen freigegebenen Markenressourcen beheben, soweit noch vorhanden. Kein neues Logo erfinden.

## 3. Schärfe und Geschwindigkeit gemeinsam stabilisieren

Originale Courier Prime und tatsächliche 12 pt in gemeinsamer Web-/Desktopdarstellung erhalten. Ziel ist das positiv beurteilte Web-Seitenbild mit konsistenter PDF-Geometrie. Nicht weiter die wechselnde Fade-In-Bildschirmrasterung nachbauen oder die Glyphen mittels Größen-/Formmanipulation angleichen.

Die aktuell öffentlich überprüfte Skriptfläche nutzt noch transform:scale und dauerhaftes will-change:transform, während der alte native Sonderstil will-change:auto setzt; zusätzlich steht text-rendering:geometricPrecision. Der neue Befund ist eine kurz leicht weichere einzelne Webzeile nach Skriptwechsel, wieder scharf nach erneutem Wechsel. Untersuche das an einer kurzen reproduzierbaren Folge und liefere die begrenzte wirksame Korrektur. Schriftladung, aktuelle CSS-Regeln, Pixelposition und Neuzeichnung prüfen. Kein pauschales Löschen aller Performanceoptimierungen; keine neue Fontengine oder unendliche Variantenreihe.

Wiederholte Tab-, Cursor-/Fokuswechsel und Schreiben dürfen nicht zwischen scharf/weich umschalten. Browser und Windows-WebView2 am selben synthetischen Dokument und bei vergleichbaren Zoom-/Geräteeinstellungen beurteilen. Eine universelle Pixelidentität aller Browser/Monitore wird nicht behauptet. Alle ursprünglichen Schreibgrenzen beibehalten.

Falls der leichte Web-Befund sich im vorgesehenen Vergleich nicht reproduzieren lässt, bekannte Darstellungspfade konsolidieren und die genaue Prüfsequenz dokumentieren; keine erfundene Ursache oder garantierte Behebung angeben. Ein nicht reproduzierbarer Restbefund ist präzise von einem tatsächlich sichtbaren Fehler zu unterscheiden und kein Auftrag für tageweise weitere Engine-Forschung.

## 4. A/B integrieren, ohne ihre Arbeiten neu umzusetzen

A verantwortet Importnormalisierung, Rollenidentität, zuverlässig erkannte Importfarben/Besetzungsdoppelungen und Fortsetzungsrollen in Bildschirm/PDF. B verantwortet sichtbaren Textanker beim Zoomen und nicht zerrissene Phasentitel. Ihre Aufträge sind im gemeinsamen Dokument verlinkt.

Übernimm jeweils die abgeschlossenen fachlichen Commits genau einmal. Grenzdateien main.ts/refinement.ts/page-presentation.ts und style.css zeilenbezogen vereinigen; nicht ganze Dateien aus älteren Branches ersetzen. B verwendet einen geometrieunabhängigen Zoomanker, damit dein neuer Darstellungsweg und seine Zoomkorrektur zusammen funktionieren. A liefert die Formatgeber für normale und fortgesetzte Rollen. Dokument-/Revisionsgrenzen, Cursor, Auswahl, Undo und Speicherung erhalten.

Keine neue Laufzeitforschung, kein Wechsel des Standardmodells, keine neue StoryForge-Menüarchitektur oder große Ollama-Integration in diese Runde aufnehmen.

## 5. Tatsächlich qualifizieren und veröffentlichen

Gemeinsame Abnahme aus dem Rahmenauftrag nach Integration einmal vollständig ausführen. Finales Windowspaket vollständig entpacken und normal starten, mit echten Aufnahmen ohne Entwicklerwerkzeuge: Schrift, Eingabe/Löschen, Undo/Redo, Tabwechsel, 125/150 %, Zoomanker, Story Room, Menüs, Datei/Speichern/Neustart. Sämtliche angebotenen Zoomstufen mit unveränderten bestehenden Budgets berücksichtigen. Besondere alte PDF-/Dauerlöschfälle am neuen Renderer gültig prüfen und nicht stillschweigend als erledigt behandeln.

Echte PDFs unabhängig lesen: originale eingebettete Fonts und Größen, Fortsetzungsrollen, Profile, Einzüge, Farben, Takes, Seitenzahlen und Umbrüche. Browser/gebautes Offlinepaket in Chromium/WebKit, Windows-WebView2 und aktuelle Menü-/Dateiwege am selben Endstand prüfen. Bereits gültige Teilprüfungen nur wiederholen, wenn Integration oder Fehler es rechtfertigen.

Danach neue portable Windows-DEV-ZIP mit STROMSCRIPT.exe, kurzer Startanleitung, exakter Programmkennung und SHA256 veröffentlichen; keine verschachtelte ZIP und keine überflüssigen GDI-Dateien. Archiv erneut herunterladen und Identität/Entpackbarkeit prüfen. Bestehende Releases nicht ersetzen. Die entsprechende Webfassung auf der bestehenden Adresse veröffentlichen und die ausgelieferte Kennung sowie Schreiben/Undo, Menüs, Offline, Papier und PDF nachprüfen; Nutzerablage erhalten.

Die Veröffentlichung ist für diese Runde beauftragt. Nicht erneut nur einen Draft-PR mit „kein Release“ liefern. Wenn eine echte technische Sperre auftritt, konkrete Ursache, betroffene Lieferung und fertig vorbereiteten Stand nennen; nicht sämtliche erledigten Verbesserungen unbestimmt zurückhalten.

Abschlussbericht docs/RESULT_20261217_GESAMT.md und aktueller Katalog: implementierte Punkte, genaue Quellen/Prüfläufe, kurze tatsächliche Restliste. Finale Anwenderantwort mit **einem Windowslink und einem Weblink**, Kennung und knapper Erklärung. Keine Handtest-Matrix an den Autor delegieren, keine Garantie jeder GPU oder eines ungetesteten Hardwaredrucks.

## Übergang danach

Die implementierte gemeinsame Grundlage ist Voraussetzung für den nächsten praktischen Ollama-/GEORGE-/STEVEN-Auftrag. Im Abschluss kurz die geeignete vorhandene Dienstschnittstelle und wiederverwendbaren Module benennen, ohne jetzt einen zweiten KI-Prototyp oder eine Modellstudie zu beginnen.
