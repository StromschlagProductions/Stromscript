# Verträge für Desktop und separate Web Edition

Diese Spezifikation betrifft ausschließlich dieses Repository. Die parallele Web-Implementierung wurde nicht verändert.

- **Semantik und Datei.** Version 1 bleibt maßgeblich. Die numerischen IDs 0–9 behalten ihre Bedeutung. 8 und 9 bleiben lesbar, sind aber aus der normalen Auswahlliste entfernt. UTF-8, UUIDs und Textläufe sind gemäß FILE_FORMAT.md zu übernehmen.
- **Darstellung.** Großschreibung von Rolle und Szene ist reine Anzeige. Ursprüngliche Schreibweise und Textattribute bleiben erhalten. Layoutdaten sind von Textdaten unabhängig. Der Desktop speichert Profile lokal, derzeit nicht im Dokument.
- **Profile.** Profile::json enthält name, top, bottom, left, right, role, dialogLeft, dialogRight, directionLeft, directionRight in Millimetern sowie compact, cast, takesLeft und heading. heading ist ein lokaler Schriftfamilienname. Physische Basis 210 × 297 mm, 96 logische Pixel/Zoll, Courier Prime 16 logische Pixel.
- **Abstände.** spacebefore wird vorläufig als Vielfaches einer 16-Pixel-Grundzeile mit Faktor 1,15 interpretiert. Ein Original-PDF zum empirischen Vergleich liegt nicht vor. Die angegebene Interpretation ist noch kein bestätigter Fade-In-Gleichstand.
- **Nummern.** Szenen laufen ab 1. Takes folgen dokumentweit ab 1 gemäß LIVE_TIMELINE.md. Nummern bleiben Ableitungen. Fixierte Produktionsnummern sind ein späterer eigener Zustand, keine Nummern im Dialogtext.
- **Besetzung.** Je Szene die unterschiedlichen bestätigten Take-Rollen in Reihenfolge ihres ersten Auftretens. Erwähnungen außerhalb von Takes zählen nicht.
- **Rollenidentität.** Namen vereinheitlichen Zwischenräume, NFC und vollständige Unicode-Groß-/Kleinschreibungsfaltung. Die Rollen-UUID wird weiterverwendet. Eine Sprecherzuordnung referenziert diese UUID. Sprecher sind frei benannte optionale Zuordnungen, mehrere Rollen dürfen denselben Sprecher haben.
- **Tastatur.** Die Tabelle in EDITOR_BEHAVIOR.md ist verbindlich. Web muss native Browser-Konflikte eigens lösen. Vorschläge bleiben außerhalb des maßgeblichen Textes bis zur Übernahme.
- **Zeit.** LIVE_TIMELINE.md definiert Merkmale, Reihenfolge, Konstanten, Rundung und einen Referenzvektor. Gleicher Text und Modellstand müssen gleiche Sekunden liefern. Browser und Desktop müssen dieselben Unicode-Regeln verwenden.

PDF und Bildschirm teilen Absatzformatierung und Paginierung. Ein PDF-Rollenbericht macht die Dialoge ausgewählter Rollen fett und kann dadurch einzelne Umbrüche verändern. Ein solcher Bericht ist kein Layoutvergleich des normalen Gesamtskripts.
