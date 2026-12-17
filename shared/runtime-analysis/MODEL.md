# Modell und Konfiguration

> Dieser Text beschreibt den unveränderten Bestandskern v1. Der neue, getrennt versionierte probabilistische Kandidat steht unter [probabilistic/README.md](probabilistic/README.md); er ersetzt diesen Kern nicht.

## Merkmale und Semantik

Ausgangspunkt sind die bestehenden Typen: Szene 0, Handlung 1, Rolle 2, Dialog 3, Spielanweisung 4, Atmo 5, SFX 6, Musik 7, Übergang 8, Notiz 9, Regiehinweis 10. Projekt- und Druckdaten werden nicht als Text ausgewertet. Seitenzahlen haben keinen Einfluss.

Ein Wort ist nach NFC eine maximale Folge von Unicode-Buchstaben/Ziffern mit zugehörigen kombinierenden Zeichen. Bindestriche und Apostrophe trennen Wörter. Diese transparente Konvention entspricht der vorhandenen Wortbaseline für deutsche Standardtexte; zusätzliche kombinierende Zeichen bleiben erhalten. Sie ist keine phonetische Analyse.

Sprechdauer = Wörter × 60 / effektive Wörter-pro-Minute + Satzstopps × Satzpause + Klauselstopps × Klauselpause. Satzstopps sind maximale Folgen `[.!?…]+`, Klauselstopps einzelne `[,;:]`. Dezimalpunkte/Abkürzungen werden nicht sprachwissenschaftlich aufgelöst. Die globale WPM-Rate gilt als lexikalische Basis, Satzpausen werden zusätzlich modelliert; kalibrierte Raten müssen daher dieselbe Definition verwenden.

## Erkannte Direktiven

Bewusst kleine, prüfbare Grammatik statt behaupteter allgemeiner Sprachinterpretation:

- Spielanweisung/Regiehinweis als ganzer Absatz: `langsam`, `schnell`, `normal`, optional in runden Klammern; Tempo gilt bis zur nächsten Tempoanweisung oder Rolle/Szene.
- Dort ebenfalls: `Pause`, `Pause: 2 s`, `(Pause 2–4 Sekunden)`, `Pause: 0,5 min`. Fehlt eine lesbare Dauer, bleibt sie offen.
- Im Dialog nur **eckige** Direktiven: `[langsam]`, `[schnell]`, `[normal]`, `[Pause: 2 s]`. Sie werden in Lesereihenfolge ausgewertet; die Pausen liegen zwischen den Sprachfragmenten. Unbekannte eckige Direktiven bleiben als Unsicherheit sichtbar und zählen nicht als gesprochene Wörter. Runde Klammern im Dialog bleiben gesprochener Text.
- Bei Handlung/Atmo/SFX/Musik/Übergang: `[Dauer: 5 s]`, `[Dauer: 3–6 Sekunden]`, `[Dauer: 0,5 min]`, `[solo]`, `[parallel]`.

Groß-/Kleinschreibung egal. Sekunden: `s`, `sek`, `Sek.`, `Sekunde`, `Sekunden`; Minuten: `min`, `Min.`, `Minute`, `Minuten`. Dezimalpunkt oder -komma, Bereich mit Bindestrich/Gedankenstrich „–“. Keine automatische Umrechnung beiläufiger Zahlen, keine Wortzahlen „drei Sekunden“, keine Uhrnotation `01:20`, keine Fade-/Schleifen-/Stop-Anweisungen und kein negiertes „nicht langsam“. Die Syntax ist optional: bestehende Skripte werden nicht umgeschrieben. Lokale Annotationen haben Vorrang. Mehrere oder fehlerhafte Dauermarker werden diagnostiziert und durch offene Priors ersetzt, sofern keine Annotation vorliegt.

## Standardannahmen über akustische Beziehungen

Atmo und Musik ohne Dauer sind Szenenbetten. Mit expliziter Dauer liegen sie parallel am aktuellen Ablaufpunkt. SFX liegen standardmäßig ebenfalls parallel dort. Handlung/Übergang stehen im Ablauf. `[solo]` erzwingt einen eigenen Ablaufabschnitt, `[parallel]` eine Überlagerung. Jede automatische Standardplatzierung erhält eine Diagnose; insbesondere ein Szenenbett ist eine Annahme über die Inszenierung, keine aus Freitext bewiesene Tatsache.

Dialoge liegen standardmäßig nacheinander. Dialogüberlappung wird durch explizite Anchors in Annotationen/Ereignissen dargestellt. Ein zehnsekündiger Ton unter einem viersekündigen Dialog ergibt zehn Sekunden, keine vierzehn. Ein sechssekündiges Musiksolo nach dem Dialog verlängert die Szene um sechs Sekunden. Besteht eine Szene ausschließlich aus automatisch angenommenen Betten, werden diese als eigenständige parallele Klangpassagen mit offener Dauer behandelt (Musikprior 15 Sekunden, Atmoprior 10 Sekunden). So verschwinden reine Klang-Szenen nicht aus der Schätzung. Auch das ist eine diagnostizierte Annahme. Ein ausdrücklich per Annotation angeordnetes Szenenbett bleibt dagegen ein Bett; ohne weiteres Ereignis ist seine Dauer null. Mit Solo-Markierung oder Dauer lassen sich eigenständige Passagen präzisieren.

Unbekannte Anweisungen wie „lacht“, „flüstert“ oder „lange schweigen“ werden nicht still in Wörter/Sekunden übersetzt. Der Schätzwert ihrer zusätzlichen Zeit ist null, die obere Dauer bleibt offen. So kann weder eine Sprechhaltung noch eine echte Spielpause ohne Daten eine künstlich genaue Dauer erzeugen. Unsicherheit in der **Platzierung** ist nicht durch eine statistische Zeitverteilung modelliert; Ergebnisse gelten unter den ausgewiesenen Platzierungsannahmen.

## Parameter · unkalibrierte Startwerte

| Parameter | Standard | Bedeutung |
| --- | ---: | --- |
| wordsPerMinute | 150 | Wortbaseline |
| slowFactor | 0,75 | Multiplikator der Rate bei langsam |
| fastFactor | 1,25 | Multiplikator der Rate bei schnell |
| speechUncertainty | 0,25 | Relative Dauerspanne um die Sprachbaseline |
| sentencePause | 0,35 s | Zuschlag je Satzstopp |
| clausePause | 0,15 s | Zuschlag je Klauselstopp |
| roleGap | 0,4 s | Lücke bei Wechsel zu anderer Rollen-UUID innerhalb der Szene |
| sceneGap | 1,5 s | Lücke zu Beginn jeder weiteren Szene |
| unknownPause | 2 s | Zentraler Prior einer unbestimmten expliziten Pause |
| unknownSound | 2 s | Zentraler Prior eines SFX ohne Dauer |
| unknownMusic | 15 s | Zentraler Prior eigenständiger Musik ohne Dauer |
| unknownAtmosphere | 10 s | Zentraler Prior eigenständiger Atmo ohne Dauer |
| unknownAction | 4 s | Zentraler Prior einer Handlung/eines Übergangs ohne Dauer |

Raten/Faktoren müssen positiv sein, Unsicherheit liegt zwischen 0 einschließlich und 1 ausschließlich; alle übrigen Parameter sind endlich und nichtnegativ. Priors besitzen Untergrenze null und offene Obergrenze. Gemessene Zeitannotationen dürfen exakt null sein. Szene-/Rollenlücken werden einmalig als eigene Timing-Ereignisse ausgewiesen, nicht zusätzlich in die Sprechdauer aufgenommen. Die Rollenlücke folgt der bestehenden sofortigen Take-Erkennung und kann auch bei einem noch leeren benannten Take auftreten.

## Rechenregeln und Grenzen

Ablaufcursor und Ereignisenden werden als Spannen geführt. Addition arbeitet komponentenweise; Maximumbildung bestimmt die Szenendauer. Eine offene Obergrenze bleibt bei Addition/Maximum offen. Szenenbeginn ist die Summe vorheriger Szenendauern. Zeitpunkte sind dadurch korreliert. Die konservative Take-Intervallsubtraktion kann deutlich breiter ausfallen als die zugrunde liegenden Ereignisdauern; keine Genauigkeit der Grenzen behaupten.

Der berechnete Punktwert ist ein plausibler Modellwert, kein bestmöglicher Schätzer aus Produktionsdaten. Kein globaler Fit, kein Minuten-pro-Seite-Faktor, keine Optimierung auf GARWINDEL/CALVARIA. Nicht abgedeckt: gleichzeitige Szenen, Wiederholungen von Material, automatische Aussprache/Silben, Gesangslängen, Musiktempo, konkrete Tondateien, Schnittentscheidungen und natürliche Regiesprache. Diese benötigen spätere Daten und/oder explizite Ereignisbeziehungen.
