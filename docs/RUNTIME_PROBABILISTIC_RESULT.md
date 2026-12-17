# Spielzeitprognose: ausführbarer probabilistischer Modellkandidat

Lieferung auf `feature/runtime-probabilistic`, PR #22. Gemeinsame Anwendungsbasis
`ef4f9d977c8f08c05654942230946b4997a5aff8`; aktuelle Vorgaben auf main bis
`e7eee79f1aa90cc4f882bbacf645dd7f7685c15a` berücksichtigt. **Geprüfter Programmstand:
`9c6e3986519cc9a74ed21079de968d60085e3c03`**. Nachfolgende Liefercommits enthalten
ausschließlich Dokumentation und synthetische Prüfnachweise.

## Nutzbares Ergebnis

Im gemeinsamen Editor öffnet **Werkzeuge → Spielzeitmodelle vergleichen …** den
tatsächlich implementierten Vergleich. Er zeigt Wortzeit, unverändertes bisheriges
Modell und Kandidat für Gesamtdauer, Szenen und kumulierte Enden. Parameterprofile,
private Referenzen, lokale Anpassung und exportierbare Vergleiche sind ausführbar.
Der Export lässt sich direkt als Profil wieder laden. Die normale einfache
Story-Room-Spielzeitanzeige arbeitet weiter mit v1.

![Gebauter Vergleich in Chromium, ausschließlich synthetischer Text](runtime-probabilistic-checks/shots/comparison-chromium.png)

[Zweite echte Aufnahme aus WebKit](runtime-probabilistic-checks/shots/comparison-webkit.png).
Beide Bilder stammen aus dem gebauten CI-Paket des genannten Programmstands, nicht
aus einer Entwurfszeichnung. Beide wurden auf lesbare Ergebnisse und sichtbare
Kennzeichnung als unkalibriert geprüft. Der Arbeitsplatz-Prüfstand verwendet eine
synthetische Drive-Konfiguration; diese Lieferung veröffentlicht keine Anwendung.

## Fachliche Entscheidung

Gewählt wurde eine **hierarchische Monte-Carlo-Fortpflanzung durch den vorhandenen
Ereignisgraphen**. Produktions-, Rollen- und Szeneneffekte erzeugen Abhängigkeiten;
positive lokale Lognormal- beziehungsweise Gammaanteile modellieren Restvariation.
Eigene Wort-/Silben-/Satzstrukturmerkmale, getrennte Pausen und eng erkennbare
Anweisungen beeinflussen die Anteile. Exakte Zeiten bleiben exakt, bekannte
Grenzen bleiben erhalten. Unbekannte Obergrenzen bleiben `null`.

Die Startparameter sind veröffentlichte Annahmen, keine gelernten Hörspielwerte.
Eine automatisch erkannte Erzählerrolle erzwingt mangels Daten keine pauschale
Verlangsamung. Emotionale Hinweise erweitern die angenommene Variation; ihre
Geschwindigkeit wird nicht frei erfunden. Unklare Handlung kann zeitlos oder
zeitverbrauchend sein. Die bestehende Standardplatzierung von Musik/Atmo/SFX bleibt
eine ausgewiesene Annahme. Der Ansatz benötigt keine neuen Pflichtfelder.

Jede Ziehung plant Folgen, parallele Enden, Anker und Szenenbetten vollständig.
Kumulierte Quantile stammen aus denselben Pfaden; Szenenquantile werden nicht
addiert. Lokale Variation kann sich über längere Skripte ausgleichen, gemeinsame
Produktions-/Stimmabweichungen bleiben bestehen. Eine optionale gegenläufige
Szenenkomponente ist standardmäßig **ausgeschaltet**, da ihre Stärke unbekannt ist.

Algebraische Summenmomente dienen als ausführbare Kontrolle. Ein Graph aus
mittleren Ereignisdauern allein ist bei Maxima ungeeignet. Beispiel: Zwei unabhängige
Lognormal-Klangdauern mit Mittel je 2 s und CV 0,85 haben ein analytisch erwartetes
Maximum von **2,795864 s**. Der Mittelwertgraph liefert nur 2 s. Die Simulation mit
4096 Ziehungen liefert 2,820919 s bei numerischem Mittelwert-Standardfehler 0,030990 s.
Für eine lineare Kontrollsumme: exaktes Mittel 29,5 s, simuliert 29,462731 s;
exakte SD 3,946905 s, simuliert 3,964457 s bei 16000 Ziehungen.

Gamma liefert bei demselben lokalen Mittel/CV im Maximum einen anderen Wert
(4096 Ziehungen: 2,907848 s). Das ist eine Verteilungs-Sensitivität, kein Beweis
einer empirisch besseren Familie. Algebraische Ausgleichsrechnung wird für den
Sensitivitätsrang genutzt; der lokale Fit verwendet wegen wechselnder kritischer
Überlagerungspfade eine beschränkte robuste Koordinatensuche. Vollständige
[Methodenwahl, Quellen und Herleitung](../shared/runtime-analysis/probabilistic/RESEARCH.md).

## Vergleichsergebnisse: ausschließlich künstliche Referenzzeiten

Der reproduzierbare Datensatz enthält vier erfundene Produktionen mit je drei
Szenen: zwei Training, eine Validierung, eine Test. Die künstliche Aufnahmeuhr nutzt
eine unabhängige Wortzeit plus Gesprächs-/Szenenanteile, nicht die Kandidatenformel.
Alle folgenden Fehler sind **Sekunden**, keine reale Genauigkeitsmessung.
Die fünf numerischen Vergleichs-/Fit-/Methodenberichte wurden zusätzlich zwischen
lokalem Lauf und unabhängiger CI-Ausführung abgeglichen: identische Ergebnisse bei
gleichen Seeds und Node 24.22.3; Rechenzeiten und Plattformangaben sind dabei ausgenommen.

| Verfahren | Test-Szenen-MAE, 3 Szenen | Absoluter Test-Gesamtfehler, 1 Produktion |
| --- | ---: | ---: |
| Wortzeit | 7,550 | 22,650 |
| Bisheriges Modell v1 | 3,650 | 10,950 |
| Kandidat, Startparameter | 4,221 | 12,663 |
| Kandidat, nur synthetisch angepasster Sprachfaktor | 0,612 | 1,514 |

Der unangepasste Kandidat ist hier **schlechter als v1**. Die Anpassung
`speechScale=1,3247847587288655` stammt allein aus sechs Trainingsszenen zweier
künstlicher Produktionen. Test-/Validierungszeiten beeinflussen den Fit nicht.
Das bessere Ergebnis auf einer künstlichen Testproduktion ist kein Nachweis
allgemeiner oder realer Übertragbarkeit.

Kumulierte Enden derselben künstlichen Testproduktion, Sekunden ab Beginn:

| Szene | Künstliches Audioende | Wortzeit | Bisher | Kandidat vorher | Kandidat nach synthetischem Fit |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 19,300 | 12,000 | 14,900 | 14,173 | 17,850 |
| 2 | 38,850 | 24,000 | 31,300 | 30,139 | 37,562 |
| 3 | 58,650 | 36,000 | 47,700 | 45,987 | 57,136 |

Ein zusätzlicher Kontrollfall verwendet absichtlich eine reine Wortuhr ohne Pausen:
Dort gewinnt die Wortbaseline mit Fehler 0; v1 hat Szenen-MAE 3,900 s, der
unangepasste Kandidat 3,329 s. Die Prüfung belohnt den Kandidaten nicht künstlich.
[Rohvergleiche vor Fit](runtime-probabilistic-checks/measurements/comparison-prior.json),
[nach Fit](runtime-probabilistic-checks/measurements/comparison-fitted.json),
[Wortuhr-Kontrolle](runtime-probabilistic-checks/measurements/comparison-word-clock.json)
enthalten auch Bias, MAPE, kumulierte Fehler, Abdeckung und Intervallscore.

Modellbedingte p05/p95 sind **keine empirisch validierten Wahrscheinlichkeitsintervalle**.
Die alten low/estimate/high-Spannen werden dadurch ebenfalls nicht zu solchen.
`calibrated:false` und `intervalsValidated:false` bleiben auch nach dem Mittelwertfit
gesetzt. Numerischer Monte-Carlo-Fehler ist von Prognosefehler strikt zu trennen.

## Automatisierte Prüfung und Schreibpfad

[CI 50042179650](https://github.com/StromschlagProductions/Stromscript/actions/runs/50042179650)
auf Programmstand `9c6e398`: **erfolgreich**, Webbuild/TypeScript und beide
Schreibjobs bestanden; Windowsjob im ausdrücklich browserbezogenen Prüfmodus
übersprungen. [Maschinenlesbarer Abschluss](runtime-probabilistic-checks/ci-result.json).

- 75 Modultests bestanden, 0 Fehler; beide TypeScript-Prüfungen bestanden.
- 8 neue Fälle am gebauten Kandidatenpaket in Chromium/WebKit bestanden,
  einschließlich Profil-Rundlauf, überholter Antwort und kaltem Offlineaufruf.
- Vollständige bestehende Browsersuite einschließlich neuem Anschluss:
  **475 bestanden, 119 durch Test-/Umgebungsbedingungen übersprungen, 0 Fehler**.
  Übersprungene Fälle werden nicht als bestandene Prüfungen gezählt.
- Zusätzlich 42 gezielte Arbeitsplatzfälle bestanden (2 übersprungen),
  6 gebaute Arbeitsplatzfälle, 2 vorhandene kalte Offline-Worker-/PDF-Fälle und
  4 kalte WebKit-Navigationsfälle bestanden.
- Wiederholte Sitzungen mit drei großen Dokumenten und Spielzeitworker sowie
  Schreiben/Undo während PDF-Ausgabe: je 1 Fall bestanden.

Die abschließenden Browsernachweise stammen aus offiziellen Ubuntu-24.04-CI-
Installationen mit echten Chromium-/WebKit-Abhängigkeiten. Frühere lokale
WebKit-Vorprüfungen verwendeten bereitgestellte Bibliotheken und eine deaktivierte
Hostprüfung; sie sind nicht die Grundlage der abschließenden Pass-Aussage.

Der vorhandene Kern und seine sechs goldenen Ergebnisdigests bleiben bytegleich;
SHA-256 von `shared/runtime-analysis/index.js`:
`32ce971af4bb104b3c80b61306824f56d0cea659de904db1ec555307d33c1cd0`.
Die Modultests decken zusätzlich Reproduzierbarkeit/Unveränderlichkeit, Unicode,
exakte/begrenzte/offene Dauern, Emotion/Negation, Überlagerungen, kumulierte
Quantile, gemeinsame versus lokale Variation, Algebra, Rangmangel, verbotenen
Trainings-/Testdurchgriff und private CLI-Dateiverarbeitung ab.

Der separate Kandidatenworker startet erst auf ausdrücklichen Vergleichsaufruf.
Schreiben invalidiert und beendet ihn sofort; keine neue Simulation je Tastendruck.
Verspätete Antworten werden über Dokument-/Revisionsidentität verworfen. Ein
1800-Block-Skript mit absichtlich verzögerter Antwort, Weiterschreiben, Undo und
Neuvergleich ist Bestandteil der echten Browserprüfungen. Auch kaltes Offline-
Öffnen der Vergleichsansicht wird im gebauten Paket geprüft.

Die vorhandenen 224-Seiten-Schreibprüfungen halten alle unveränderten Grenzen ein:

| Ansichtsskalierung | Dev-P95, 64 Zeichen | Paket-P95, 32 Zeichen |
| --- | ---: | ---: |
| 125 % | 29 ms | 32 ms |
| 150 % | 34 ms | 35 ms |

Devfälle enthalten Seiten-/Fortlaufansicht, Dokumentmitte/-ende und simulierten
Drive-Upload. Paketfälle messen Drive-off. Das ist kein echter Google-Geräteabgleich.
[Vollständige Budgets und Einzelmessungen](runtime-probabilistic-checks/).

Rechenaufwand bei 512 Ziehungen auf dem Linux-CI-Runner: 27 Blöcke 18,5 ms,
1830 Blöcke 625,2 ms, 4100 Blöcke 1428,1 ms. Das sind einmalige Entwickler-
Rechenzeiten, keine Eingabelatenzen und kein Hardwareversprechen. Der große Auftrag
läuft im abbrechbaren Worker. Gemeinsame Unsicherheit verschwindet dabei nicht
künstlich: relative SD des langen Beispiels etwa 0,10.

## Reproduzieren und privat kalibrieren

```sh
npm ci --prefix web
node --test shared/runtime-analysis/test/*.test.js
web/node_modules/.bin/tsc -p shared/runtime-analysis/test/tsconfig.json
node shared/runtime-analysis/examples/probabilistic-benchmark.mjs /tmp/stromscript-kontrollen
npm --prefix web run dev
```

Danach die reguläre lokale `/Stromscript/`-Route öffnen und den genannten
Werkzeuge-Befehl verwenden. Node ist nur eine Entwickler-/Referenzaufbereitungs-
Voraussetzung. Das fertige Web-/Tauri-Paket läuft ohne Node, KI oder Netzwerk.
[API und konkrete Worker-/Build-Aufrufe](../shared/runtime-analysis/probabilistic/INTEGRATION.md).

Die [private Kalibrierungsanleitung](../shared/runtime-analysis/probabilistic/LOCAL_CALIBRATION.md)
enthält ausführbare `prepare`, `evaluate`, `fit` und `pack`-Aufrufe für GARWINDEL und
CALVARIA. Sie erzeugt automatisch passende Skripthashes und Szenen-IDs. Unbekannte
Messwerte bleiben leer; ~6000/~7920 s bleiben ungefähre Herkunftsnotizen und werden
nicht trainiert. Exakte Szenen-/Schnittzuordnung und getrennte unabhängige
Produktionen sind nötig. Die optionale Referenzpflege ist keine Autorenpflicht.
Private Originalskripte/-messdaten sind in dieser Lieferung nicht enthalten.

## Integrationsstand und Empfehlung

Modell und Adapter sind getrennt versioniert: Modellgrundlage `4f9e141` mit
Korrekturen `13495dd`, `9747bcd`, `d7c956a`, `9c6e398`; App-/Workeranschluss
`091007c` und Profil-Rundlauf `6bfb247`. Es gibt keine Änderung an Codex-B-Dateien
`runtime-host.ts`, `timeline/*`, `workshop.ts` oder `main.ts`, an Drive, Rust/Tauri,
Qt oder der Schriftintegration. Ein fünfzeiliger dynamischer Menühook in
`refinement.ts` ist der einzige Anschluss in vorhandenem App-Code.

Empfehlung: den Kandidaten zunächst als geprüften **Vergleich** übernehmen,
Standard v1 erhalten und die reale private Datengrundlage aufbauen. Browser und
Desktop nutzen dieselben ES-Module und den bestehenden Worker-/CSP-Weg. Ein neuer
kombinierter Windows-/WebView2-/GDI-Paketlauf wurde hier nicht durchgeführt; die
[konkreten nativen Integrationspunkte](../shared/runtime-analysis/probabilistic/INTEGRATION.md)
sind dokumentiert. Ein zukünftiger Standardwechsel braucht auch eine passende
Ereignis-/Cursorprojektion; die alten Cursorwerte dürfen nicht mit Kandidatentotals
vermischt werden.

Markus' Originalformel, Verteilungen, Abhängigkeiten, Schätzmethode und vergleichbare
Referenzprognosen sind unbekannt. Die Quellen stützen eine Methodenwahl, keine
deutschen Hörspielkoeffizienten. Freie Regiesprache, Schnittentscheidungen und
Verteilungen ohne Messdaten bleiben fachliche Lücken. **Weder reale Überlegenheit
noch Gleichstand mit ACTORIST sind nachgewiesen.** Das Qualitätsziel bleibt offen.

Berührter Katalogpunkt **I01**; zentrales `docs/BACKLOG.md` wegen paralleler Pflege
unverändert. Eigenes Arbeitsverzeichnis/Branch, keine fremden Branchänderungen,
kein Merge, Release, Deployment oder Austausch der öffentlichen Version.
