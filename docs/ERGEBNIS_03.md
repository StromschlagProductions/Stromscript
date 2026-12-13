# Ergebnisbericht · 0.3 DEV

## Entwicklungsorganisation

Desktop main bei 19032e5 und Web dev/web-0.1 bei d9d548a wurden untersucht. Die Web-Historie ist über Merge f28bb88 vollständig in die bestehende Desktop-Historie integriert. Es wurden weder vorhandene Branches gelöscht noch frühere Veröffentlichungen ersetzt. Vor der Zusammenführung waren keine offenen Pull Requests oder laufenden Workflows sichtbar. Nicht veröffentlichte Arbeit anderer Sitzungen lässt sich dadurch nicht ausschließen.

Ein Auftrag auf main kann jetzt beide Anwendungen weiterentwickeln. Gemeinsame Definitionen liegen in shared/, Produktdokumentation in docs/. Die technischen Implementierungen und Frameworks bleiben erhalten. Die bisherigen getrennten Web-Vertragsdateien verweisen auf die gemeinsame Dokumentation.

## Umgesetzt

- STUDIO GREY mit größeren Bedienelementen, weißen Skriptflächen, ruhigen Grautönen, kleinem Originalbranding und gemeinsamen SVG-Symbolen.
- Rechte Szenennavigation mit anpassbarer Breite. Web hebt die aktuelle Szene hervor.
- Vergleichbare Desktop- und Webansichten mit 1600 × 1000 Pixeln, CALVARIA, 150 % und identischem synthetischem Dokument.
- CALVARIA-Takes links und rechts. KADAITCHA links. Desktop-Profile und Web-Ansicht erlauben links, rechts, beidseitig oder ausgeblendet.
- Optionale Szenenbesetzung rechtsbündig, groß, Courier Prime 12 pt und mehrzeilig. Editor und jeweilige Ausgabe reservieren den nötigen Platz.
- Sieben reguläre Elemente und gemeinsame vorläufige Enter-/Tab-Regeln. Handlung, Übergang und Notiz bleiben in alten Dokumenten erhalten.
- Gemeinsame Layoutprofile, Tastaturdefinitionen, Referenzdaten, Roadmap, Anforderungen und Designreferenz.
- Gemeinsame deutsche Namensnormalisierung, Erhalt bestehender UUID-Aliasse und getrennter ß-/ss-Rollen sowie Prüfung unerlaubter Absatztrenner in Textläufen.

Keine der eingefrorenen großen Funktionsgruppen wurde implementiert. Die vorhandenen Rollenberichte, lokalen Sicherungen, Schriftimporte, Spielzeitberechnung, Zoom, Fokus und Ausgaben bleiben erhalten.

## Prüfung

Die bisherigen Qt-Tests und acht Chromium-Szenarien wurden vor den Änderungen erfolgreich ausgeführt.

Nach der Überarbeitung bestehen die erweiterten Qt-Tests einschließlich gemeinsamer Vertrags- und mehrzeiliger Besetzungsprüfung. Das synthetische Langskript umfasst mindestens 150 Seiten. Playwright prüft zusätzlich gemeinsame Formatrundläufe, deutsche Namen, Nummern auf beiden Seiten, Besetzungsgröße und -umbruch, Seitenleistenbreite und Vergleichsaufnahmen. Die Produktionsfassung bestand den Offline-Neustart mit Eingabe und lokaler Speicherung auf localhost.

Die Screenshots sind echte Aufnahmen aus Qt und Browser, keine Entwürfe. Beispiel.pdf verwendet shared/fixtures/studio-v1.json. Besetzung.pdf prüft eine längere synthetische Rollenliste.

## Grenzen und Entscheidungen

- Die offizielle Fade-In-Website war trotz erneuter Abrufe mit HTTP 403 gesperrt. Aktuelle offizielle Screenshots und Dokumentation konnten nicht gelesen werden. Die Gestaltung folgt den im Auftrag benannten Kriterien und ist keine behauptete Reproduktion einer untersuchten Fade-In-Version.
- Die konkrete Elementreihenfolge und die Übergänge wurden als vorläufige Arbeitsannahme gewählt. Die endgültige Freigabe steht aus.
- Desktop und Web verwenden unterschiedliche Text- und Paginierungsengines. Die Geometrie und Regeln sind gemeinsam, identische Umbrüche in jedem Dokument sind nicht nachgewiesen. Die Web-Schreibfläche bleibt fortlaufend, ihre Seitenansicht zeigt die paginierte Ausgabe.
- Schriftmetriken und native Menübedienelemente können zwischen Betriebssystemen abweichen. Die bestehenden Fade-In-spacebefore-Annahmen sind weiterhin nicht mit einer Original-PDF abgeglichen.
- Die lokale Browser-Sicherung ist kein Geräteabgleich. Offline-Neustart benötigt HTTPS oder localhost. Der vorhandene Pages-Ursprung wird nicht umkonfiguriert.
- Physischer Druck, echte iPad-Tests und mehrstündige Schreibsitzungen am Windows-Arbeitsplatz stehen aus.
- STUDIO GREY 0.3 ist eine überprüfbare Arbeitsgrundlage für das nächste gemeinsame Feintuning und keine endgültige Designfreigabe.

## Verifizierte Auslieferung

Empfohlener Windows-Stand ist [0.3 DEV Build 3](https://github.com/StromschlagProductions/Stromscript/releases/tag/v0.3-DEV.3) aus Commit 16a3b087f22eb76f40c8049a77d8ace37434be16.

[Windows-Lauf 49178291760](https://github.com/StromschlagProductions/Stromscript/actions/runs/49178291760) bestand Build, native Qt-Tests, Paketierung, Start aus dem entpackten ZIP mit bereinigtem Suchpfad und die Vergleichsaufnahme. Die Tests verlangen Segoe UI für die Bedienung und Courier Prime für das Skript. Einbezogen sind 13 Qt-Testeinträge einschließlich Einrichtung und Abschluss sowie tatsächlicher Aufnahme. Das Langskript erreichte 230 Seiten.

Beim Nachladen der ersten nativen Windows-Ausgabe waren zwar die Glyphen sichtbar, aber nur als Umrisse gespeichert. Die Schriftausgabe wurde auf den unterstützten Qt-FreeType-Pfad umgestellt und durch eine Prüfung eingebetteter TrueType-Daten und Unicode-Zuordnung abgesichert. Der letzte Windows-Download wurde erneut mit pdftotext und pdffonts geprüft. Text, eingebettete Courier-Prime-Schnitte und Take-Nummern in beiden Randspalten sind vorhanden.

ZIP und Prüfsummendatei wurden erneut heruntergeladen. Die SHA256-Prüfung und Archivprüfung bestanden. Die native Windows-Aufnahme hat exakt 1600 × 1000 Pixel. Sie wurde gemeinsam mit der Browseraufnahme visuell kontrolliert.

SHA256 des empfohlenen ZIPs

```text
c3b0497b11d078d13b4a6b61cc52be0996811c96c61eb7f5b20d05b114407995
```

[Web-Lauf 49176871527](https://github.com/StromschlagProductions/Stromscript/actions/runs/49176871527) bestand Build, Chromium-/WebKit-Prüfung und Pages-Deployment. Die zehn Szenarien laufen in beiden Browserprojekten. Der veröffentlichte Web-Quellstand ist 87d77e82c485eb5add59feb63a731268872e7663. Nachfolgende Änderungen betreffen Windows und Dokumentation.

Die Deployment-API meldet success für die bestehende Adresse http://larseickstaedt.de/Stromscript/. Ein direkter Live-Abruf dieser Domain aus der Cloud scheiterte mit HTTP 403, auch nach erneutem Zugriff. Daher ist das Deployment bestätigt, aber kein zusätzlicher unabhängiger Live-Seitenaufruf aus dieser Cloud.

Der frühere Web-Stand d9d548a ist zusätzlich durch das annotierte Tag archive/web-0.2 gesichert. Der bisherige Entwicklungsbranch wird ohne Force-Push auf den gemeinsamen Stand nachgeführt. Frühere Releases bleiben unverändert.

Gemeinsame Aufnahmen, Windows-PDF, Web-PDF und das direkt öffnungsfähige synthetische Dokument Studio.stromscript liegen unter docs/bilder03. Das Dokument ist eine unveränderte Auslieferungskopie von shared/fixtures/studio-v1.json. Ein zusätzlicher direkter Release-Asset-Upload wurde mit HTTP 403 abgewiesen, deshalb steht diese Kopie im Repository.

Die Cloud-Installations- und Startanweisungen sind für beide Implementierungen als Entwurf gespeichert. Die Veröffentlichung eines neuen Umgebungssnapshots ist ein gesonderter Produktschritt.
