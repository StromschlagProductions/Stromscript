# Entwicklungsbericht · Web-/Tauri-Vorbereitung · I01

## Lieferung und Abgrenzung

Branch `feature/runtime-editor-adapter`, eigener Worktree; keine Änderung an den Arbeitsverzeichnissen der Hauptentwicklung oder an `feature/runtime-analysis`. Der bestehende Modulstand von `8f2aae6d632562ac26bf1388f80038065dfee563` wurde ausschließlich unter `shared/runtime-analysis` übernommen. Hauptentwicklung: main-Basis `41d3b403fe36dbdfccac143a46e69563cb0e2a28`; aktueller I01-/Markus-Abschnitt auf main `712cd9df6d6d36939f69c2a112f904cb3baa1ffa` berücksichtigt. `AGENTS.md`, `docs/FILE_FORMAT.md`, `docs/EDITOR_BEHAVIOR.md`, `docs/TESTING.md`, Dokumenttypen und vorhandene Modulunterlagen wurden abgeglichen.

Alle Änderungen liegen im Modulverzeichnis. Keine Änderungen an Editor, Oberfläche, Drive, Tauri-Hülle, Qt, Formatvertrag, zentralem Katalog oder Workflows. Keine privaten Originalskripte/-messdaten, kein Merge, Release oder Deployment. Berührte Katalogkennung: **I01**. Die Hauptentwicklung übernimmt die tatsächliche Integration.

## Ergebnis

- `worker-client.js`, `worker.js`, `worker-handler.js`, `worker-protocol.js`: lokaler Modul-Worker, 180-ms-Entprellung, höchstens eine aktive und eine neueste wartende Anfrage. Sofortige Invalidierung bei jeder neueren Anfrage; Anfrage-ID, Dokumentidentität und Inhaltsrevision auf beiden Seiten. Fehler/Timeout/Schließen werden abgefangen. Keine Analyse im Hauptthread und keine Vollprojektübertragung.
- `editor.js`: getrennte Cursorprojektion im Dialog anhand stabiler Absatz-ID und eindeutig definierter UTF-16-Position. Präfixinterpolation innerhalb von Wörtern, vorhandenes Tempo, Satzzeichen und Inline-Pausen; Grenzen und eigene Annahmen dokumentiert. Keine Änderung des Quelldokuments.
- Anzeigeprojektion für Gesamtdauer, Szenen, aktuelle Szene und globale Cursorposition. Offene Obergrenzen bleiben `null`, nicht null Sekunden. Die mehrspurige Timeline wird unverändert durchgereicht.
- Textläufe einschließlich Fett/Kursiv/Unterstreichen, Rollenidentitäten und stabile Absatz-UUIDs respektiert. Unbekannte Projekt-/Import-/Absatzfelder werden nicht umgeschrieben und nicht als Sprache interpretiert. Native v1/v2-Fixtures des aktuellen gemeinsamen Bestands einbezogen.
- `examples/worker-example.html`: kleines ausführbares Entwicklerbeispiel, keine neue Benutzeranwendung. `INTEGRATION.md` enthält konkrete Aufrufe, Snapshot-/Revisionsvertrag, bundlerspezifische Workeroption und spätere Tauri-Abnahme.
- `measurement-comparison.js` und privates CLI-Beispiel: gepaarte Szenen-/Gesamtfehler, getrennte Kennzahlen und kumulierte Szenenendpunkte. Exakte Schnitt-/Skriptzuordnung, Herkunft, Version, Konfiguration und Produktionssplits; synthetische Beispiele sind als solche gekennzeichnet. Kein Training oder neues Prognosemodell.

## Erhaltene Vergleichsbasis

`index.js` und `calibration.js` sind bytegleich zur ursprünglichen Implementierung. Modellkennung bleibt `runtime-analysis/1`; Paket/Adapter ist separat `0.2.0`, Cursorverfahren `word-model-prefix/1`, Messvergleich `runtime-measurement-comparison/1`.

`fixtures/baseline-v1.json` enthält die Herkunft, den SHA-256 des ursprünglichen Kerns und sechs vollständige Ergebnisdigests. Sie wurden **gegen den alten Kern im unveränderten ursprünglichen Worktree** erzeugt, nicht durch automatische Übernahme neuer Ergebnisse. Fälle: natives gestyltes v2, Legacy-v1, Inline-Tempo/Pausen/unbekannte Anweisungen, annotierte Parallelität mit offener Dauer, abweichende Konfiguration und 5.000 Takes. Tests prüfen dieselben vollständigen Ergebnisse direkt, durch den Cursorwrapper und durch den Workerhandler. Die bisherigen 32 Kerntests bleiben unverändert erhalten. Nachweisscope ist Implementierungsparität, keine Prognosegenauigkeit.

## Ausgeführte Prüfungen

Umgebung: Linux/Debian 13, Node 24.22.3, TypeScript 5.9.3, Playwright Core 1.58.2, Chromium 156.0.8078.79.

| Prüfung | Ergebnis |
| --- | --- |
| `npm test --prefix shared/runtime-analysis` | **54/54 bestanden**, einschließlich der ursprünglichen 32 Tests |
| `npm run test:types --prefix shared/runtime-analysis` | bestanden; Kern-, Editor-, Worker- und Vergleichstypen, fehlende Revision wird abgewiesen |
| `npm run test:browser --prefix shared/runtime-analysis` | alle drei Chromium-Seiten bestanden: ursprünglicher Smoke-Test, echter Worker, ausführbares Integrationsbeispiel |
| Native gemeinsame Fixtures | `studio-v1`, `studio-042`, `workflow-06`, `legacy-roles-v1`: unveränderte Quellfelder/IDs/Rollen und identische Kernprognosen nach Workerprojektion |
| Lange synthetische Dokumente | 5.000 Takes, 50.000 Wörter; korrekte Szenen-/Gesamtdauer und letzter Dialogcursor; paralleler Nachlauf bleibt getrennt |
| Konkurrenzfälle | gehaltene aktive Rechnung, 49 neuere Änderungen, Ersetzen wartender Anfragen, Dokumentwechsel bei gleicher Revision, Cursoränderung bei gleicher Revision, verspätete/doppelte/fremde Antworten |
| Fehlerfälle | unbekannte Absatz-ID, ungültige UTF-16-Position/halbes Surrogatpaar, ungültige Anfrage, Worker-/Clonefehler, Timeout und dispose; generische Fehler ohne Skriptinhalt |
| Messvergleich | Szenen-/Gesamtkennzahlen, kumulierte Endpunkte, fehlende Präfixe, überlappende Grenzen, falsche Fassung, Leckage, Duplikate und ausführbares synthetisches CLI-Beispiel |

Der echte Browserworker wurde mit einem weiterlaufenden Hauptthread-Timer geprüft. Das ist ein Funktionsnachweis der Auslagerung, kein gemessener Editor-Latenzvertrag. Deterministische Fake-Worker-Tests halten eine große Rechnung gezielt zurück und sichern die relevanten Änderungs-/Antwortreihenfolgen ab.

Zusätzlicher WebKit-Lauf versucht, aber vor dem Browserstart an fehlenden Systembibliotheken gescheitert (`libgtk-4`, `libgraphene`, `libharfbuzz-icu`, `libmanette`, `libhyphen`, `libwoff2dec`, `libGLESv2`). Daher **keinen erfolgreichen WebKit-/Tauri-Nachweis behaupten**. Die bestehende vollständige Editor-/Drive-/Qt-/Release-Suite wurde mangels Anwendungseingriff nicht gestartet. Kein tatsächlicher gepackter Windows-WebView2-, macOS-WKWebView- oder Tauri-Asset-/CSP-Test; Node 22 nicht separat ausgeführt.

## Fachliche Grenzen / Markus-Referenz

Die vorhandenen Spannen sind deterministische Modellannahmen und keine validierten Wahrscheinlichkeitsintervalle. Der Kern bleibt unkalibriert. Die im aktualisierten I01 beschriebene algebraische/probabilistische Methode von Markus ist fachliche Referenz, liegt aber nicht als vollständiger Algorithmus, Parameter-/Verteilungssatz oder gepaarter unabhängiger Messdatensatz vor. Keine Formel wurde erfunden oder als übernommen bezeichnet.

`ACTORIST_COMPARISON.md` trennt bekannte Aussagen, fehlende Methodenangaben und eigene Annahmen. Es beschreibt einen fairen privaten Vergleich von Wortbaseline, bestehendem Kern und späteren Kandidaten. „Mindestens so brauchbar wie Markus’ Variante“ bleibt ein **offenes Qualitätsziel**; ein Gleichstand ist nicht nachgewiesen. Automatische Schätzung ohne verpflichtende manuelle Zeitangaben bleibt möglich und Ziel der fachlichen Weiterentwicklung. Messdaten werden nur für Evaluation/Kalibrierung gebraucht.

Weitere Grenzen: keine automatische Audioausrichtung, keine szenenübergreifenden Überblendungen, keine neue natürliche Regieinterpretation oder statistische Verteilungsfortpflanzung. Die Cursorinterpolation ist eine zusätzliche Approximation. Projektion, Structured Clone und Ergebnisübernahme kosten weiterhin Zeit auf dem Hauptthread; nach echter Integration mit dem vorhandenen Schreibperformance-Raster messen. Modellforschung und Adapteränderungen künftig getrennt versionieren und prüfen.
