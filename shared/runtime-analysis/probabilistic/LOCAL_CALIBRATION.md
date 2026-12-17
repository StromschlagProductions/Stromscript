# Private lokale Referenzen: GARWINDEL und CALVARIA

Die bisher bekannten Größen (~100 bzw. ~132 Minuten) sind ungefähre Gesamtangaben
ohne genau zugeordnete Skript-/Schnittfassungen. Sie reichen nicht zur Identifikation
von Sprechtempo, Pausen, Szenennachläufen oder Verteilungen. Sie werden weder in
`DEFAULT_PARAMETERS` noch als künstliche Messziele hinterlegt.

## Praktischer Einstieg

Einen externen privaten Ordner verwenden. Skripte und Audios bleiben lokal;
keine Aufnahme in das öffentliche Entwicklungsrepository, dessen Logs oder Artefakte.
Die folgenden Node-Aufrufe dienen allein der privaten Referenzaufbereitung.
Berechnung und Anpassung laufen anschließend auch im Browser/Tauri ohne Node.

Im privaten Ordner `manifest.json` anlegen:

```json
{
  "documents": [
    {"productionId":"garwindel-local","cutId":"EINDEUTIGE-SCHNITTFASSUNG","file":"GARWINDEL.stromscript","split":"train"},
    {"productionId":"calvaria-local","cutId":"EINDEUTIGE-SCHNITTFASSUNG","file":"CALVARIA.stromscript","split":"train"}
  ],
  "reportedTotals": [
    {"productionId":"garwindel-local","status":"approximate","seconds":6000},
    {"productionId":"calvaria-local","status":"approximate","seconds":7920}
  ]
}
```

Das sind ausdrücklich **keine gemessenen Referenzen**. Der Vorlagenaufruf liest die
lokalen nativen Skripte, berechnet SHA-256 ihrer exakten Bytes und trägt stabile
Szenen-IDs und Szenenreihenfolge ein. Keine manuelle UUID-/Hashpflege am Skript:

```sh
node shared/runtime-analysis/probabilistic/cli.mjs prepare /privat/manifest.json --out /privat/referenzvorlage.json
```

Die Vorlage im selben privaten Ordner ablegen: `file` bleibt relativ zum jeweiligen
Manifest. Sie enthält eine Skriptprojektion und ist deshalb ebenfalls privat.
Alle `actualSeconds`, Anfangs-/Endzeiten und Toleranzen bleiben `null`, Status
`unmeasured`. Eine solche Vorlage wird nicht als Messung gerechnet. `reportedTotals`
bleiben reine Herkunftsnotizen und werden vom Fit nicht konsumiert.

## Tatsächlich messen und passend zuordnen

Eine private Referenzaufbereitung trägt Zeiten aus der fertigen passenden Audiospur
in die **separate** Vorlage ein, ohne das Skript zu verändern:

- `actualSeconds = endSeconds - startSeconds`, Sekunden einschließlich Dezimalstellen.
- `measurement.status:'measured'`; `definition` beschreibt Intro/Outro, Pausen,
  Atmo-Nachläufe und die Aufteilung von Überblendungen; `toleranceSeconds` ist die
  tatsächliche Messtoleranz.
- Szenenindex beginnt bei 0. Für kumulierte Enden müssen die Szenen ab Anfang 0
  vollständig und ohne unzugeordnete Lücken/Überlappungen vorliegen. Sonst bleibt
  der kumulierte Vergleich ausdrücklich nicht verfügbar; einzelne Szenen bleiben
  auswertbar. Gleiche Szenen-UUID und Reihenfolge sind zwingend.
- Gesamtdauer separat aus der Produktionsgrenze messen. Wenn die Szenen vollständig
  sind, müssen sie dieselben Audiogrenzen abdecken. Intro/Outro dürfen nicht zugleich
  als eigene Passage und Teil der ersten/letzten Szene doppelt erfasst werden.
- Die Vorlage pinnt die Skriptrevision bereits. Nach einer Änderung des Skripts
  meldet der CLI einen Revisionskonflikt. Nicht mit `$script` einen alten Messsatz
  still auf eine neue Fassung umetikettieren; neue Messzuordnung/Fassung anlegen.

Die Software prüft Schlüssel und Zahlenkonsistenz. Sie kann weder das Audio abhören
noch die korrekte Zuordnung einer tatsächlich gemessenen Schnittfassung verifizieren.
Messtoleranz dient derzeit der Daten-/Grenzenvalidierung; die Modellverteilungen
enthalten noch kein separat geschätztes Messfehlermodell.

## Vergleich, Anpassung und getrennte Prüfung

```sh
node shared/runtime-analysis/probabilistic/cli.mjs evaluate /privat/referenzvorlage.json --out /privat/vorher.json
node shared/runtime-analysis/probabilistic/cli.mjs fit /privat/referenzvorlage.json --out /privat/profil.json
node shared/runtime-analysis/probabilistic/cli.mjs evaluate /privat/referenzvorlage.json --profile /privat/profil.json --out /privat/nachher.json
```

Vorhandene Ausgaben werden nicht überschrieben; für neue Versuche neue Dateinamen
verwenden. Vorher/nachher gehören zu exakt denselben Skript-/Schnittfassungen.
Ergebnisse enthalten Wortzeit, unverändertes v1 und Kandidat für Szene/Produktion,
kumulierte Endfehler sowie separate Modellbereich-Abdeckung und Intervallscore.
Bias, MAE und MAPE getrennt lesen; MAPE ist ein Bruchteil, z. B. 0,1 = 10 %.

Mit nur GARWINDEL und CALVARIA als Trainingsproduktionen kann ein lokaler,
regularisierter Mittelwertfaktor erprobt werden, sobald echte Szenenmessungen
vorliegen. Das beweist keine Übertragbarkeit auf eine dritte Produktion. Für einen
belastbaren Abschlussvergleich weitere **unabhängige** Produktionen aufnehmen:
Trainingsproduktionen für Anpassung, Validierung für Entscheidungen, abschließende
Testproduktionen bis zum Festlegen des Parametersatzes unangetastet lassen.
Alle Fassungen derselben Produktion bleiben in demselben Split. Viele Szenen aus
zwei Hörspielen sind weiterhin nur zwei unabhängige Produktionen.

Die Anpassung nutzt nur `train`, gewichtet Produktionen gleich und trainiert
standardmäßig nur `speechScale`. Optionale Pausen-/Medienfaktoren benötigen
unabhängige Variation und vollen Rang der Sensitivitätsmatrix. Die Zahlen zu
GARWINDEL/CALVARIA allein lösen keine Anpassung aus. Verteilungsformen und
Varianzkomponenten bleiben Startannahmen; echte Intervallkalibrierung und externe
ACTORIST-Parität sind dadurch nicht nachgewiesen.

## Im gemeinsamen Editor

**Werkzeuge → Spielzeitmodelle vergleichen …** öffnet die optionale lokale
Vergleichsansicht. Native Skripte werden wie bisher regulär geöffnet.
`Parameterprofil laden` liest ausschließlich die gespeicherten `parameters`.
Für eine private Browser-Anpassung aus einer ausgefüllten Dateireferenz:

```sh
node shared/runtime-analysis/probabilistic/cli.mjs pack /privat/referenzvorlage.json --out /privat/browser-referenzen.json
```

`Kalibrierungsdaten laden` nimmt dieses Inline-Dataset entgegen; `Neu vergleichen`
führt den Fit im lokalen Worker aus. Keine Uploads, kein KI-Dienst, keine Änderungen
an Projektdateien oder Drive. Diese Referenzpflege ist eine optionale fachliche
Kalibrierungsaufgabe und keine Voraussetzung für das normale Schreiben oder die
automatische Prognose.
