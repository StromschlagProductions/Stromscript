# Reinweißes STROMSCRIPT-Produktlogo – gemeinsamer Folgebuild

Grundlage: vollständig veröffentlichte Audit33-Reparatur b0d322cc, Integrationskopf e4a2f28. Eng begrenzter Folgebranch `feature/white-logo-audit33`; kein Rollback von K1–K4, K2/K3 oder B25, kein Merge nach main/PR #33.

Originalpaket aus main 02885993 vollständig eingelesen, ZIP-SHA256 `7f35cf803eead003644b7c46ea45cb936d95542ab027ddc5f6aa1034951502e9` geprüft. Doppelring-Emblem und vereinfachte App-Symbole bytegleich entnommen; historische Dateien bleiben erhalten. PNGs nicht neu gezeichnet oder bearbeitet.

- Markenkopf: echtes transparentes weißes Emblem, passende 256/512-px-Quellen; bisherige Selawik-Markenschrift mit STROMSCRIPT erhalten, nun reinweiß. Keine Änderung der Größe/Bewegung des Kopfbereichs oder der Navigation.
- Geschlossen: gesamte Navigation/Markenkopf verschwinden wie zuvor, kein Ersatzbranding oder neue Restspalte.
- Windows: neue originale ICO/PNG-Dateien in regulärer Tauri-Konfiguration; echte EXE-/Fenstericonprüfung und normale OS-Bedienung vor Freigabe.
- Browser: eigenes neues Verzeichnis für frische Icon-URLs; Favicon, Apple- und Manifestgrößen konsistent. Die HTML-Quellpfade werden von Vite genau einmal mit `/Stromscript/` präfixiert. Ein erster echter Browserlauf erkannte einen doppelten Basispfad; vor Build korrigiert, nun tatsächliche Linkadresse und Original-Favicon-SHA256 geprüft.
- Skript, Courier Prime 12 pt, Papier, PDF, Rollen-/Dokumentidentität, Speicher-/Drivefunktionen und native Glättung unangetastet. Keine Markenbilder im Dokument/PDF.

Gezielt vorhandene Prüfwege: kontinuierliche Bewegung bei 125/150 %, Menüzugang bei schmalem Fenster, Status-/Grünunterscheidung, echter App-Screenshot: sechs Fälle bestanden. Neuer Iconvertrag anschließend bestanden: Original-Favicon-Hash, erreichbare Größen, Transparenz und ausschließlich weiße sichtbare Pixel bei hellem/dunklem Browserschema. Produktionsbuild mit TypeScript erfolgreich. Tatsächlicher gemeinsamer Windows-/Webstand und Auslieferlinks werden nach Qualifikation ergänzt.

Echte frühe Webaufnahme mit synthetischem Studio-Skript liegt vor; Windows-Aufnahmen offen bis zum tatsächlichen Paketstart. Keine Designattrappe.

Erster Kandidat d97f9878: tatsächliche EXE-Ressource byte-/pixelgleich zum Original-ICO, aber kein Icon am laufenden Fenster. Normaler OS-Prüfer stoppt deshalb vor Freigabe. Gezielte Korrektur: Original-PNG-Pixel verlustfrei als 256×256 RGBA eingebettet und dem vorhandenen Windows-Hauptfenster in setup explizit zugewiesen. Keine neue Bibliothek, Bildneuzeichnung oder neue Berechtigung. Der bisherige Kandidat wird nicht veröffentlicht. Der ausschließlich eigene, bereits aufgrund dieses bestätigten Fehlers blockierte Auslieferlauf 50268658733 wird beendet; keine fremden Messungen abgebrochen.
