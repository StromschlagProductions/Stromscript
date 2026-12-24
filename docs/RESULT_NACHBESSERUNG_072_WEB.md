# 0.7.2 DEV · Titelblätter, Ansicht, Lesbarkeit und Spaltentrenner – Lieferbericht

Auftrag: [AUFTRAG_20261224_CLAUDE_UI_IMPORT.md](AUFTRAG_20261224_CLAUDE_UI_IMPORT.md) · Kennungen B41, I13, I18, I19, I26, I29, I41, I45 · ausschließlich Web/PWA.

- Öffentliche App: <https://larseickstaedt.de/Stromscript/>
- Sichtbare Version: **0.7.2 DEV**
- Programmcommit: `e4c592054a2cb6ec9cfa172e56410a31b11ccf79` ([PR #72](https://github.com/StromschlagProductions/Stromscript/pull/72) und zwei anschließende Korrekturen an der neuen Prüfung)
- Veröffentlichungslauf: [51572801991](https://github.com/StromschlagProductions/Stromscript/actions/runs/51572801991), einschließlich öffentlicher Nachprüfung erfolgreich am 24.12.2026

## Geliefert

**B41 – Fade-In-Titelblätter.** Zwei Ursachen behoben: Der ZIP-Filter verwarf Bilder ohne Dateiendung, und der Parser übersprang leere Absätze und stapelte Ersatzrechtecke. Jetzt werden genau die vom Dokument genannten Einträge gelesen (unveränderte Größen-/Anzahlgrenzen, vollständige Datei und Dekodierbarkeit geprüft) und die Anordnung wird aus Seitenrändern, Zeilenraster, Leerabsätzen, Stilen, Einzügen, Ausrichtung und Absatzabständen berechnet. Keine titelbezogenen Sonderfälle. Vertrag: `FILE_FORMAT.md`, Abschnitt 0.7.2.

**I29/I13/I26 – Ansicht.** Endgültige Reihenfolge mit einem Trennstrich, Oberflächenskalierung 85–125 % direkt im Menü, Szenenbesetzung Links/Rechts/Ausgeblendet in einer Auswahl. Bohemian Typewriter liegt unter Datei → Google Drive und zeigt den geprüften lokalen Zustand, auch in „Dokumente und Einstellungen“. Früher gespeicherte andere Skalierungen bleiben wirksam und erscheinen als „… % (bisher)“.

**I41 – Idea Lab.** Notizinhalt Courier Prime 20 px, 400, `#000000` auf `#E9E6DE`.

**I18/I26/I41/I45 – Zusatztexte.** Die im Auftrag genannten Angaben stehen auf 14 px und brechen um, statt abgeschnitten zu werden. In Skriptnotizen 10,5 pt (14 px bei Skriptzoom 100 %), nur mit Skriptzoom.

**I45 – Story Forge.** Gemeinsame Höhe, Rundung (6 px), Innenabstände und Schriftgröße; alle drei Ansichtsschalter zeigen denselben Ein-/Aus-Zustand.

**I19/I41/I45 – Drei Trenner.** Hauptnavigation, Idea Lab und Modellstationen, unabhängig und je Gerät gemerkt. Maus, Touch/Stift, Tastatur, Abbruch und Standardbreite.

**Dabei behoben:** Verschob sich die Oberfläche unter dem ruhenden Mauszeiger, sprang ein offenes Menü zum Nachbarmenü. „+ Sammlung“ reagierte im ersten Moment vor dem Laden der Ablage nicht und ist nun bis dahin gesperrt.

## Aufnahmen (synthetische Inhalte)

![Titelblatt vorher/nachher](nachbesserung-072-evidence/01-titelblatt-synthetisch.png)
![Ansicht-Menü vorher/nachher](nachbesserung-072-evidence/02-ansicht-menue.png)
![Story Forge vorher/nachher](nachbesserung-072-evidence/03-story-forge.png)
![Idea Lab vorher/nachher](nachbesserung-072-evidence/04-idea-lab.png)
![Ideenpool und Statuszeilen vorher/nachher](nachbesserung-072-evidence/05-ideenpool-status.png)

Trenner: [Hauptnavigation](nachbesserung-072-evidence/06-hauptnavigation-breit.png) · [Idea Lab](nachbesserung-072-evidence/07-idea-lab-liste-breit.png) · [Modellstationen](nachbesserung-072-evidence/08-forge-stationen-breit.png)

## Prüfungen

- PR-Prüfung auf `54d7bba`: WebKit vollständig bestanden, in Chromium 632 bestanden und die neue Prüfung der Hauptnavigationsbreite fehlgeschlagen. Der erste [Veröffentlichungslauf 51555375997](https://github.com/StromschlagProductions/Stromscript/actions/runs/51555375997) scheiterte an derselben Prüfung (1.255 bestanden), nichts wurde bereitgestellt. Ursache: Die Hauptnavigation fährt beim Programmstart kurz herein, nachweislich schon in 0.7.1, und die Prüfung griff währenddessen neben den Trenner. Meine erste Korrektur achtete nur auf eine Klasse, die beim Start nicht gesetzt ist; jetzt wartet die Prüfung auf das tatsächliche Ende der Bewegung. Der Programmcode ist seit `54d7bba` unverändert.
- Neue Prüfungen in `web/tests/corrections072.spec.ts`: vollständiger ZIP-Import über die Dateiauswahl, Titelblatt im Editor und in der heruntergeladenen PDF, Menü, alle neun Skalierungen, Schriften, Trenner einschließlich Abbruch, Neustart und Ideen-Ziehen.
- Angepasste ältere Prüfungen: ersetzte Vorgaben (Menü, 18 → 20 px, 13 → 14 px). In `workflow042` bleiben die Grenzen 100/64 px für die Navigatorleiste bestehen; nur die jetzt vollständig gezeigte zweite Zeile des Speicherorts wird herausgerechnet.
- Veröffentlichungslauf, Build: 1.256 Browserfälle der Gesamtreihe in Chromium und WebKit bestanden (160 planmäßig übersprungen), dazu die gebauten Pakete, alle Zoomstufen, Schreiblatenz und das Bestandsupdate von `4d306bc` (0.7.1) auf `e4c5920` über einen wartenden Service Worker.
- Öffentliche Nachprüfung unter der oben genannten Adresse: ausgelieferter Stand `e4c5920`, Version 0.7.2. Die acht neuen Fälle bestanden dort in beiden Engines (30/30 einschließlich der 0.7.1-Fälle), ebenso Hilfe, Fenster, Export, installierte Chrome-PWA mit nativer Eingabe und Offline-Neustart.

Hilfe: Kapitel Ansicht, Ideen/Story Forge, Import/Export, Funktionen, Tastenkürzel, Idea Lab und Suchsynonyme aktualisiert.

## Private Referenzen und offene Grenzen

- **GARWINDEL:** Die private Fade-In-Datei wurde ausschließlich lokal importiert. Editor und PDF stimmen mit der Fade-In-Aufnahme überein: Grafik auf etwa einen Bildpunkt, Textzeilen rund 0,8 mm höher. Ob die Datei der am 24.12. verwendeten entspricht, ist nicht belegt.
- **KADAITCHA, Nachtrag 24.12.2026:** Die nachgereichte Originaldatei wurde privat geprüft. Titelgrafik praktisch deckungsgleich, Textzeilen höchstens rund 2 mm höher als in der Fade-In-Aufnahme. Der folgende Satz beschreibt den Stand davor.
- **KADAITCHA:** Die Originaldatei lag nicht vor. Eine nachgebaute synthetische Datei mit gleichem Aufbau trifft die gemessenen Positionen der Aufnahme auf rund 1,5 mm. Der echte Import ist nicht geprüft.
- Die Bildgröße (0,15 mm je Bildpunkt bei Skalierung 1) ist an GARWINDEL gemessen, nicht dokumentiert.
- Bereits importierte Projekte behalten ihr altes Titelblatt; dafür die Fade-In-Datei neu importieren.
- Nicht geprüft: echtes iPad, zweites persönliches Gerät, echtes Google-Konto. Gestalterische Abnahme offen.
