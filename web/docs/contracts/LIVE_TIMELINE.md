# Live Timeline 0.2 · Modellvertrag 1

Das vollständig lokale Modell liefert eine reproduzierbare, vorläufige Schätzung. Es ist nicht empirisch kalibriert. Die im Auftrag genannten ACTORIST-Beispiele validieren diese Implementierung nicht. Inszenierungsstil, Spielpausen, Tempo und Schnitt können die tatsächliche Dauer stark verändern.

## Untersuchung und Entscheidung

| Modellklasse | Automatische Merkmale | Beurteilung ohne Referenzkorpus |
|---|---|---|
| Wortbaseline | Wörter | Transparent und robust, Pausen fehlen |
| Silbenmodell | deutsche Silben | Zusammensetzungen und Aussprache benötigen belastbare Regeln, keine belegte Verbesserung |
| Wortmodell mit Pausen | Wörter, Satzzeichen, Rollen- und Szenenwechsel | Gewählte erste Stufe, wenige erklärbare Parameter |
| Mehrvariablenmodell | Zeichen, Satzanzahl und -länge, Takes, Regie, Handlung, Geräusch, Atmo und Musik | Korrelierte Merkmale und unbekannte Parallelität, ohne Daten leicht überangepasst |
| Individuelles Modell | gleiche Merkmale plus Referenzzeiten | Spätere Kalibrierung, noch keine belastbaren Koeffizienten |

Zeichen und Silben hängen stark von den Wörtern ab. Satzlängen erfasst die Baseline indirekt. Sprecher-Regie und Handlung sind keine gesprochenen Texte. Ohne Kenntnis der Produktion lässt sich ihre Dauer nicht zuverlässig bestimmen. Musik, Geräusche und Atmo können vollständig unter Sprache liegen. Ihr Zeitbeitrag ist vorläufig null. Auch explizite Zeitangaben in Regie werden noch nicht ausgewertet.

## Exakte Berechnung

Alle Zwischenergebnisse sind IEEE-754 binary64 Sekunden. Keine Rundung vor der Anzeige.

1. Ein Wort ist eine maximale Folge von Unicode-Buchstaben oder Unicode-Ziffern. Trenner entsprechen dem regulären Ausdruck `[^\p{L}\p{N}]+`. Bindestrichkomposita ergeben mehrere Wörter. Leere Teilstücke zählen nicht.
2. Sprechzeit eines Dialogabsatzes = Wörter × 60 / 150 + 0,35 × Anzahl maximaler Folgen aus `[.!?…]+` + 0,15 × Anzahl einzelner Zeichen aus `[,;:]`.
3. Ein Take entsteht aus einer nicht leeren Rolle, wenn vor der nächsten Rolle oder Szenenüberschrift mindestens ein nicht leerer Dialog steht. Alle diese Dialogabsätze gehören zum Take. Dazwischenliegende Effekte oder Handlungen beenden den Take nicht.
4. Nur Dialoge eines solchen Takes tragen zur Sprechzeit bei. Rollen, Regie, Handlung und Effekte tragen keine Wörter bei.
5. Bei einer anderen bestätigten Rolle in derselben Szene entstehen 0,4 Sekunden Wechselzeit. Eine neue Szene setzt den bisherigen Gesprächspartner zurück.
6. Jede Szenenüberschrift nach der ersten trägt 1,5 Sekunden bei. Erste Szene und Text vor der ersten Szene erhalten keinen Szenenwechselzuschlag.
7. Gesamtzeit ist Sprechzeit plus Wechselzeiten. Die Szenendauer ist die Differenz der kumulierten Startzeiten zweier Szenen. Der Szenenwechselzuschlag gehört zur beginnenden Szene.
8. Die Cursorzeit ist die Summe vorangegangener Absätze plus die Sprechzeit des Textpräfixes im aktuellen Dialogabsatz. Der Wert wird auf dessen volle Dauer begrenzt. In anderen Absätzen gilt die Startzeit des Absatzes.
9. Anzeige in Minuten und Sekunden mit `floor(seconds + 0.5)`. Minuten können größer als 59 sein. Zielprogress = 100 × Gesamtsekunden / Zielsekunden, nur bei positivem Ziel.

Technischer Referenzvektor aus dem automatischen Test production

- Szene, Handlung, MARA, Sprecher-Regie, „Eins zwei drei.“, weiterer Dialog „Vier fünf“, JONAS, „Sechs sieben.“, zweite Szene, MARA, „Acht.“, leere Rolle.
- 3 Takes, 8 Wörter, 3 Satzendfolgen.
- Sprechzeit 4,25 Sekunden. Wechsel 0,4 Sekunden. Szenenwechsel 1,5 Sekunden.
- Gesamtzeit 6,15 Sekunden. Zusätzliche parallele Atmo verändert den Wert nicht.
- Wechsel von CALVARIA zu KADAITCHA oder Hybrid verändert keinen Zeitwert.

## Kalibrierungsverfahren vorbereiten

Referenzen ausschließlich lokal in private/ halten. Pro Produktion Skriptversion, Modellversion, Stil, tatsächliche Gesamtdauer, Szenenstartzeiten und gegebenenfalls Schnittfassung erfassen. Daten nach vollständigen Produktionen in Kalibrierung und unabhängige Prüfung trennen. Keine Szenen desselben Stücks zufällig auf beide Mengen verteilen.

Zuerst nur Sprechtempo und einen globalen Faktor fitten. Weitere Parameter nur übernehmen, wenn sie den Fehler bei unbekannten Produktionen verbessern. Absolute Abweichung in Sekunden und relative Abweichung in Prozent ausweisen. Zusätzlich kumulierte Fehler an Szenenanfängen und an mehreren Zwischenpositionen prüfen. Unsicherheit und systematische Unter- oder Überschätzung je Inszenierungsstil dokumentieren.

Eine Benutzeroberfläche zum Kalibrieren und belastbare Fehlerintervalle stehen aus. Das Forschungsziel eines niedrigen einstelligen Prozentfehlers ist kein Produktversprechen.
