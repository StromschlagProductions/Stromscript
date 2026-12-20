# I03 / I23 / I24 · manuelle externe Beratung

Arbeitszweig `feature/ideas-external-consultation`, eigener Worktree `/workspace/Stromscript-consultation`, Ausgangsprodukt `bad67174b34affb989bb83f9fd7321f613365065` vom 20.12.2026.

Dieser Auftrag besitzt Mehrfachauswahl des Ideenpools, manuell kopierte Beratungsaufträge, `stromscript.feedback` Version 1, Antwortnotizbuch und geprüfte Übernahme. Keine API-/Ollama-Anbindung und keine Wiederaufnahme von PR #40.

Die parallele Sitzung behält Menübereinigung und Spielzeit-/Minutenplanung. Dieser Zweig ändert diese Fachlogik nicht. Neue Beratungslogik, Vorlagen und Oberfläche liegen unter `web/src/consultation/`. Notwendige Anschlüsse: `ideas.ts` (eigene Metadaten/Historie und flüchtige Auswahl), `model.ts` (verlustfreier privater Projektwert), `main.ts` (einmalige Initialisierung), `workshop.ts` (Zugang neben vorhandenen Porträts). Allgemeine Menüs und globale Stile bleiben außerhalb dieses Auftrags.

Vor Integration Remote-Produkt und offene Arbeiten erneut einlesen; fremde Änderungen regulär übernehmen. Keine erzwungenen Pushes und keine konkurrierende Veröffentlichung. Anfangsprüfung: keine neue öffentliche Veröffentlichung aktiv; bestehende offene ältere PRs sind nicht die aktuelle Produktgrundlage. Diese Datei und der zugehörige PR sind nachvollziehbare Koordinationshinweise, keine behauptete automatische Benachrichtigung anderer Sitzungen.

Am 20.12.2026 regulär mit Produkt `6d1907bd90feb3c86b669b8148b24b474160bedd` zusammengeführt: B30-Minutenanzeige samt bestehender Runtime-Projektion und I28-Formatfarben bleiben erhalten. Gemeinsame Anschlüsse in `ideas.ts` und `main.ts` wurden gezielt vereinigt, beide Dokumentationsumfänge behalten. Der zugehörige fremde Veröffentlichungslauf bleibt unangetastet.

Bei der gemeinsamen Prüfung zeigte der vorhandene B30-Ziehtest eine nachweislich veraltete frühe Mauskoordinate: Der Planungspunkt existiert bereits vor Abschluss der asynchronen Skriptanalyse; deren Status-/Layoutwechsel verschob ihn zwischen zwei Messungen um etwa 13 Pixel. Nur die Testvorbedingung wurde korrigiert: dieselbe bestehende `data-state=ready`-Bereitschaft wie bei den Timeline-Prüfungen abwarten, dann echtes natives Hover/Down/Move/Up. Unveränderte Vorschau-, Minuten-, Positions- und Speicherassertionen; keine Änderung an Planung oder Berechnung. Lokale Diagnose 2/10 alte Koordinatenfehler, korrigierter Ablauf 10/10 bestanden.

Vor der abschließenden Integration wurden die späteren reinen Produktdokumentationsstände `1d127fe` (B30/I28-Liefernachweis) und `2dfef0b` (vorgemerkte I30/I31/I32) vollständig erhalten. Die einzige inhaltliche Konfliktstelle lag am Katalogende; beide Abschnitte bleiben bestehen, der veröffentlichte B30-Status ersetzt seinen alten Zwischenstand. Ausführbare Dateien entsprechen weiterhin exakt dem qualifizierten Beratungszweig `c4d6b83`. Die vorbereitete lokale Zusammenführung wird erst nach Abschluss der laufenden CI in den Produktzweig übertragen.

Auch der anschließend ergänzte Katalogstand `00edd28` mit I33 (Ideen als Autorenhinweise im Skript) bleibt vollständig erhalten. I33 ist dort ausdrücklich noch kein Implementierungsauftrag und erweitert die laufende Ideenberatungs-Lieferung nicht. Wiederum ausschließlich Dokumentationsabgleich; ausführbare Dateien und Prüfungen bleiben identisch zu `c4d6b83`.
