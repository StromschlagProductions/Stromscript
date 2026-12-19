# Ergebnis B23/B24 – Szenennavigation

Rechter Klapppfeil und obere Szenenausrichtung sind implementiert. Übergabe ist PR #38 gegen `integration/audit33-repairs`; noch keine Integration oder Veröffentlichung.

## Grundlage und Fachcommits

Auftrag: `main` f4d6796d6c0357e398d87bb35c54348dd93b8df3, vollständig gelesen, mit aktuellen AGENTS-, Katalog-, Verhaltens-, Format- und Prüfverträgen abgeglichen. Eigener Checkout/Branch `feature/scene-navigation-controls`, Basis e4a2f285c22bce21d159f9bc14899c8a92bf7e5e. Vor dem ersten Produktcommit erneut Remote-Heads und PR #36 kontrolliert: gemeinsamer Audit33-Stand bereits als b0d322cc veröffentlicht und qualifiziert; ältere Integration af7db361 nicht als Produktbasis verwendet. A/PR #35, B25/PR #34 und K1 sind in dieser Basis enthalten. Keine erneute Übernahme, kein Merge von PR #33. Logo/PR #37 bleibt gesondert.

- `8e0f0fda`: B24. Vorhandenen Splitter erweitern; separate offene Wunschbreite, aktuelles Clamp und Bewegung. Gemeinsame Wege für Pfeil/F6/Szenenmenü/Fokusmodus, dynamische Kopfgeometrie, Statuszugänglichkeit.
- `4956c603`: B23. Stabile Szenen-ID im aktiven Dokument auflösen, nach dem beabsichtigten Cursorwechsel 8 CSS px oberen Abstand im bestehenden Zoomanker festlegen. Kein zweiter konkurrierender Scrollcontroller.
- `b0265551`: gezielte plattformübergreifende Eingabe-, Bewegungs-, Layout- und PDF-Prüfungen.
- `c9e55a4c`: B24-Kopfbereich beim Einklappen in einer Zeile halten; explizite Enter-Bedienung und Auswahlprüfung.
- `00561806`: echte Windows-Fenstergrößen und zusätzliche OS-Aufnahmen, ohne Viewport-Emulation.
- `7ac0494b`: WebKit-Auswahl beim Ziehen schützen, Mausbedienung ohne Fokusraub und erreichbare Menüs bei hoher UI-Skalierung.
- `dc3bcd1e`: tatsächliche Seitenumbruchpositionen als Werte vergleichen (zusätzliche Prüfmetrik).
- `b0865872`, `a9b5e54d`: das tatsächliche Windows-Hauptfenster adressieren und Clamp mit einer Wunschbreite oberhalb der nativen Mindestfensterbreite prüfen.
- `895a4ee1`: Konfliktanzeige auch bei 900 px, linker Leiste und UI 200 sichtbar halten.

## Verhalten und Grenzen

Die bisherige Geräteeinstellung `stromscript-navigator-width` bleibt gültig. `stromscript-navigator-open-width` merkt nur die letzte bewusst eingestellte offene Breite; weder Animation noch Fenster-Clamp ersetzen sie. Rechts schließt nach rechts und kehrt aus laufender Bewegung um; reduzierte Bewegung verwendet die vorhandene Einstellung. Beide Leisten bleiben unabhängig. Keine Änderung an Zoomstufe, Originalschrift, Schriftrasterung oder Druckmaßen.

Ein Szenenklick ersetzt die bisherige Leseposition durch ein explizites Ziel des aktuellen Dokuments. Pagination-, Font- und Layoutantworten werden an diesem Ziel ausgerichtet. Tatsächliches Scrollen oder neue Textbedienung löst es; Aktivierungs-/Revisionsgrenzen verhindern Antworten für alte Tabs. Danach hält B20 wieder die jeweils betrachtete Textstelle. Die letzte Szene nutzt ausschließlich eine Scrollreserve als Geschwisterelement des Papiers; weder Dokumentmodell noch Mess-/Exportbaum enthalten zusätzliche Absätze oder Seiten.

Die Bilder verwenden ausschließlich das gemeinsame synthetische Studiofixture. Windows-Aufnahmen stammen aus einer gebauten, gezippten, entpackten und dateiweise gehashten Tauri-EXE. CDP-WebView-Aufnahmen und OS-Aufnahmen werden getrennt beschriftet. Der native Prüfprozess zeigt den bestehenden TESTMODUS-Titel wegen skriptgesteuerter Dateidialoge; das ist keine Auslieferung.

## Integrationshinweise

Den PR als gesamtes Delta übernehmen. Dateien: `writing-workspace.ts`, `navigator-controls.css`, die F6-/Menürouten in `main.ts`, die gezielte Containerregel in `style.css` und Übergangsregel in `workshop.css`; für B23 `script-navigation.ts`, `zoom-anchor.ts`, `navigation-viewport.css`. Neue Tests und Konfiguration sind enthalten. Keine Logoassets, Rollen-/Importdaten, Tabregeln, Dateiformate oder Skript-Schriftregeln geändert.

Erwartete Konfliktstellen bei späteren unabhängigen Arbeiten: Kopfgeometrie in `writing-workspace.ts`/`workshop.css` und F6-Route in `main.ts`. Die Logoänderung benötigt keine Rücknahme oder neue Markenkopfvariante. `style.css` verliert ausschließlich die überholte `.no-nav main`-Breitenregel, damit die vorhandene linke Leiste weiter abgezogen wird. Ein konfliktfreier `git merge-tree` mit dem aktuellen separaten Logo-PR-Kopf `5098d7f1` wurde zusätzlich geprüft; diese Prüfung hat nichts gemergt. Die gemeinsame Funktions-/Schärfe-/Leistungsschlussqualifikation und Web-/Windows-Veröffentlichung bleiben beim Haupt-Codex; bestehende Schwellen unverändert.


## Tatsächlich ausgeführte Prüfungen

| Stand / Lauf | Ergebnis und Umfang |
| --- | --- |
| Lokaler Chromium-Produktionsbuild | TypeScript/Vite/Offline-Paket erstellt; betroffene Workspace-/Bedienprüfungen zuletzt 9 bestanden. Neue B23-Fälle in beiden Ansichten/Profilen offline bestanden; B24 einschließlich 600/900 px und UI 200 gezielt bestanden. |
| [Vollständiger Browsernachweis 50276363325](https://github.com/StromschlagProductions/Stromscript/actions/runs/50276363325/job/155074752677) | **28 bestanden** in Chromium/WebKit, anschließend **14 bestanden** im tatsächlichen gebauten Offline-Paket. B23 Classic/Compact × Seiten/fortlaufend × 50/75/100/125/150/200; erste/mittlere/letzte Szene, Wiederholung, Richtungswechsel, echte Räder/Klicks, letzte gültige Aktivierung, verzögerte Fontantwort, manuelles Lösen, Strg-Mausrad. |
| [Echter Windows-Gesamtnachweis 50277135160](https://github.com/StromschlagProductions/Stromscript/actions/runs/50277135160/job/155073801497) | **10 von 11 bestanden**, darunter alle B23-Profile/Ansichten bei 125/150, schnelle Wechsel und erste B24-Bedienfolge mit echten 1600×1000/900×760-Fenstern und OS-Aufnahmen. Der verbleibende Clamp-Test verlangte fälschlich 894 px trotz kleinerer Wunschbreite 780; für echtes Clamping jetzt Wunschbreite 1100. Kein Produktfehler aus diesem Vergleich. |
| [Erster tatsächlicher Windows-Build 50273740356](https://github.com/StromschlagProductions/Stromscript/actions/runs/50273740356/job/155062320744) | **25 bestanden** einschließlich der bestehenden B20-Zoomfälle und Dateimenüpfade; zusätzlich 48 Rust-Tests. Diese frühen Aufnahmen benutzten CDP-Viewportgrößen; sie werden nicht als Beleg physisch veränderter Fenster ausgegeben. |

Die **abschließende B24-Nachprüfung [50294605108](https://github.com/StromschlagProductions/Stromscript/actions/runs/50294605108)** ist vollständig grün: **4 Browserfälle in beiden Engines, weitere 4 am gebauten Offline-Paket und 2 in der tatsächlich gebauten/gezippten/entpackten Windows-Anwendung**, dort mit 125/150 Prozent, tatsächlichen Fenstergrößen und Originalaufnahmen. Zusätzlich bestehen 48 Rust-Tests im Buildlauf. Der korrigierte Clamp-Vektor und die Fehleranzeige bei UI 200 / 600 bzw. 900 px sind enthalten. B23-Code und alle Schrift-/Geometriequellen sind gegenüber dem bestandenen vollständigen Browser-/nativen B23-Nachweis objektgleich. Die letzte Produktänderung betrifft ausschließlich die Darstellung sichtbarer Fehler-/Konfliktmeldungen im Kopfbereich; keine neue vollständige Schärfe-/Leistungsmatrix wurde dafür eingeführt.

Die Messungen lösen die Szenen-ID im aktiven Dokument auf und messen den ersten tatsächlichen Buchstaben relativ zum realen Schreibviewport. Im gebauten Browserpaket liegen die 192 dokumentierten Ziele zwischen 7,4375 und 8,9688 CSS px; im echten Windows-Fenster liegen die 32 Profil-/Ansichtsziele zwischen 8 und 8,8985 px. Grenze bleibt 8 ± 1 CSS px. Der vollständige Überschriftbereich liegt jeweils im Viewport. Der rechte Listenscroll bleibt erhalten, abgesehen von höchstens einem Browser-Rundungspixel beim Sichtbarmachen des geklickten Listeneintrags.

Dokumentobjekt, Dirty-Markierung und Auswahl werden bei Panelaktionen verglichen; Szenennavigation erhält den beabsichtigten Cursorwechsel. Tatsächliche Seitenumbruchpositionen, physische PDF-Seitengrößen und dekodierte PDF-Inhaltsströme bleiben gleich. Ein real getippter Kontrolltext lässt sich nach sämtlichen Sprüngen mit Undo vollständig zurücknehmen. Bewegungsmessung startet vor dem Klick und enthält Anfang, Zwischenbreiten und Ende; keine gesetzten Scrollpixel werden als Ersatz für Benutzerbedienung gewertet.

Vorversuche bleiben nachvollziehbar: Lauf `50273740356` reproduzierte WebKit-Auswahländerung beim Splitterziehen; `7ac0494b` behebt das, spätere WebKit-Panelprüfungen bestehen. Lauf `50275749511` enthielt einen Referenzvergleich statt Wertevergleich der neu erfassten Umbrucharrays sowie eine zu breite Fensterenumeration im Aufnahmehelfer. Diese Prüfwerkzeuge wurden gezielt korrigiert, ohne Schwellwerte oder Produktinvarianten zu lockern. Auf unverändertem e4a2f285 schlägt die neue B23-Ausrichtungsprüfung erwartungsgemäß fehl (Überschrift unten statt oben).


## Finaler Programmstand und echte Aufnahmen

Produktcode: `895a4ee168f66a03d3a04cadcad3c01eb52ed963`, Tests zuletzt `a9b5e54dd83c93ecbc0799fe72a3532a39ba24c4`. Der vollständig grüne letzte Prüflauf baut `a0aa7d3fb2b7b167ea6724105163b14a1f196fd2`; gegenüber dem Featurestand unterscheidet sich dieser Stand ausschließlich durch das getrennte CI-Rezept. `git diff --exit-code` für `web`, `shared`, `desktop-tauri`, `fonts`, `assets` besteht. Der anschließende Übergabecommit ändert nur Bericht und B23/B24-Katalogstatus.

Die intern geprüfte Datei heißt **STROMSCRIPT.exe**, SHA256 `054a2df73452aa3abf0e5d450d4326381ab2b9117ec62f9f1a7c51c3466db840`. Das interne ZIP hat SHA256 `3d923c00b84849bb25916df5508edb5f7ba92d3b8fe41ad05138e4a6cc1eee10`. Es wurde erstellt, vollständig entpackt und jede Paketdatei erneut gehasht. Kein Installer, Produktrelease oder Webdeployment durch B; die EXE ist kein eigener öffentlicher Download.

[Originalbilder, Herkunftsbelege und Messprotokolle](https://github.com/StromschlagProductions/Stromscript/tree/c59dda7b74dabb38ff4c23ca154d1584db7dbe03/docs/navigation-20261218/final) liegen auf einem getrennten Nachweiszweig. Die PNGs sind unveränderte Originalaufnahmen. Gemessene Fensterrechtecke belegen tatsächliche 1600×1000 beziehungsweise 900×760 Clientpixel auf einem 1920×1080-Windows-Desktop; keine CDP-Größenemulation für diese finalen Windowsbilder. Die Standardbilder zeigen CALVARIA Classic, Skriptzoom 150 und `shared/fixtures/studio-v1.json`; zusätzlich ist ein 125-Prozent-Bild enthalten.

| Aufnahme | Browser, gebaut und offline | Tatsächliche Windows-EXE |
| --- | --- | --- |
| Rechte Leiste offen | [Chromium](https://github.com/StromschlagProductions/Stromscript/blob/c59dda7b74dabb38ff4c23ca154d1584db7dbe03/docs/navigation-20261218/final/browser/01-rechts-offen-150-chromium.png) | [Windows](https://github.com/StromschlagProductions/Stromscript/blob/c59dda7b74dabb38ff4c23ca154d1584db7dbe03/docs/navigation-20261218/final/Windows/01-rechts-offen-150-Windows.png) |
| Rechte Leiste geschlossen | [Chromium](https://github.com/StromschlagProductions/Stromscript/blob/c59dda7b74dabb38ff4c23ca154d1584db7dbe03/docs/navigation-20261218/final/browser/02-rechts-geschlossen-150-chromium.png) | [Windows](https://github.com/StromschlagProductions/Stromscript/blob/c59dda7b74dabb38ff4c23ca154d1584db7dbe03/docs/navigation-20261218/final/Windows/02-rechts-geschlossen-150-Windows.png) |
| Beide Leisten geschlossen | [Chromium](https://github.com/StromschlagProductions/Stromscript/blob/c59dda7b74dabb38ff4c23ca154d1584db7dbe03/docs/navigation-20261218/final/browser/03-beide-geschlossen-150-chromium.png) | [Windows](https://github.com/StromschlagProductions/Stromscript/blob/c59dda7b74dabb38ff4c23ca154d1584db7dbe03/docs/navigation-20261218/final/Windows/03-beide-geschlossen-150-Windows.png) |
| Schmale Ansicht | [600 px](https://github.com/StromschlagProductions/Stromscript/blob/c59dda7b74dabb38ff4c23ca154d1584db7dbe03/docs/navigation-20261218/final/browser/04-schmal-150-chromium.png) | [Echte 900 px](https://github.com/StromschlagProductions/Stromscript/blob/c59dda7b74dabb38ff4c23ca154d1584db7dbe03/docs/navigation-20261218/final/Windows/04-schmal-150-Windows.png) |
| Szene oben ausgerichtet | [Chromium](https://github.com/StromschlagProductions/Stromscript/blob/c59dda7b74dabb38ff4c23ca154d1584db7dbe03/docs/navigation-20261218/final/browser/05-szene-oben-150-chromium.png), [WebKit](https://github.com/StromschlagProductions/Stromscript/blob/c59dda7b74dabb38ff4c23ca154d1584db7dbe03/docs/navigation-20261218/final/browser/05-szene-oben-150-webkit.png) | [WebView-Inhalt](https://github.com/StromschlagProductions/Stromscript/blob/c59dda7b74dabb38ff4c23ca154d1584db7dbe03/docs/navigation-20261218/final/Windows/05-szene-oben-150-Windows.png), [vollständige OS-Aufnahme](https://github.com/StromschlagProductions/Stromscript/blob/c59dda7b74dabb38ff4c23ca154d1584db7dbe03/docs/navigation-20261218/final/Windows/05-szene-oben-150-Windows-OS.png) |

Die numerischen [Messwerte](https://github.com/StromschlagProductions/Stromscript/tree/c59dda7b74dabb38ff4c23ca154d1584db7dbe03/docs/navigation-20261218/final/measurements) enthalten beide Bewegungsverläufe, alle acht Browser- und vier nativen B23-Kombinationen. Die ursprünglichen vollständigen CI-Artefakte bleiben zusätzlich im jeweiligen Lauf verfügbar. [Prüfrezept des letzten Builds](https://github.com/StromschlagProductions/Stromscript/blob/a0aa7d3fb2b7b167ea6724105163b14a1f196fd2/.github/workflows/scene-navigation-proof.yml).

**Verbleibender Integrationsumfang:** Der Haupt-Codex übernimmt PR #38 und kombiniert ihn mit seiner unabhängigen Logo-/Gesamtentwicklung. Die dort vorgeschriebenen gemeinsamen nativen Schärfe-, Leistungs-, Ressourcen- und Veröffentlichungsprüfungen bleiben verpflichtend und unverändert. Die Navigation hat keine offene bekannte Funktionskorrektur aus diesem Auftrag; eine generelle Aussage über sämtliche GPUs oder eine schon erfolgte gemeinsame Auslieferung wird daraus nicht abgeleitet. Keine manuellen Anwendertests werden verlangt.
