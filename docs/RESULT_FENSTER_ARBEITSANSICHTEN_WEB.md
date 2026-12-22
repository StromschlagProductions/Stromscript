# I39 · Fensterbedienung und Arbeitsansichten · Web/PWA

**Veröffentlicht und öffentlich nachgeprüft:** [STROMSCRIPT](https://larseickstaedt.de/Stromscript/). Programmcommit `12c65d61be61d600ba40a73397c221746986eff8`, Einstieg `/Stromscript/assets/main-CMkXr9YY.js`. [PR #65](https://github.com/StromschlagProductions/Stromscript/pull/65), [serieller Web/PWA-Veröffentlichungslauf](https://github.com/StromschlagProductions/Stromscript/actions/runs/51008508264). Ausgangsstand `01900e891e6f402d7a9b75b8436450eef71bce6f`; vor der Zusammenführung aktueller Produktstand und offene Arbeiten erneut abgeglichen. Eigene Arbeitskopie/Branch `feature/window-workspace-standard`, fremde Arbeitskopien und Veröffentlichungen erhalten.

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
| Historische lokale Ablage / geschlossene Projekte | Der alte Befehl ist im aktuellen Menü entfernt und nicht erreichbar; kein zusätzlicher Wiederöffnungsweg. Regulärer sichtbarer Zugang über Datei → Öffnen bzw. Letzte Projekte. Der alte Code nutzt bei Aufruf denselben Rahmen. |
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

## Ergebnis

Die gemeinsame Grundlage `presentDialog` enthält Rahmen, sichere Abbruchbehandlung und Maus-/Touch-/Tastaturgeometrie. Formulare behalten ihren Submit-Owner und ihre Übernahmeverträge; Geometriegesten übernehmen keine unbestätigten Eingaben durch Fokusverlust. Ereignisbehandlungen für Viewport und Größe leben nur während des geöffneten Fensters. Keine zusätzliche dauernde Eingabeüberwachung und keine Projekt-/Undo-/Drive-Daten für Fenstergeometrie.

Auf schmalen Flächen nutzen Lesefenster und Entscheidungen den sichtbaren Viewport; Suchen/Fehlerfinden bleiben unten begrenzt, damit das Skript darüber tatsächlich angetippt und korrigiert werden kann. Bei sehr geringer Höhe bleiben Kopf, Fuß und scrollbarer Inhalt erreichbar. Hohe Oberflächenskalierung ändert die Skriptschrift nicht.

Eingebettete Verwaltung wechselt über die linke Navigation. Projektwechsel behält Bereich und Unterreiter mit Daten des aktiven Projekts; ausdrücklicher neuer Bereichseinstieg bleibt beim bisherigen Rollen-Start. Abgebrochenes Projektschließen stellt das aktive Formular mit Unterreiter wieder her, alte Formularaktionen bleiben ungültig. Nach Schließen des letzten Projekts bleiben keine Verwaltungsdaten oder Schreibfreigabe zurück.

Atmo/SFX/Musik teilen die dezente Fläche `#272e36`, einschließlich unveränderter S/M-Zustände. Fehler finden bietet genau Blau (`#b9ddff`, Standard) und Orange (`#ffa64d`), sofortige Fundstellenkennzeichnung, aktuelle Kontur und Gerätepräferenz. Suchtreffer, Rechtschreibung, Formatfarben und Skriptnotizen bleiben getrennt. Fehlerdekorationen erreichen weder Projektdatei noch PDF/Druck.

Originalschrift, PDF-Geometrie, Spielzeitkern, IDs, Speicher-/Drive-/Wiederherstellungsverträge und Introressourcen bleiben erhalten. Die sechs unmittelbar vor/nach dem Umbau gemessenen Story-Forge-Flächen sind in Position, Größe, `max-width` und `white-space` exakt gleich.

## Tatsächlich bestandene Prüfung

- [Vollständige PR-Qualifikation](https://github.com/StromschlagProductions/Stromscript/actions/runs/51002877486): Chromium **507 bestanden / 74 bedingte Ausnahmen**, WebKit **498 / 83**; alle zwölf PR-Workflows sowie beide ursprünglichen 224-Seiten-Schreibbudgets erfolgreich.
- [Gezielte Fensterqualifikation](https://github.com/StromschlagProductions/Stromscript/actions/runs/51002877585): **24 Entwicklungs- und 24 gebaute Fensterfälle** über beide Engines, anschließend tatsächlich installierte und gestartete Chrome-PWA mit Rahmen, Mausbewegung und erhaltener Farbe nach Offline-Neuladen. Geprüfte PR-Paketquelle `ce098b2a43974bbb0410590b57a5bbb7a8c6aa27`; diese ist von der tatsächlichen öffentlichen Programmquelle oben unterschieden.
- [Kanonischer Build](https://github.com/StromschlagProductions/Stromscript/actions/runs/51008508264/job/157478603760) auf dem zusammengeführten Produkt: vollständige Matrix **1005 bestanden / 157 bedingte Ausnahmen**, alle bisherigen Paket-/Offline-/PDF-/Fach-/Hilfeprüfungen, zusätzlich **24 gebaute Fensterfälle** erfolgreich. Keine Pflichtprüfung entfernt.
- Echter wartender PWA-Updateweg in beiden Engines: vom vorherigen öffentlichen Programm `f099464cf263257d1c9eced20e99d0eb1dd802ea` auf `12c65d61be61d600ba40a73397c221746986eff8`; vorhandene Ideen, unbekannte Felder, Notizen und Belege erhalten, keine vorzeitige Übernahme, Offline-Prozessneustart erfolgreich. Kompatibles Rückfallpaket mit drei unveränderten Wiederherstellungsfällen geprüft.
- Aufgezeichnete Langdokument-Schreibprobe: **432 Zeichen, P95 86 ms bei 120 ms Grenze**; auch die weiteren ursprünglichen Zeichen-/Stau-/Befehlsgrenzen eingehalten. [Alle sechs Zoomstufen](https://github.com/StromschlagProductions/Stromscript/actions/runs/51008508264/job/157528559083) **50/75/100/125/150/200 %** im tatsächlichen Paket bestanden.
- [Öffentliche Nachprüfung](https://github.com/StromschlagProductions/Stromscript/actions/runs/51008508264/job/157530584739): sämtliche Schritte erfolgreich, darunter beide Engines für Fenster/Arbeitsansichten, Suche/Ersetzen/Fehlerhinweise, Rechtschreibung, Rollen/Klangabstände, PDF/Exporte, Forge/Notizen/Beratung, Hilfe und Offline-Neustarts. Tatsächlich installierte öffentliche Chrome-PWA mit nativer Tastatur, Clipboard, Rahmen/Bewegung/Farbe nach Offline-Neuladen sowie Original-Intro/gespeicherter Gerätewahl bestanden.

Die öffentliche Identitätsprüfung liest `build-info.json` direkt an der HTTPS-App und vergleicht Quelle, Produktionseinstieg und das tatsächlich geladene Modul mit den Build-Ausgaben; die nativen PWA-Clients prüfen ebenfalls die erwartete Quelle. [Gesicherte Lauf-/Schrittergebnisse und Bindung](images/window-workspaces/public-proof.json). Der gesamte einzige Veröffentlichungslauf ist erfolgreich abgeschlossen.

Die lokalen Gegenproben umfassen unter anderem 18 echte Rechtschreib-/Kontext-/Wörterbuchfälle, 36 betroffene bestehende Navigations-/Import-/Export-/Typografie-/Kontrast-/Historienfälle, noch unbestätigten Titelblatttext bei Geometriegesten sowie den Erhalt des Projektbereichs, abgebrochenes/letztes Schließen und direkte UUID-Rollenumbenennung. Die kleine Touchansicht wurde mit echtem Touch-Tipp und Texteingabe über dem offen bleibenden Werkzeug geprüft; 200 % und 390 × 300 px sichtbare Höhe behalten erreichbare Aktionen und Inhalt.

Keine fachlichen Assertions oder Leistungsgrenzen wurden gelockert. Bestandsprüfreisen verwenden nach Entfernen des eingebetteten Schließen die tatsächliche Skript-Navigation und prüfen zusätzlich das entfernte Verwaltungsformular. Projekt-Tabs sind dort ausdrücklich von Rollen-Unterreitern unterschieden. Zwei neue geometrische Prüfungen setzen ihre benötigte 1600 × 1000 px Ausgangsfläche selbst, sodass sie auch in der allgemeinen Matrix dieselbe Anordnung prüfen.

## Tatsächlich angesehene Oberflächen

Ausschließlich synthetische Projekte. Vorher-Aufnahmen stammen aus einer eigenen unveränderten Arbeitskopie des Ausgangsstands, Nachher-Aufnahmen aus dem gelieferten Umbau.

- Fehlerprüfung [vorher](images/window-workspaces/before-errors.png) / [nachher](images/window-workspaces/after-errors.png), identisches Skript.
- Rollenansicht [vorher](images/window-workspaces/before-roles.png) / [nachher](images/window-workspaces/after-roles.png).
- [Kräftiges Orange und aktuelle Leerabsatzkontur](images/window-workspaces/chromium-errors-orange.png).
- [Hilfe nach Verschieben, Skalieren und Max/Min-Rückkehr](images/window-workspaces/chromium-help-restored.png).
- [Dezente Klangflächen und aktives Solo](images/window-workspaces/chromium-acoustic-categories.png).
- [Volle Aufnahme-Arbeitsfläche mit zwei Projekten](images/window-workspaces/chromium-roles-full-height.png).
- [Kleine 200-%-Ansicht mit lesbarer Farbauswahl](images/window-workspaces/chromium-small-high-scale.png).
- [Per Touch direkt korrigiertes Skript über dem Werkzeug](images/window-workspaces/chromium-small-touch-editor.png).
- [Tatsächlich installierte Chrome-PWA: Rahmen und Orange](images/window-workspaces/pwa-built-orange.png), gebaute PR-Zusammenführung `ce098b2a43974bbb0410590b57a5bbb7a8c6aa27`; Bildhash `d0e496ef47547025d88f5781f3c4943e57328fe721808c0af0382230ca313e0d`.
- [Story-Forge-Geometrievergleich](images/window-workspaces/forge-geometry.json).

## Hilfe, Regeln und Grenzen

Gemeinsame versionierte Hilfe: `docs/hilfe/00-start.md`, `07-rollen-unterlagen.md`, `11-tastenkuerzel.md`, `14-suchen-fehler-finden.md` und `synonyme.md` aktualisiert; dieselben Inhalte werden angezeigt, durchsucht und offline ausgeliefert. Der neue [Fensterstandard](UI_FENSTER.md) ist in `AGENTS.md` verlinkt; Katalogpunkt I39 verweist auf I18/I19/I22/I26/I36/I38.

Chromium und WebKit wurden in CI geprüft, Touch synthetisch per Browser. Eine persönliche Abnahme auf einem physischen iPad wurde nicht durchgeführt. Die lokale WebKit-Installation war durch die verwaltete Netzwerkregel am Playwright-CDN blockiert; die verpflichtende Engine wurde deshalb in der bestehenden CI geprüft. Die persönlich angesehenen Bilder oben stammen aus lokalen Browsern und der in CI installierten PWA; öffentliche Funktion wird durch die gegen die tatsächliche HTTPS-Fassung laufenden Abnahmen belegt.

Frühere Befunde wurden konkret behandelt: ein initialer lokaler Wörterbuchstart scheiterte ohne belegte Ursache, direkte Worker-Gegenproben und alle 18 isolierten Fälle bestanden ohne Änderung der Rechtschreiblogik. Eine frühere WebKit-Animationsmessung lieferte acht statt mehr als acht Zwischenpositionen; genau der fehlgeschlagene Planungsjob bestand beim einmaligen Wiederholen auf unverändertem Stand, die Ursache bleibt unbelegt. Im ersten neuen PWA-Job fehlte vor dem Start der virtuelle X-Server; anschließend wurde das bestehende Xvfb-Verfahren verwendet und tatsächliche Installation/Start/Offline-Prüfung bestanden. Im abschließenden Rechtschreibjob bestanden zunächst 8 PDF-Geometrie-, 42 Protokoll-/Bedien- und 2 Ausgabefälle; der zusätzliche gebaute Abnahmelauf meldete beim zweiten WebKit-Start eines Falls die nicht geladene Originalschrift (35 andere Fälle bestanden). Der fehlgeschlagene Job wurde einmal auf unverändertem Stand wiederholt; die Gegenprobe bestand vollständig (Lauf `51002877755`, Versuch 2, Job `157464572209`). Ursache des ersten Schriftstarts bleibt unbelegt, Schriftcode und Schutzprüfung unverändert. Keine fehlgeschlagenen Zwischennachweise werden als erfolgreiche öffentliche Abnahme gewertet.

Das große öffentliche Gesamtlog ließ sich über den GitHub-Konnektor nicht vollständig abrufen (ein Versuch: „Transport closed“). Die erfolgreichen einzelnen öffentlichen Schritte und ihre harte Bindung an Quelle/Einstieg sind separat gesichert; es werden keine persönlich angesehenen öffentlichen Aufnahmen behauptet. Drive-Protokolle wurden synthetisch geprüft; eine zusätzliche Synchronisation mit einem realen Google-Konto wurde in diesem Auftrag nicht durchgeführt.

Eine bereits geöffnete ältere PWA kann den wartenden Stand noch halten. Alle STROMSCRIPT-Fenster schließen und erneut öffnen aktiviert den geprüften Updateweg. Keine Windows-Veröffentlichung und kein konkurrierendes Deployment dieses Auftrags.
