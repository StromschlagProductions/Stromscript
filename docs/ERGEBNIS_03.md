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
