# STROMSCRIPT · Gemeinsame Forge, Skriptnotizen, B33/B34 und gemeinsame Rechtschreibung

Vollständig geliefert und öffentlich nachgeprüft am 21.12.2026. Ausschließlich Web/PWA; keine Windows-/Qt-/Tauri-Builds. Die folgenden Prüfläufe und Aufnahmen verwenden ausschließlich synthetische Projekte.

## Ergebnis und Programmstand

Die beauftragte Überarbeitung ist auf dem tatsächlichen Produktzweig `feature/web-workplace-publication` vollständig integriert und über den bestehenden Web-Ablauf veröffentlicht: https://larseickstaedt.de/Stromscript/. Tatsächlicher Programmcommit: `facb6abb134fee0463d95d17b604fc3d31b03e20`. PR #58 enthält die Funktionen, PR #59 gleicht die offline mitgelieferte Hilfe ab und berücksichtigt diese eingebundene Datei im Veröffentlichungsfilter. Vorhandene fremde Katalogpräzisierungen und vorbereitete Branding-Ressourcen bleiben erhalten.

## Beauftragtes Verhalten

| Umfang | Ergebnis |
| --- | --- |
| B33, zuerst | Vollständige Rollen-/Register-/Szenennamen werden deutsch/Unicode-gerecht groß gespeichert, einschließlich Eingabe, IME-Abschluss, Anlage, Listen-/Ideenübernahme, Umbenennen, Import und alter Dateien. UUIDs und Besetzungen bleiben getrennt. Eigener einmaliger Abschluss, unveränderte Import-Originalbelege und echtes Undo ohne erneute Normalisierung beim Wiederöffnen. |
| B34, direkt danach | Sounddesign entfällt aus Auswahl und Mischfilter. Alle elf übrigen Berichte bleiben einschließlich getrenntem CSV; alte Auswahlwerte fallen auf Szenen zurück. |
| Notizgestaltung und Kontext | Volle bisherige Inhaltsbreite, wachsende 12-pt-Systemschrift, hellgraue Fläche, dunkler Rand, kein innerer Fokusrahmen/zusätzlicher Fokusstreifen. Sichtbares grünes „✓ Umgesetzt“, kleinere Planzeit im vorhandenen Signalton. Eigenes Text-/Rechtschreib-/Notizmenü per Rechtsklick, Umschalt+F10 oder ⋯ ohne Höhenwechsel. |
| Echte Übernahme | Vollständiger mehrzeiliger Text wird bewusst als SFX/Musik/Atmo oder Dialog mit ausdrücklich gewählter vorhandener Rolle in regulären Skriptinhalt kopiert. Text und Umgesetztstatus bilden einen Skript-Undo-Schritt. Abbruch ändert nichts; Ursprungsidee und spätere Ideenänderungen bleiben unabhängig. |
| Drei Ansichten | Ein fester Skriptnotizen-Menübutton: Skript und Notizen, Nur Skript, Nur Notizen; ein gemeinsamer Umgesetztfilter. Dokumentbezogen gespeichert, alte ausgeblendete Einstellung erhalten. Nur Notizen folgt den tatsächlichen unabhängigen Platzierungen und Szenen; keine unplatzierten Poolideen oder leeren Papierflächen. |
| Rechter Ideenpool | Kurzansicht oben und dieselbe Ideenliste; Griffziehen ins Skript, kurzer Grifftipp/App-Kontextmenü, normale Zwischenablage und Rollenübernahme bleiben erhalten. Keine Auswahl-/Beratungs-/Ideenaktionen-/Rücknahmeleiste. Die aktive Platzierung unterdrückt nur während dieser Aktion fremde Rollenvorschläge. |
| Gemeinsame Story Forge | Eine Liste mit optionaler Zeitleiste darunter, vorhandener Modellwahl und direkter Maus-/Touch-/Tastaturplanung. Szenenzeiten und Spielzeitaufschlüsselung aufklappbar, Gesamtzeit im Kopf. Originalporträts und ein gemeinsamer sichtbarer Beratungszugang; Mehrfachauswahl hier bei Bedarf. |
| Beratung | „George & Steven fragen …“ als gemeinsamer Einstieg. Aufgabenwahl, manuelles Promptkopieren, Antwort, Notizbuch, Quellen, Herkunft, Konflikte und geprüfte Übernahme bleiben vollständig erhalten. Keine Modell-API/Ollama-Anbindung. |
| I02 | Ein bestehender Rechtschreibworker und dasselbe persönliche Wörterbuch prüfen Skript, beide Ideenhosts und alle Notizprojektionen. Wort unter tatsächlichem Klick, Fokus, Revision und Projekt bleiben zugeordnet; veraltete Antworten können kein anderes Feld verändern. Lernen, Ignorieren, Alt+L und Strg+M folgen dem aktiven Feld. |
| Erhalt | Normale Notizen bleiben aus Spielzeit, Takes/Besetzung, PDF, Druck, Fountain und Produktionsunterlagen ausgeschlossen. Nur bewusst kopierter regulärer Inhalt zählt. Positionen, Zeitplanung, unbekannte Daten, Beratung, Speicher-/Offline-/Updatewege, Rollenfilter, Originalschrift und Profilgeometrie bleiben erhalten. |

## Fehlerursachen und Gegenproben

- Zusätzliche CSS-Großschrift verfälschte die native Cursorposition bei ß→SS. Die doppelte Projektion ist für tatsächlich groß gespeicherte Rollen-/Szenenfelder entfernt; normale Klangnamenprojektion bleibt erhalten.
- Ein alter Ganzobjekt-Historienschritt entfernte den neuen B33-Abschluss. Der Übergang erhält ausschließlich diesen eigenen gültigen Beleg, während gemischter Ausgangstext und fremde Daten tatsächlich rückgängig werden. Neue leere Projekte erhalten den Beleg bereits bei Anlage und starten unverändert sauber.
- Ein verzögerter Tiptap-Fokusaufruf stahl nach Undo/Redo den Notizfokus. Kontrollierte Frame-Gegenprobe reproduzierte dies; synchroner EditorView-Fokus und zwischenzeitlicher Benutzerfokus verhindern es. Die Gegenprobe bestand 20 Wiederholungen.
- Nach Rollenübernahme wurde allgemeines Undo dem falschen Ideenverlauf zugeordnet. Die Zuordnung führt jetzt zur tatsächlichen Skripthistorie; Idee und UUID bleiben erhalten.
- Unnötiges Neuzeichnen aller Rechtschreibmarkierungen bei Skripteingabe wurde durch Wiederverwendung unveränderter Fragmente/Befunde und gezielte Notizaktualisierung entfernt. Bestehende Leistungsgrenzen bleiben unverändert.
- Ein WebKit-Prüfhelfer suchte Text nur im ersten DOM-Textknoten. Er löst dieselben sichtbaren Zeichen über alle Knoten auf und bestätigt die native Auswahl vor dem echten Rechtsklick; Rollen-/Metadatenprüfungen bleiben streng.

- Der bestehende Modellvergleich erfasste beim ersten Einblenden zwei Achsenzwischenmarken vor der normalen Größenanpassung. Eine kontrollierte Observer-Gegenprobe reproduzierte genau diese Sichttextdifferenz bei vollständig gleichen Achsenwerten und Skriptdaten. Beide weiterhin exakten vollständigen Sichttextvergleiche warten jetzt auf normale Schrift-/Layoutanzeige; 20 Wiederholungen und die abschließenden vollständigen Matrizen bestanden.

## Tatsächliche Prüfungen

| Prüfung | Tatsächlicher Nachweis |
| --- | --- |
| Vollständiger letzter PR-Stand `21a5c2e` | [Lauf 50791409004](https://github.com/StromschlagProductions/Stromscript/actions/runs/50791409004), vollständig erfolgreich: 909 Browserfälle, 151 unveränderte Modus-/Host-Überspringungen, 2 Originalschriftfälle, gemeinsame Aufnahme, große Ressourcensitzung, parallele PDF-/Schreibprüfung. Beide strengen 125-/150-%-Schreibbudgets erfolgreich. |
| Neue B33/B34-/Forge-/Notiz-/Rechtschreibfälle | [Lauf 50791408886](https://github.com/StromschlagProductions/Stromscript/actions/runs/50791408886), erfolgreich: 46 Entwicklungsfälle und 44 gebaute Fälle in Chromium/WebKit. Zwei ausschließlich interne Altwert-Einstiege im Paket wie vorgesehen übersprungen; sichtbare Berichtsauswahl und CSV bleiben in beiden Modi vollständig geprüft. |
| Beratung, Quellen, atomare Übernahme, Bestandsupdate und installierte PWA | [Lauf 50791409034](https://github.com/StromschlagProductions/Stromscript/actions/runs/50791409034), erfolgreich einschließlich 34 gebauten Notizfällen und realer Chrome-PWA mit Clipboard, drei Ansichten, Notizübernahme/Undo, gemeinsamer Rechtschreibung und Offline-Neustart. Dies ist vor Veröffentlichung ein lokaler Produktionspaketnachweis. |
| Weitere unveränderte Fachverträge | Rollen 50791408956, Planung/Farben 50791408889, Seitenübersicht 50791408955, Rechtschreibung 50791408957 und Plattformregeln 50791408882 sämtlich erfolgreich. |
| Endgültiger Produktcommit, bestehende Veröffentlichung | [Lauf 50799587678](https://github.com/StromschlagProductions/Stromscript/actions/runs/50799587678): Build, sämtliche Paket-/Offline-/Bestandsupdateprüfungen, aufgezeichnete Schreibmessungen, alle sechs Zoomstufen, kompatible Rückfallfassung und Deployment erfolgreich. Vollmatrix 909 bestanden / 151 vorgesehene Modus-/Host-Überspringungen. Aufgezeichnete CI-Messung: P95 57 ms über 432 Zeichen bei unveränderter 120-ms-Grenze. |
| Tatsächliche öffentliche Abnahme | [Begrenzte Fortsetzung 50810558135](https://github.com/StromschlagProductions/Stromscript/actions/runs/50810558135), vollständig erfolgreich. Programmquelle `facb6abb134fee0463d95d17b604fc3d31b03e20`, Prüfwerkzeuge `6c155619a30aa687f0c88db81b14fe2e105bc065`. Alle ursprünglichen öffentlichen Prüfkommandos ausgeführt: Basis/83 Paketdateien, Papier, 8 Menüfälle, 2 Übersichtsfälle, 34 Rechtschreibfälle, je 2 Planungs-/Rollenfälle, native Chrome-/PWA-Tasten, 18 Beratungsfälle, 34 Notizfälle, 44 neue Fachfälle und reale öffentliche PWA. Zwei ausschließlich interne Altwert-Einstiege wie im Paket vorgesehen übersprungen; deren sichtbare Berichte/CSV bleiben vollständig geprüft. |

## Öffentlicher Prüfbefund und nachvollziehbare Fortsetzung

Der ursprüngliche Veröffentlichungslauf bleibt wegen seines ersten öffentlichen Basisprüfers als fehlgeschlagen dokumentiert. Beim ersten öffentlichen Start war innerhalb der unveränderten 60 Sekunden kein aktivierter Service-Worker registriert. Die gezielte Wiederholung ausschließlich des fehlgeschlagenen Jobs bestand dieselbe Offline-Bereitschaft sowie Paketintegrität, Schreiben und Offline-Neuladen, stoppte danach aber am ausdrücklich entfernten Seitenleisten-Button `.plan-open-forge`. Die genaue Ursache des ersten nicht abgeschlossenen Workerstarts ist damit nicht bewiesen; keine Abschwächung oder erzwungene Aktivierung wurde eingeführt.

Der alte Basisprüfer verwendete außerdem die entfernten Forge-Umschalter. Er verwendet nun den vorhandenen Bereichszugang, dieselbe gemeinsame Liste und den optionalen Grafikschalter. Vollständige Paketprüfsummen, reale Workersteuerung innerhalb derselben 60 Sekunden, Speicherung, Offline-Schreiben/-Neuladen, fünf Modelle, stabile IDs und beide PDF-Profile bleiben verbindlich. Der vollständige korrigierte Ablauf bestand zunächst lokal und anschließend unmittelbar an der öffentlichen HTTPS-Fassung.

Die Fortsetzung prüft vorab schreibgeschützt den ursprünglichen Lauf, erfolgreichen Build, sämtliche Zoomstufen, Deployment und die benannten Pflichtgates. Sie erlaubt gegenüber dem veröffentlichten Programm exakt die drei Prüfwerkzeugdateien, keine Änderung an Anwendung, Ressourcen oder Budgets. Sie bindet jede öffentliche Prüfung an denselben Programmcommit und denselben Einstieg `main-DmPhdMUc.js`. Sie baut und veröffentlicht keine andere Programmfassung und enthält keine Windows-Schritte. Die Prüfkorrektur wird zusammen mit diesem Nachweis im Produktzweig erhalten; der spätere Dokumentations-/Prüfwerkzeugkopf ist vom tatsächlich ausgelieferten Programmcommit zu unterscheiden.

## Angesehene echte Aufnahmen

Kombinierte und reine Notizansicht, gemeinsamer Forge und 420-px-Touchansicht wurden auf tatsächlichen Browseraufnahmen geprüft. Die abschließenden öffentlichen PNGs aus dem wirklich installierten Chrome-PWA-Fenster wurden aus dem erfolgreichen Prüfprotokoll rekonstruiert, anhand ihrer Bytezahl und SHA-256-Angabe bestätigt und angesehen: `script-note`, `adopted-note`, `only-notes`, `common-forge`. Originalporträts sind vollständig geladen; kompakte Notizprojektion, kräftiger textlich bezeichneter Umgesetztstatus und schlichte Ideenleiste sind sichtbar. Die ursprüngliche Skriptgeometrie behält bei 150 % ihre reguläre horizontale Scrollfläche.

Der reale PWA-Nachweis nennt `url=https://larseickstaedt.de/Stromscript/`, `sourceCommit=facb6abb134fee0463d95d17b604fc3d31b03e20`, `mode=production`, `standalone=true` und die tatsächliche Installation über `PWA.install` / `PWA.launch`. Zwischenablage-Rücklesen, gespeicherter Auftrag/Snapshot, vollständige Antwort/Quelle, geprüfte Übernahme, erhaltene IDs/fremde Felder, Notizübernahme mit Undo, drei Ansichten, gemeinsame Rechtschreibung und Offline-Neustart sind jeweils bestätigt. Vor Offline-Neuladen wurde die reale lokale Speicherbestätigung abgewartet. Die öffentlichen Prüfartefakte liegen im erfolgreichen Fortsetzungslauf unter `Forge-Public-Completion`.

## Praktische Grenzen

Tatsächlich installiertes Chrome/PWA-Fenster unter Ubuntu/X11 sowie Chromium und WebKit mit synthetischen Projekten. Keine native Windows-Lieferung. Simulierter Drive-Transport ersetzt kein echtes Google-Konto oder ein reales zweites Gerät. Persönliche iPad-/Gestaltungsabnahme bleibt getrennt; sie ist kein zusätzlicher allgemeiner Veröffentlichungsstopp. Keine privaten Skripte oder privaten Schriftdateien in den Belegen.
