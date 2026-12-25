# V1.2 · Dialogdoktor mit Sprachduktus, einheitliche Schrift in Fenstern – Lieferbericht

Kennungen B45, B46 und I49 · ausschließlich Web/PWA · auf Wunsch des Anwenders vom 25.12.2026 in einer gemeinsamen Fassung.

- Öffentliche App: <https://larseickstaedt.de/Stromscript/>
- Sichtbare Version: **V1.2**
- Programmcommit: `d81537fc9b7dbee910ee3b7a82766eb9365fdbe2` ([PR #76](https://github.com/StromschlagProductions/Stromscript/pull/76))
- Veröffentlichung einschließlich öffentlicher Nachprüfung: [Lauf 51809901285](https://github.com/StromschlagProductions/Stromscript/actions/runs/51809901285), erfolgreich am 25.12.2026 im zweiten Anlauf der Nachprüfung

## Geliefert

- **B46 Dialogdoktor:** grüner Knopf „✓ So lassen“ statt „Gewollt“ und „Gehört zur Figur“, abgesetzt vom Blättern, mit Rückmeldung „✓ Abgehakt“. Bereiche in Gold unter „Was soll untersucht werden?“. Größeres Fenster, das Platz und Größe auf dem Gerät behält. Früher abgehakte Hinweise bleiben abgehakt.
- **I49 Sprachduktus:** fünfter Bereich mit Merksatz je Figur, Durchgehen der Takes und Blindtest. Zahlen stehen nur klein daneben.
- **B45 Schrift:** Text in Fenstern 16 px, Fenstertitel 18 px. Die Hilfe behält 16,8 px und ihre eigene Vergrößerung.

## Nachweise

- Vollständige Prüfung in Chromium und WebKit am Programmcommit: [Lauf 51808063007](https://github.com/StromschlagProductions/Stromscript/actions/runs/51808063007), erfolgreich.
- Neue Prüfungen in `web/tests/dialog-doctor.spec.ts`, ausschließlich mit synthetischen Skripten.
- Aufnahme mit synthetischem Skript: [Sprachduktus](v1-evidence/06-sprachduktus-synthetisch.png).
- Probelauf mit drei privaten Originalen ausschließlich lokal. Kein Inhalt daraus liegt in diesem Repository.

## Erster Anlauf der öffentlichen Nachprüfung

Der erste Anlauf brach bei der Offline-Einrichtung ab: Der Webserver lieferte einen Anschlagton mit Status 503 und das Wörterbuch `de.dic` mit abweichender Prüfsumme. Kurz zuvor hatte dieselbe Prüfung alle Dateien fehlerfrei abgerufen. Der Schutz gegen unvollständige Pakete griff und richtete nichts ein. Ohne Änderung an Programm oder Prüfung wurde nur die Nachprüfung wiederholt.

## Grenzen

- Kein automatisches Urteil, ob Figuren ähnlich klingen: Im Probelauf waren solche Urteile und „typische Wörter“ nicht verlässlich.
- Ob der Sprachduktus beim Schreiben hilft, erprobt der Anwender; danach wird nachgestellt.
- Das größere Fenster verdeckt auf kleinen Bildschirmen mehr vom Skript, lässt sich aber verschieben.
- Handygröße nachgestellt, nicht an echten Geräten geprüft.
- Kleinere Schrift außerhalb von Fenstern (Story Forge, Timeline, Rollenliste, Ideen) ist unverändert.
