# STROMSCRIPT – Szenenfokus (I40)

**Vollständig Web/PWA geliefert und öffentlich nachgeprüft am 22.12.2026, 15:21 UTC.**

- Öffentliche App: https://larseickstaedt.de/Stromscript/
- Programmcommit: `df3a0602896046f532573f108310f6021f535626`
- Ausgelieferter Einstieg: `/Stromscript/assets/main-LMrmH29s.js`
- [Erfolgreicher vollständiger Web-Lauf 51072624301](https://github.com/StromschlagProductions/Stromscript/actions/runs/51072624301), Versuch 1, einschließlich öffentlicher Abnahme.
- [Maschinenlesbarer öffentlicher Nachweis](images/scene-focus/public-proof.json)

Dies ist die Lieferung des Szenenfokus mit der dabei notwendigen Schriftstart-Korrektur. Das vorangegangene Fenster-/Schließen-Paket I39 war bereits vollständig veröffentlicht; [dessen eigener Bericht](RESULT_FENSTER_ARBEITSANSICHTEN_WEB.md) bleibt erhalten.

## Bedienung

Den Schreibcursor in die gewünschte Szene setzen und rechts im Reiter **Szenen** den kompakten Schalter **Szenenfokus** einschalten. Sichtbar und bearbeitbar sind ihre Überschrift und der folgende Inhalt bis zur nächsten Szene. Die vollständige rechte Szenenliste wechselt die sichtbare Szene, ohne den Fokus auszuschalten. Ausschalten bringt den vollständigen Text an der letzten Schreibstelle zurück. Ohne Szene, im leeren Skript und vor der ersten Überschrift ist der Schalter verständlich deaktiviert.

Der Zustand gilt je geöffnetem Dokument für die laufende Sitzung; nach Wiederöffnen oder Neuladen ist er aus. F11 reduziert weiterhin die umgebende Oberfläche und lässt sich unabhängig kombinieren. Reiterwechsel, eingeklappte rechte Leiste, beide Layoutprofile, Textbreiten und Skriptzoom bleiben erhalten. Szenen- und Take-Nummern stammen aus dem Gesamtskript. Solo/Mute wirkt zusätzlich innerhalb der gewählten Szene; der Schalter verändert keine Rollenfilter.

Falls die installierte PWA den neuen Schalter noch nicht zeigt: alle STROMSCRIPT-Fenster und -Tabs schließen und anschließend neu öffnen. Der bestehende wartende Updateweg bleibt erhalten.

## Daten, Bearbeitung und Ausgabe

Ein vollständiger autoritativer Editorzustand mit derselben Undo-Historie bleibt bestehen. Ausgeblendete Absätze werden weder gelöscht noch in eine zweite Textfassung übertragen. Strg+A/Ausschneiden/Löschen/Ersetzen bleibt auf die gewählte Szene begrenzt; Randlöschung schützt verborgene Nachbarszenen. Neue, entfernte oder umgewandelte Überschriften können sicher zur Gesamtansicht zurückkehren. Umordnen verfolgt die stabile Überschriften-ID. Enter/Tab, Rollenvervollständigung, Formatierung, Rechtschreibung und Skriptnotizen bleiben nutzbar.

Suche und Fehlerprüfung behalten ihren angegebenen globalen Umfang. Ein bewusst aufgerufenes Ziel außerhalb der Szene öffnet die vollständige Ansicht. Rechtschreibziele berücksichtigen zusätzlich ausdrücklich gesetzte Rollenfilter; ein weiterhin ausgeblendetes Ziel wird erläutert. Notizen bleiben ihrer bisherigen Absatz-/Szenengrenze zugeordnet, auch genau vor der folgenden Überschrift.

Lokale Speicherung, Wiederherstellung und Drive sichern weiterhin das vollständige Projekt einschließlich unbekannter Felder. Normale PDF-/Druck-/Fountain-/Produktionsausgaben bleiben vollständig; allein ausdrücklich gewählte bestehende Ausgabefilter begrenzen sie. Der Kern `hoerspieltempo/1`, Schriften, Farben, Einzüge und reguläre PDF-Geometrie bleiben unverändert. Szenenfokus wird nicht als Dateieigenschaft gespeichert.

## Gestaltung

Gleiche kompakte Schalterfamilie wie die rechte Kurzansicht, mit sichtbarem Ein-/Aus-Zustand, zugänglichem Namen, Tooltip und begründetem deaktiviertem Zustand. Maus, Tastatur und Touch sind geprüft. Der Abstand unter Kurzansicht im rechten Ideenpool wurde von 13 auf 3 CSS-Pixel reduziert; Bedienhöhe weiterhin mindestens 26 Pixel bei UI 100 %. Story Forge wurde dabei nicht umgestaltet.

Tatsächliche, persönlich angesehene Entwicklungsaufnahmen ausschließlich synthetischer Daten; keine als öffentlich ausgegebenen Entwicklungsbilder:

- [Szenenliste vorher](images/scene-focus/before-scenes.png)
- [Szenenfokus](images/scene-focus/focused-scene.png)
- [Ideenpool vorher](images/scene-focus/before-ideas.png)
- [Ideenpool kompakt](images/scene-focus/compact-ideas.png)

## Prüfungen des gelieferten Programmstands

Der endgültige kanonische Lauf auf exakt `df3a060` ist vollständig grün:

- Vollständige Chromium-/WebKit-Matrix: **1.039 bestanden, 159 vorgesehene bedingte Auslassungen**.
- Szenenfokus im Produktionspaket: **30 Fälle bestanden**, anschließend dieselbe Abnahme an der wirklichen öffentlichen HTTPS-Version in beiden Engines bestanden.
- Erste/mittlere/letzte Szene, stabile IDs und Szenenverschiebung, Dokumentwechsel, leeres Dokument/Vortext, Schreiben und Enter/Tab/Formatierung, Überschriften/Paste/Undo/Redo, Randlöschung, Strg+A mit tatsächlichem Ausschneiden/Löschen/Ersetzen und exakt erhaltenen verborgenen Absätzen.
- Beide Profile und Ansichtsarten, alle Zoomstufen, F11, schmale Fenster, Touch, Rollenfilter, Rechtschreibung, Notizen und bewusste globale Fundstellennavigation.
- Vollständige native Speicherung/Fountain und unabhängiger PyMuPDF-Vergleich des vollständigen PDF-Text-/Geometriedatenbaums. Simulierter Drive-Transport prüft vollständige Nutzdaten einschließlich verborgener Szenen.
- Gebaute und öffentliche Offline-Hilfe, tatsächliches wartendes PWA-Update mit erhaltenen bestehenden Projekten, Offline-Neustart und kompatibler Rückfallpfad.
- Öffentlich tatsächlich installierte Chrome-PWA mit echten Betriebssystemtasten: Strg+A/Ausschneiden mit Clipboard-Rücklesen, tatsächlich entfernter Szeneninhalt, exakt erhaltene Nachbarn, gemeinsames Undo, Szenenwechsel, letzte Randlöschung, vollständige Speicherung und tatsächlicher Offline-Wiederanlauf.

Unveränderte Leistungsgrenzen wurden vollständig eingehalten. Mit aktivem Szenenfokus bleibt das vollständige 224-Seiten-Quelldokument im Editor: sechs Fälle, 48 Zeichen, P95 **29 ms** bei Grenze **120 ms**. Reguläre Schreibmessung: 432 Zeichen, P95 **88 ms**. Die zusätzlichen Messungen am tatsächlich gebauten vollständigen Skript:

| Skriptzoom | P95 Eingabelatenz |
| --- | ---: |
| 50 % | 55 ms |
| 75 % | 49 ms |
| 100 % | 43 ms |
| 125 % | 43 ms |
| 150 % | 44 ms |
| 200 % | 42 ms |

Auch längstes Zeichen, Eingabestau, Wartezeit, längste Blockade und Befehlszeit halten die bisherigen Grenzen ein. Die 125-/150-Prozent-Läufe enthalten außerdem die bestehende simulierte Uploadbelastung.

## Notwendige Schriftstart-Korrektur und Integration

Die eigentliche Funktion wurde über [PR #66](https://github.com/StromschlagProductions/Stromscript/pull/66) qualifiziert und normal als `643462c` integriert. Alle 13 PR-Prüfabläufe waren erfolgreich. Der erste Produktlauf bestand Build, vollständige Matrix, Paket-, Leistungs- und Zoomprüfungen sowie Deployment, scheiterte anschließend jedoch an einem vorbestehenden WebKit-Schriftstartkonflikt. Der einmalige gezielte Neustart betraf nur den fehlgeschlagenen öffentlichen Prüfjob und löste kein weiteres Deployment aus; er reproduzierte den Fehler vor einem anderen Menüfall.

Eine Diagnose im tatsächlichen öffentlichen Menütest erfasste zwei Fehlstarts bei 18 erfolgreichen Fällen: Bei 226/249 ms waren sowohl `document.styleSheets` als auch die Schriftenliste leer. Alle vier CSS-Dateien antworteten später mit HTTP 200; Font-Downloads hatten noch nicht begonnen. Die bisherige Body-Style-Auswertung konnte noch ausstehende Stylesheet-Aktivierung nicht abwarten.

Die Korrektur wartet auf diese reale CSS-Abhängigkeit, löst danach die Styles auf und lädt weiterhin exakt die vier deklarierten Originalschriften. CSS und Fonts teilen die unveränderte 15-Sekunden-Grenze. Fehlendes CSS oder TTF bleibt ein Fehler mit Schreibsperre. Keine Ersatzschrift, automatische Wiederholung oder Änderung der Originaldateien/Metriken; Ereignisbehandlungen werden entfernt. Die Initialisierung bleibt einmalig und außerhalb des Schreibpfads.

Der Regressionstest mit tatsächlich zurückgehaltenem CSS und dem realen Lademodul scheitert vor der Korrektur mit derselben Ausnahme; danach wartet er und lädt alle vier Originalvarianten. CSS-Abbruch und verweigertes Bold-TTF werden weiter abgewiesen. Die [gezielte Korrekturqualifikation](https://github.com/StromschlagProductions/Stromscript/actions/runs/51071919076) bestand 50 wiederholte Entwicklungsfälle und 10 Produktionsfälle in Chromium/WebKit. Nach frischem Produktabgleich wurde normal von 643 auf den identischen qualifizierten Korrekturstand `df3a060` vorgerückt. Erst danach lief die gesamte unveränderte Pflichtprüfung vor dem nachgelagerten Deployment erneut. Keine konkurrierenden Deployments. [Ursache und Regressionstest](WEBKIT_FONT_STARTUP.md).

Eine frühere kalte WebKit-Animationsprobe vor dem PR-Merge erfasste einmal acht statt mindestens neun Zwischenpositionen. Derselbe unveränderte Fall bestand die vollständige Matrix, den separaten Menüablauf und den einmalig gezielten Neustart des betroffenen PR-Jobs. Die Grenze wurde nicht gelockert. Die endgültige Gesamtprüfung des gelieferten Stands ist ebenfalls bestanden.

## Öffentlicher Nachweis, Hilfe und Grenzen

Die erfolgreiche öffentliche Abnahme ist durch die abgeschlossenen harten Prüfungen des oben verlinkten Laufs an `https://larseickstaedt.de/Stromscript/` belegt. Der Workflow bindet sie an den tatsächlichen Programmcommit und den gebauten Einstieg; `check-public.mjs` prüft das öffentlich gelesene `build-info.json`, Produktionsmodus, erwarteten Einstieg, tatsächliches Modul-Script und die Integrität aller Service-Worker-Dateien. Öffentlicher Szenenfokus und installierte PWA prüfen zusätzlich denselben erwarteten Programmcommit. Die genaue Zuordnung und sämtliche erfolgreichen öffentlichen Prüfschritte stehen im [JSON-Nachweis](images/scene-focus/public-proof.json). Das sehr große öffentliche Gesamtprotokoll mit eingebetteten Bildern wurde wegen der bekannten Transportgrenze nicht heruntergeladen; keine persönliche Sichtung der endgültigen öffentlichen Screenshots wird behauptet.

Aktualisierte gemeinsame, mit App und Offline-PWA ausgelieferte Hilfe:

- [Ansicht und Orientierung](hilfe/03-ansicht.md): praktische Szenenfokus-Anleitung, Rückkehr und Abgrenzung zu F11/Typewriter.
- [Tastenkürzel](hilfe/11-tastenkuerzel.md): Strg+A im Szenenfokus.
- [Suchen und Fehler finden](hilfe/14-suchen-fehler-finden.md): globaler Umfang und sichtbare Zielnavigation.
- [Suchbegriffe und Synonyme](hilfe/synonyme.md).

[Katalog I40](BACKLOG.md), [Editorvertrag](EDITOR_BEHAVIOR.md), [Dateivertrag](FILE_FORMAT.md) und [Prüfvertrag](TESTING.md) sind gepflegt; Bezüge I15/I18/I26/I23 bleiben ausdrücklich getrennt. Typewriter ist weiterhin offen. Dual Dialog ist im Ausgangsprodukt nicht umgesetzt und wurde nicht ergänzt. Geprüft wurde mit synthetischen Daten und automatisierten Browser-/PWA-Abläufen; kein physisches iPad und kein persönliches Google-Konto. Drive-Transport wurde simuliert. Persönliche Gestaltungs-/Geräteabnahme bleibt möglich. Ausschließlich Web/PWA, keine Windows-Builds oder -Releases.
