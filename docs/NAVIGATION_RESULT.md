# Folge-PR #12: Navigation, gemeinsames Speichern und erste Castingtexte

Programmstand **`78339afcb34ffe43d5dced9895be761b66cfadaf`**, Branch `feature/navigation-workflow`, auf PR #11 / `5e06974` (Programm `d660602`) aufbauend. Aktuelle main-Regeln und BACKLOG bis `8bb9c8e` berücksichtigt; fremde Arbeitskopien unverändert. Kein Merge, Release oder Deployment. Budget 16.12.2026 **16:13:36–18:13:36 UTC**. Dokumentationscommits sind vom Programmstand getrennt.

## Benutzbarer Umfang

**Navigation:** Pfeil und tatsächlicher Projektname sitzen ganz oben links auf Menüleistenhöhe, auch bei eingeklappter Navigation. Die Leiste beginnt an der Fensteroberkante. Menüzeile, Werkzeugleiste, Dokumenttabs und Editor teilen die seitliche Platzverschiebung. Links stehen ausschließlich sechs kurze Bereichszeilen. Rollen, Casting, Koordination und Berichte öffnen bestehende sichere Verwaltungsfunktionen im getrennten Hauptbereich; Skript führt zum erhaltenen Editor zurück. Projektwechsel aktualisiert Kopf und Besitzer der Bearbeitungsformulare. Tastaturzugang, umkehrbare Bewegung, Reduced Motion und schmale Fenster sind berücksichtigt. Auf schmalen Fenstern wird die Navigation als vorübergehende Überlagerung angezeigt und nach Bereichswahl geschlossen. Kein Schrift-/Papierzoom für die Bewegung.

**B14:** Rolle → Enter → leerer Dialog → Tab erzeugt die Spielanweisung, deren Fortsetzung denselben Sprecher und Take erhält. Bereits geschriebener Dialog → Tab bleibt SFX. Ctrl+Enter bleibt verfügbar. Gezielte Tests enthalten Undo/Redo, Classic/Compact und bestehende Vorschlagsabläufe.

**B15:** Normales Speichern kann unmittelbar ein gemeinsames Projekt anlegen, statt eine manuelle Drive-Umwandlung zu verlangen. Die bewusst gesetzte Geräteabgleich-Absicht und gemeinsame UUID werden vor der Übertragung lokal gesichert. Automatischer Abgleich übernimmt nur solche Absichten; bloße Anmeldung lädt alte private Bestände nicht gesammelt hoch. Datei- und Drivebindung können gleichzeitig dasselbe Projekt referenzieren. Lokale Sicherung, physische Dateiquittung, Kontoverbindung und bestätigte Cloudrevision bleiben getrennt. Offline vorgemerkte Übertragungen werden nach Wiederverbindung fortgesetzt. Die kompakte gemeinsame Öffnen-Liste bietet Suche/Sortierung; Namen allein vereinigen keine Projekte. Native geschützte Anmeldungen werden ohne Browserfenster wiederaufgenommen, auch nach Offline-Start/Tokenablauf; Konto- und Generationenschutz bleiben wirksam. Die vorhandene lokale Importmöglichkeit für die Google-Desktop-Client-JSON bleibt erhalten; Zugangsdaten stehen weder im Webpaket noch in Projekten.

**B16:** PDF-, Fountain-, CSV- und Berichtsdateinamen werden aus dem zum Start eingefrorenen Projektnamen erzeugt. Windows schreibt neue Sicherungen intern unter den Anwendungsdaten. Exklusive Lock-Dateien werden am gleichen geöffneten Handle zum Löschen beim Schließen markiert; dies verhindert den alten Split-Lock-Wettlauf. Nichtleere/fremde Dateien werden abgewiesen, vorhandene echte Sicherungen bleiben lesbar. Keine pauschalen Dateisystem- oder Shellrechte ergänzt. Restgrenzen siehe unten.

**I05:** Rollen und vorhandene Probetakes auswählen, Castingaufruf erzeugen, vollständig bearbeiten und als BBCode/HTML/Text kopieren/exportieren. Optional Produktionsangaben und öffentliche HTTPS-Coveradresse. Pro Format bearbeitete Entwürfe bleiben im selben Projekt erhalten. Keine private Bewerbernotiz oder Personenliste wird ungefragt öffentlich ausgegeben. Keine Veröffentlichung/Nachrichtenversendung. Abschluss-/Sprecherbriefe und lokale eingebettete Coverübernahme sind nicht umgesetzt.

## Echte Anwendung und Aufnahmen

Synthetische Leuchtturmprobe, Chromium 156 unter Linux, 1600 × 1000, CALVARIA Classic, 150 %. Kein Designnachbau, keine privaten Skripte oder Zugangsdaten.

- [Gesamtansicht ausgeklappt](reviews/navigation-78339af/01-expanded.png)
- [Gesamtansicht eingeklappt](reviews/navigation-78339af/02-collapsed.png)
- [Bestehende Rollenverwaltung im Hauptbereich](reviews/navigation-78339af/03-roles.png)
- [Gemeinsames Projektöffnen](reviews/navigation-78339af/04-projects.png)
- [Erzeugter bearbeitbarer Castingaufruf](reviews/navigation-78339af/05-casting-text.png)
- [Bildschirmaufnahme beider Bewegungsrichtungen](reviews/navigation-78339af/navigation.webm)
- [Quellstand/Aufnahmedaten](reviews/navigation-78339af/capture.json), [tatsächliche Fontdaten](reviews/navigation-78339af/font-facts.json)

Früher benutzbarer Zwischenstand `65d7fd7e0833b1b623edb941f3e9a26e5097639d` wurde separat als Windows-Testbuild bereitgestellt. Er enthält nicht die späteren Speicher-/Castingänderungen. Die alten Aufnahmen unter `navigation-f9b03c3` sind historische Zwischenstände, keine Aufnahmen des endgültigen Programms.

## Geprüfte Zusammenhänge und strukturelle Korrekturen

- Bereichsauswahl, Projektwechsel, späte Verwaltungsaktionen, Cursor/Scroll/Text/Undo, Tastatur und Fokus-/Druckgeometrie: **8 lokale Prüfungen auf dem eingefrorenen Programmstand bestanden**, einschließlich tatsächlicher Aufnahmen. Bloßes Erkunden der Navigation löst keine zusätzliche dokumentweite Analyse/Serialisierung aus.
- Bewegung ließ den ResizeObserver bei jedem Breiten-Zwischenschritt unveränderte Höhen-/ARIA-Werte zurückschreiben. Derselbe Messweg erfasste zunächst **48**, nach Höhenvergleich und tatsächlicher Änderungsprüfung **0** solche Geometrieschreibvorgänge. CSS-Transition bleibt; die unnötige Rückkopplung wurde beseitigt.
- Rollenverwaltung verwendet den vorhandenen unveränderlichen Dokumentindex statt erneuter Vollanalyse. Auch leere importierte Rollenabsätze schützen ihre referenzierte Rollenregistrierung; realer Importfall geprüft.
- Native Speicherlebensdauer, parallele Schreibquittungen, neu getippter Text während Schließen, falsches Konto, normale gemeinsame Speicherung und dauerhafte Offline-Absicht: **14 gezielte lokale Prüfungen bestanden** (`8ca07b6`, vor der abschließenden reinen Kopfzeilen-CSS-Korrektur).
- Castingaufruf: echte Exportbytes, private Daten, Escaping, Format-/Projektwechsel und alte Formularaktionen geprüft. Typprüfung bestanden. Vollständige Browser-/Windows-Ergebnisse werden unten separat mit ihrem Stand aufgeführt.
- Ein eigener Zwischenstand `01a18cd` hielt den vollständigen kanonischen Dokumentinhalt zusätzlich als native Dateiquittung. Die Windows-Langzeitsitzung stieg von ca. **15,7 auf 93,1 MB nach neun geschlossenen Dokumenten** und überschritt die erlaubten 32 MB Wachstum. Dieser Befund wird nicht als Runnerstreuung verworfen. Ab `a8c0f46` ersetzt ein 71 Zeichen langer SHA-256-Hash diese Zusatzkopie; bestehende CAS-Version/Drivegraph bleiben erhalten. Ein unabhängiger Test mit 1 MiB Importdaten bestätigt Dateimetadaten unter 400 Byte und den Hash über den tatsächlich geschriebenen Auftrag. Der endgültige Windows-Dauernachweis wird separat ausgewiesen.

## Leistung und Vergleichsgrenzen

Keine Grenzen geändert: P95 aller Zeichen ≤120 ms, längstes Zeichen ≤200 ms, Eingabestau ≤600 ms, Wartezeit ≤100 ms, Long Task ≤250 ms, Befehl ≤300 ms. Vollständige Rohmessungen und Commitzuordnung bleiben in CI-Artefakten. Ein Profiling-Lauf ersetzt niemals einen zuvor fehlgeschlagenen Abnahmelauf.

Historischer Vergleich `fe94b28` gegen den festen Vorgänger `d660602`: 125/200-%-ABBA-Vektoren auf demselben Windows-Runner, gleicher synthetischer 224-Seiten-Inhalt und Aktionen. Beide Stände überschritten stellenweise Eingabestau; Navigation während Eingabe überschritt ebenfalls Grenzen. Daher kein pauschales „Runnerproblem“ und kein behaupteter vollständiger Performanceabschluss. Unterschiedliche Navigationsbreiten sind eine echte Layoutänderung und werden nicht als pixelidentische Last ausgegeben. Der wiederholbare Workflow bindet Vorläufer und Kandidat an vollständige Commitstände und geprüfte Binärhashes.

Programm `01a18cd`: lokale 224-Seiten-Prüfungen mit aktivierter Spielzeit, Seiten/fortlaufend, Drive aus/Upload, Mitte/Ende bestanden bei 125 % (P95 50 ms) und 150 % (72 ms); Schreiben während Bewegung 66/62 ms. Dies sind **keine Messwerte des endgültigen Programmstands**. Windows 01 bestand Hauptprüfung 150 % (47 ms), 125 % (70 ms), 100 % (59 ms), 200 % (52 ms), scheiterte bei 50/75 % und am oben genannten Speicherwachstum. Die Fehler werden durch den nachfolgenden Build nicht ohne Nachweis als erledigt erklärt.

## B17: begrenzter Fontbefund

CDP bestätigt tatsächlich gerendertes `CourierPrime-Regular` als eingebetteten Custom-Font. CSS 16 px = 12 pt, Gewicht 400; SHA-256 der eingebundenen Datei unverändert `72f793376f8e2841656bf21d77a5de010f2929bd6956a22ee848ad0c7eb978af`. Die skalierte Papierfläche ist ein Untersuchungsansatz, keine bewiesene alleinige Ursache. Kein künstliches Bold/Stroke/Shadow, keine Ersatzschrift, Schriftgrößen-, Papier-, PDF- oder Compositingänderung durch diesen Auftrag.

Fehlend: die **tatsächlich von Fade In geladene lokale Fontdatei samt Hash/Version**, vergleichbare Windows-DPI-/Skalierungswerte, tatsächlicher GPU-/Rasterpfad und übereinstimmender Referenzausschnitt. Der frühere Software-GPU-Test beweist keine Schärfe auf dem Anwendergerät. Der jüngste persönliche Schriftbildvergleich war negativ; B17 bleibt offen. B18 (echter Bold-Schnitt der linken KADAITCHA-Take-Ziffern samt PDF) ist ein neuer separater Wunsch und bleibt offen.

## Verbleibende Arbeiten und Grenzen

1. Persönliche Prüfung der neuen Navigation und echter Google-Gerätewechsel; die automatischen Tests ersetzen diese Abnahme nicht. Legacy-Datei-/Cloudzuordnung ohne bekannte gemeinsame Basis bleibt vorsichtig konfliktbehaftet statt automatisch überschrieben.
2. B16 vollständig schließen: sichere Behandlung nach Prozessabbruch übrig gebliebener atomarer `.tmp`-Dateien; Unix-Locks unverändert persistent. Alte echte Sicherungsordner werden absichtlich nicht gelöscht. Deshalb kein vollständiges Versprechen „unter allen Abbrüchen nur Nutzdateien“.
3. Windows-Bewegungs-/Vorgängervergleich und abschließender Speicher-Dauerlauf müssen am endgültigen Programmstand bestanden sein. 50/75-%-Probleme bleiben als nachrangige Einschränkung ausgewiesen, falls sie bestehen; Stufen wurden nicht entfernt.
4. B17 und B18 wie oben. Keine persönliche Schriftabnahme aus Testpixeln ableiten.
5. I05 weitere Briefvorlagen und lokale Coverübernahme offen. GEORGE/STEVEN und andere große Module wurden nicht zusätzlich integriert.
6. Separate HTTPS-Vorschau bleibt blockiert; keine weitere Hosting-Suche. Web-Testpaket ist ein Download und keine Online-Vorschau.

Die Prüfung deckt konkrete synthetische Abläufe ab, keine Garantie beliebiger echter Projekte, Konten, Hardware, Langzeitsitzungen oder zukünftiger Änderungen. Nicht abgeschlossene Anforderungen bleiben im BACKLOG erhalten.

## Abschließende CI- und Buildquittung

Finaler Windows-Lauf: [49864728334](https://github.com/StromschlagProductions/Stromscript/actions/runs/49864728334). Finaler Web-Lauf: [49864728551](https://github.com/StromschlagProductions/Stromscript/actions/runs/49864728551). Beide sind auf Programm `78339afcb34ffe43d5dced9895be761b66cfadaf` gebunden. Ausstehende Ergebnisse werden innerhalb des Arbeitsbudgets ergänzt; bis dahin nicht als bestanden behandeln.


### Lokale Endmessung des eingefrorenen Programms

`78339af`: 224 Seiten, aktivierte Spielzeit, offene Navigation, Seiten/fortlaufend, Drive aus/Upload, Mitte/Ende, je 64 Zeichen. **125 % P95 45 ms, 150 % P95 47 ms; sämtliche unveränderten Grenzen bestanden.** [125-%-Rohdaten](reviews/navigation-78339af/web-125/measurements.json), [Budget](reviews/navigation-78339af/web-125/budget.md), [150-%-Rohdaten](reviews/navigation-78339af/web-150/measurements.json), [Budget](reviews/navigation-78339af/web-150/budget.md). Die gesonderten finalen CI-Webprüfungen für 125 und 150 % sind ebenfalls bestanden; Windows-Bewegungs-/Dateilast und Dauerspeicher werden dadurch nicht ersetzt.


Schreiben während tatsächlichem Ein-/Ausfahren am finalen lokalen Stand: **125 % P95 76 ms, 150 % P95 83 ms**, jeweils alle unveränderten Grenzen bestanden. [125 %](reviews/navigation-78339af/motion-125/budget.md), [Rohdaten](reviews/navigation-78339af/motion-125/measurements.json), [150 %](reviews/navigation-78339af/motion-150/budget.md), [Rohdaten](reviews/navigation-78339af/motion-150/measurements.json). Diese Linux-Browsermessung ist kein Ersatz des offenen Windows-Vergleichs. Finale CI-Webprüfung: P95 **27 ms bei 125 %**, **31 ms bei 150 %**, alle Grenzen bestanden (Jobs `153658932210` und `153658932215`).

Hinweis zur mit älteren Testpaketen mitgelieferten START-Datei: Die alte Anweisung, lokale Projekte eigens nach Drive zu übernehmen, ist für den neuen normalen Speicherweg überholt. Normales Speichern verwendet die ausdrücklich gewählte Geräteabgleich-Einstellung; die bisherige manuelle Verwaltung bleibt nur ein erweiterter Weg. Die lokale Desktop-Client-JSON-Einrichtung bleibt unverändert notwendig, sofern auf diesem Windows-Benutzer noch keine Betreiberkonfiguration eingerichtet ist.
