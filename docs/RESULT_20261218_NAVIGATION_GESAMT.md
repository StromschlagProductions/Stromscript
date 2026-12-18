# Gemeinsame Integration von PR #38

Basis: veröffentlichter Programmstand 64d7f8ba36de3fd6c852a083cf053870a6cfcbb9 und zugehöriger reiner Abschluss-/CI-Kopf 5098d7f144a9d1f70eb40eeef179acb21ee039ec. Vollständiges PR-Delta bis c648e882c76a806cf18af0938f48ff2ab7fa0996 auf eigenem Branch `integration/navigation-current` konfliktfrei zusammengeführt. Bs älterer Gesamtstand ist kein Ersatzprodukt.

## Erhaltener Umfang

Originales reinweißes Logo, bisherige Original-Markenschrift, originale Courier Prime 12 pt und K1/K4, sämtliche A/35-/B25-/Audit-Reparaturen, die neueren Speicher-/Fokuskorrekturen samt Busy-Zuständen, Story Room/Porträts/Modelle, Rollen-/Casting-/Datei-/Drive-/Exportfunktionen bleiben erhalten. Die betreffenden Quellen/Ressourcen sind gegenüber 64d7f8ba bytegleich; bei `main.ts`, `style.css` und `workshop.css` kommt nur das dokumentierte Navigationsdelta hinzu. Kein Merge nach main oder PR #33, kein Installer.

## Übernommene Navigation

B24: grüner rechter Klapppfeil, letzte bewusste offene Wunschbreite unabhängig von Animation/Fenster-Clamp. Gemeinsamer Zustand für Pfeil, Splitter, F6, Menü und Fokusmodus. Auswahl, Dokumentobjekt, Dirty-Stand und PDF-Inhalt bleiben bei Panelbedienung unverändert. Bildschirmgrößen und reduzierte Bewegung werden berücksichtigt; Fehler-/Konfliktstatus bleibt auch bei schmalen skalierten Köpfen erreichbar.

B23: explizite Szenen-ID im aktiven Dokument, vollständige Überschrift 8 ±1 CSS px unter der Schreibviewport-Oberkante. Vorhandener Zoomanker hält das Ziel durch späte Layout-/Fontantworten und wird durch neue echte Navigation gelöst. Scrollreserve liegt ausschließlich außerhalb von Papier, Dokumentmodell und Exportbaum. Weitere Details und frühere negative/positive Gegenproben: [Bs Übergabebericht](RESULT_20261218_B_NAVIGATION.md).

Bs erfolgreiche Einzelprüfungen einschließlich Abschlusslauf 50294605108 werden als Herkunftsnachweis erhalten, nicht als Leistungs-/Schärfenachweis des neuen gemeinsamen Pakets ausgegeben. Die vorhandene vollständige Schlussqualifikation wird am tatsächlich zusammengeführten Produkt erneut ausgeführt; ursprüngliche Schwellen bleiben unverändert. Die neuen Browserfälle laufen in der Gesamtmatrix und zusätzlich am echten gebauten Offlinepaket. Sämtliche sieben Navigationsfälle werden außerdem in der tatsächlich gebauten/gezippten/entpackten Windows-Anwendung geprüft, mit echten Fenstergrößen bei 125/150 %.

## Ergebnis und Lieferung

Gemeinsame Qualifikation steht noch aus. Programmkennung, echte Aufnahmen, Messergebnisse sowie überprüfte Web-/Windows-Zugänge werden erst nach tatsächlichem Abschluss ergänzt. V1–V4 und die dokumentierten Grenzen des Vorgängerberichts bleiben offen.
