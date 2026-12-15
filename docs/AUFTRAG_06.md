STROMSCRIPT – Speicherablauf, Drive-Anzeige, Menüs und Seitenumbrüche überarbeiten

Auf dem aktuellen main aufsetzen. Für Web und Windows gemeinsam umsetzen, testen und als neue DEV-Version bereitstellen. Vorhandene Projekte und ältere Fassungen verlustfrei erhalten.

1. GOOGLE DRIVE ALS BEVORZUGTER HAUPTSPEICHER

Der normale Arbeitsablauf soll sein:
Skript importieren → Strg+S → auf Google Drive speichern → auf anderem Gerät öffnen und weiterschreiben.

Die bisherige umständliche „Übernahme nach Drive“ aus einem Verwaltungsdialog entfällt als erforderlicher Arbeitsschritt.

Dateimenü:
- Speichern – Strg+S
- Speichern unter …
- Öffnen …
- Letzte Projekte
- Kopie herunterladen …
- Exportieren …

Beim ersten Speichern Namen und Speicherziel wählen lassen, Google Drive vorauswählen. Bestätigte Voreinstellungen wiederverwenden. Danach speichern Strg+S und automatische Speicherung am zugeordneten Ort.

Lokales Arbeiten bleibt alternativ möglich. Ein Download ist eine zusätzliche Kopie und verändert die Drive-Zuordnung nicht. Exportieren dient PDF und anderen Ausgabeformaten.

Öffnen muss Drive-Projekte und lokale Dateien direkt zugänglich machen. Letzte Projekte mit verständlichem Namen und Speicherort anzeigen.

Beim Import den ursprünglichen Dateinamen als Projektnamen übernehmen, beispielsweise CALVARIA statt Unbenannt.

2. KLARE, SCHLICHTE DRIVE-ABLAGE

Die sichtbare Struktur soll so aussehen:

STROMSCRIPT/
  Projekte/
    CALVARIA.stromscript
    GARWINDEL.stromscript
    KADAITCHA.stromscript

Keine kryptischen Projektordner, UUIDs im Dateinamen oder weiteren Pflicht-Unterordner.

Pro Projekt eine klar benannte aktuelle .stromscript-Datei, die auch heruntergeladen und regulär geöffnet werden kann. Interne Identitäten gehören in Inhalte oder Metadaten.

Frühere Fassungen innerhalb von STROMSCRIPT zugänglich halten. Eine geeignete technische Lösung entwickeln, die den sichtbaren Arbeitsordner übersichtlich hält und Konfliktschutz erhält.

Vorhandene Ablagen und Historien sicher migrieren. Migration muss nach Abbruch fortsetzbar sein. Keine ungeprüfte Löschung, keine verlorenen Fassungen, keine unbemerkten Duplikate oder Überschreibungen gleichnamiger fremder Dateien.

3. EINDEUTIGER ANMELDE- UND SPEICHERSTATUS

Kompakt im bestehenden Statusbereich unter den Szenen. Keine zusätzliche breite untere Leiste.

Symbol plus Klartext; Farbe allein genügt nicht.

Kontostatus:
- Drive verbunden
- Nicht verbunden
- Anmeldung abgelaufen

Dokumentstatus:
- Noch nicht gespeichert
- Lokal gesichert
- Wird auf Drive gespeichert …
- Auf Drive gespeichert · Uhrzeit
- Lokal gesichert · Drive ausstehend
- Speichern fehlgeschlagen
- Konflikt

Eine Anmeldung ist keine erfolgreiche Skriptsicherung. Grünen Haken für „Auf Drive gespeichert“ erst nach bestätigter Übertragung des aktuellen Stands anzeigen.

Anmeldung und Abmeldung eindeutig bestätigen. Gespeicherte Angaben zum zuletzt verwendeten Konto dürfen keine aktive Verbindung vortäuschen.

Aktuellen Projektnamen und Speicherort verständlich anzeigen.

4. SCHLIESSEN UND DATENSICHERHEIT

Beim Schließen eines Dokumentreiters mit ungesicherten Änderungen:
Speichern / Verwerfen / Abbrechen.

Bei fehlgeschlagener oder abgebrochener Speicherung nicht schließen.

Lokal gesicherte, aber noch nicht auf Drive übertragene Änderungen ausdrücklich kennzeichnen. Automatische lokale Wiederherstellung erhalten.

Browser-Neuladen und -Schließen bestmöglich absichern; technische Browsergrenzen ehrlich berücksichtigen.

Offlineänderungen, Tokenablauf, gleichzeitige Bearbeitung auf zwei Geräten und Änderungen während eines Uploads ohne Datenverlust behandeln.

5. ABGESCHNITTENE WEB-MENÜS KORRIGIEREN

Datei → Importieren wird aktuell abgeschnitten.

Menüs und Untermenüs vollständig über der Oberfläche anzeigen. Bei Platzmangel nach links beziehungsweise oben öffnen. Keine horizontalen Scrollbalken im normalen Menü.

Bei kleinen Fenstern und vergrößerter Oberfläche prüfen. Tastaturbedienung, Escape und Schließen durch Außenklick erhalten.

6. SEITENUMBRÜCHE FESTLEGEN UND KORRIGIEREN

Eine öffnende Klammer darf nicht allein am Seitenende stehen, während der Rest der Spielanweisung auf der nächsten Seite erscheint.

- Szenenüberschrift und Besetzung mit dem Szenenanfang zusammenhalten.
- Rollenname, Take-Nummer, anschließende Spielanweisung und mindestens zwei vorhandene Dialogzeilen zusammenhalten.
- Kurze Spielanweisungen einschließlich beider Klammern nicht aufteilen.
- Spielanweisung mit dem folgenden Dialog zusammenhalten; am Take-Ende mit dem vorherigen Text.
- Lange Dialoge dürfen über Seiten laufen. Einzelne verwaiste Dialogzeilen möglichst vermeiden.
- Längere Blöcke, die selbst eine Seite überschreiten, sinnvoll aufteilen, ohne Überlauf oder Umbruchschleifen.
- Take-Nummern bleiben korrekt; bei Fortsetzung entsteht kein neuer Take.

Projekteinstellung:
„Jede Szene auf einer neuen Seite beginnen“ – ein/aus.
Zunächst ausgeschaltet.

Zusätzlich pro Szene:
„Seitenumbruch vor dieser Szene“.

Einstellungen dauerhaft im Projekt speichern und zwischen Web und Desktop erhalten. Seitenansicht, PDF und Druck müssen dieselben Regeln verwenden. Reiner Ansichtszoom darf die Umbrüche nicht verändern.

7. PRÜFEN UND AUSLIEFERN

Mit synthetischen Testdaten insbesondere prüfen:
- Import → Speichern auf Drive → schließen → wieder öffnen.
- Gerätewechsel, Offlinebetrieb und Wiederherstellung.
- Fehler und Konflikte ohne verlorene Fassungen.
- Alte Drive-Ablage samt Historie migrieren.
- Umbenennen, Namenskollisionen und zusätzliche Downloadkopien.
- Statusanzeigen anhand tatsächlicher Speicherergebnisse.
- Menüs bei kleinen Fenstern und UI-Skalierung.
- Seitenumbrüche im Editor und PDF, inklusive langer Dialoge und Spielanweisungen.

Reale Ansichten kontrollieren, Web und Windows veröffentlichen und einen nachvollziehbaren Abschlussbericht liefern.

Die persönliche Anmeldung am privaten Google-Konto und die iPad-Abnahme bleiben bei mir. Simulierte Tests nicht als echte Google-Abnahme ausgeben.

Keine weiteren KI-, Whisper- oder Zusatzfunktionen in diesen Auftrag aufnehmen.