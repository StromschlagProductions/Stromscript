# V1.0 · Befunde der Gesamtdurchsicht – Lieferbericht

Kennungen B42, B43, B44, I47 · ausschließlich Web/PWA · Auftrag des Anwenders vom 24.12.2026: alle Befunde der Gesamtdurchsicht beheben und den Stand als V1.0 veröffentlichen.

- Öffentliche App: <https://larseickstaedt.de/Stromscript/>
- Sichtbare Version: **V1.0** (die Kennzeichnung DEV entfällt; Folgefassungen heißen V1.0.1, V1.1 und so weiter)
- Programmcommit: `4722382ed7f746f1d141e67b3a162123959cff9b` ([PR #74](https://github.com/StromschlagProductions/Stromscript/pull/74) mit zwei Testkorrekturen und dem Veröffentlichungsdatum)
- Veröffentlichung: [Lauf 51731336025](https://github.com/StromschlagProductions/Stromscript/actions/runs/51731336025) am 25.12.2026 – Build, vollständige Web-Prüfung in Chromium und WebKit, Zoomstufen und Bereitstellung erfolgreich
- Öffentliche Nachprüfung: begonnen in Lauf 51731336025, fortgesetzt in [Lauf 51745344989](https://github.com/StromschlagProductions/Stromscript/actions/runs/51745344989) (siehe unten)

## Geliefert

1. **Zwei Fenster (B42).** Am Skript schreibt genau ein Fenster. Ein weiteres zeigt das an und übernimmt mit „Hier weiterarbeiten“, nachdem das erste gesichert hat. Ein Fenster ohne geöffnetes Skript gibt sofort ab. Ohne Fensterabstimmung des Browsers bleibt eine zweite Fassung als angeheftete lokale Sicherung erhalten.
2. **Schreibwerkzeuge (B43).** Format, Fett, Kursiv, Unterstreichen und Ausrichtung sind außerhalb des Skripts gesperrt.
3. **Dauerhafte Ablage (I47).** STROMSCRIPT bittet den Browser, die lokalen Skripte dauerhaft zu behalten.
4. **Startansicht (I47)** mit „Neues Skript“, „Öffnen oder importieren …“ und den letzten Projekten.
5. **Speicherstatus (I47)** neuer Skripte: „◷ Nur lokal gesichert“ und „○ Wird lokal gesichert …“.
6. **Kleinigkeiten (I47).** Symbole mittig, einheitliche Ränder und Aufklapp-Pfeile, „1 Take“, importierte Handlung ohne „(Altbestand)“.
7. **Handy (I47).** Das Skript nutzt die volle Breite, die Szenenliste legt sich darüber.
8. **Technik.** `fflate` 0.8.4 (GHSA-px8p-9vwx-vf98), keine zirkulären Abhängigkeiten mehr, 106 stets überschriebene Gestaltungsangaben entfernt.
9. **Zeilenumbruch (B44).** Editor und PDF brechen gleich um; Seitenzahlen stimmen überein.

## Nachweise

- Neue synthetische Prüfungen: `web/tests/release100.spec.ts`. Vollständige PR-Läufe beider Engines erfolgreich ([Lauf 51680134846](https://github.com/StromschlagProductions/Stromscript/actions/runs/51680134846)).
- Gestaltung vor und nach der Bereinigung an 78 Ansichten verglichen, berechnete Stile identisch.
- Seitenvergleich Editor/PDF an drei privaten Originalen ausschließlich lokal: gleiche Seitenzahl bei allen drei. Kein Inhalt daraus liegt in diesem Repository.
- Aufnahmen mit synthetischen Inhalten: [v1-evidence](v1-evidence/).
- **Öffentliche Nachprüfung in zwei Teilen.** Im Veröffentlichungslauf scheiterte die Tastaturprüfung der installierten App: Ihr Test schob eine Datei in ein wartendes Fenster, in dem „Öffnen“ seit B42 absichtlich gesperrt ist. Das Programm blieb unverändert; der Test wählt nun wie ein Autor „Hier weiterarbeiten“. Dieser Schritt und alle danach ausstehenden liefen anschließend gegen denselben veröffentlichten Commit.

## Grenzen

- Google Drive mit dem echten Konto des Anwenders wurde nicht geprüft, nur mit nachgestellten Antworten.
- Handy und iPad wurden in nachgestellter Größe geprüft, nicht an echten Geräten.
- In bestehenden Skripten können sich einzelne Seiten verschieben. Ein neuer Import ist nicht nötig.
- Beim Vergleich der drei Originale brachen 8 Absätze im Editor anders um als im PDF, ohne Einfluss auf die Seitenzahl.
