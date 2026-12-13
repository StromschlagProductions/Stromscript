# Verträge für Desktop und separate Web Edition

Die ursprüngliche 0.2-Spezifikation ist unten dokumentiert. Die Ergänzung 0.3 am Ende aktualisiert die gemeinsame Entwicklung und die geänderten Regeln.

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

## Gemeinsame Entwicklung ab 0.3

Die organisatorische Trennung endet. shared/studio.json ist für beide Implementierungen verbindlich. Die früheren Formulierungen über eine getrennte Webentwicklung sind historisch. Die numerischen Element-IDs und das Dateiformat bleiben unverändert.

Der Rollenvergleich verwendet NFC, vereinheitlichte Zwischenräume und einfache Unicode-Fallfaltung. Die geprüfte deutsche Referenz „ Straße “ wird straße. Darstellung und Identität sind getrennt. Bestehende UUID-Aliasse aus der bisherigen Web-Version bleiben erhalten, ebenso getrennte ß-/ss-Rollen aus Desktop-Dateien. Ursprüngliche Texte und Rollen-UUIDs bleiben erhalten. Seltene Unicode-Fälle außerhalb der deutschen Referenzen benötigen weiterhin gemeinsame Tests.

takePosition ersetzt die bisherige boolesche Positionswahl mit left, right, both oder hidden. CALVARIA und Hybrid verwenden both, KADAITCHA left. Alte benannte Standardprofile werden entsprechend aktualisiert. Die bisherige takesLeft-Eigenschaft bleibt als lesbare Altinformation erhalten.

Die Besetzung ist rechtsbündig, großgeschrieben und in Courier Prime 12 pt. Umbrüche werden mit den jeweiligen Textmetriken berechnet. Beide Ausgaben reservieren Platz für jede Besetzungszeile. Qt und Browser sind verschiedene Textengines. Ein gemeinsames Profil verspricht keine identischen Umbrüche für jedes Dokument.

Die erste Absatzabstandsvorgabe wird am Dokumentbeginn nicht zusätzlich zum oberen Rand angewendet. KADAITCHA beginnt neue Szenen ab der zweiten Szene auf einer neuen Seite in den paginierten Ausgaben beider Implementierungen. Die fortlaufende Web-Schreibfläche zeigt diese Seitenwechsel in der separaten Seitenansicht.
