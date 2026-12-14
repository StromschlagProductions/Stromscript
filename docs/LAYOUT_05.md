# Layoutprüfung 0.5

Gemeinsame Quelle: `shared/studio.json`. Native logische Einheit und CSS-Pixel verwenden 96 / 25,4 pro Millimeter. PDF verwendet 72 / 25,4 Punkte pro Millimeter; 12 pt Skriptschrift entsprechen 16 logischen Bildschirmpixeln vor Skriptzoom. A4 ist 210 × 297 mm. UI-Skalierung und Gerätepixelverhältnis verändern diese logischen Maße nicht.

| Maß in mm | CALVARIA Classic | KADAITCHA Compact |
|---|---:|---:|
| Oben | 24,8 | 24,8 |
| Unten | 22,6 | 22,5 |
| Links / rechts | 29,9 / 29,9 | 29,9 / 29,9 |
| Rollen-Einzug ab Textbereich | 63,5 | 0 |
| Dialog links / rechts | 33 / 25,4 | 20 / 0 |
| Spielanweisung links / rechts | 50 / 30 | 20 / 20 |

Die Einzüge sind zusätzliche Abstände innerhalb des Textbereichs, keine Abstände vom Papierrand. Eine individuelle Absatz-Zentrierung richtet innerhalb dieser Einzüge aus. KADAITCHA beginnt jede weitere Szene auf einer neuen Seite. Web-Pagination liest jetzt auch obere/untere Ränder und dieses Profilmerkmal aus derselben Quelle. Die 22 Pixel Zwischenraum sind 5,82 mm bei 100 % Skriptzoom und gehören nur zur Bildschirmansicht. Die native Ansicht reserviert sie zusätzlich im wiederholten unteren Bildschirmrand; der PDF-Aufbau verwendet unverändert A4 ohne diese Zusatzhöhe. Der Vergleichstest kontrolliert jede Absatzposition innerhalb ihrer A4-Seite, nicht nur die Gesamtseitenzahl.

Courier Prime wird in beiden Anwendungen mitgeliefert und in PDF eingebettet. Rollen bleiben bewusst fett, schwarz und großgeschrieben. Szenenbesetzung bleibt bewusst blau und rahmenlos. KADAITCHA verwendet standardmäßig Courier Prime 14 pt für Szenenüberschriften; eine vorhandene lokale Bohemian Typewriter bleibt freiwillig nutzbar.

Die bisherigen Profilwerte beruhen auf den dokumentierten Projektvorgaben. Ein abschließender exakter Vergleich gegen private Originalskripte, die proprietäre Originalschrift und originale Fade-In-PDFs ist hier nicht erfolgt. Synthetische Messungen prüfen die interne Umsetzung und erhaltene Druckgeometrie. Sie belegen keine vollständige metrische Gleichheit mit Fade In. Die früher ausdrücklich vorläufige Interpretation von `spacebefore` bleibt bis zu einer Original-PDF-Referenz als solche dokumentiert.
