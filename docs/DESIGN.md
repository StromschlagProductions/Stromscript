# Aktuelle beauftragte Testgestaltung I22

Der Folgebranch verwendet das dunkle, leicht plastische Gehäuse der Stromschlag-Pluginserie: #15191E außen, #090D11 vertieft, #272D34 für Bedienelemente, feine Licht-/Dunkelkanten und statische Anthrazitverläufe. Neutralgraue Auswahl und Fokus (#AAB4BE), Signalgrün #77C4A2 an eingeschalteten Funktionen und kleinen Akzenten, Erfolgsgrün #79D5A0 ausschließlich an tatsächlichen Verbindungs-/Speicherquittungen. Verbindung und Speicherung werden getrennt angezeigt. Weiße Originalmarke ohne helle Platte; keine neue Anordnung oder Werkstattleiste.

Nur die Umgebung ändert sich: weißes Papier und sämtliche Skriptfarben/-metriken bleiben bestehen. Die folgenden hellen Gestaltungsstände sind Historie, keine Vorgabe zum Rückbau des ausdrücklich beauftragten dunklen Gehäuses. Siehe [UI_COMPARISON.md](UI_COMPARISON.md) und BACKLOG I22/B13.

---

# Aktuelle Gestaltung 0.5

[Auftrag](AUFTRAG_05.md) und `shared/toolbar.json` ersetzen die früheren Begrenzungen: eine schmale gruppierte Werkzeugleiste, rechts Selawik Bold 20 px und Originalmarke 40 px, niedrige Dokumentregister, keine durchgehende untere Statusleiste. Navigator frei bis zur ganzen Arbeitsfläche; Standardbreite Web 260 px, Desktop bisherige gespeicherte Aufteilung oder 224 px. Statushöhe nur nach Inhalt, zusätzliche Metriken optional. Die allgemeine UI-Schrift bleibt 16 px, sekundär mindestens 14 px vor UI-Skalierung. Logos und Werkzeugleistensymbole wachsen nicht blind mit allen Abständen mit.

Papier A4 bleibt weiß auf #E8EAEC. 22 logische Pixel Seitenabstand skalieren nur mit dem Skriptzoom. Druck enthält keine Zwischenräume. KADAITCHA verwendet standardmäßig die mitgelieferte Courier Prime statt einer verpflichtend zu installierenden Bohemian Typewriter. Die folgenden älteren Designnotizen und Vergleichsbilder bleiben als Entwicklungshistorie erhalten.

---

# STUDIO GREY · Arbeitsgrundlage 0.3

Die Oberfläche soll großzügig, ruhig und gut lesbar wirken. Das weiße Skript bleibt im Mittelpunkt. Ein kleines Original-Logo, ein klarer Schriftzug, einheitliche Liniensymbole, größere Bedienelemente und eine schmale rechte Szenenliste bilden die gemeinsame Referenz. Die Leiste lässt sich von 160 bis 420 Pixeln in der Breite anpassen. Standard sind 224 Pixel und 150 % Ansichtszoom.

## Referenzen

Der Auftrag benennt Fade In als maßgebliche Referenz für Schreibfläche, Formatwahl, rechte Navigation, Tastaturfluss und Fokus. Die offizielle Website https://www.fadeinpro.com/ und die Adresse ohne www wurden angefragt. Die Cloud verweigerte beide Abrufe mit HTTP 403, auch beim erneuten Zugriff über die Freigabefunktion. Aktuelle offizielle Screenshots und das Handbuch konnten deshalb in dieser Sitzung nicht untersucht werden. Die hier verwendeten Kriterien stammen aus dem Auftrag und den bestehenden Produktvorgaben. Proprietärer Code wurde nicht verwendet.

## Gemeinsame Werte

Die maschinenlesbare Referenz steht in shared/studio.json. Arbeitsfläche #d4d5d7, Bedienflächen #f4f4f5, Szenenleiste #ededee, Text #292a2d und Auswahl #d9dce0. Im Skript bleiben Papier weiß und Text schwarz. UI-Grundschrift 14 logische Pixel, Skript Courier Prime 12 pt. Das kleine Original-Logo und die gemeinsamen SVG-Symbole bleiben unverändert in ihrer Funktion.

Menüs halten Berichte, Schriften und Detailoptionen aus der normalen Schreibansicht heraus. Fokus blendet Bedienelemente aus. Keine Karten, Tabellen oder Verwaltungsfenster im Skript. Plattformbedingte Menü- und Schriftmetriken dürfen leicht abweichen.

## Überprüfbare Referenz

Desktop und Web zeigen shared/fixtures/studio-v1.json. Vergleichsauflösung 1600 × 1000, CALVARIA Classic, 150 %, Besetzung sichtbar, erste Szene und Scrollanfang. Desktop.png und Web.png unter bilder03 sind echte Laufzeitaufnahmen. Fensterrahmen und Browserleiste sind nicht Bestandteil der Aufnahme. Das PDF verwendet dieselben synthetischen Inhalte.

Diese Fassung ist eine Arbeitsgrundlage für die nächste gemeinsame Feintuning-Runde. Angenehmes Schreiben über mehrere Stunden kann durch automatisierte Tests oder Screenshots nicht abschließend bewertet werden.

## Direktvergleich

| Desktop · Windows / Qt | Web · Chromium |
|---|---|
| ![Desktop](bilder03/Desktop-Windows.png) | ![Web](bilder03/Web.png) |

Beide Bilder lassen sich für die Prüfung in Originalgröße öffnen. Das identische Referenzdokument ist in shared/fixtures/studio-v1.json versioniert. Die native Windows-Aufnahme stammt aus dem geprüften Build 3. Die zusätzliche Linux-Aufnahme bleibt unter bilder03/Desktop.png erhalten.

## Gestaltungsstand 0.4

Arbeitsfläche #E7ECEB, Bedienflächen #F5F7F6, Papier weiß, Primärfarbe #14272D, aktive Elemente #206957 und sparsame Akzente #E77B13. Die Symbolleiste bleibt einzeilig, Dokumentregister liegen darunter. Acht reguläre Elementtypen folgen shared/studio.json. Der Szenennavigator erhält den größten Teil der rechten Seitenleiste. Die neuen Aufnahmen stehen in bilder04. Die oben beschriebenen grauen Werte dokumentieren den historischen Stand 0.3.
