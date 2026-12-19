# Ergebnis 19.12.2026 – Story Forge: Gedanken nach Minuten planen

**Ausgangsstand:** Programm `7af744ff`, Nachweisstand `ad8b691` (PR #46).
**Arbeitsbranch:** `feature/forge-beat-planning`.
**Ausgeschlossen:** PR #40 (Ollama), jede KI-Anbindung, eine neue Kalibrierung. Die Spielzeitberechnung `hoerspieltempo/1` ist unverändert. Katalog: I24 neu, Bezug I23 und I08.

## Arbeitsweg

**Gedanken frei sammeln → ausgewählte Gedanken auf der Minuten-Zeitleiste anordnen → beim Schreiben dieselben Gedanken weiterverwenden.**

Ein Gedanke bleibt immer derselbe Datensatz mit seiner Kennung. Es gibt keine zweite Liste und keine zweite Zeitleiste.

## Umgesetztes Verhalten

### Story Forge als ein Arbeitsbereich
- Beide Ansichten haben einen gemeinsamen Kopf mit Umschalter, Überschrift und den vorhandenen GEORGE-/STEVEN-Porträts.
- Breite und Außenabstände sind in beiden Ansichten gleich.
- Längere Gedanken stehen in einer lesbaren Spalte statt über die ganze Bildschirmbreite.
- In schmalen Fenstern rücken die Porträts unter den Kopf.
- **Ideenpool:** die bisherige beschreibbare Liste. Darunter lässt sich eine kompakte Zeitleiste ein- und ausblenden. Das ist dieselbe Komponente wie in der großen Ansicht, nur ohne Tabelle. Ein- und Ausblenden lässt Text und Schreibposition unberührt.
- **Zeitleiste:** die große Zeitgrafik. Darunter stehen dieselben Gedanken, gefiltert nach „Nicht platzierte“ (Standard), „Platzierte“ oder „Alle“, wahlweise auch nach Kategorie.

### Platzieren und Bearbeiten
Ein Gedanke kommt auf drei Wegen auf die Zeitleiste:
- am Griff ⋮⋮ aus der Liste auf die Grafik ziehen;
- über die Tastaturaktion „Auf Zeitleiste platzieren …“;
- per Direkteingabe, etwa „12:00“ oder „30 %“.

Platzierte Punkte lassen sich so bearbeiten:
- verschieben per Ziehen, per ←/→ (10 s, mit Umschalt 1 Min.) oder per Eingabe;
- auswählen; der vollständige Text, die Position, die Kategorie und die Modellfunktion erscheinen dann unter der Grafik;
- mit „Im Ideenpool bearbeiten“ springt man zum Eintrag in der Liste.

Weitere Regeln:
- „Zuordnung entfernen“ nimmt nur den Zeitpunkt weg. Den Gedanken löscht nur das Löschen in der Liste.
- Die Beschriftung eines Punkts ist die gekürzte erste Textzeile. Es gibt kein Kurztitelfeld und keine erfundene Zusammenfassung.
- Liegen Punkte nah beieinander, verteilen sie sich auf bis zu drei Reihen. Was dann noch keinen Platz hat, bleibt über „+n“ erreichbar.
- Es gibt keine Kartenwand und keine Pfeile.
- Es wird keine Skriptszene erzeugt.
- Zeitreihenfolge und Listenreihenfolge bleiben unabhängig voneinander.

### Minuten statt Seiten
- **Planungszielzeit:** frei wählbar, zum Beispiel 45 oder 60 Minuten. Ohne Zielzeit plant man relativ zwischen Anfang und Ende.
- **Gespeicherte Position:** ein Anteil der Planungszeitbasis. Das hat drei Folgen:
  - Eine geänderte Skriptschätzung verschiebt bei gleicher Zielzeit keinen Punkt.
  - Eine bewusst geänderte Zielzeit überträgt die Anordnung proportional, und eine Meldung sagt das.
  - Der Wechsel zwischen relativer Planung und Minutenplanung verliert keine Daten.
- Eine Position bedeutet nur „ungefähr hier“, keine Dauer.
- Liegt das Material über der Zielzeit, bleibt es vollständig sichtbar, und die Zielzeit bleibt als Marke stehen.
- Die automatische Laufzeitschätzung bleibt davon getrennt.

### Erzählmodelle
- Neue freiwillige Zeitbasis „Planungszielzeit“ für die vorhandenen Modelle. Die bisherigen Optionen bleiben.
- Der Hinweistext nennt die Modellanker ausdrücklich Orientierung, keine nachgewiesenen Grenzen, an denen Zuhörer abschalten.
- Ein Gedanke kann einer Modellfunktion zugeordnet werden, etwa „Catalyst“, muss aber nicht. Die Erklärung kommt aus den vorhandenen Modelldaten.
- Eine Zeitposition allein bestätigt keine Funktion.
- Ein Modellwechsel behält alle Gedanken, Platzierungen und Zuordnungen. Eine Zuordnung aus einem anderen Modell wird als solche angezeigt und nicht gleichgesetzt.

### Im Skripteditor
- Rechts bleibt „Szenen | Ideenpool“ unverändert.
- Platzierte Gedanken tragen einen dezenten Hinweis wie „geplant bei ca. 9:00 Min.“ als eigene kleine Zeile.
- „In Planung zeigen“ öffnet die große Zeitleiste mit dem gewählten Gedanken.
- Es gibt keine zweite kleine Grafik in der Seitenleiste und keine Pflicht, Gedanken einer Szene zuzuordnen.

### Kategorien
- Handlung, Klang/Musik, Dialog, Notiz/Frage, jeweils freiwillig über eine kleine Auswahl.
- Vorgeschlagen wird nur bei eindeutigen ausdrücklichen Präfixen wie „Musik:“, „Atmo:“, „SFX:“, „Dialog:“, „Frage:“ oder „offen:“. Der Text wird dabei nie umgeschrieben.
- Ein Vorschlag lässt sich mit „Keine“ verwerfen.

## Speicherung, Identität, Rückgängig
- **Wo gespeichert wird:** Position (`plan.at`), Kategorie (`category`) und Modellfunktion (`modelRole`) hängen am jeweiligen Ideeneintrag. Die Zielzeit steht in `project.forgePlan`. Damit nutzen sie dieselben Datei-, Drive-, Offline-, Wiederherstellungs- und Konfliktwege wie der Ideenpool.
- **Ältere Projekte:** öffnen unverändert.
- **Unbekannte Felder:** bleiben erhalten.
- **Kopieren, Ausschneiden, Teilen, Löschen:**
  - Ausschneiden und Einfügen behält Kennung und Position.
  - Eine Kopie erhält eine neue Kennung mit denselben Angaben.
  - Ein Teilrest wird ein neuer, nicht platzierter Gedanke.
  - Entf in einem geleerten Gedanken entfernt ihn, statt den nächsten Text samt alter Position hineinzuziehen.
  - Da die Angaben am Eintrag selbst hängen, kann es keine verwaisten Verweise geben.
- **Rückgängig:** Alle Planungsänderungen laufen im Rückgängig-Verlauf des Ideenpools, auch vom Zeitleistenfeld oder einem Punkt aus. Skripttext und Skript-Rückgängig bleiben unberührt.
- **Ausgaben:** PDF, Fountain und Produktionsausgaben enthalten keine Planungsdaten (geprüft).

## Prüfungen
- **Neue Prüfung `forge-planning.spec.ts`** mit synthetischen Daten. Sie deckt ab:
  - leeres Projekt mit unterschiedlichen Gedanken, Schreiben ohne Planung;
  - Platzieren, Ziehen, Tastatur, Direkteingabe und Zuordnung entfernen;
  - Zielzeit 45 und 60 Minuten, relative Planung, wachsendes Skript, Rückgängig der Zielzeit;
  - Modellwechsel;
  - 50 längere Gedanken mit nahen Punkten und „+n“, schmales Fenster ohne Überlauf, keine inneren Scrollkästen;
  - kompakte Zeitleiste aus- und einblenden beim Weiterschreiben, neuer Gedanke neben dem Skript, „In Planung zeigen“;
  - Material über der Zielzeit;
  - Teilen und Löschen, regulärer Neustart, erneutes Öffnen einer gespeicherten Kopie, Ausgaben ohne Planungsdaten.
- **Wo sie läuft:** in Chromium und WebKit, im gebauten Offline-Paket ohne Netz und in der echten Windows-Anwendung. In den bestehenden Story-Forge-Schritten des Veröffentlichungslaufs ist sie aufgenommen.
- **Bestandsprüfungen:** Angepasst ist nur, was die beauftragte Struktur ändert. Die Überschrift „Ideenpool“ steht jetzt im gemeinsamen Kopf, und die Hilfe hat einen Abschnitt mehr. Keine Grenze wurde gelockert, kein allgemeiner Test abgeschaltet. Schärfe-, PDF-, Speicher- und Leistungsprüfungen laufen unverändert im Veröffentlichungslauf.
- **Echte Aufnahmen:** aus Browser und Windows-Anwendung, selbst angesehen.
- **Nicht durchgeführt:** Prüfungen mit einem echten Google-Konto oder auf echten Geräten. Drive ist wie bisher nur mit dem synthetischen Vertrag geprüft.

## Verbleibende Grenzen
- **Ziehen über die Bildschirmhöhe:** Ist die Liste sehr lang, liegt die Grafik in der Zeitleistenansicht weiter oben. Dafür gibt es die Tastaturaktion und die Direkteingabe; beim Ziehen scrollt die Liste mit.
- **Mehr als drei Reihen:** Bei sehr vielen Punkten an derselben Stelle zeigt die Grafik höchstens drei Reihen, der Rest liegt hinter „+n“.
- **Relative Planung mit Skript:** Ohne Zielzeit, aber mit vorhandenem Skript, gibt die Detailansicht zusätzlich „nach aktueller Skriptschätzung ca. … Min.“ an. Diese Minutenangabe wandert mit dem Skript; gespeichert ist nur der Anteil.
- **Kategorie-Vorschläge:** nur bei ausdrücklichen Präfixen. Eine Bedeutungserkennung gibt es nicht.
- Eine erfolgreiche CI ersetzt keine gestalterische Freigabe durch den Hauptanwender.
