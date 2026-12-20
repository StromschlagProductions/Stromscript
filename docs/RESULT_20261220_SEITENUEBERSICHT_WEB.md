# STROMSCRIPT · Seitenübersicht und Produktionsnavigation

**Abgeschlossen: umgesetzt, integriert, veröffentlicht und öffentlich nachgeprüft.**

Web-App/PWA: https://larseickstaedt.de/Stromscript/  
Tatsächlich öffentlich geprüfter Programmcommit: **`8843a8a957565479a8ff1e8e25b84046cef831de`**.  
[Erfolgreicher vollständiger Veröffentlichungslauf, Versuch 2](https://github.com/StromschlagProductions/Stromscript/actions/runs/50623581934/attempts/2), öffentliche Abnahme am 20.12.2026, 13:52–13:54 UTC.

## Bedienung

Oben bleibt das Vier-Kacheln-Symbol **Seitenübersicht**. Die Größenwahl liegt unter **Ansicht → Seitenübersicht → Klein/Groß**, mit genau einem Häkchen. Die auf diesem Gerät gespeicherte Größe bleibt über Dokumentwechsel und Neustart erhalten, bis sie bewusst geändert wird. In der Werkzeugleiste stehen keine Größenwörter.

Die Übersicht zeigt das vollständige Skript anhand der bestehenden PDF-Ausgabe mit Originalschriften und Geometrie des aktiven Profils, einschließlich Titelblatt und Fortsetzungsrollen. Rechts unter Rollen lassen sich mehrere Rollen und Atmo/SFX/Musik zugleich mit den vorhandenen Farben hinterlegen. Die Auswahl ist unabhängig von Solo/Mute und an die geöffnete Dokumentinstanz gebunden. Seitenklicks verwenden Block-IDs/Textoffsets; verdeckte Ziele führen zur nächsten sichtbaren Skriptstelle. Rückkehr erhält Schreibansicht, Skriptzoom, Filter und Undo. Die Ansicht verändert weder Skripttext noch Ausgaben. Beim Wechsel in einen anderen Hauptbereich pausiert die Vorschauerzeugung.

Links gibt es **Skript · Story Forge · Rollen & Besetzung · Castingtexte · Unterlagen & Berichte**. Rollen & Besetzung enthält Rollen, Casting & Besetzung und Aufnahmestand. Alle Verwaltungszugänge öffnen denselben Hauptbereich. Berichte beginnen mit Szenen und behalten innerhalb des Dokuments die zuletzt gewählte Art. Bestehende fachliche Daten und Ausgaben sind erhalten.

## Veröffentlichung und öffentliche Identität

HTTP **200**, Produktionsmodus, tatsächlich geladener Einstieg **`/Stromscript/assets/main-rr3Smeji.js`**, **83** Dateien gegen die Paket-Hashes geprüft, keine Browserfehler. Die Prüfung kontrolliert ausdrücklich die erwartete Programmidentität und den zugehörigen Einstieg; eine alte Cachefassung wird dadurch nicht als neue Lieferung gezählt.

Direkt an der öffentlichen HTTPS-Adresse bestanden:

- 2 Papier-/Startfälle, 8 Menü-/Exportfälle, 2 Übersichts-/Navigationsfälle und 20 Rechtschreib-/Wörterbuch-/Offlinefälle in Chromium/WebKit.
- Beide Übersichtsgrößen und mehrere Hervorhebungen, gemeinsame Verwaltung, Berichtsart-Merker, Seitensprung, gespeicherte Menüwahl und kalter Offline-Neustart nach erstmaligem Online-Paketladen.
- Lokales und offline Schreiben/Speichern/Wiederöffnen, stabile Block-/Ideen-IDs, Story-Forge-Modelle und Offlinehilfe; PDFs mit eingebetteten Schriften in beiden Profilen.

[Öffentliche Gesamtaufnahmen und Prüfartefakte](https://github.com/StromschlagProductions/Stromscript/actions/runs/50623581934/artifacts/17368244827).

## Vollständige Qualifikation vor dem Deployment

| Prüfung | Ergebnis |
| --- | --- |
| Vollständige Chromium-/WebKit-Matrix | **735 bestanden**, 143 planmäßige bedingte Ausnahmen: 141 bestehende sowie 2 gesonderte Lieferfälle, die anschließend am gebauten und öffentlichen Paket bestanden |
| Erster Start, beide Engines, 125/150 % | 4 bestanden |
| Gebautes Offlinepaket | 6 bestanden |
| Neue Übersicht, kalter Offline-Neustart | 2 bestanden |
| Navigation / Phasenband / Story Forge am gebauten Paket | 14 / 6 / 37 bestanden; 5 bestehende bedingte Forge-Ausnahmen |
| Aufgezeichnete Langdokument-Eingabe | P95 **38 ms über 432 Zeichen**, sämtliche ursprünglichen Grenzen bestanden |
| Alle angebotenen Zoomstufen | 50, 75, 100, 125, 150, 200 % bestanden; P95 33–42 ms |
| Kompatibler Rückweg vor der Umstellung | 3 bestanden |

Die P95-Grenze von 120 ms sowie alle weiteren Schreib-, PDF-, Geometrie- und Ressourcenassertionen wurden erhalten. Die Zoomprüfung verwendet das vorhandene gebaute 12-Seiten-Messraster. Zusätzlich bestehen die 224-Seiten-Fälle bei 125/150 % mit P95 **43/29 ms**, je 64 Zeichen.

[28 gezielte Übersicht-/Ausgabe-/Navigations-/Offlinefälle](https://github.com/StromschlagProductions/Stromscript/actions/runs/50619677559) bestanden vor der Integration in beiden Engines, einschließlich beider Profile, Titelblatt/Fortsetzungen, mehrerer Farben, Solo/Mute/Ankern, Undo/Dokumentbindung, 125/150 %, 1024/768/420 px, Maus/Tastatur/Touch, Menüwahl, langer Skripte und Workerfreigabe. Danach änderten sich am geprüften Produkt nur zwei Test-Reiternamen und Dokumentation. [Beide Engines: Gesamtaufnahmen](https://github.com/StromschlagProductions/Stromscript/actions/runs/50619677559/artifacts/17363870112).

Die Rechtschreib-Vorqualifikation bestand acht Regressionen, 26 Funktions-/Protokollfälle, zwei Offline-Neustarts und 20 Fälle am gebauten Produktionspaket. Lokale Gegenproben und die vollständige Matrix decken außerdem Sprecher-PDFs/Sammelausgabe, erhaltene gelbe Markierungen, Eingabe während PDF-Erzeugung, Rollen/Bewerbungen/Besetzung/Koordination, Castingtexte und bestehende Exportwege ab. Browserdruck behält die ursprüngliche Skript-/Titelblattgeometrie.

[Gesamtaufnahmen des qualifizierten Veröffentlichungspakets](https://github.com/StromschlagProductions/Stromscript/actions/runs/50623581934/artifacts/17369390423) · [Schreibaufzeichnung](https://github.com/StromschlagProductions/Stromscript/actions/runs/50623581934/artifacts/17368807818) · [Alle Zoommessungen](https://github.com/StromschlagProductions/Stromscript/actions/runs/50623581934/artifacts/17368638404).

## Negative Vorläufe und belegte Gegenproben

Lauf `50620218269` stoppte vor dem Deployment: 733 Fälle bestanden, zwei Darstellungstests suchten die früheren Reiternamen Casting/Koordination. Ausschließlich diese Selektoren wurden auf Casting & Besetzung/Aufnahmestand aktualisiert. Alle vier lokalen Chromium-Gegenproben und später beide Engines der vollständigen Matrix bestanden. Lesbarkeits-/Skalierungsassertionen und Zeitgrenzen blieben unverändert. Die Meldung zur danach fehlenden Schreibmessung war eine Folge des früh gestoppten Ablaufs.

[Versuch 1 von 50623581934](https://github.com/StromschlagProductions/Stromscript/actions/runs/50623581934/attempts/1) bestand beide korrigierten Darstellungstests sowie 734 Browserfälle, stoppte aber vor dem Deployment wegen eines einzelnen WebKit-Timeouts an `#take-position` im vorhandenen Paginationstest. Seine genaue Ursache ist nicht bewiesen. [Beobachtende Diagnose](https://github.com/StromschlagProductions/Stromscript/actions/runs/50627650740) auf unverändertem Anwendungscode: 18 Fälle bestanden, lange Übersicht, ursprüngliche 800-Take-Geometrie und unabhängige PDFs, je dreimal in beiden Engines. Die WebKit-Geometrie dauerte 5026/5060/4980 ms. Der abschließende vollständige Versuch 2 bestand auf unverändertem Produktcommit, einschließlich dieses Tests. Keine Assertion oder Zeitgrenze wurde gelockert. Die negativen Vorläufe haben keine öffentliche Version umgestellt.

## Integration und parallele Arbeit

Eigene Arbeitskopie `/workspace/Stromscript-overview`, eigener Implementierungsbranch, [PR #50](https://github.com/StromschlagProductions/Stromscript/pull/50). PR #49 wurde nicht verändert oder unterbrochen. Erst nach vollständigem Erfolg seiner Veröffentlichung `50614654551` erfolgte unsere Integration; dessen zusätzlicher Abschlussstand `c6f7556` ist ebenfalls enthalten. Der ursprüngliche Produktmerge `59c4f57` und der gezielt qualifizierte Stand `35e2caf` haben denselben Git-Baum `555ae94ca58c53ceb0f630adeb11f1104036e2dd`; der anschließende Produktnachtrag `8843a8a` änderte nur die Test-Reiternamen und Dokumentation.

Beim Dokumentationsabschluss ist zusätzlich die separate Rechtschreib-Menü-/Tastenkürzelarbeit `b252daf` auf dem Produktbranch vorhanden. Sie enthält `8843a8a` bereits als Vorfahren; die Übersichtsdateien und sämtliche Übersichts-Freigabeprüfungen sind erhalten. Überschneidungen an Kontextmenü/Editor und CSS wurden gelesen. Deren nachfolgender Lauf `50628313478` bleibt unberührt und wird in diesem Bericht nicht als veröffentlicht behauptet. Der bestehende gemeinsame Veröffentlichungsablauf serialisiert die Deployments. Der reine Dokumentationsabschluss übernimmt diesen neueren Produktstand und löst keine zusätzliche Web-Veröffentlichung aus.

## Praktische Grenzen und Aktualisierung

Kein physischer iPad-/Safari-Test, keine echte Google-Konto-/Zweitgeräteprüfung und keine physische Druckfarbenabnahme. Die Drive-Protokollprüfungen sind simuliert. Der einzelne nicht reproduzierte WebKit-Timeout bleibt mit seiner erfolgreichen strikten Gegenprüfung dokumentiert.

Für ein wartendes PWA-Update alle STROMSCRIPT-Fenster und -Tabs schließen und anschließend neu öffnen. Browserdaten müssen dafür nicht gelöscht werden. Nur Web/PWA wurde veröffentlicht; keine Windows-/Qt-/Tauri-Lieferung.

## Maschinenlesbare Nachweise

[Prüfübersicht](overview-evidence/ci-summary.json) · [Tatsächliche öffentliche Programmidentität](overview-evidence/public.json). Lokale aktuelle Chromium-Gesamtaufnahmen zusätzlich in der aktiven Cloud-Arbeitskopie unter `/workspace/overview-evidence/` und im geprüften Archiv `/workspace/STROMSCRIPT-Seitenuebersicht-Aufnahmen.zip`.
