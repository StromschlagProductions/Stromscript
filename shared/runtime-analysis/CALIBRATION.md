# Kalibrierung mit Produktions- und Szenenreferenzen

> Für den neuen ausführbaren Kandidaten gibt es zusätzlich einen privaten lokalen Fit-/Vorlagenweg: [probabilistic/LOCAL_CALIBRATION.md](probabilistic/LOCAL_CALIBRATION.md). Das unten beschriebene ursprüngliche `evaluateReferences` bleibt unverändert; echte Daten und validierte Prognoseintervalle werden dadurch nicht behauptet.

Aktueller I01-Abgleich: [Markus / ACTORIST und Messvergleich](ACTORIST_COMPARISON.md). Die dort ergänzte separate Auswertung `runtime-measurement-comparison/1` unterstützt Schnittidentität, mehrere Kandidaten und kumulierte Szenenendpunkte. Sie verändert weder den Rechenkern noch `evaluateReferences`. Alle bisherigen Spannen bleiben unvalidierte Modellannahmen. Ein eigener probabilistischer Kandidat ist inzwischen implementiert; seine empirische Kalibrierung und die belastbare Gleichstandsprüfung bleiben offen. Keine verpflichtende Messdatenpflege beim normalen Schreiben.

GARWINDEL: etwa 6.000 Sekunden bei 68 Seiten; CALVARIA: etwa 7.920 Sekunden bei 117 Seiten. Das ergibt grob 88 bzw. 68 Sekunden pro Seite. Die Differenz belegt vor allem, dass eine feste Minuten-pro-Seite-Regel ungeeignet ist. Ohne genaue Skriptfassungen, Szenen, Sprachmenge und Produktionsschnitt sind daraus weder eine WPM-Rate noch getrennte Effektdauern oder ein verlässliches Fehlerintervall identifizierbar. Diese Werte werden nicht in Rechenparametern oder Tests hinterlegt.

## Lokales Referenzschema

Referenzdaten außerhalb des öffentlichen Repositorys aufbewahren. Bevorzugt einen externen privaten Ordner verwenden; `/private/` im Repository ist bereits ignoriert, ein Ignore-Eintrag ersetzt aber keine Prüfung vor jedem Commit. Keine Originaltexte, Dateipfade oder Personendaten in öffentliche Berichte/Logs übernehmen.

Eine Referenz pro Produktion/Fassung oder Szene:

```json
{
  "schemaVersion": 1,
  "productionId": "lokale-pseudonyme-id",
  "revision": "sha256-der-genauen-skriptfassung",
  "scope": "scene",
  "sceneId": "stabile-szenen-uuid",
  "actualSeconds": 87.4,
  "split": "train",
  "measurement": {
    "status": "measured",
    "cutId": "schnittfassung-2",
    "startSeconds": 124.3,
    "endSeconds": 211.7,
    "definition": "inklusive Atmo-Nachlauf, ohne folgende Szene",
    "toleranceSeconds": 0.5
  },
  "style": "lokal-definierter-inszenierungsstil"
}
```

Für Gesamtdauern `scope: production`, kein `sceneId`; `actualSeconds` in Sekunden. Ungefähre Gesamtangaben mit `measurement.status: approximate` und Herkunft kennzeichnen, nicht als präzise Trainingsziele behandeln. Das Auswertungswerkzeug erwartet positive gemessene Dauern. Null-/fehlende Dauern nicht als Referenzen einsetzen. Ungewisse Aufteilung oder sich überblendende Szenen redaktionell markieren, nicht still doppelt zählen. `measurement` und `style` sind zusätzliche lokale Metadaten; die Auswertung konsumiert nur die unten genannten Kernfelder.

Vorhersagen referenzieren dieselbe Produktion, Skriptrevision, Scope und Szenen-ID sowie `modelVersion` und `seconds`. Den kompletten Parametersatz, seinen Hash und die Annotationsrevision zusätzlich im lokalen Versuchsjournal aufbewahren. Modellkennung allein identifiziert einen Parametersatz nicht.

```js
import {evaluateReferences} from './calibration.js';
const report = evaluateReferences(references, predictions);
```

Diese implementierte Funktion prüft doppelte Referenzen/Vorhersagen, exakt passende Fassungen, vollständige Zuordnungen, Modellversion und die Trennung nach Produktion. Sie liefert pro Referenz signierten Fehler, absoluten Fehler und relativen Fehler sowie MAE, Bias und MAPE getrennt nach `train|validation|test` und `scene|production`. Relative Werte sind Bruchteile (0,1 = 10 %). Produktions- und Szenenwerte werden nicht gemeinsam gemittelt, damit dasselbe Audio nicht zweimal in dieselbe Kennzahl eingeht. Die Funktion ist eine Auswertung, kein automatisches Training; Messqualität und Szenengrenzen müssen zuvor geprüft werden.

## Verfahren für belastbare Parameter

1. Exakte Schnitt-/Skriptfassungen zuordnen. Mehrere vollständige Produktionen und heterogene Szenen erfassen: dialoglastig, langsam, schnell, Handlung, Musik, Effektpassagen. Möglichst zusätzlich reine Sprachdauer, Spielpausen und Überlagerungen annotieren. Erst diese Trennung erlaubt getrennte Parameter.
2. Ganze Produktionen in Training, Validierung und abschließende Prüfung aufteilen. Auch unterschiedliche Fassungen derselben Produktion bleiben in derselben Gruppe. Bei wenigen Produktionen Leave-one-production-out verwenden; zwei Produktionen reichen nicht für ein belastbares Testversprechen.
3. Unveränderte Wortbaseline als Vergleich sichern. Zunächst **nur die WPM-Rate** innerhalb fachlich plausibler Grenzen anpassen; ein globaler Skalierungsfaktor und WPM wären nahezu redundant. Minimierung robuster absoluter Szenenfehler; Produktionen gleich gewichten, damit ein großes Stück nicht alles dominiert. Ungefähre Gesamtdaten nur als schwache Plausibilitätskontrolle verwenden.
4. Erst mit separaten Pausen-/Szenenbeobachtungen je einen weiteren Parameter freigeben. Korrelierte Wort-, Zeichen-, Silben-, Seiten- und Globalfaktoren nicht gemeinsam unbeschränkt fitten. Priors für Solo-Musik/Handlung getrennt nach tatsächlich gemessenen Ereignissen prüfen. Bekannte Medien-/Pause-Dauern nicht durch einen globalen Faktor skalieren.
5. Vorher/nachher MAE, Medianfehler, Bias, relative Fehler je Produktion und Szenentyp sowie Abweichung kumulierter Szenenanfänge ausweisen. Die Funktion liefert MAE/Bias/MAPE; Mediane, gruppengewichtete Trainingsziele und kumulierte Startabweichungen gehören in das spätere private Experimentierwerkzeug. Startabweichungen aus den zeitlich geordneten Szenendauern bilden, nicht aus ungeordneten Fehlerzeilen.
6. Parameter nur übernehmen, wenn bisher ungesehene Produktionen profitieren. Hyperparameter auf Validierung wählen, Testdaten bis zum Abschluss geschlossen halten. Jede Änderung versionieren. Keine separate Anpassung nur zur exakten Reproduktion der zwei genannten Gesamtwerte.
7. Später Fehlerbereiche aus unabhängigen Produktionsresiduen bestimmen, nach Möglichkeit nach Stil und Szenentyp. Abdeckungsrate auf Testproduktionen messen. Erst dann darf aus einer Modellspanne ein empirisch gestütztes Vorhersageintervall werden. Bis dahin bleiben `calibrated:false` und offene Grenzen ehrlich sichtbar.

Der unveränderte v1-Weg implementiert kein automatisches Fitten. Der zusätzliche Kandidat bietet inzwischen einen ausführbaren lokalen Fit mit Eignungs-/Rangprüfung und Produktionssplits; siehe die oben verlinkte Anleitung. Ohne geeignete reale Referenzszenen liefert auch dieser Weg keine empirische Kalibrierung. Erhebungsschema, auswertbare Schlüssel, Leckageprüfung und Fehlerkennzahlen bleiben nutzbar.
