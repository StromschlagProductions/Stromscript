# Zoomanker und Phasentitel – echte Browseraufnahmen

Programm `887532fe176156567c0dac1c2615732f8286ec6c`, [bestandener CI-Lauf](https://github.com/StromschlagProductions/Stromscript/actions/runs/50148388092). Die PNGs stammen unverändert aus dem tatsächlichen STROMSCRIPT-Editor in Chromium/WebKit, nicht aus Mockups. Ausschließlich synthetischer Prüftext. Keine Behauptung eines Windows-Paketnachweises.

| Ansicht | Chromium | WebKit |
| --- | --- | --- |
| Heldenreise, alle zwölf Phasen, 1600 × 1000, UI 100 % | [Aufnahme](Heldenreise-1600-UI100-chromium-Anfang.png) | [Aufnahme](Heldenreise-1600-UI100-webkit-Anfang.png) |
| Heldenreise, 420 × 900, UI 200 %, linkes Ende | [Aufnahme](Heldenreise-420-UI200-chromium-Anfang.png) | [Aufnahme](Heldenreise-420-UI200-webkit-Anfang.png) |
| Dieselbe schmale Ansicht, rechtes Ende mit „Entscheidende Prüfung“ | [Aufnahme](Heldenreise-420-UI200-chromium-Ende.png) | [Aufnahme](Heldenreise-420-UI200-webkit-Ende.png) |
| Sichtstelle im langen Skript, Zoom 100 % | [Aufnahme](Zoom-pages-100-chromium.png) | [Aufnahme](Zoom-pages-100-webkit.png) |
| Dieselbe Sichtstelle, Zoom 150 % | [Aufnahme](Zoom-pages-150-chromium.png) | [Aufnahme](Zoom-pages-150-webkit.png) |

[measurements.json](measurements.json) enthält die gemessenen semantischen Textanker und Zoomfolgen, Framefolgen bei verspäteten Antworten, Tabnachweise, Modell-/Breiten-/UI-Kombinationen und SHA-256 der Original-PNGs. Die maximal gemessene Zoomabweichung beträgt 0,984375 CSS-px bei einer Grenze von 1 CSS-px. Das vollständige CI-Artefakt enthält darüber hinaus 125-%- und fortlaufende Aufnahmen sowie alle übrigen UI-Skalierungen.

Die Beschriftungsfelder behalten 14 px und ganze Wörter. In schmalen Ansichten kann die gemeinsame Szenenachse horizontal gescrollt werden; die beiden Endaufnahmen dokumentieren diesen vorhandenen Bedienweg. Das separate schmale Phasenband erhält die exakten Zeitproportionen unter den lesbaren Beschriftungsreihen.

Ergebnisse und Integrationsstellen: [RESULT_20261217_B.md](../RESULT_20261217_B.md).
