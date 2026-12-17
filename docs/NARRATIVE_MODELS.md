# Erzählmodelle auf der Timeline · Quellen und Annahmen

Die Modellwahl ist eine freiwillige Referenz. Es gibt keine Inhaltsklassifikation,
keine Erkennung von Wendepunkten, keine Spannungskurve und keine Bewertung einer
Abweichung. Die Texte wurden für diese Oberfläche selbst formuliert. Szenen,
Zeitberechnung, Kanon und Manuskript bleiben unverändert.

## Geprüfte Vorarbeit

STORYFORGE `98bcef26d4fb454068010b792a34b99b05f9682a`: gelesen wurden
`src/storyforge/narrative_library.py`, die erhaltenen Wissenskarten und insbesondere
M01/M02/M10/M13/M14 (jeweils Version 1). Die Bibliothek enthält Mystery-/Erzählprinzipien,
aber keinen fertigen Katalog dieser vier benannten Zeitmodelle. Wiederverwendet
werden die fachlichen Prinzipien und die Trennung von Herkunft, Anwendung und
Grenzen; Python, Datenbank, Provider und KI-Transport werden nicht eingebunden.

STROMSCRIPT `feature/creative-intelligence` auf `683ba86657c93c538f2dcc433f8f5b4700aa8d8c`:
`PROVENANCE.md` und `george/core.py` geprüft. `GUIDES` enthält qualitative Hinweise
zu Dreiakt, Heldenreise und Save-the-Cat-artiger Orientierung, keine präzise
Zeitdefinition oder integrierte Timeline. Die Freiwilligkeit wird erhalten.

## Gewählte Varianten

| Modell | Fachliche Referenz | Darstellung in STROMSCRIPT |
| --- | --- | --- |
| Save the Cat | Blake Snyder, *Save the Cat!* (2005), Blake Snyder Beat Sheet; https://savethecat.com/beat-sheets | 15 Beats, normalisierte 110-Seiten-Referenz. Phasen 0–25, 25–85, 85–110. Anker 1/5/10/12/18,5/25/30/42,5/55/65/75/80/85/97,5/110. Bei Bereichsbeats wird die Bereichsmitte als Referenzpunkt verwendet, beim Set-Up das Bereichsende; in jeder Erklärung steht dies ausdrücklich. Keine behaupteten punktförmigen Skriptereignisse. |
| Heldenreise | Christopher Vogler, *The Writer’s Journey*, 3. Auflage (2007); https://www.thewritersjourney.com/hero%27s_journey.htm | Zwölf Stationen nach Vogler. Nicht mit Campbells 17 Stationen gleichgesetzt. Gleich breite Segmente sind eine eigene grafische Annahme. |
| Drei-Akt-Struktur | Syd Field, *Screenplay* (1979), Paradigma; https://sydfield.com/syd-field-paradigm/ | Vereinfachtes relatives 1:2:1-Raster. Übergänge bei 25/75 %, optionale Mitte bei 50 %. Keine universellen Pflichtproportionen. |
| Story Circle | Dan Harmon, *Story Structure 101 / 104*, Channel 101; https://channel101.fandom.com/wiki/Story_Structure_101:_Super_Basic_Shit | You/Need/Go/Search/Find/Take/Return/Change. Acht gleiche Segmente sind eine eigene Darstellungsannahme, keine Laufzeitvorgabe Harmons. |
| Eigenes / Mystery | STORYFORGE M01/M02/M10/M13/M14, redaktionelle Arbeitsabstraktionen v1 | Eigene Zusammenstellung: Frage, Spuren, Prüfung, Enthüllung, Folgen. Kein extern verbindliches Mystery-Zeitmodell. Frei änderbare Bereiche, Punkte und Erläuterungen. |

Die Quellenangaben benennen die gewählten fachlichen Varianten, keinen Nachweis,
dass ein Schema eine bestimmte Geschichte verbessern muss. **Prüfgrenze:** Die
vier externen Referenzseiten konnten aus dieser Cloud wegen der Domainbeschränkung
nicht abgerufen werden (Proxy 403 vor HTTP-Zugriff). Die Anfrage zur zusätzlichen
Freigabe wurde abgebrochen. Keine erfolgreiche Primärquellen-Webprüfung oder
wortgetreue Übernahme aus diesen Seiten wird behauptet. Zugängliche Projektvorarbeit,
Bibliografie und Modell-/Rechenannahmen sind getrennt dokumentiert; die externe
Primärquellenkontrolle bleibt offen. Alle mitgelieferten Erläuterungen und Werte
stehen im lokalen Bundle, ohne Laufzeitabruf von Quellen.

## Zeit und Koordinaten

`projectModel` multipliziert relative Anteile nur mit einer positiven vom Host
injizierten Zeitbasis. Die Achse und `percentFor(seconds)` gehören der Timeline A.
Die Modelle bauen keinen zweiten Rechenkern, Worker oder Ereigniszugang auf.

- **Keine Zeitbasis:** qualitative Erläuterungen und relative Prozentbereiche;
  keine Sekundenmarken oder Modellbänder.
- **Aktuelle Ist-Schätzung:** `analysis.total.estimate`; verändert sich bei
  unvollständigem Material. Nicht `high`, keine Addition der Ereignisse.
- **Zielspielzeit:** freiwilliger positiver Minutenwert, unabhängig vom Material.
  Die gemeinsame Achse umfasst Ziel und Ist einschließlich Zielüberschreitung.
- `high:null` bleibt eine offene Obergrenze. Fehlende Zeit ist nicht null Sekunden.
- Bandbreiten bleiben maßstäblich; ausführliche Namen/Erklärungen sind zusätzlich
  in der Tastaturbedienung und der aufklappbaren Liste erreichbar.

Eigene Schemata erlauben höchstens 32 nicht überlappende aufsteigende Phasen mit
freiwilligen Lücken und 32 Orientierungspunkte. Werte liegen zwischen 0 und 100 %.
Ungültige Eingaben ersetzen kein gültiges gespeichertes Schema. Namen und Hinweise
werden ausschließlich als Text dargestellt. Die Grenzen halten Ansichtsdaten klein,
sie schränken das Schreiben nicht ein.
