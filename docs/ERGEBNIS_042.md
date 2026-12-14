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

Web wird zuerst veröffentlicht und direkt unter der öffentlichen Adresse geprüft. Der Nachweis vergleicht den ausgelieferten JavaScript-Dateinamen mit dem gerade gebauten Paket und kontrolliert 0.4.2-Titel, neue Stile, Navigator und Verwaltungsansichten. Erst nach Sichtprüfung dieser Live-Aufnahmen folgt der Windows-Build desselben Quellstands. Frühere Releases bleiben erhalten. Abschließende Lauf-IDs, SHA256 und Zeitstempel werden nach der Veröffentlichung hier ergänzt.

## Tatsächliche Ansichten

[Editor Web](bilder042/Web.png) · [Editor Windows](bilder042/Desktop.png) · [Großprojekt Web](bilder042/Editor-Grossprojekt-Web.png) · [Großprojekt Windows](bilder042/Editor-Grossprojekt-Windows.png) · [Szenenverschiebung](bilder042/Szenen-Drop-Web.png) · [Navigator Windows](bilder042/Szenennavigator-Windows.png) · [PDF Web](bilder042/PDF-Web.png) · [PDF Qt](bilder042/PDF-Qt.png).

| Ansicht | Web | Windows |
|---|---|---|
| Rollen | [Aufnahme](bilder042/Rollen-Web.png) | [Aufnahme](bilder042/Rollen-Windows.png) |
| Casting-Übersicht | [Aufnahme](bilder042/Casting-Uebersicht-Web.png) | [Aufnahme](bilder042/Casting-Uebersicht-Windows.png) |
| Casting-Details | [Aufnahme](bilder042/Casting-Details-Web.png) | [Aufnahme](bilder042/Casting-Details-Windows.png) |
| Koordination | [Aufnahme](bilder042/Koordination-Web.png) | [Aufnahme](bilder042/Koordination-Windows.png) |

Editorvergleich: gemeinsame kleine Referenz, 1600 × 1000, CALVARIA, 150 %. Verwaltung: synthetisches Großprojekt. Lokale Qt-Aufnahmen wurden unter Linux erzeugt; die finalen Windows-Nachweise werden erst nach dem Windows-Lauf übernommen. Die Ansicht von Windows und Web muss wegen Qt-/Browser-Layout nicht pixelidentisch sein, folgt aber denselben Regeln und Projektdaten.

## Offen und Entwicklungsstopp

Der Hauptanwender hat einen umfangreichen echten Fade-In-Import in 0.4.1 erfolgreich praktisch getestet. Die drei privaten Originalskripte lagen dieser Implementierung dennoch nicht vor; deren abschließende individuelle XML-/Layoutvalidierung bleibt offen. Die Forschungsunterlagen bleiben privat außerhalb des öffentlichen Repositorys. Es wurde kein privates Skript veröffentlicht.

Die echte **Bohemian Typewriter** fehlt weiterhin. KADAITCHA bleibt ohne diese lokale Schrift gesperrt. Der Rollen-/Besetzungsstil ist für beide Profile geprüft, ein positiver Test des vollständigen KADAITCHA-Umbruchs mit Originalschrift bleibt offen. Reale Drucker, die vollständige Windows-DPI-Matrix und die persönliche interaktive Windows-Abnahme sind ebenfalls offen. Automatisierte Tests und Sichtprüfungen sind keine gestalterische Freigabe durch den Hauptanwender.

Drive, Casting-Aufruf-Generator, Rechtschreibung/Synonyme, KI, Live-Timeline, Spielzeitberechnung und Control Room wurden nicht begonnen. **Nach erfolgreicher Veröffentlichung gilt Entwicklungsstopp zur persönlichen Abnahme.**
