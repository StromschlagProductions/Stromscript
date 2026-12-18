# Claude – unabhängige Gesamtprüfung von STROMSCRIPT, 18.12.2026

## Auftrag und Ergebnis

Prüfe STROMSCRIPT gründlich und unabhängig am tatsächlich aktuellen gemeinsamen Web-/Windowsprodukt. Lies Quellcode, relevante Tests und konkrete Nachweise selbst. Entwicklungsberichte sind Aussagen, die du prüfst, keine ungeprüft zu übernehmenden Befunde. Gesucht werden praktische Fehler, Datenverlustrisiken, Inkonsistenzen, unnötige Komplexität und Lücken der bestehenden Qualifikation.

Dies ist ein **Prüfauftrag ohne Produktumbau**. Eine eigene isolierte Arbeitskopie/Reviewbranch verwenden. Reproduktion mit synthetischen Dokumenten, temporäre lokale Prüfwerkzeuge und notwendige normale Build-/Testausführung sind erlaubt. Keine Produktdateien, ursprünglichen Testgrenzen oder Ablagen des Nutzers verändern; keine Veröffentlichung, kein Produktmerge, kein neues Release oder Hosting-/Kontowechsel. Bestätigte Fehler anschließend konkret an den Haupt-Codex übergeben. So bleibt deine unabhängige Prüfung von der Reparatur getrennt.

Liefere einen nachvollziehbaren deutschen Bericht unter docs/reviews/CLAUDE_GESAMTAUDIT_20261218_RESULT.md auf einem eigenen Reviewbranch mit erreichbarem PR bzw. Commits. Dazu eine kurze verständliche Zusammenfassung: Welche Fehler sind bestätigt, welche Grenzen bleiben ungetestet, welche wenigen Korrekturen haben zuerst Vorrang? Kein bloßes Architektur-Essay und keine Liste beliebiger Geschmacksänderungen.

## Richtigen Prüfstand bestimmen

Repository: https://github.com/StromschlagProductions/Stromscript

- Veröffentlichtes Produkt: b995f90f18c0501fddbfafcbd14516e8a39841d2, 0.6.4 DEV.
- Web: https://larseickstaedt.de/Stromscript/
- Portable Windows-ZIP: https://github.com/StromschlagProductions/Stromscript/releases/download/v0.6.4-DEV-common-display-b995f90f/STROMSCRIPT-DEV-Windows-x64-b995f90f.zip
- ZIP: 6.735.315 Bytes; SHA256 4c12175d12a82fa3480b481625be1a1caf54ce19a6585e651abe5de411513410.
- Gemeinsamer Integrations-/Publikationsstand zuletzt af7db361cd4d3c64fb5ecd571ba2469e1d2c62f1 in integration/browser-display-current bzw. feature/web-workplace-publication, PR #31. Zusätzliche damalige Commits änderten nur Prüfung/Publikation/Dokumentation.
- Neuester Prüfabschluss: fix/controls064-closure, Programm-/Prüfstand 772aa2580cc01d0159f4543b0a8db49dd58b10d7, Dokumentationskopf feebf053f416b92cd19e14f905963f4fac77c62b, PR #32. Dokumentierte Produktgleichheit zu b995f90f selbst anhand Git-Diffs/Dateiobjekten prüfen. Nicht automatisch aus gleicher Versionsnummer folgern.
- main enthält insbesondere aktuelle Anforderungen und diese Prüfbeauftragung, aber nicht pauschal den aktuellen gesamten Tauri-Produktstand. Keine ältere Qt-/Browserbasis als heutige Anwendung auditieren.

Vor Beginn aktuelle Branchköpfe, PR-/Releasezustände und tatsächlich ausgelieferte Kennung abgleichen; gefundene neuere Veränderungen konkret benennen. Den geprüften Commit einfrieren und im Bericht ausweisen. Relevante spätere Deltas getrennt behandeln, nicht während einer Messung die Quelle wechseln.

## Vorgaben und vorhandene Vorarbeit

AGENTS.md und den **aktuellen** docs/BACKLOG.md auf main lesen, anschließend passende aktuelle Verträge EDITOR_BEHAVIOR.md, FILE_FORMAT.md, SHARED_CONTRACTS.md und die tatsächlichen Web-/Tauri-Build-/Prüfanleitungen. Die aktuellen Quellen und Anwenderentscheidungen gehen widersprechenden historischen Auftragstexten vor.

Wichtige vorhandene Ergebnisquellen in den jeweiligen Branches:
- docs/RESULT_20261217_GESAMT.md und PR #31: Darstellung, tatsächliche Paket-/PDF-/Leistungsqualifikation und Grenzen.
- docs/RESULT_20261217_A.md / PR #29: Import, Rollenidentität, Fortsetzungen, Farben.
- docs/RESULT_20261217_B.md / PR #30: Zoomanker und Modellbeschriftung.
- docs/RESULT_20261218_CONTROLS_CLOSURE.md / PR #32: spätere Bedienprüfungen, Reproduktion und korrigierte Testansteuerung.
- Frühere Architekturprüfung docs/reviews/ARCHITECTURE_REVIEW.md aus review/architecture-i21 / PR #8 als Vorarbeit. Nicht bloß den alten Neuaufbauvorschlag erneut abschreiben; prüfen, was im aktuellen Produkt noch zutrifft.

Ziel des Produkts: schnelles, klassisches Hörspielschreiben wie in einem schlichten Drehbucheditor. Gemeinsamer Web-/Tauri-Kern, offline ohne KI benutzbar. Keine Pflichtkarten, Formulare, Beatpflege, Dashboards oder Cloudpflicht. Originale Courier Prime, reguläre 12 pt, DIN A4. Browserdarstellung und verlässliche PDF-Ausgabe sollen konsistent sein. Der separate GDI-Zeichendienst wurde bewusst entfernt; ihn nicht als Lösung zurückempfehlen oder Fade-In-Bildschirmrasterung auf jeder Hardware erzwingen.

## Prüffelder

### 1. Schreiben, Zustände und Navigation

Tab-/Enter-/Rückwärtsregeln, Rollen-/Szenenvorschläge, Spielanweisungen, Einfügen/Clipboard, Auswahl, Cursor und Fokus prüfen. Gruppierung von Textänderungen sowie Undo/Redo, Wechsel kurzer/langer Dokumenttabs, Rückkehr aus Story Room und mehrere offene Projekte berücksichtigen.

Zoomanker bei allen angebotenen Stufen und beiden Ansichten prüfen: richtiges Dokument und reale sichtbare Textstelle, keine Überschreibung durch späte Font-/Layout-/Restoreantwort. Normales Scrollen und bewusste Maus-/Tastatur-/Szenennavigation müssen den temporären Anker korrekt ablösen. Zoom verändert weder Inhalt noch PDF-/Umbruchgeometrie. Fehler auch bei schnellen Folgen, Schließen und erneuter Aktivierung untersuchen.

Die bekannte obere Ausrichtung beim rechten Szenennavigatorsprung (B23) ist bewusst noch Folgearbeit. Als bekannt kennzeichnen; mögliche weitere Auswirkungen trotzdem benennen.

### 2. Schärfe, Seitenbild und tatsächliche Ausgabe

Prüfe originale Schriftdateien und deren Laden, aktivierte Schnitte, Fallbacks, reguläre Größen, allgemeine CSS-/Compositingregeln und unnötige native Sonderwege. Der bekannte B08-Befund beschreibt eine kurz leicht weichere einzelne Webzeile beim Skripttabwechsel, nach Rückkehr wieder scharf. Er wurde nicht gleichartig reproduziert. Unterscheide reale Glyphen-/Rasterveränderung, Fontwechsel, Pixelposition, Auswahl/Caret und reine Layoutverschiebung.

Gezielte zeitliche Vorher-/Nachher-Aufnahmen an denselben sichtbaren Textstellen bei 125/150 %, vor einer aufwärmenden Interaktion und nach Tab-/Fokus-/Cursorwechseln. Schriftladestatus und relevante Umgebungsdaten festhalten. Keine Schärfeabnahme nur aus gleichen Boxmaßen, einem geladenen Fontstatus oder einer Diagnoseprüfung ableiten. Kein Anspruch auf universelle Pixelidentität aller Geräte.

Seitenränder, Takes, Rollen, Dialoge, Spielanweisungen, Fortsetzungsnamen samt mehrzeiliger Platzreserve, Titelblatt, Zeilen-/Seitenumbrüche und Nummern gegen **wirklich exportierte** durchsuchbare PDFs vergleichen. Eingebettete Fonts und Originalgrößen unabhängig lesen, nicht nur Generator-Daten mit sich selbst vergleichen. Bekannte spätere Millimeter-Feinabstimmung von tatsächlichen Konsistenzfehlern trennen. Hardwaredruck nur als geprüft angeben, wenn er tatsächlich erfolgt ist.

### 3. Speichern, Wiederherstellung und Google Drive

Lokale Datei-/Browserablage, normaler Speichernweg, Speichern unter, Hauptziel/Exportkopie und Quittungen unterscheiden. Absturz-/Neustart-/Abbruchfälle, Schreibfehler und konkurrierende Fassungen gezielt prüfen. „Gespeichert“ darf keine veraltete oder andere Dokumentfassung bestätigen.

Geräteabgleich/Warteschlange, verspätete Upload-/Downloadantworten, Konflikte, Kontowechsel, Offlineeingabe, Neustart und Wiederverbindung bewerten. Tatsächlich erhaltene Daten statt bloßer grüner Statusfarbe prüfen. Nutzerablagen und externe Projekte nicht zurücksetzen. Simulierte Dienste als Simulation benennen; keine echte Live-Konto- oder Zwei-Geräteprüfung behaupten, wenn nicht verfügbar.

### 4. Import, Identität und Dateiformat

Tatsächliche Importwege, gespeicherte Originalquelle, unbekannte Felder, Absätze, Rollen, Casting-/Personen-/Projekt-IDs und Sprechzusätze prüfen. Großschreibung kann Zeichenlängen und sichtbare Namen verändern: getrennte ß-/ss-Identitäten, Cursor-/Auswahlabbildung, Undo und erneutes Öffnen betrachten. Belegte Altimporte und normale native Autorenbestände korrekt unterscheiden.

Importfarben und tatsächliche Besetzungsdoppelungen prüfen; beabsichtigte Cast:-Autorenzeilen nicht als Fehler nur wegen ihres Textpräfixes löschen. Fehler-/Mehrdeutigkeitsfälle sollen Quelle erhalten und keine stillen Zusammenlegungen auslösen. Erhalt der Daten beim Update und kompatiblen Rückweg überprüfen.

### 5. Story Room, Laufzeit und übrige vorhandene Fachfunktionen

Timeline, Szenensprünge, Figurenfilter/-spuren, Modellphasen, Kategorien und Anzeigeaktualisierung sollen dieselbe aktuelle Dokumentidentität/Revision verwenden. Kontextbezogene Ergebnisse dürfen nicht verspätet im falschen Projekt erscheinen. Menüs, Casting, Koordination und Sprecher-/Produktionsausgaben nach risikobasierter Auswahl mitprüfen.

Bisheriges Spielzeitmodell bleibt Standard, probabilistischer Kandidat optional. Ereignisüberlagerungen, kumulierte Zeiten und Vorschlags-/Vergleichsstatus auf plausible korrekte Implementierung prüfen. Synthetische Tests und Kalibrierwerkzeuge beweisen keine reale Prognosegenauigkeit oder ACTORIST-Gleichstand. Kein unbekanntes fremdes Modell erfinden.

Sichtbare GEORGE-/STEVEN-Porträts sind bislang visuell; noch nicht integrierte Ollama-/StoryForge-/Sprach-/Fassungsmodule nicht als bereits vorhandene Funktion bewerten. Freies Schreiben und Fachfunktionen müssen ohne KI vollständig benutzbar sein.

### 6. Leistung, Lebensdauer und Fehlerbehandlung

Langes Skript, Schreiben/Löschen, Scrollen, Zoom, Tabwechsel und bewusster PDF-Aufruf sollen reaktionsfähig bleiben. Bestehende ci/performance/budgets.json unverändert verwenden. Controllerjitter und Messfehler getrennt von tatsächlichen Appausreißern bewerten. Keine Apppriorität, künstliche Eingabeverlangsamung oder abgeschaltete Fachfunktion einsetzen, um Zahlen zu verschönern.

Lebensdauer von Workern, Listenern, FontFaces, Ansichtsankern und Dokumentreferenzen über wiederholtes Öffnen/Schließen prüfen. Begrenzte Heapmessung beweist kein langfristig stabiles natives Speicherverhalten. Kalten Start, erneut geladenes Projekt, Fontfehler und zurückgebliebene asynchrone Aufträge berücksichtigen; OCR-Oberflächenerkennung ist keine präzise interne Startzeitmessung.

### 7. Desktopgrenze und Datenschutz

Defensive Quellprüfung der Tauri-Berechtigungen/CSP, begrenzten Datei-/Fontbefehle, Pfad-/Dateigrants, OAuth-/Tokenablage und erlaubten Netzwerkwege. Prüfen, ob GDI-Abhängigkeiten tatsächlich aus dem Paket entfernt sind und aktuelle Datei-/OAuth-Dienste erhalten bleiben. Portable Lieferung braucht keinen Installer, Node oder Python beim Nutzer.

Nur synthetische Daten und isolierte Testprofile verwenden. Keine Zugangsdaten, privaten Skripte oder vollständigen Nutzerpfade in Logs/Bericht/Artefakte übernehmen. Keine fremden Onlinekonten oder Dienste aktiv angreifen; keine nicht beauftragten Änderungen an laufender öffentlicher Anwendung.

### 8. Aussagekraft der Tests und Lieferidentität

Nicht nur Testzahlen zählen. Prüfen, ob Assertions die richtige Eigenschaft und tatsächlich den gebauten aktuellen Programmstand erfassen. Schwächungen, still ausgelassene Kombinationen, veraltete Dokumentpositionen, aufwärmende Interaktionen und Unterschiede zwischen Vite-/Paket-/Offline-/Windowsmodus beachten.

PR #32 ist wichtig: Der DOM-Scroll des alten Tests arbeitete gegen den absichtlich gehaltenen Zoomanker; die neue Steuerung verwendet echtes Mausrad und beobachtet vollständige Browserbewegung. Ein zweiter Recorderfehler betraf den fehlenden Animations-Ausgangsframe. Prüfe, ob die Änderungen belegbar nur die Testansteuerung berichtigen und die alten Anforderungen erhalten. Auf 772aa25 sind gezielte 76 Fälle und die vollständige vierteilige PR-Matrix erfolgreich. Vorherige rote Läufe bleiben als Historie erhalten.

Der allgemeine PR-Windowsjob prüft die eigenständige Qt-Rückfallversion; sein Bestehen ist **kein** neuer Tauri-Paketnachweis. Die echten Tauri-/WebView2-Paketprüfungen des veröffentlichten Produkts getrennt bewerten. Offenen Integrationsstatus von PR #32 und tatsächliche Prüfkonfiguration im Integrationszweig benennen.

## Vorgehen, Tiefe und Abbruchgrenzen

Zunächst Architektur und kritische Zustands-/Datenwege nachvollziehen, dann anhand konkreter Risiken gezielte Reproduktionen wählen. Bestehende valide Vorarbeiten nutzen; keine zweite vollständige Testinfrastruktur oder blind wiederholte nächtliche Vollmatrizen. Notwendige Abhängigkeiten installieren ist erlaubt. Nicht verfügbare native Windows-/GPU-/Live-Kontoumgebung präzise angeben und alternative Quell-/Browserprüfung liefern, keinen Ersatz als nativen Beweis ausgeben.

Nicht an der ersten trivialen Beobachtung aufhören, aber auch nicht nur zur Vollständigkeit hunderte hypothetische Probleme sammeln. Vor einer Empfehlung verifizieren, ob der betreffende Code aktiv ist und die Folge tatsächlich eintreten kann. Bestehende bekannte Folgepunkte B23/B24, Dual Dialog, A4-/Millimeteroptionen und echte Ollama-Anbindung gesondert auflisten; sie sind keine überraschenden Regressionen dieser Lieferung.

## Ergebnisformat

1. Geprüfter Commit, tatsächliche Produkt-/Teststände, Umgebung und Umfang.
2. **Bestätigte Befunde zuerst**, nach Schwere sortiert: Datenverlust/Sicherheit/Absturz, blockierte oder falsche Bedienung/Ausgabe, sonstige reproduzierbare Mängel. Jeden Befund mit Dateipfad und Zeile, konkretem Auslöser, beobachteter Folge, kurzem Reproduktionsweg und kleinstmöglicher sachlicher Reparaturrichtung belegen.
3. Begründete Verdachtsfälle separat, mit fehlendem Nachweis und nächster geeigneter Prüfung. Nicht mit bewiesenen Fehlern vermischen.
4. Durchgeführte Prüfungen und tatsächliche Resultate einschließlich negativer Ergebnisse und Grenzen.
5. Abschließende kurze Prioritätenliste für den Haupt-Codex: Was muss vor dem nächsten regulären Einsatz behoben werden, was kann warten, was ist bereits ausreichend abgesichert? Bei ausbleibenden wesentlichen Funden ausdrücklich so berichten, ohne Fehler zu erfinden.
6. Produkt-/Architekturempfehlungen auf belegte Probleme beschränken. Keine neue Engine, Frameworkmigration, große Menü-Neugestaltung oder pauschalen Neuaufbau allein wegen Stilpräferenz.

Bericht und ausschließlich synthetische Reproduktionsbelege reichen als Reviewlieferung. Keine Reparaturimplementierung oder Produktveröffentlichung in diesem Auftrag. Der koordinierende Planungs-Chat prüft anschließend Befunde und formuliert daraus bei Bedarf klar abgegrenzte Folgeaufträge für den Haupt-Codex.
