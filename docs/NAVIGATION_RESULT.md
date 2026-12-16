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
3. Windows-Bewegungs-/Vorgängervergleich und Speicher-Dauerlauf des endgültigen Programms sind bestanden. Die zusätzlichen Zoomstufen **50 und 75 %** überschreiten weiterhin die unveränderte P95-Grenze. 100/125/150/200 % bestehen. 50/75 % bleiben nachrangige Einschränkung, wurden nicht entfernt und nicht als behoben ausgegeben.
4. B17 und B18 wie oben. Keine persönliche Schriftabnahme aus Testpixeln ableiten.
5. I05 weitere Briefvorlagen und lokale Coverübernahme offen. GEORGE/STEVEN und andere große Module wurden nicht zusätzlich integriert.
6. Separate HTTPS-Vorschau bleibt blockiert; keine weitere Hosting-Suche. Web-Testpaket ist ein Download und keine Online-Vorschau.

Die Prüfung deckt konkrete synthetische Abläufe ab, keine Garantie beliebiger echter Projekte, Konten, Hardware, Langzeitsitzungen oder zukünftiger Änderungen. Nicht abgeschlossene Anforderungen bleiben im BACKLOG erhalten.

## Abschließende CI- und Buildquittung

Finaler Windows-Lauf: [49864728334](https://github.com/StromschlagProductions/Stromscript/actions/runs/49864728334). Finaler Web-Lauf: [49864728551](https://github.com/StromschlagProductions/Stromscript/actions/runs/49864728551). Windows baut ausdrücklich Programm `78339afcb34ffe43d5dced9895be761b66cfadaf`; der Web-Lauf prüft den unten ausgewiesenen GitHub-Prüf-Merge mit diesem Programm. Web- und Vorgängervergleich sind abgeschlossen; verbleibende Windows-Teilbefunde werden separat quittiert.


### Lokale Endmessung des eingefrorenen Programms

`78339af`: 224 Seiten, aktivierte Spielzeit, offene Navigation, Seiten/fortlaufend, Drive aus/Upload, Mitte/Ende, je 64 Zeichen. **125 % P95 45 ms, 150 % P95 47 ms; sämtliche unveränderten Grenzen bestanden.** [125-%-Rohdaten](reviews/navigation-78339af/web-125/measurements.json), [Budget](reviews/navigation-78339af/web-125/budget.md), [150-%-Rohdaten](reviews/navigation-78339af/web-150/measurements.json), [Budget](reviews/navigation-78339af/web-150/budget.md). Die gesonderten finalen CI-Webprüfungen für 125 und 150 % sind ebenfalls bestanden; Windows-Bewegungs-/Dateilast und Dauerspeicher werden dadurch nicht ersetzt.


Schreiben während tatsächlichem Ein-/Ausfahren am finalen lokalen Stand: **125 % P95 76 ms, 150 % P95 83 ms**, jeweils alle unveränderten Grenzen bestanden. [125 %](reviews/navigation-78339af/motion-125/budget.md), [Rohdaten](reviews/navigation-78339af/motion-125/measurements.json), [150 %](reviews/navigation-78339af/motion-150/budget.md), [Rohdaten](reviews/navigation-78339af/motion-150/measurements.json). Diese Linux-Browsermessung ist kein Ersatz des offenen Windows-Vergleichs. Finale CI-Webprüfung: P95 **27 ms bei 125 %**, **31 ms bei 150 %**, alle Grenzen bestanden (Jobs `153658932210` und `153658932215`).

Hinweis zur mit älteren Testpaketen mitgelieferten START-Datei: Die alte Anweisung, lokale Projekte eigens nach Drive zu übernehmen, ist für den neuen normalen Speicherweg überholt. Normales Speichern verwendet die ausdrücklich gewählte Geräteabgleich-Einstellung; die bisherige manuelle Verwaltung bleibt nur ein erweiterter Weg. Die lokale Desktop-Client-JSON-Einrichtung bleibt unverändert notwendig, sofern auf diesem Windows-Benutzer noch keine Betreiberkonfiguration eingerichtet ist.


### Bereitgestellte Testpakete

- **Windows-Vergleichsbuild `78339af`:** [STROMSCRIPT-Navigation-I19-Windows](https://github.com/StromschlagProductions/Stromscript/actions/runs/49864728334/artifacts/17032776247). ZIP vollständig in einen eigenen Testordner entpacken, `STROMSCRIPT-Desktop-Prototyp.exe` starten. `VERSION.txt` nennt den vollständigen Build-Commit, `SHA256.txt` den Binärhash. Kein Installer/Release und keine automatische Aktualisierung der öffentlichen Anwendung.
- **Web-Testpaket desselben Laufs:** [STROMSCRIPT-Web-Testversion](https://github.com/StromschlagProductions/Stromscript/actions/runs/49864728334/artifacts/17030434991). Dies ist keine öffentlich gehostete HTTPS-Vorschau.
- **Endgültiger Windows-Vorgängervergleich:** [49866316638](https://github.com/StromschlagProductions/Stromscript/actions/runs/49866316638), Harness `4f86b42`, Kandidat ausdrücklich `78339afcb34ffe43d5dced9895be761b66cfadaf` aus Lauf `49864728334`; Vorläufer fest `d660602dd512b59562cf4dc6b05432a957c34661`. Binärhash-/Versionsprüfung, ABBA 125/200 %, Bewegung 125/150 %, tatsächliche native Datei 125/150 %. Abgeschlossen; Kandidatenresultate und ein fehlgeschlagener Vorläuferlauf sind unten vollständig eingeordnet.

Einmalige native Google-Konfiguration, wenn noch nicht vorhanden: originale JSON des vorhandenen OAuth-Desktop-Clients (`client_secret_<Client-ID>.json`, Wurzel `installed`) lokal über **Datei → Google Drive → Verbinden → Desktop-Anmeldung einrichten** wählen. Keine Umgebungsvariablen erforderlich. Die Datei bleibt außerhalb von Git/Projekt/Webpaket; benötigte Parameter werden Windows-benutzergebunden verschlüsselt. Danach anmelden und beim normalen Speichern den Geräteabgleich verwenden. Ohne echte Betreiberdatei sind in CI nur synthetische Protokollprüfungen möglich; das Paket enthält keine Betreiberzugangsdaten.


### Abgeschlossene Web- und Vergleichsprüfungen

Finaler Web-Lauf `49864728551`: **417 Browserprüfungen bestanden, 107 bedingt übersprungen**, keine Fehler. Getestet wurde GitHubs Prüf-Merge `340b1e656a25e9f627714b25fa6605e3bb97c72c` aus Programm `78339af` und dessen Basis `5e06974`; dies ist kein Merge nach main. Native Tests und explizite Messläufe werden in den dafür vorgesehenen separaten Jobs ausgeführt, nicht durch die 107 Überspringungen als bestanden ausgegeben. Produktionsbuild, anschließende Aufnahmen, große PDF-Ausgabe mit Eingabe/Undo und Browser-Dauertest bestanden. Nach 18 geschlossenen großen Projekten: JS-Heap ca. **6,05 → 6,64 MB**, Listener konstant 258, Worker konstant 1, keine Dokumentkörper im kleinen geschlossenen Manifest. Die Qt-Windows-Prüfungen desselben Laufs sind ebenfalls bestanden; Qt ist nicht der Tauri-Nachweis.

Der endgültige Windows-Vergleich `49866316638` ist **abgeschlossen**. Kandidat `78339af` hat alle unveränderten Grenzwerte bestanden. Die Vergleichslast verwendet Seitenansicht, Drive aus, Position Mitte, 224 Seiten, offene Navigation, 1920 × 1080; optionale Spielzeitanzeige hier aus. Die separaten Hauptmessungen laufen mit aktivierter Spielzeit. Je frisches Profil, Reihenfolge Vorläufer/Kandidat/Kandidat/Vorläufer:

| Zoom | Vorläufer P95 / P95 (ms) | Kandidat P95 / P95 (ms) | Einordnung |
| --- | --- | --- | --- |
| 125 % | 56 / **246** | 72 / 75 | Vorläufer im zweiten Lauf über Zeichen-/P95-/Staugrenze (681 ms Stau). Beide Kandidatenläufe bestehen. |
| 200 % | 45 / 45 | 46 / 52 | Alle vier Läufe bestehen. |

Dies belegt aktuelle Grenzerfüllung des Kandidaten in diesen Vektoren, **keine generelle Beschleunigung gegenüber jedem Vorläuferlauf** und keine Erklärung sämtlicher früherer Ausreißer. Der fehlgeschlagene Vorläuferlauf bleibt im Ergebnis erhalten; der grüne Workflow wertet den Vorläufer ausdrücklich nur als Vergleich, den Kandidaten als Abnahmekriterium.

Windows-Eingabe während Navigation: **125 % P95 81 ms / Stau 492 ms**, **150 % 70 ms / Stau 405 ms**; alle Grenzen bestanden. Tatsächliche native Dateibindung einschließlich 1 MiB Importmetadaten: **125 % P95 67 ms**, **150 % 69 ms**, alle Grenzen bestanden. [Rohdaten, Budgets, Profile und Quittungen](https://github.com/StromschlagProductions/Stromscript/actions/runs/49866316638/artifacts/17030718493). Kein Wiederholungslauf ersetzt einen Fehlschlag des Kandidaten; alle hier genannten Kandidaten-Abnahmeläufe bestanden beim ersten Durchlauf.


### Abschließender nativer Nachweis (18:10 UTC)

Windows-Programm `78339af`: **24 Rust-Diensttests, 22 Filestoretests, 10 echte Dateisicherheits-/Einrichtungstests, echte UI-Aufnahme, 3 Schärfestabilitätstests, große PDF-Ausgabe mit Eingabe/Undo und der Speicherdauerlauf bestanden.** Die Schärfeprüfungen sind softwarebasierte Runnerprüfungen und keine persönliche B17-Abnahme.

Die vollständige Zoomserie mit aktivierter Spielzeit hält bei **100 % (P95 52 ms), 125 % (65 ms), 150 % (40 ms) und 200 % (47 ms)** sämtliche Budgets ein. **50 % (P95 145 ms) und 75 % (146 ms)** überschreiten die unveränderte P95-Grenze 120 ms. Deshalb ist der native Gesamtjob **rot**; weder Grenzen noch Zoomauswahl wurden geändert. Nachgelagerte Profiling-Läufe ersetzen die fehlgeschlagenen Messungen nicht. [Unveränderte Messungen und Profile](https://github.com/StromschlagProductions/Stromscript/actions/runs/49864728334/artifacts/17031552537). Die nachrangigen Stufen halten den begrenzten Arbeitslauf nicht weiter auf.

**Nativer Speicherdauerlauf:** 18 große Projekte über sechs Chargen tatsächlich öffnen, Tabs wechseln, Titelblatt öffnen/schließen, tippen, Undo/Redo, in ihre echten Dateien schreiben, schließen und zuletzt unabhängig wieder öffnen: bestanden. JS-Heap nach GC in den Stichproben ca. **18,92 / 19,23 / 19,32 / 7,00 / 19,47 / 7,10 MB**; Listener konstant 260, Worker konstant 1, keine Inline-Dokumente im kleinen geschlossenen Manifest. Das zuvor beobachtete Wachstum auf 93,1 MB nach neun geschlossenen Dokumenten tritt in diesem Nachtest nicht mehr auf. Dies ist ein begrenzter JS-Heap-Nachweis, keine Aussage zum gesamten Windows-Prozessspeicher oder beliebig langen echten Sitzungen.

Windows bestätigt im tatsächlich gebauten Programm ebenfalls `CourierPrime-Regular`, Custom-Font, 16 px/400, DPR 1; diese native Papierfläche hat `will-change: auto`. Der Linux-Browser meldet dagegen die bestehende `will-change: transform`-Variante. Beides stammt aus den Plattformvorgaben vor dieser Navigation; es wurde hier nicht vereinheitlicht. Ein Zusammenhang mit dem persönlich bemängelten Fade-In-Unterschied ist damit nicht bewiesen. [Echte synthetische Windows-Aufnahmen und Fontdaten](https://github.com/StromschlagProductions/Stromscript/actions/runs/49864728334/artifacts/17032836458).


**Unabhängiger finaler PDF-Vergleich bestanden:** Windows-WebView2 gegen Chromium, 19/19 Seiten, A4 595,276 × 841,89 pt, 2.167/2.167 Wörter, identischer Text und Seitenzuordnung, maximale Wortverschiebung **0,000 pt**. [Vergleich und PDFs](https://github.com/StromschlagProductions/Stromscript/actions/runs/49864728334/artifacts/17031518668).

**Arbeitslauf abgeschlossen innerhalb des Zwei-Stunden-Budgets.** Alle oben genannten finalen CI-Läufe sind beendet; der native Gesamtjob bleibt wegen 50/75 % rot. Weitere Implementierung wurde nach dem eingefrorenen Programmstand nicht begonnen. B17, B18, vollständiges B16, persönliche Geräte-/Gestaltungsabnahmen und weitere I05-Ausbaustufen bleiben ausdrücklich offen. Keine HTTPS-Vorschau, kein Merge, Release oder produktives Deployment.
