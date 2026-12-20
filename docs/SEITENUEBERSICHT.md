# Seitenübersicht und Produktionsnavigation · I27 / I19 / I26

Das Vierseiten-Raster neben Skriptzoom und Fokusmodus schaltet die Seitenübersicht an/aus. Klein (174 px) und Groß (270 px) zeigen vollständige A4-Seiten, darunter die unveränderte Skriptseitennummer; ein vorhandenes Titelblatt bleibt unnummeriert. Die Spaltenzahl folgt der verfügbaren Breite, das Raster nutzt den einzigen mittleren Scrollbereich.

Im rechten Rollenreiter lassen sich mehrere Rollen und Atmo/SFX/Musik zugleich ankreuzen. Verwendet werden die vorhandenen Rollen-/Elementfarben, aufgehellt als durchscheinender Textmarker. Die Seite bleibt vollständig, auch bei vorherigem Solo/Mute. Schreibansicht, Skriptzoom, Filter und Undo bleiben erhalten. Auswahl und Größe werden nur je geöffneter Dokumentinstanz gehalten. Sie gehören zu keiner Datei oder Ausgabe. Sprecher-PDFs verwenden weiterhin das bestehende gelbe Highlight.

Seitenklicks verwenden Block-ID und Textoffset. Falls Solo/Mute das Ziel versteckt, führt der Sprung zur nächsten sichtbaren Stelle nach (sonst vor) diesem Block; der Hinweis benennt die Filterwirkung. Erneuter Werkzeugklick kehrt ohne Sprung zur vorherigen Schreibstelle zurück. Veraltete Workerantworten werden nach Ansichts-/Dokumentwechsel verworfen.

Links gibt es genau Skript, Story Forge, Rollen & Besetzung, Castingtexte und Unterlagen & Berichte. Rollen & Besetzung bietet die Reiter Rollen, Casting & Besetzung sowie Aufnahmestand. Rechter Rollenfuß und Werkzeuge öffnen dieselbe bestehende Verwaltung im Hauptbereich. Unterlagen & Berichte öffnet ebenfalls denselben Hauptbereich; die erste Berichtsart ist Szenen, danach gilt die zuletzt gewählte Art innerhalb des Dokuments.

## Technischer Vertrag

`output.ts` erzeugt weiterhin die unveränderte vollständige PDF-Ausgabe mit Originalschriften und Profilgeometrie. Nur ein zusätzlicher optionaler Metadatenplan liefert Farbflächen und Blockanker. PDF.js (Apache-2.0, lokal gebündelt) rastert das tatsächliche PDF; die Farbflächen liegen getrennt darüber und gehen nie ins PDF. Der eigene abbrechbare Ausgabeworker blockiert keine expliziten Exportaufträge. Seiten werden nahe dem sichtbaren Bereich nacheinander gerastert; beim Verlassen werden Worker/PDF/Canvases freigegeben. Kein Serverdienst oder Übertragen von Skripten.

## Prüf- und Liefernachweis

In Arbeit. Ausgangsprodukt `ca9ce758d808c471411c4353a34fb920de811d0f`, eigene Arbeitskopie/Branch `feature/web-page-overview-navigation`. Laufende PR-49-Veröffentlichung bleibt unberührt. Die fertige Änderung wird vor Veröffentlichung mit dem dann aktuellen Produktstand zusammengeführt. Diese Dokumentation ist noch kein Veröffentlichungsnachweis.
