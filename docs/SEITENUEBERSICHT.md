# Seitenübersicht und Produktionsnavigation · I27 / I19 / I26

Das Vierseiten-Raster neben Skriptzoom und Fokusmodus schaltet die Seitenübersicht an/aus. Klein (174 px) und Groß (270 px) zeigen vollständige A4-Seiten, darunter die unveränderte Skriptseitennummer; ein vorhandenes Titelblatt bleibt unnummeriert. Die Spaltenzahl folgt der verfügbaren Breite, das Raster nutzt den einzigen mittleren Scrollbereich.

Im rechten Rollenreiter lassen sich mehrere Rollen und Atmo/SFX/Musik zugleich ankreuzen. Verwendet werden die vorhandenen Rollen-/Elementfarben, aufgehellt als durchscheinender Textmarker. Die Seite bleibt vollständig, auch bei vorherigem Solo/Mute. Schreibansicht, Skriptzoom, Filter und Undo bleiben erhalten. Auswahl und Größe werden nur je geöffneter Dokumentinstanz gehalten. Sie gehören zu keiner Datei oder Ausgabe. Sprecher-PDFs verwenden weiterhin das bestehende gelbe Highlight.

Seitenklicks verwenden Block-ID und Textoffset. Falls Solo/Mute das Ziel versteckt, führt der Sprung zur nächsten sichtbaren Stelle nach (sonst vor) diesem Block; der Hinweis benennt die Filterwirkung. Erneuter Werkzeugklick kehrt ohne Sprung zur vorherigen Schreibstelle zurück. Veraltete Workerantworten werden nach Ansichts-/Dokumentwechsel verworfen.

Links gibt es genau Skript, Story Forge, Rollen & Besetzung, Castingtexte und Unterlagen & Berichte. Rollen & Besetzung bietet die Reiter Rollen, Casting & Besetzung sowie Aufnahmestand. Rechter Rollenfuß und Werkzeuge öffnen dieselbe bestehende Verwaltung im Hauptbereich. Unterlagen & Berichte öffnet ebenfalls denselben Hauptbereich; die erste Berichtsart ist Szenen, danach gilt die zuletzt gewählte Art innerhalb des Dokuments.

## Technischer Vertrag

`output.ts` erzeugt weiterhin die unveränderte vollständige PDF-Ausgabe mit Originalschriften und Profilgeometrie. Nur ein zusätzlicher optionaler Metadatenplan liefert Farbflächen und Blockanker. PDF.js (Apache-2.0, lokal gebündelt) rastert das tatsächliche PDF; die Farbflächen liegen getrennt darüber und gehen nie ins PDF. Der eigene abbrechbare Ausgabeworker blockiert keine expliziten Exportaufträge. Seiten werden nahe dem sichtbaren Bereich nacheinander gerastert; beim Verlassen werden Worker/PDF/Canvases freigegeben. Kein Serverdienst oder Übertragen von Skripten.

## Prüf- und Liefernachweis

Lokale gezielte Prüfung in Chromium: 33 Fälle im ersten Regressionslauf bestanden. Vier konkrete Vorläufe wurden getrennt erhalten und korrigiert (Dokumentformular beim Wechsel, veraltete Tabnamen in zwei Tests, Aufnahmezeit des neuen Verwaltungstests); anschließend acht passende Gegenproben bestanden. Die echten Aufnahmen deckten zusätzlich die leere Scrollreserve auf; sie ist in der Übersicht ausgeblendet und durch Sichtbarkeits-/Viewportassertionen abgesichert.

Auf dem integrierten I02-Stand: 25 Fälle bestanden (Übersicht, Wörterbuch-/Drive-Protokoll, Rechtschreibabläufe und Werkstattnavigation), eine unverändert bedingte frühe Aufnahme ausgelassen. Drei Folgeprüfungen für beide Profile bei 125/150 %, 1024/768/420 px und die Rollenhilfe bestanden. Nach gemeinsamer Ausgabesnapshot-Erfassung bestanden acht Übersicht-/Ausgabe-Worker-Fälle und der erneute kalte Offline-Neustart. 17 bestehende Konfigurations-/Budget-/Service-Worker-Kernprüfungen sowie die Web-only-Workflowprüfung bestanden. Build und vollständiger Paketintegritätsaudit erfolgreich. Keine Prüfgrenze geändert. Lokale WebKit-Installation ist durch die Cloud-Domainfreigabe begrenzt; beide Engines werden im bestehenden CI-/Veröffentlichungsablauf geprüft.

Die Übersicht überträgt wie explizite PDFs nur benötigte Ausgabedaten in ihren Worker. Aufbewahrte Importquellen und private Verwaltungsdatensätze werden nicht kopiert. Die Rasterseiten passen sich bei weniger als der bevorzugten Breite in den verfügbaren Bereich ein; es gibt weiterhin nur Klein/Groß, keinen zusätzlichen Zoom.

Echte synthetische Gesamtaufnahmen liegen im CI-Artefakt und in der aktiven Cloud-Arbeitskopie unter `/workspace/overview-evidence/`. Geprüft: beide Profile/Größen bei 125/150 %, mehrere Rollen plus SFX, bereinigte Navigation und gemeinsame Verwaltung. Öffentliche Aufnahmen/Programmidentität werden nach Abschluss des Releases ergänzt.

Ausgangsprodukt `ca9ce758d808c471411c4353a34fb920de811d0f`, eigene Arbeitskopie/Branch `feature/web-page-overview-navigation`. I02 aus PR #49 ist über `7b2781f61a489164976dea8f18dee1ecb37c5ca9` vollständig übernommen; dessen laufende Veröffentlichung `50614654551` bleibt unberührt. Eigener Review: [PR #50](https://github.com/StromschlagProductions/Stromscript/pull/50). Die fertige Änderung wird vor Veröffentlichung mit dem dann aktuellen Produktstand zusammengeführt. Diese Dokumentation ist noch kein Veröffentlichungsnachweis.
