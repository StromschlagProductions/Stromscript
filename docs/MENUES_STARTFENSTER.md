# I29 / I35 · Menüs und Start-/Über-Fenster

Verbindlicher Umfang: Anwenderauftrag vom 21.12.2026. Nur Web/PWA. Keine Änderung von Skriptdaten, Originalschriften, PDF-Geometrie, Spielzeit, Notizpositionen oder Beratungsabläufen.

## Befehlszuordnung vorher / nachher

| Bisheriger Zugang | Neuer Hauptort / erhaltener Zugang |
| --- | --- |
| Werkzeugleiste: Profilausrichtung wiederherstellen | Aus der Werkzeugleiste und Bearbeiten entfernt. Vorhandener Rücksetzhandler bleibt über Skript-Kontextmenü → Skriptformat erreichbar; gespeicherte Ausrichtungen bleiben erhalten. |
| Werkzeugleiste: Figuren-Symbol | Entfernt. Rechter Reiter Rollen und linke Navigation Rollen & Besetzung bleiben erhalten. |
| Werkzeugleiste: Layoutprofil | Ansicht → Layout-Profil; dieselbe Auswahl direkt als erster Eintrag, ohne zusätzliches Untermenü, mit unveränderten Profilnamen und Speicherhandlern. |
| Werkzeugleiste: vier normale Ausrichtungen | Unverändert erhalten. |
| Bearbeiten: Rückgängig/Wiederholen, Ausschneiden/Kopieren/Einfügen | Zusammenhängende Standardgruppe. Das zusätzlich vorhandene Einfügen im aktuellen Format bleibt bei den Zwischenablageaktionen. |
| Bearbeiten: Spielanweisung | Direkter Symbolknopf bei der Absatzformatierung; Strg+Enter bleibt erhalten. |
| Bearbeiten: Fett/Kursiv/Unterstreichen | Vorhandene direkte Werkzeugleiste und Strg+B/I/U; bestehende Handler ohne neue Formatimplementierung. |
| Bearbeiten: Suchen | Lupe und Strg+F öffnen dieselbe Suche wie Bearbeiten → Suchen und Ersetzen …; Strg+H zeigt Ersetzen. [Bedienung I02/I36](hilfe/14-suchen-fehler-finden.md). |
| Bearbeiten: Skriptformat, Ausrichtung, Fountain | Skriptformat direkt in der Werkzeugleiste; Format-/Fountain-Kontextmenü und bestehende Tastenkürzel. Kein neues Format-Hauptmenü. |
| Bearbeiten: mehrere Rechtschreibbefehle und Hilfe | Ein Zugang Rechtschreibung und Wörterbuch …; darin Aktuelles Wort prüfen …, nächste Fundstelle, Hilfe und Tastenkürzel, vorhandene Wörterbuchverwaltung. |
| Wort lernen, nächste Fundstelle | Alt+L, Strg+M und Kontextaktionen bleiben erhalten; Wortaktionen verwenden das vor dem Öffnen gewählte Wort und denselben frischen Zielcheck. |
| Werkzeuge: Lokale Ablage öffnen | Entfernt. Datei → Letzte Projekte, Öffnen und Sicherungen bleiben erhalten. |
| Werkzeuge: Rollen & Besetzung / Unterlagen & Berichte | Entfernte Doppelungen; dieselben Bereiche über die linke, auch eingeklappt wieder erreichbare Navigation. |
| Werkzeuge: Schauplätze | Datei → Projekt → Schauplätze …, unveränderte Verwaltung. |
| Werkzeuge: Spielzeitmodelle vergleichen | Erhalten. Kein I36-Platzhalter. |
| Werkzeuge: Bohemian Typewriter lokal laden | Direkt unter Ansicht nach Take-Nummern, vor der ersten Trennlinie; bestehender manueller Schriftzugang. I13 (automatische Verfügbarkeit) bleibt offen. |
| Datei: Titelblatt gestalten | Entfernte Doppelung; direkter Titelblattknopf bleibt. |
| Ansicht: verstreute Optionen | Profil/Formatfarben/Take-Nummern; Skalierung/Skriptzoom; Fokus/rechte Seitenleiste/Szenenbesetzung; Titelblatt/Ansichtsmodus/Seitenübersicht/Seitenumbrüche. Sichtbare Trennlinien und Häkchen. |
| F6 / Szenenbesetzung umschalten | Rechte Seitenleiste ein-/ausblenden · F6 / Szenenbesetzung anzeigen mit Zustand. Gemeint ist die Zeile unter der Szene. |
| Start-/Über-Fenster | Optional beim Start, jederzeit Hilfe → Über STROMSCRIPT. Kein neues Projekt oder Auswahlassistent. |

Die zusätzliche Einfügevariante bleibt erhalten, weil sie nicht zur Entfernung freigegeben war und fachlich zur Zwischenablage gehört. Schauplätze stehen bei Datei/Projekt, damit der schmale Werkzeugbereich nur den vorhandenen Prüfvergleich enthält. Der weiterhin notwendige manuelle Schriftweg bleibt beim Layoutprofil; das ist keine behauptete Erledigung von I13.

## Start-/Über-Fenster

Die Originale aus [dem Ressourcenbeleg](../assets/branding/startscreen/README.md) werden bytegleich nach `web/public/branding/startscreen/` übernommen. Das Doppelring-Emblem stammt aus dem 1254-px-Master des Originalpakets. App-/PWA-Symbole bleiben unverändert. Die feste Segoe-Wortmarkengrafik erscheint auch im linken Markenkopf. Keine zusätzliche Segoe-/Bohemian-Schriftdatei wird verteilt.

Ablauf: fünf Sekunden reine dunkle Titelansicht, eine Sekunde Überblendung zum vollständigen 4:3-Bild; nach weiterer ruhiger Standzeit weiche Logo-/Produktionsnamen-Einblendung im oberen Motivbereich. Die Logoebene blendet wieder aus; diese Bild-/Logofolge wiederholt sich ruhig. Der fertige Slogan wird nicht erneut als Text darüber gesetzt. Bei reduzierter Bewegung steht das vollständige Originalbild mit separater kleiner Wortmarke, Produktversion und Copyright statisch.

Version aus `web/package.json`; Copyright exakt © 2026 Stromschlag Productions. Gerätewahl `stromscript-show-intro` in localStorage, ohne Projekt-/Exportfeld. Fehlende Wahl bedeutet zunächst aktiviert. Wahländerungen werden unmittelbar gespeichert; Speicherfehler werden sichtbar gemeldet. Weiter beim Start, Schließen beim Wiederaufruf sowie × und Escape wirken ohne Wartezeit. Schließen entfernt Animationen/Bildknoten; es verbleiben keine Intervalle, Bildpoller oder Animationsschleifen. Der Fokus kehrt zur vorherigen Schreibstelle beziehungsweise zur Hilfe-Menüüberschrift zurück.

Das Fenster erscheint erst nach der bestehenden Initialisierung/Wiederherstellung. Es öffnet kein Dokument und ändert keinen Rückgängig-Verlauf. Responsive 4:3-Fläche und vollständiges Bild statt festem Bildbeschnitt. Die vorhandene Offline-/Integritätsliste nimmt alle Grafikdateien regulär auf; wartende PWA-Updates und bestehende Speicherwege bleiben unverändert.

## Nachweis und Grenzen

Ausdrückliche Auftragsergänzung vom 21.12.2026: Erledigte Skriptnotizen zeigen keine zusätzliche Statuszeile und keinen dafür reservierten Abstand. Grüner Seitenbalken und grünlicher Hintergrund bleiben unverändert. „Erledigt“ und „Erledigte ausblenden“ ersetzen die bisherigen Umgesetzt-Beschriftungen; beim Filter bedeutet das Häkchen ausgeblendet. Die vorhandenen gespeicherten `done`-/`showDone`-Werte und alle Statusaktionen bleiben erhalten. Diese begrenzte Ergänzung verändert keine Notizpositionen oder Inhalte.

[Lieferbericht](RESULT_20261221_I29_I35_WEB.md) nennt tatsächlichen Programmstand, Veröffentlichung, Screenshots und Prüfungen. Die Bestandsprüfungen wählen ausdrücklich den normalen Gerätewert „Beim Start anzeigen: aus“; neue Start-/öffentliche/PWA-Prüfungen beginnen mit leerer Geräteablage und prüfen den aktivierten Standard samt späterer Änderung. Keine produktive Testausnahme und keine gelockerten Prüfgrenzen.

Die separate Homepage, I13-Automatik, Fade-In-Export, Dual Dialog und Schreibmaschinensound bleiben außerhalb dieser Lieferung. Suchen/Ersetzen (I02) und Werkzeuge → Fehler finden … (I36) sind im Folgeauftrag vollständig geliefert und öffentlich nachgeprüft, ebenso direkte Profilwahl und stille leere Rollenzeilen; Programm `f099464`, Web-Lauf `50928512556`. [Liefernachweis](RESULT_SUCHEN_ERSETZEN_FEHLER_FINDEN_WEB.md). Die separat gelieferten B33/B34- und Ideen-/Notizkorrekturen sind im gemeinsamen Programm erhalten. WebKit/iPad-Größen sind automatisierte Browsernachweise, keine persönliche Abnahme auf einem physischen iPad.
