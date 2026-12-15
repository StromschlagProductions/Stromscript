# Integration für den Haupt-Codex

Der freigegebene Entwicklungsumfang liegt vollständig unter `modules/creative-intelligence/`.
Editor, Dateiformat, Drive und Workflows wurden nicht geändert. Erst nach gemeinsamer
Prüfung integrieren. Kein Merge oder Veröffentlichungsauftrag ist damit verbunden.

## Python und lokale Prozessschnittstelle

Direkt aus diesem Ordner `from george import run` oder das Paket in einer eigenen
Python-Umgebung mit `python -m pip install .` installieren. Die zweite Möglichkeit
benötigt ein verfügbares setuptools; für den Testzugang ist kein Paketdownload nötig.

```python
import threading
from george import run
from george.providers import OllamaProvider

cancel = threading.Event()
# request ist ein bewusst ausgewähltes Kontextpaket nach Schema 1.
result = run(request, OllamaProvider("bereits-installiertes-modell"),
             cancel=cancel, timeout_seconds=300, max_context_chars=30000)
```

`python -m george` liest genau eine UTF-8-JSON-Anfrage (max. 1 MB) von stdin,
antwortet mit einer JSON-Zeile und beendet sich. Kein Dateischreiben. Erfolg:
`{"ok":true,"result":{...}}`. Fehler: `{"ok":false,"error":"invalid_request_or_model_failure"}`,
Abbruch `error: "cancelled"`. Auf stdout stehen keine Teilantworten oder Modellprompts.
Die CLI fasst Fehler datensparsam zusammen. Die direkte API unterscheidet `ValueError`
(Vertrag/Kontextgrenze), `ModelCancelled`, `ModelTimeout`, `InvalidModelResponse` und
`ModelError` (Verbindung/HTTP). Keine automatischen Wiederholungen.

Qt: QProcess mit Argumentliste, JSON über stdin und UTF-8; keinen Shellbefehl aus
Skripttext bauen. UI-Thread nicht blockieren. Erst vollständige Ausgabe mit Exitcode 0
anzeigen; bei Abbruch Prozess beenden und verwerfen. Direktes Python: Event setzen.
Ein abgebrochener HTTP-Aufruf kann vom Ollama-Server intern noch fertig gerechnet
werden; sein Ergebnis wird nicht übernommen.

Web: Browser können dieses Python-Modul nicht importieren. Für spätere Integration
ist eine bewusst gestartete lokale Begleitanwendung erforderlich. Noch kein HTTP-
oder Browser-zu-Ollama-Adapter implementiert. Ein solcher Dienst braucht lokale
Herkunfts-/Sitzungsprüfung, Größenlimits und eine Abbruchzuordnung. Kein öffentliches
Relay privater Texte und keine Änderung am bestehenden Webeditor in diesem Auftrag.
Ohne Begleitanwendung höchstens die dokumentierten Typprüfungen später portieren;
keine lokale semantische Analyse behaupten.

## Anfrageversion 1

Pflichtfelder:

| Feld | Inhalt |
| --- | --- |
| `version` | exakt `1` |
| `assistant` | `GEORGE` oder `STEVEN` |
| `task` | GEORGE: `ideas`, `summary`, `continuity`, `structure`, `next`, `dialogue`; STEVEN: `audibility` |
| `instruction` | freie konkrete Autorenfrage |
| `scope` | `free`, `selection`, `scene`, `project` |
| `sources` | bewusst übergebene Liste `{id,text,kind,scene_id?}`; freie Ideen dürfen ohne Quellen beginnen |

Optional: `allow_script` (standardmäßig false), `guide` (null/`three-act`/`hero`/`save-cat`),
`context`, `cards`. Die Autorfrage kann frei formuliert sein; es gibt kein Pflichtformular
für Figuren, Dramaturgie oder Wissen. Aufgabenwahl ist ein Aufrufmodus, keine Schreibvoraussetzung.

`context = {project_id, variant_id, revision, confirmed:[], interpretations:[], suggestions:[]}`.
Alle drei Inhaltslisten enthalten Texte, die Identitäten sind nichtleere Strings,
Revision ist eine nichtnegative Ganzzahl. Ohne Gedächtnis wird `scratch/main/0` mit
leeren Listen verwendet. Eine Anfrage enthält genau eine Variante. Es gibt keine
automatische Kontextsuche, keinen Zugriff auf andere Projekte und keine heimliche
Kürzung. Das Zeichenbudget schließt Systemvorgaben ein; Überschreitung führt vor dem
Provideraufruf zum Fehler. Ein Zeichenbudget garantiert kein passendes Tokenfenster:
Modellkonfiguration und reale Modelltests bleiben erforderlich.

`cards` enthält höchstens drei bewusst ausgewählte
`{id,version,principle,risks}`. Nicht ungefragt die gesamte Wissensbibliothek senden.
Karten dienen als Orientierung, niemals als bestätigte Autorenangabe.

`kind` ist ein nichtleerer Quellentyp. Die Offline-Typprüfung erkennt ausschließlich
`action`, `direction`, `note` als ungesprochene Beschreibungen; unbekannte Typen bleiben
Text. Bei `scene` müssen alle Quellen dieselbe `scene_id` besitzen. Bei `selection`
muss der Aufrufer ausschließlich ausgewählten Text übergeben, nicht heimlich den
Rest des Projekts. Zusätzlichen Kontext nur auf ausdrücklichen Aufruf hinzufügen.

## Lesender STROMSCRIPT-Adapter

```python
from george.adapter import sources_from_document
sources = sources_from_document(document, scene_id="szenen-uuid")
excerpt = sources_from_document(document, selection=("absatz-uuid", 4, 17))
```

Der Adapter liest nur `format`, `version`, `blocks[].id/kind/runs`. Er sendet keine
Castingdaten, Bewerbernotizen, Importcontainer, Drive-Metadaten oder Zugangsdaten.
Dokumentversionen 1/2, Typen 0–10, drei-/vierteilige Runs werden gelesen, ohne das
Dokument zu verändern oder zurückzuschreiben. Die vollständige Dokumentvalidierung
bleibt beim Host. Szenen werden aus der Reihenfolge abgeleitet. Unbekannte oder
doppelte Absatz-IDs, ungültige Textläufe und ungültige Auswahlen werden abgewiesen.
Auswahlbereiche sind Unicode-Codepoints, Ende exklusiv; JS/Qt müssen ihre UTF-16-
Positionen vorher umrechnen. Die Block-ID bleibt erhalten. Der Host hält den
Auswahlanfang für das spätere Markieren im Gesamtab­satz fest.

## Antwort und Prüfung im Host

Antwortfelder: `version`, `assistant`, `task`, `mode`, `model`, `status`, `manifest`, `result`.
`mode` unterscheidet `rules`, `local-model`, `test-fixture`. `status` ist immer `unconfirmed`.
`manifest` enthält Projekt, Variante, Revision, Umfang, Quellen-IDs, Karten-ID/Version
und SHA-256 der kompletten Anfrage. Auch IDs und Hashes können privat sein: lokal halten.

`result = {summary, findings, options, questions, script}`.
Jeder Befund enthält `anchor:{source_id,quote}`, `observation`, `reason`, `uncertainty`,
`alternative` (Text oder null). Zitat und Quellen-ID werden gegen die übergebenen
Texte geprüft. Maximal acht Befunde; bei regelbasierten Hinweisen gegebenenfalls
weitere Beschreibungen auf erneuten gezielten Aufruf prüfen.
`options` enthält höchstens drei voneinander getrennte `{id,premise,consequence,uncertainty}`;
`ideas`/`next` verlangen bei Modellantworten mindestens zwei. Es findet keine automatische
Zusammenführung statt. `questions` sind offene Rückfragen; `script` ist null oder nur
bei ausdrücklicher Freigabe Text. Zusammenfassungen sind Modellinterpretationen;
Optionen und Alternativen Vorschläge, keine bestätigten Fakten.

Schema- und Zitatprüfung belegen keine inhaltliche Richtigkeit. Ob Wege ausreichend
verschieden sind, Figurenwissen richtig erschlossen wurde, Stimmen erhalten bleiben
und unangeforderte Skriptformulierung in freien Feldern vermieden wird, verlangt kreative
Abnahme. Die Skriptfreigabe wird im eigenen Antwortfeld technisch erzwungen; Prosa
in anderen Feldern lässt sich nicht zuverlässig semantisch klassifizieren.

Vor Anzeige/Weiterverwendung Manifest mit aktueller Projekt-/Varianten-/Skriptrevision
vergleichen. Bei zwischenzeitlichen Textänderungen Ergebnis als veraltet kennzeichnen
und nicht als aktuellen Befund markieren. Die Kernfunktion arbeitet auf einem Snapshot
und kann den laufenden Editor nicht beobachten. Zitate können mehrfach vorkommen;
bei Mehrdeutigkeit den Absatz anzeigen, keine erfundene Zeichenposition verwenden.
Alle Modelltexte als Text darstellen, nie als HTML ausführen.

## Optionales lokales Projektgedächtnis

```python
from george import Memory
memory = Memory("local/creative.sqlite3")  # Ordner vorher bewusst lokal anlegen
context = memory.create("projekt")
proposal_id = memory.propose("projekt", "main", context["revision"], {
    "confirmed": ["Autorenangabe: Ada bleibt im Pumpenraum."],
    "interpretations": ["Ada könnte Nuri misstrauen."],
    "suggestions": ["Ein Relais könnte den Alarm hörbar machen."]})
review = memory.proposal(proposal_id)  # vollständigen neuen Stand anzeigen
# Erst nach ausdrücklicher Autorenfreigabe in der Hostoberfläche:
context = memory.approve(proposal_id, project_id="projekt", variant_id="main",
                         approved_by="Autor", explicit_approval=True)
```

`propose` verändert den bestätigten Stand nicht. Der vorgeschlagene Snapshot ersetzt
bei Freigabe vollständig die drei Listen; der Host muss den vollständigen Unterschied
zeigen, einschließlich Löschungen. `approve` prüft Identität und Ausgangsrevision
atomar, lehnt bereits freigegebene/veraltete Entwürfe ab und erhält Revisionshistorie.
`fork(project_id, source_variant, new_variant, expected_revision=...)` kopiert bewusst
einen Stand in eine unabhängige Variante. Keine Variante wird automatisch vermischt.
`context(project_id,variant_id)` liest ausschließlich den gewählten Stand.
`run()` speichert weder Antworten noch Entwürfe und ruft niemals `approve` auf.

SQLite-Dateien sind private lokale Klartextdaten und gehören nicht in Git oder Drive-
Exports. Es gibt keine automatische Anbindung an produktive Projektdateien. Sicherung
bewusst bei geschlossenen Verbindungen als lokale Dateikopie, Wiederherstellung erst
nach Prüfung. Dieses Gedächtnis ist kein Ersatz oder automatische Migration einer
vorhandenen STORYFORGE-Datenbank.

## Spätere Laufzeit-Schnittstelle

Geprüfte Referenz: STROMSCRIPT `feature/runtime-analysis` bei
`8f2aae6d632562ac26bf1388f80038065dfee563`, `shared/runtime-analysis/API.md` (Schema 1).
Keine Dateien dieses Branches wurden integriert. Spätere Zusammenführung über Host:
Quellenanker mit `sourceBlockId` und aktueller Skriptrevision verbinden, zusätzliche
SFX-/Stille-/Musikvorschläge zunächst als lokale Vorschläge behandeln. Nur ausdrücklich
bestätigte Platzierung/Dauer an separate Laufzeitannotationen weitergeben.
`events[].id` kann sich durch Inline-Direktiven ändern; keine dauerhafte Zuordnung nur
über Ereignisindex. `low/estimate/high` sind Modellspannen, `high:null` ist offen;
keine festen Beat-Minuten daraus erzeugen. `calibrated:false` erhalten. GEORGE bewertet
Vorbereitung/Wendung/Auflösung inhaltlich; eine spätere Zeitansicht bleibt freiwillig.
