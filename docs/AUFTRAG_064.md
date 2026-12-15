# 0.6.4 DEV · begrenzte Bedienkorrektur

Grundlage: veröffentlichte 0.6.3 `0b707ca`, aktuelles main `7ef3a75`. Eigener Branch `fix/064-controls`. Fountain-PR #2 und GEORGE/STEVEN bleiben getrennt. Keine Änderungen an Drive-Protokoll, Zuordnung, Kollisionserkennung oder Projektformat. Keine vorzeitigen öffentlichen Zwischenstände.

- Ein nicht editierbares Skriptzoom-Dropdown: 50/75/100/125/150/200 %, Standard150. Geräteeinstellung; getrennt von UI-Skalierung und Dokumentgeometrie. Alte Werte werden auf die nächste Stufe abgebildet; bei gleichem Abstand die größere (110→100,137→125,175→200). Vorhandene passende Werte bleiben erhalten. Strg+Mausrad und native Zoom-Tastenkürzel wechseln zwischen angebotenen Stufen. Kein zusätzliches Prozentfeld, keine Plus-/Minus-Schaltflächen. Titelblattzoom und Oberflächenskalierung bleiben unabhängig.
- Weniger vertikaler Abstand in Menü, Werkzeugleiste und Dokumentreitern bei unveränderten Schriftgrößen. Rechtsbündiges Branding und Überlaufzugriff bleiben erhalten.
- Nur der aktuelle Menüpfad bleibt offen. Hover/Fokus auf andere Einträge schließt alte Untermenüs. Pfeile, Home/End, Escape in zwei Stufen, Außenklick, Befehle und Abbruch der Dateiauswahl prüfen. Top-Layer-Darstellung und Bildschirmrandbegrenzung erhalten.
- Gemeinsame Szenenzeiten TAG/NACHT/MORGEN/MITTAG/NACHMITTAG/ABEND/SPÄTER/KURZ DARAUF/GLEICHZEITIG/KONTINUIERLICH. Übernommene Zeitvorschläge erzeugen genau ` - `; freie Zeitangaben und unveränderte vorhandene Überschriften bleiben möglich. Fensterbreite nach längstem Eintrag, begrenzt durch Bildschirm.

Abschluss: gemeinsame PR-Prüfungen mit unveränderten Performancebudgets; lange Skripte bei125/150/200, alle Zoomstufen, Maus-/Tastaturmenüs, Speicherung/Wiederöffnung/Undo, identische Vorher-/Nachher-Bilder und tatsächliche Windows-Aufnahmen. Keine alten Messergebnisse als Nachweis des finalen Builds. Private Google- und persönliche Schreibabnahme bleiben gesondert.

Windows-Sichtkontrolle vor Deployment: der ausdrücklich manuelle Parameter `visual_review` im vorhandenen Windows-Workflow erfordert `qa_only`. Er legt ausschließlich synthetische Bilder/PDFs/Messungen in einem unveröffentlichten GitHub-Entwurf ab, ohne EXE/ZIP oder Deployment. Regulärer PR-Betrieb bleibt ohne Secrets/Schreibrechte. Die endgültige paketierte EXE wird im regulären Release erneut aufgenommen.

Die tatsächliche Windows-Sichtprüfung deckte einen weiteren Höhenverursacher auf: Qt berücksichtigt den zweizeiligen Speicherstatus als Eck-Widget der Menüleiste auch bei ausgeblendetem Status. Die kompakte Ersatzanzeige bleibt daher einzeilig, vollständige Details im Tooltip; Fehleranzeige und Sichtbarkeitsregeln bleiben erhalten. Qt prüft die tatsächliche Menü-/Schrifthöhe bei UI100/150/200, damit dieser Leerraum nicht zurückkehrt.

CI-Einrichtung: Ein Azure-Ubuntu-Paketspiegel lieferte die rund221MB Systemabhängigkeiten nur mit etwa80kB/s. Die beiden vollständigen Browserläufe verwenden daher den offiziellen Ubuntu-Spiegel mit unveränderter Paketprüfung. Kein Browser, Test oder Grenzwert entfällt.
