# I39 · Fensterbedienung und Arbeitsansichten · Web/PWA

**Arbeitsstand: in Umsetzung/Prüfung; keine Veröffentlichung behauptet.** Grundlage `01900e891e6f402d7a9b75b8436450eef71bce6f`, eigene Arbeitskopie/Branch `feature/window-workspace-standard`. Bezüge I18/I19/I22/I26/I36/I38. Originalschrift, Ausgabegeometrie, Spielzeit, Datenformat und Introressourcen bleiben erhalten.

## Bestandsübersicht

Alle aufgeführten schwebenden Appfenster verwenden denselben explizit montierten Rahmen. Titel/× und gegebenenfalls normale Schließen-Fußzeile sind vom scrollenden Inhalt getrennt. Bestehende Entscheidungsaktionen und `cancel`-Semantik bleiben erhalten. Maus/Touch und fokussierte Pfeiltasten bewegen, bei skalierbaren Fenstern ändert Umschalt+Pfeil beziehungsweise der Anfasser die Größe. Keine globale Dialog-Interzeption, keine dauernden neuen Schreibhandler. Geometrie ist flüchtige Geräteoberfläche; die Fehlerfarbe und die bestehende Hilfetextgröße sind lokale Gerätepräferenzen.

| Fenster/Ansicht und tatsächlicher Zugang | Behandlung / begründete Ausnahme |
| --- | --- |
| Suchen und Ersetzen · Bearbeiten, Strg+F/H, Werkzeuglupe | Nicht modal, verschiebbar/skalierbar, Editor weiter bedienbar. |
| Fehler finden · Werkzeuge | Nicht modal, verschiebbar/skalierbar; genau Blau/Orange, unmittelbare Dekoration, aktuelle Kontur, Geräteablage. |
| Rechtschreibung und persönliches Wörterbuch · Bearbeiten | Modal, verschiebbar/skalierbar; Wörter/Import/Export/Drive-Zuordnung unverändert. |
| Wortaktionen · Bearbeiten oder Wörterbuch → Aktuelles Wort prüfen | Modal, verschiebbar. Keine Größenänderung: kurze Wort-/Vorschlagsentscheidung; Inhalt scrollt bei Bedarf. Das kontextgebundene Wortmenü ist kein Fenster. |
| STROMSCRIPT-Hilfe · Hilfe | Nicht modal, verschiebbar/skalierbar, normale Schließen-Fußzeile; Max/Min stellt vorherige Geometrie wieder her, A−/A+ samt Gerätepräferenz erhalten. |
| Über STROMSCRIPT · Start bzw. Hilfe | Modal, verschiebbar. Keine freie Skalierung: originale 4:3-Bühne und Startwahl bleiben erhalten. Nur kompatibler Rahmen; keine neue Animation/Bildfassung. |
| Spielzeitmodelle vergleichen · Werkzeuge | Nicht modal, verschiebbar/skalierbar; bestehende Worker-/Dokumentprüfung erhalten. |
| Oberflächenskalierung · Ansicht | Modal, verschiebbar. Keine freie Skalierung: wenige Einstellungen, keine zusätzliche Inhaltsfläche erforderlich. Sofortige Geräteübernahme bleibt. |
| Formatfarben · Ansicht | Modal, verschiebbar. Keine freie Skalierung: feste kleine Palette, scrollender Inhalt genügt; projektbezogene Übernahme/Undo unverändert. |
| Seitenumbrüche · Ansicht bzw. Szenen-Kontextmenü | Modal, verschiebbar. Keine freie Skalierung: zwei Optionen/Übernehmen/Abbrechen. ×/Escape übernimmt nichts. |
| Titelblatt gestalten · Skript/Titelblatt-Werkzeug | Modal, verschiebbar/skalierbar; eigene Canvas-/Objektsteuerung und Formularübernahme erhalten. |
| Rollenliste einfügen · Rollen & Besetzung → Rollen | Echter zusätzlicher modaler Dialog, verschiebbar/skalierbar; Vorschau, Sammelaktion und Abbruch bleiben. |
| Schauplätze · Datei → Projekt | Modal, verschiebbar/skalierbar; Szenennavigation bleibt. |
| PDF-Vorschau · Datei | Modal, verschiebbar/skalierbar; eingebetteter Browser-PDF-Viewer passt in den Inhalt, Blob-Lebenszeit erhalten. |
| PDF exportieren bei Solo/Mute · Export/Drucken | Modale Entscheidung, verschiebbar. Keine Skalierung: drei eindeutige Entscheidungen; ×/Escape ist Abbruch, keine Ausgabe. |
| Öffnen · Datei / Ordnersymbol | Modal, verschiebbar/skalierbar; Projektliste und verspätete Öffnung bleiben geschützt. |
| Speichern unter / Speichern nicht abgeschlossen / Speichern fehlgeschlagen · Datei | Modal, verschiebbar. Keine Größenänderung: kurze Entscheidung/Fehlermeldung. Namen, Ziele, Speichern/Abbrechen bleiben fachliche Aktionen. |
| Änderungen speichern / Dokument nicht geschlossen · Projekttab schließen | Modal, verschiebbar. Keine Größenänderung: kurze sichere Entscheidung. ×/Escape verwirft oder speichert nichts. |
| Historische lokale Ablage / geschlossene Projekte | Der alte Befehl wird im aktuellen Menü entfernt und ist nicht erreichbar; kein zusätzlicher Wiederöffnungsweg. Regulärer sichtbarer Zugang über Datei → Öffnen bzw. Letzte Projekte. Der alte Code nutzt bei Aufruf denselben Rahmen. |
| Google Drive verbinden / gemeinsame Dokumente / Konfliktfassungen / lokale Sicherungen / Google-Drive-Meldungen · Datei → Google Drive bzw. Status | Modal, verschiebbar/skalierbar: längere Konten-/Versions-/Dokumentlisten und Fehlertexte. Auth-/Sync-Verträge bleiben erhalten. |
| Google-Drive-Speicherort · Drive-Einrichtung | Modal, verschiebbar. Keine freie Skalierung: kompakte Auswahl und sichere Speichern/Abbrechen-Aktionen; laufende Einrichtung sperrt Abbruch weiterhin. |
| Text einfügen / Text kopieren · verweigerte Browserzwischenablage | Modal, verschiebbar/skalierbar wegen längerer Textfelder; Formularaktionen behalten ihren Submit-Owner. |
| Ideenpool-/Skriptnotiz-Zwischenablage · jeweiliges Kontextmenü, Browser verweigert Clipboard | Gleicher Rahmen; Textfelder skalierbar, Einfügen/Abbrechen bzw. Schließen erhalten. |
| Dialog übernehmen · Skriptnotiz → Übernehmen als Dialog | Modal, verschiebbar; keine Größenänderung: kurze bestehende Rollenentscheidung. |
| George & Steven fragen / Aufträge & Notizen / Antwort mitbringen / Notizen von George & Steven / Quelle bearbeiten / Als eigene Idee übernehmen / Anmerkungen & Herkunft · gemeinsamer Beratungseinstieg und jeweilige Folgeaktionen | Modal, verschiebbar/skalierbar; bestehende Auswahl, Antwortablage, helle Lesefläche, manuelle Übernahme und Dokumentgrenzen erhalten. |
| Rollen & Besetzung, Casting & Besetzung, Aufnahmestand · linke Navigation/Unterreiter | Eingebettet, kein schwebender Rahmen und kein Schließen als Navigationsersatz. Projektwechsel behält Bereich/Unterreiter, Daten gehören zum aktiven Projekt. Eine äußere vertikale Arbeitsbereichsbewegung; breite Tabellen separat horizontal. |
| Castingtexte / Unterlagen & Berichte · linke Navigation | Eingebettet ohne Schließen; echte zusätzliche Dialoge behalten Rahmen. Bestehender Projektwechsel bleibt erhalten. |
| Story Forge · linke Navigation | Eingebettet; Geometrie, Zentrierung/Breite, Ideenzeilen, Zeitleiste, Modelle und Planung unverändert. Integrierte Timeline-Hilfe bleibt eine ausklappbare Fläche. |
| Haupt-/Unter-/Kontextmenüs, Rollen-/Formatvorschläge, Seitenübersicht, Ideen-Auswahllisten, rechte Reiter | Keine Fenster: vorhandene Navigation, Popover, Spezialbuttons und Filter bleiben eigenständig. |
| Datei-/Schriftpicker, OAuth und Google Picker, Browserbestätigungen/-meldungen, Browser-PDF-Innensteuerung, Installation/Druck-/Betriebssystemoberflächen | Externe Browser-/Dienstoberflächen: deren Rahmen gehört nicht STROMSCRIPT und wird nicht nachgebaut. Archivierte native Windows-/Qt-/Tauri-Pfade sind nicht Teil der Weblieferung. |

## Prüfung und sichtbare Nachweise

Gezielte Chromium-Abnahme: 9/9 bestanden (Rahmen, modale Familien, Abbruch, Pointer-/Tastaturbewegung und Größenänderung, Viewport, Hilfe-Max/Min/Textgröße, Blau/Orange/Neustart/Datei-/Druckgrenze, 65 Rollen in allen drei Unterreitern über zwei Projekte, Klangflächen/Solo, 200-%-Oberfläche/kleiner Bildschirm und echter Chromium-Touch-Drag).

Vorher-Aufnahmen wurden gegen die unveränderte Grundlage in eigener getrennter Arbeitskopie erstellt; Nachher-Aufnahmen ausschließlich mit synthetischen Projekten. Repräsentative Bilder und abschließende Prüf-/Veröffentlichungsbelege folgen hier nach tatsächlicher Abnahme.

Lokale WebKit-Installation ist durch die verwaltete Netzwerkregel am Playwright-CDN blockiert (403 „Domain forbidden“). Die verpflichtenden beiden Engines laufen über die bestehenden GitHub-Prüfumgebungen; keine Umgehung, keine abgeschwächte Matrix. Persönliche Prüfung auf einem physischen iPad bleibt eine praktische Grenze.

Weitere lokale Abnahmen: 18/18 echte Rechtschreib-/Kontext-/Wörterbuchfälle bestanden; 29 erfolgreiche Fachregressionen aus Verwaltung, Titelblatt, Casting, Beratung und Dokumentbindung wurden übernommen. Die drei konkret betroffenen Gegenproben (helles Beratungsnotizbuch, aktive leere Projektverwaltung statt Rücksprung, skalierbare Projektliste) bestehen nach Korrektur. Alle drei zuvor betroffenen Hilfeprüfungen bestehen; die übrigen sieben erfolgreichen Hilfefälle bleiben gültig. TypeScript, Workflow-YAML, Web-only-Schutz und `git diff --check` bestanden. Keine Assertions/Budgets gelockert: Die eine geänderte fachliche Erwartung prüft weiterhin exakt alle Felder des neuen leeren Rollenregisters und zusätzlich den bewusst beibehaltenen Unterreiter.

Die erste breite lokale Quellenprobe meldete beim Wörterbuchstart Fehler. Direkte tatsächliche Worker-Gegenproben sowie der anschließende isolierte komplette 18-Fälle-Lauf bestanden; die genaue Ursache des ersten lokalen Starts ist nicht belegt. Keine Änderung an Wörterbuch, Workerprotokoll oder Rechtschreiblogik wurde dafür vorgenommen.

### Tatsächlich angesehene Aufnahmen

- Fehlerprüfung [vorher](images/window-workspaces/before-errors.png) / [nachher](images/window-workspaces/after-errors.png), identisches synthetisches Skript.
- Eingebettete Rollenansicht [vorher](images/window-workspaces/before-roles.png) / [nachher](images/window-workspaces/after-roles.png), derselbe synthetische Bestand; Schließen entfällt, Schaltflächen bilden gemeinsame Familien.
- [Kräftiges Orange und aktuelle Leerabsatzkontur](images/window-workspaces/chromium-errors-orange.png).
- [Hilfe nach Verschieben, Skalieren und Max/Min-Rückkehr](images/window-workspaces/chromium-help-restored.png).
- [Direkte Alt-/Neu-Gegenprobe der Story-Forge-Geometrie](images/window-workspaces/forge-geometry.json): sechs gemessene Flächen einschließlich Ideenzeilen und Zeitleiste exakt gleich, einschließlich `max-width` und `white-space`.

Die dezente Klangfläche wurde in tatsächlicher Aufnahme einschließlich aktivem gelbem Solo angesehen: alle drei Zeilen `#272e36`, übriger Bereich deutlich dunkler; Beschriftungen, Trennlinien und S/M-Farben erhalten. Die abschließende stabile Aufnahme wird mit der gebauten Abnahme gesichert.

Gebautes Produktionspaket `56a049b`: 9/9 Fensterfälle lokal bestanden. [Stabile Klangfläche mit aktivem Solo](images/window-workspaces/chromium-acoustic-categories.png) und [volle Aufnahme-Arbeitsfläche mit zwei Projekten](images/window-workspaces/chromium-roles-full-height.png) tatsächlich angesehen. Die Aufnahme bei 200 % und 390 px Breite zeigte ein zu enges Farbfeld; dessen Beschriftung/Auswahl wird auf schmalen Flächen nun untereinander angeordnet. Pointer-Geometrie behält den Fokus einer offenen Eingabe und löst keine zusätzliche Formularübernahme durch Blur aus; eigener Pending-Titelblatttext wird darauf geprüft.

CI auf `56a049b`: neue Fensterabnahme **18/18 Entwicklungsstand und 18/18 Produktionspaket** in Chromium/WebKit bestanden (Lauf `50992992176`, Job `157427705605`). Die neue separate PWA-Probe konnte in diesem ersten Workflow mangels X-Server nicht starten; der bestehende Xvfb-Aufruf einschließlich seiner Pakete wird im Folgelauf verwendet. Das ist kein fehlgeschlagener PWA-Fachbefund und noch kein erfolgreicher PWA-Nachweis. Beide bestehenden 224-Seiten-Schreibbudgets (125 % und 150 %) bestanden. Die abschließende Qualifikation läuft gegen den nachfolgenden Fokus-/Kleinstansicht-Stand.

Die gezielte Pending-Formularprüfung besteht: Verschieben und Skalieren lassen den unbestätigten Titelblatttext, den Eingabefokus und das Skriptmodell unverändert; beim Schließen greift weiterhin die vorhandene sichere Übernahme. [Kleine Ansicht bei 200 % mit vollständig lesbarer Farbauswahl](images/window-workspaces/chromium-small-high-scale.png) wurde nach der Korrektur aufgenommen und angesehen.

Weitere konkret geprüfte Übergänge: Der ausdrückliche UUID-Umbenennungszugang aus der Suche wählt die Rollen-Unterseite auch nach zuvor verwendetem Casting-Reiter. Abgebrochenes Projektschließen baut das weiterhin aktive eigene Formular samt Unterreiter neu auf; alte Formulare bleiben ungültig. Schließen des letzten Projekts hinterlässt keine Verwaltungsdaten/Schreibfreigabe und bleibt nach Neustart leer. Die Abbruchgegenprobe reproduzierte zunächst die verschwundene Ansicht und anschließend den verlorenen Unterreiter; die gezielten drei Fälle bestehen nach der Korrektur. Die fokussierte Fensterabnahme umfasst damit elf Fälle je Engine.

[CI `50993706551`, Job `157430042774`](https://github.com/StromschlagProductions/Stromscript/actions/runs/50993706551/job/157430042774) bestand vollständig: 18 Entwicklungs- und 18 gebaute Fensterfälle sowie die tatsächlich installierte Chrome-PWA. Die PWA wurde wirklich mit `PWA.install` / `PWA.launch` gestartet (Chrome 158.0.8127.88), `display-mode: standalone` bestätigt; Mausbewegung, Rahmen und Orange nach Offline-Neuladen sind belegt. Geprüfte PR-Zusammenführungsquelle war `34e9fdd55e5b67abe177cd8fcd7f7c0c43f864b0`, noch kein öffentlicher Programmcommit. Die beiden nachfolgenden Rollen-/Schließen-Randfälle werden in der abschließenden gemeinsamen Qualifikation zusätzlich geprüft.

Die breite Bestandsmatrix fand anschließend noch alte Prüfreisen, die das ausdrücklich entfernte Schließen der eingebetteten Verwaltung anklickten. Ihre Navigation ist auf **Skript** in der linken Leiste umgestellt; Daten-, Typografie-, Kontrast-, Import-/Export- und Historienassertionen bleiben bestehen, zusätzlich wird das entfernte Verwaltungsformular geprüft. 20 gezielt betroffene Chromium-Fälle (einschließlich 100/150/200-%-Verwaltung, Kontrast, Fountain/UUIDs und kompletter Produktionsverwaltung) bestehen. Die explizite Navigation bleibt außerdem beim bisherigen Einstieg **Rollen**; nur Projektwechsel und Wiederaufnahme nach abgebrochenem Schließen behalten den Unterreiter. Die drei gezielten Retentions-/Abbruch-/Umbenennungsfälle bestehen auch damit.

Weitere 16 Chromium-Fälle für den ursprünglichen Projekt-/Datei-/Titelblatt-/Fountain-/Ansichtsweg bestehen nach der Umstellung auf die Bereichsnavigation. Der einmal gezielt wiederholte fehlgeschlagene Planungsjob (`50994699534`, Versuch 2, Job `157437154488`) bestand auf unverändertem damaligem Programmstand; Grenzwerte und Assertions blieben unverändert. Die frühere einzelne WebKit-Messung mit acht Zwischenpositionen bleibt als Befund dokumentiert; ihre genaue Ursache ist nicht nachgewiesen.

Abschließende kleine Touchansicht: Suchen/Fehlerfinden bleiben unten begrenzt; ein echter Touch-Tipp in den sichtbaren Absatz darüber und anschließende Texteingabe funktionieren bei offenem Werkzeug. Die 200-%-Ansicht und ein 390 × 300 px hoher sichtbarer Bereich behalten Kopf, Fuß und scrollbaren Inhalt. Die neue Fensterabnahme umfasst zwölf Fälle je Engine (24 Entwicklungs- und 24 gebaute Fälle). Die drei betroffenen Chromium-Fälle und TypeScript bestehen lokal. [Sichtbar direkt korrigiertes Skript über dem Werkzeug](images/window-workspaces/chromium-small-touch-editor.png) und [kleine 200-%-Ansicht](images/window-workspaces/chromium-small-high-scale.png) wurden tatsächlich angesehen. Die vollständige CI gegen diesen letzten Stand folgt vor der Zusammenführung.
