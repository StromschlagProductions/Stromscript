# Tauri-Prototyp (Windows) – Bestandsaufnahme, Umsetzung, Prüfstand

Dies ist ein begrenzter Prototyp, **kein Ersatz der Qt-Anwendung**. Ausgangscommit: `80c3bfb` (main nach PR #3 und #5). PR #2 (Fountain/Rollen) war zu diesem Zeitpunkt noch **nicht** in main; der Prototyp enthält ihn nicht und beruht nicht auf ihm. Der Web-Editor ist unverändert die einzige Implementierung von Eingabe, Formatierung, Analyse und Seitenumbruch.

## 1. Bestandsaufnahme (vorhanden vs. nur vorbereitet)

| Bereich | Qt (Windows) | Web | Tauri-Prototyp |
|---|---|---|---|
| Lokale Dateien | Windows-Dateidialog, `QSaveFile` (atomar), `.stromscript` öffnen/speichern | **Keine echte Datei**: Arbeitsbereich im Browserspeicher (IndexedDB), „Kopie herunterladen“, Import über Dateiauswahl | echte Datei über Windows-Dialog, atomar geschrieben |
| Sicherungen | laufende Wiederherstellungsdatei je Sitzung unter `Sicherungen/`, „Sicherung öffnen“ | 20 lokale Fassungen je Dokument in IndexedDB, Drive-Versionen | zusätzlich 10 Dateisicherungen neben der Datei (`<Name>.sicherungen`), Wiederherstellung per Menü |
| Druck / PDF | `QPrintPreviewDialog`, `QPdfWriter` (Vektor-PDF) | `pdf-lib` (Vektor-PDF mit eingebetteter Schrift), `window.print()` | PDF über Windows-Speicherdialog; Windows-Druck über WebView2 **ungeprüft** |
| Schriften | Courier Prime eingebaut, Bohemian Typewriter nur wenn lokal installiert | Courier Prime eingebaut, Bohemian per Datei-Import (IndexedDB) | wie Web (Programmdaten der App) |
| Google / Drive | OAuth über lokalen Loopback-Server und Systembrowser, Drive-API | Google Identity Services + Picker | **aus**, Menü zeigt „nicht verfügbar“ |
| Rechtschreibung | keine eigene | Browser-Prüfung (`spellcheck`) | WebView2-Prüfung, **ungeprüft** (siehe Testablauf) |
| GEORGE/STEVEN, lokale Hilfsprogramme | nur Beschreibung in `docs/` und Roadmap, kein Code | nur Beschreibung | nicht enthalten; Machbarkeit siehe Abschnitt 4 |

## 2. Aufbau

- `desktop-tauri/src-tauri`: Tauri 2. Es gibt **nur eigene Befehle** (`native_open`, `native_choose_save`, `native_write`, `native_write_export`, `native_backups`, `native_read_backup`, `native_info`); kein Shell- und kein Dateisystem-Plugin, keine Berechtigung für Zugriffe aus der Seite außer Ereignissen und Fenster schließen.
- `desktop-tauri/src-tauri/filestore`: eigenes Rust-Modul ohne Abhängigkeiten für das Speichern.
  Ablauf: in temporäre Datei im selben Ordner schreiben → `fsync` → zurücklesen und vergleichen → bisherige Fassung in `<Name>.sicherungen/` kopieren (nur wenn abweichend, die letzten 10 bleiben) → Umbenennen auf das Ziel. Jeder Fehler vorher lässt die vorhandene Datei unverändert und entfernt die temporäre Datei. Exporte (PDF, Fountain, CSV) werden ebenfalls atomar, aber ohne Sicherungen geschrieben.
- `web/src/native-bridge.ts`, `web/src/native-files.ts`: die einzige Verbindung des Editors zur Hülle. Sie sind nur aktiv, wenn `window.__TAURI__` existiert; im Browser bleibt das Verhalten unverändert. Kleine Eingriffe in `file-workflow.ts` (Speichern leitet um), `refinement.ts` (`download()` leitet in den Speicherdialog), `main.ts` (kein `beforeunload`/Service-Worker in der App), `workspace.ts` (Eintrag kennt `file`), `writing-workspace.ts` (Anzeige im Navigator), `style.css`.
- Die Web-Anwendung wird unverändert gebaut (`web/dist`, Basis `/Stromscript/`) und von `desktop-tauri/stage.mjs` nur umkopiert; die App öffnet `Stromscript/index.html` aus ihren eingebetteten Dateien und braucht keine Internetverbindung.
- Anzeige des Speicherziels: „✓ In Datei gesichert um … · Datei: <Pfad>“, „● Ungesichert · Datei: <Pfad>“ oder „● Nicht in einer Datei“. Die Wiederherstellungskopie im Programm („Lokal gespeichert“) ist ausdrücklich als keine Datei gekennzeichnet.
- Schließen mit ungesicherten Änderungen: Dialog mit Speichern und Beenden / Verwerfen und Beenden / Abbrechen. Verworfene Änderungen bleiben als Wiederherstellungskopie erhalten und sind nach dem Neustart als „Ungesichert“ markiert.

## 3. Prüfstand

Alle Werte stammen aus dem GitHub-Lauf 49618350185 (Windows Server 2022, echte Tauri-Anwendung mit WebView2, synthetische Dokumente). Das ist **keine** Abnahme auf dem Rechner des Anwenders und ersetzt keine persönliche Prüfung.

**Dateisicherheit (9 von 9 bestanden, echte Anwendung):** Start ohne Datei; Öffnen über den Dateidialog (Umlaute im Pfad, fehlerhafte Dateien werden abgewiesen); Ändern zeigt „Ungesichert“; Speichern schreibt in die geöffnete Datei und legt die alte Fassung ab; zweites Speichern; Speichern unter (erste Datei bleibt unverändert); fehlgeschlagenes Schreiben (Meldung, Änderung bleibt ungesichert); Wiederherstellung aus der ältesten Sicherung; PDF-Export; Schließen mit Schutz (Abbrechen, Verwerfen, Wiederherstellungskopie nach Neustart, Speichern und Beenden). Der Dateidialog wurde über eine Testwarteschlange bedient; die Rust-Befehle dahinter sind dieselben. Der echte Windows-Dialog ist nicht automatisch geprüft.

**Schreibgeschwindigkeit (vorhandene Langskriptmessung, 224 Seiten, Grenzwerte aus `ci/performance/budgets.json`):**

| Fall (Zoom 150 %) | Median Zeichen | längstes Zeichen | Eingabestau | längste Blockade | längster Befehl |
| --- | ---: | ---: | ---: | ---: | ---: |
| Seiten, Mitte | 41 ms | 53 ms | 239 ms | 72 ms | 85 ms |
| Seiten, Ende | 39 ms | 41 ms | 266 ms | 0 ms | 44 ms |
| fortlaufend, Mitte | 34 ms | 44 ms | 243 ms | 0 ms | 44 ms |
| fortlaufend, Ende | 32 ms | 39 ms | 253 ms | 0 ms | 45 ms |

Grenzen: längstes Zeichen 200, Eingabestau 600, Blockade 250, Befehl 300 ms. Alle eingehalten. Die übrigen Zoomstufen (Seiten, Mitte) liegen beim längsten Zeichen bei 101 ms (50 %), 78 ms (75 %), 76 ms (100 %), 79 ms (125 %) und 86 ms (200 %); ebenfalls alle Grenzen eingehalten. Bei 50 % liegt der P95-Wert mit 101 ms nahe an der Grenze von 120 ms und wurde nur über 8 Zeichen gemessen. Ein früherer Lauf hatte bei 125 % und 200 % Blockaden um 260 ms gezeigt; im wiederholten Lauf lagen alle Blockaden unter 75 ms. Die Werte schwanken also von Lauf zu Lauf. Diese Messungen sind Läufe auf einem geteilten Cloud-Rechner und kein Maß für den Rechner des Anwenders.

**PDF (WebView2 gegen Chromium unter Linux, gleiches synthetisches Dokument):** 19 Seiten, A4 595,276 × 841,89 pt in beiden; dieselben drei eingebetteten Schriften; 2167 Wörter, Text und Seite jeweils gleich; größte Positionsabweichung 0,000 pt. Nicht verglichen: Farben der Hervorhebungen, Kopf-/Fußzeilen in anderen Profilen, Titelblatt mit Bildern, Windows-Druckdialog.

**Nicht geprüft:** echter Windows-Dateidialog von Hand, Windows-Druck über `window.print()`, Rechtschreibprüfung, Google-Anmeldung und Drive, fehlende WebView2-Laufzeit, SmartScreen-Warnung bei der unsignierten Datei, Bohemian Typewriter (nicht eingebaut, Lizenz offen), Tastaturbedienung des nativen Teils per Hand.

## 3a. Bezug zum Produktkatalog (docs/BACKLOG.md, Stand 15.12.2026)

Der Katalog wurde nur gelesen und **nicht verändert**; keine Katalogfunktion wurde umgesetzt. Berührt oder betroffen:

- **B01 (Seitenbreite, Zoom):** Geometrie im PDF-Vergleich identisch zu Chromium (0,000 pt); der Unterschied Qt gegenüber Web/Fade In ist damit nicht erledigt, aber im Tauri-Weg wäre es dieselbe Geometrie wie im Web.
- **B02 (Take-Nummern):** nicht untersucht; im PDF-Vergleich stehen die Nummern an denselben Stellen wie im Web.
- **B03 (Zoom-Dropdown, Kopfzeile):** unverändert vom Web übernommen; alle sechs Stufen gemessen. Persönliche Prüfung bleibt offen.
- **B04 (flüssige Eingabe im langen Projekt):** technisch gemessen (siehe oben), persönliche Abnahme offen.
- **B05 (Drive):** im Prototyp bewusst abgeschaltet und gekennzeichnet.
- **B07 (Kontextmenü-Untermenüs abgeschnitten):** ein Tauri-Fenster zeigt denselben Web-Editor, der Fehler bleibt dort bestehen. Nicht behoben, nicht geprüft.
- **I02 (Rechtschreibung), I03 (GEORGE/STEVEN):** nur Machbarkeit (Abschnitt 4).
- **I09 (Sicherung, Wiederherstellung):** Teil umgesetzt: atomares Speichern, bis zu zehn lokale Sicherungen, Wiederherstellung; keine private Git-Sicherung.
- **I13 (Layout, Schriften):** Schriften nicht verändert; Bohemian Typewriter nicht eingebaut.
- **Arbeitsregeln (AGENTS.md):** lokal und offline nutzbar (Editor-Dateien mitgeliefert, keine Telemetrie); nur synthetische Daten in Tests und Berichten; keine Qt- oder Web-Änderung am veröffentlichten Stand; Änderungen am Web-Code klein und nur für die Brücke zu den lokalen Dateien. „Neue Übergänge, Speicheränderungen und Fehlerfälle absichern“: durch die neun Dateitests und zehn Rust-Tests. Eine gestalterische Freigabe durch den Anwender steht aus.

Verbleibende Unterschiede zur Qt-Anwendung: kein Google-Login und kein Drive, keine eingebaute Windows-Druckprüfung, keine Rechtschreibung geprüft, keine Hilfsprogramme, unsignierte Datei, Darstellung durch WebView2 statt Qt.

## 4. Machbarkeit der nicht umgesetzten Teile

- **Google-Anmeldung über den Systembrowser:** machbar. Die Qt-Anwendung nutzt bereits OAuth mit lokalem Loopback-Server. In Tauri geht dasselbe mit einem kleinen Rust-Befehl (Systembrowser öffnen, Loopback-Port abhören, Code gegen Token tauschen); der Web-Teil müsste dann den Token statt Google Identity Services nutzen. Aufwand: mehrere Tage inklusive Prüfung mit einem echten Google-Konto, das in dieser Umgebung nicht verfügbar ist.
- **Lokale Hilfsprogramme (GEORGE/STEVEN):** machbar mit Tauri-Sidecars oder einem engen Befehl, der nur freigegebene Programme startet. Es gibt dafür noch keinen Code in der Qt-Anwendung, den man vergleichen könnte. Aufwand hängt vom Aufgabenzuschnitt ab; zuerst die Schnittstelle (Ein-/Ausgabe, Fehler, Abbruch) festlegen.
- **Rechtschreibung:** WebView2 bringt eine Prüfung mit; ob sie die Sprache Deutsch zuverlässig nutzt, muss auf einem echten Rechner geprüft werden.
