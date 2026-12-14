# STROMSCRIPT 0.4.2 DEV – Workflow & Interface Refinement

## Ergebnis

Web und Windows erhalten dieselbe Überarbeitung des vorhandenen Editors. Rollen sind in beiden Layoutprofilen fett, schwarz und in Courier Prime gesetzt. Die optionale blaue Besetzungszeile steht rahmenlos unter der Szenenüberschrift, mit fettem „BESETZUNG:“-Präfix und normal gesetzten Namen. Sie bleibt eine berechnete Anzeige ohne zusätzliche Takes. Die gesamte rechte Seitenleiste gehört dem neutralgrauen Szenennavigator. Schauplätze stehen separat unter Werkzeuge, Formate weiterhin in Werkzeugleiste, Kontextmenü und Tastatursteuerung.

Szenen lassen sich samt allen zugehörigen Elementen tatsächlich im Dokument verschieben. Einfügelinie, Randscrollen und Escape-Abbruch unterstützen das Ziehen. Ein gewöhnlicher Klick navigiert weiterhin. Eine Verschiebung ist ein Undo-/Redo-Schritt. Absatz-, Szenen- und Rollen-UUIDs sowie unbekannte Absatzfelder bleiben erhalten. Nummern, Besetzung, Seiten und Berichte werden aus der neuen Dokumentfolge abgeleitet. Bereits gesperrte Nummern sind kein vorhandenes Produktmerkmal; diese Version führt keine Nummernsperre ein.

Die drei echten Register Rollen, Casting und Koordination ersetzen die lange Formularansammlung. Rollen zeigt ausschließlich Namen und Verwaltungsaktionen: Hinzufügen, Suchen, Umbenennen, alphabetische oder eigene Reihenfolge per Drag & Drop und geschütztes Löschen. Benutzte Rollen lassen sich nicht mit ihrem Skriptinhalt löschen. Alte Rollenfarben bleiben intern erhalten, werden aber weder angeboten noch angewendet.

Casting zeigt eine kompakte Übersicht mit Gesamt-/Besetzt-/Offen-Zahl, Suche und Statusfilter. Nur die gewählte Rolle öffnet Details: Beschreibung, Alter, Stimme, automatische Statistik, vollständige Szenenliste und direkte Sprecherzuweisung. Bewerber behalten Alias, optionalen Namen, Hörproben, private Notizen, Favorit und Finalbesetzung. In Windows stehen längere Links und mehrzeilige Notizen zusätzlich über „Bewerberdetails …“ bereit; die Final- und Favoritfelder bleiben in der Tabelle sichtbar. Direktzuweisungen erzeugen keine zusätzlichen Bewerbungen. Koordination übernimmt die Besetzung und bietet vier Statuskästchen direkt in der Tabelle; optionale Notizen, Termine und Retakes erscheinen erst auf Nachfrage. Credits und Mehrfachbesetzungen verwenden dieselben Personenidentitäten.

## Bestandsschutz und Prüfung

Keine Neuerfassung vorhandener Projektdaten. Version-1-/Version-2-Dateien bleiben lesbar, einschließlich Titelblatt, Importquelle, Rollen-/Personenidentitäten, Bewerbungen, Besetzungen, Status und privaten Zusatzfeldern. Individuelle Rollenreihenfolge und Personenreferenzen der Credits sind optionale Felder; das Format bleibt Version 2. Die Tests sichern zusätzlich manuelle Rollen ohne Takes und globale Namensänderungen mit stabilen Zuordnungen ab.

Die neue reproduzierbare [synthetische Referenz](../shared/fixtures/studio-042.json) enthält **25 Szenen, 30 Rollen, 800 Takes, 1.959 Absätze, 24 Bewerbungen, 16 besetzte und 14 offene Rollen**. Mehrfachbesetzungen, Credits, verschiedene Koordinationszustände, Legacy-Farben und unbekannte Import-/Absatzmetadaten sind enthalten. Sämtliche veröffentlichten Daten und Aufnahmen sind synthetisch.

Lokal bestanden **43 Chromium-Fälle und 25 Qt-Prüfungen**. Der echte Mausablauf verschiebt die erste Szene über die gesamte Liste mit Autoscroll, prüft Escape und Klick sowie ein Undo/Redo und vergleicht alle Elementinhalte/UUIDs und Projektmetadaten. Die Qt-Prüfung verschiebt dieselbe große Referenz in etwa 140–150 ms. Weitere Tests bedienen die tatsächlichen Verwaltungsdialoge, speichern, starten neu und vergleichen Metadaten. Vorhandene Import-/Clipboard-/Register-/Recovery-/PDF-Prüfungen bleiben grün. Produktionsbuild und Offline-Neuladen, Schreiben, Speichern und PDF werden separat geprüft. Einzelheiten: [TESTING.md](TESTING.md).

## Bereitstellung

[Öffentliche Web-Version](https://larseickstaedt.de/Stromscript/) · [Windows-x64-ZIP](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.4.2-DEV/STROMSCRIPT-v0.4.2-DEV-Windows-x64.zip) · [Release mit Prüfsumme und Nachweisen](https://github.com/StromschlagProductions/Stromscript/releases/tag/v0.4.2-DEV).

Web wird zuerst veröffentlicht und direkt unter der öffentlichen Adresse geprüft. Der Nachweis vergleicht den ausgelieferten JavaScript-Dateinamen mit dem gerade gebauten Paket und kontrolliert 0.4.2-Titel, neue Stile, Navigator und Verwaltungsansichten. Erst nach Sichtprüfung dieser Live-Aufnahmen folgt der Windows-Build desselben Quellstands. Frühere Releases bleiben erhalten. Der finale Quellstand ist `2092a22fba24787ab2b5a580d301dc9acbd4b115`. [Web-Lauf 49313371463](https://github.com/StromschlagProductions/Stromscript/actions/runs/49313371463) hat **86 Browserprüfungen (43 Chromium + 43 WebKit)**, Pages und die öffentliche Prüfung erfolgreich abgeschlossen. Die asynchrone Import-Tabprüfung wartet nun korrekt vor dem Testende auf ihr Ergebnis.

Der [öffentliche Nachweis](bilder042/evidence.json) entstand am **14.12.2026 um 14:52:11 UTC** direkt unter der gewünschten Adresse, HTTP 200, ohne JavaScript-Seitenfehler. Ausgeliefert wurde `/Stromscript/assets/index-Z7Zi9Dsa.js`, identisch mit dem gerade gebauten Paket. Neue Rollen-/Besetzungsstile, neutrale Seitenleiste und alle drei Verwaltungsregister wurden geprüft. Die heruntergeladenen tatsächlichen Live-Aufnahmen wurden vor dem Windows-Build visuell kontrolliert.

[Windows-Lauf 49314380853](https://github.com/StromschlagProductions/Stromscript/actions/runs/49314380853) wurde anschließend gestartet und endete am **14.12.2026 um 14:55:20 UTC** erfolgreich: nativer Release-Build, Qt-Tests (25 Prüfungen einschließlich Initialisierung/Abschluss), Portable-Paket, Start mit bereinigtem PATH ohne System-Qt, tatsächliche Windows-Aufnahmen und Veröffentlichung. Web und Windows verwenden denselben oben genannten Quellstand. Nach erneutem Download wurden SHA256, sämtliche ZIP-CRCs und alle 36 Archiveinträge kontrolliert; Qt6Xml, Plattformplugin, MSVC-Laufzeit und Lizenztexte liegen bei. Die aktuelle Startanleitung ist im ZIP enthalten.

SHA256 des Windows-ZIP:

```text
309c28e073b44af4ef835b24ea585e2969aa8fad6b5b2bba1dee3e6abf34355a
```

Das veröffentlichte Windows-PDF enthält durchsuchbaren Text und eingebettete Courier-Prime-Schriften (normal, fett, kursiv) mit Unicode-Zuordnung. Schriftstil, rahmenlose Besetzung und die tatsächlichen Windows-Ansichten von Editor, Navigator, Rollen, Casting und Koordination wurden visuell kontrolliert. Alle früheren Releases von 0.1 bis 0.4.1 einschließlich ihrer Builds sind weiterhin vorhanden.

## Tatsächliche Ansichten

[Editor Web – öffentlich](bilder042/Web-Live.png) · [Editor Windows](bilder042/Desktop.png) · [Großprojekt Web](bilder042/Editor-Grossprojekt-Web.png) · [Großprojekt Windows](bilder042/Editor-Grossprojekt-Windows.png) · [Szenenverschiebung](bilder042/Szenen-Drop-Web.png) · [Navigator Web – öffentlich](bilder042/Szenennavigator-Web.png) · [Navigator Windows](bilder042/Szenennavigator-Windows.png) · [Besetzungszeile – öffentlich](bilder042/Besetzung-Web.png) · [PDF Web](bilder042/PDF-Web.png) · [PDF Windows](bilder042/PDF-Windows.png) · [PDF Qt – Umbruchprobe](bilder042/PDF-Qt.png).

| Ansicht | Web | Windows |
|---|---|---|
| Rollen | [Aufnahme](bilder042/Rollen-Web.png) | [Aufnahme](bilder042/Rollen-Windows.png) |
| Casting-Übersicht | [Aufnahme](bilder042/Casting-Uebersicht-Web.png) | [Aufnahme](bilder042/Casting-Uebersicht-Windows.png) |
| Casting-Details | [Aufnahme](bilder042/Casting-Details-Web.png) | [Aufnahme](bilder042/Casting-Details-Windows.png) |
| Koordination | [Aufnahme](bilder042/Koordination-Web.png) | [Aufnahme](bilder042/Koordination-Windows.png) |

Editorvergleich: gemeinsame kleine Referenz, 1600 × 1000, CALVARIA, 150 %. Verwaltung: synthetisches Großprojekt. Die finalen Windows-Aufnahmen stammen tatsächlich aus dem Windows-Runner und wurden separat visuell geprüft. Die ursprünglichen lokalen Qt-Vorabaufnahmen unter Linux wurden durch diese Nachweise ersetzt. Die Ansicht von Windows und Web muss wegen Qt-/Browser-Layout nicht pixelidentisch sein, folgt aber denselben Regeln und Projektdaten.

## Offen und Entwicklungsstopp

Der Hauptanwender hat einen umfangreichen echten Fade-In-Import in 0.4.1 erfolgreich praktisch getestet. Die drei privaten Originalskripte lagen dieser Implementierung dennoch nicht vor; deren abschließende individuelle XML-/Layoutvalidierung bleibt offen. Die Forschungsunterlagen bleiben privat außerhalb des öffentlichen Repositorys. Es wurde kein privates Skript veröffentlicht.

Die echte **Bohemian Typewriter** fehlt weiterhin. KADAITCHA bleibt ohne diese lokale Schrift gesperrt. Der Rollen-/Besetzungsstil ist für beide Profile geprüft, ein positiver Test des vollständigen KADAITCHA-Umbruchs mit Originalschrift bleibt offen. Reale Drucker, die vollständige Windows-DPI-Matrix und die persönliche interaktive Windows-Abnahme sind ebenfalls offen. Automatisierte Tests und Sichtprüfungen sind keine gestalterische Freigabe durch den Hauptanwender.

Drive, Casting-Aufruf-Generator, Rechtschreibung/Synonyme, KI, Live-Timeline, Spielzeitberechnung und Control Room wurden nicht begonnen. **Nach erfolgreicher Veröffentlichung gilt Entwicklungsstopp zur persönlichen Abnahme.**
