# Aktuelle Plattformvorgabe – 20.12.2026

**Ausschließlich Web/PWA weiterentwickeln und veröffentlichen. Windows/Qt/Tauri sind eingefroren.** [Verbindliche Regeln und Archivstand](WEB_ONLY.md). Ältere Desktop-, gemeinsame Liefer- und Windows-Abnahmeanweisungen im folgenden historischen Text sind damit überholt. Die abgestimmte Spielzeitberechnung bleibt unverändert; Ollama ist pausiert.

---

# Abnahme 0.1 DEV

| Bereich | Prüfkriterium | Nachweis |
|---|---|---|
| Start | ZIP auf Windows x64 entpacken und ohne installierte Qt-Umgebung starten | CI-Starttest und manueller Test auf sauberem System |
| Schreiben | Ohne Rollenanlage mit Enter und Tab von der ersten Szene zum Wechsel zweier Figuren gelangen | flow, keyboard |
| Vorschläge | Präfixe, Szenenkontext, Tastaturauswahl und freies Überschreiben erhalten | flow, keyboard |
| Text | Auswahl, Einfügen, Undo, Redo, Zeilenwechsel und Unicode erhalten | editing, structuredPaste, persistence |
| Dokument | Version prüfen, sicher speichern, Fehler vor Dokumentwechsel erkennen, lokale Kopie wieder einlesen | persistence, navigation |
| Ansicht | Eingebettete Courier Prime, ruhige A4-Seite, Szenensprünge und Fokus ohne Cursorverlust | navigation, screenshots |
| Umfang | Mindestens 150 Seiten öffnen, scrollen und bearbeiten | longScript |
| Bereitstellung | DEV-Prerelease, ZIP, Prüfsumme und erneuter Download | Windows-Workflow |

Die Auslieferung ist eine Entwicklungsversion. Manuelle Grenzen stehen im [Bericht](ERGEBNIS.md). Die spätere Produktvision ist im [Masterplan](MASTERPLAN.md) festgehalten.

## Abnahme 0.3 · gemeinsames Produkt

- Desktop und Web werden von main mit gemeinsamer Dokumentation, Roadmap, Anforderungen, Designreferenz, Verträgen und Testdaten entwickelt.
- STUDIO GREY priorisiert Schreibgefühl und Lesbarkeit. Neue große Module bleiben eingefroren.
- Standard 150 %, weiße Seiten, Courier Prime, einheitliche Symbole und kleines Originalbranding.
- Rechte Navigation ist schmal, ausblendbar und breitenverstellbar.
- CALVARIA-Takes links und rechts, KADAITCHA links, eigene Positionswahl einschließlich ausgeblendet.
- Besetzung ist optional, rechtsbündig, groß, 12 pt und mehrzeilig. Editor und jeweilige PDF-Ausgabe reservieren denselben Platz.
- Sieben reguläre Elemente gemäß EDITOR_BEHAVIOR.md. Alle alten Typen und Dokumentinhalte erhalten.
- Bestehende Funktionen, Speicherformat und Spielzeitvertrag bleiben testbar.
- Identisches synthetisches Skript in vergleichbaren Laufzeitaufnahmen beider Programme. Windows-Paket, Web-Deployment und Beispiel-PDF nur nach erfolgreicher Prüfung.
- Keine endgültige Designfreigabe. Mehrstündiger Schreibkomfort benötigt praktische Rückmeldung.
