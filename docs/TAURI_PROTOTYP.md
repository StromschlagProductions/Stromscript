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

Siehe Abschnitt „Ergebnis“ unten (wird nach dem Lauf auf GitHub ergänzt).

## 4. Machbarkeit der nicht umgesetzten Teile

- **Google-Anmeldung über den Systembrowser:** machbar. Die Qt-Anwendung nutzt bereits OAuth mit lokalem Loopback-Server. In Tauri geht dasselbe mit einem kleinen Rust-Befehl (Systembrowser öffnen, Loopback-Port abhören, Code gegen Token tauschen); der Web-Teil müsste dann den Token statt Google Identity Services nutzen. Aufwand: mehrere Tage inklusive Prüfung mit einem echten Google-Konto, das in dieser Umgebung nicht verfügbar ist.
- **Lokale Hilfsprogramme (GEORGE/STEVEN):** machbar mit Tauri-Sidecars oder einem engen Befehl, der nur freigegebene Programme startet. Es gibt dafür noch keinen Code in der Qt-Anwendung, den man vergleichen könnte. Aufwand hängt vom Aufgabenzuschnitt ab; zuerst die Schnittstelle (Ein-/Ausgabe, Fehler, Abbruch) festlegen.
- **Rechtschreibung:** WebView2 bringt eine Prüfung mit; ob sie die Sprache Deutsch zuverlässig nutzt, muss auf einem echten Rechner geprüft werden.
