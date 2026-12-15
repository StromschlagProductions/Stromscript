# Geprüfte Vorarbeit und Wiederverwendung

Die Benutzerfreigabe erlaubt dieses eigenständige Kreativmodul und den eigenen Branch;
sie ersetzt für diesen Auftrag die historischen Roadmap-/Branchstopps. Die alte
Umgebung wurde weder geöffnet noch verändert. Ihr unveröffentlichter Inhalt ist
unbekannt und wurde nicht als Implementierungsgrundlage behandelt.

STROMSCRIPT-Basis: `main` bei `bb1eaaaab676a8ad48c683c08f12856fed6aca9c`.
Gelesen: AGENTS, README, Architektur, Entwicklung, Roadmap, Editorverhalten, Dateiformat
und Testvorgaben. Remote-Branches: main, dev/web-0.1, feature/language-tools,
feature/revisions-annotations, feature/runtime-analysis. Kein creative-intelligence-
Branch und keine passende GEORGE/STEVEN-Implementierung in den abgerufenen Historien.
Zum Prüfzeitpunkt keine offenen Pull Requests in beiden Repositories.

STORYFORGE: `main` bei `98bcef26d4fb454068010b792a34b99b05f9682a`;
kein weiterer Remote-Branch. Gelesen: AGENTS, README, Masterplan, P0-Auftragsplan,
technische Architektur, ALPHA2-Arbeitsfluss und relevante Quellmodule.
Der Referenzcheckout bleibt unverändert; keine Änderungen oder Pushes nach STORYFORGE.

| Vorarbeit | Entscheidung |
| --- | --- |
| `src/storyforge/providers.py` | In `george/providers.py` wiederverwendet (beim Windows-Testzugang um expliziten Antwortabschluss und Socket-Unterbrechung bei Abbruch ergänzt): ModelRequest/Response, Fehlerklassen, FakeProvider, Ollama-Transport mit Abbruch/Timeout und Abschlussprüfung. Quelle exakt obiger Commit. |
| `dialogue.py` | Kontextmanifest, ungekürzte Kernvorgaben und Trennung von Anfrage/Übernahme übernommen; keine Kopie der Gesprächspersistenz. |
| `autorenredaktion.py` | V04/V05 als Vorbild für getrennte Varianten, begründete Kritik und Unsicherheit; neue hörspielspezifische Aufgabenvorgaben und Quellenprüfung. |
| `memory.py`, `models.py` | Freigabe und optimistische Revision als Muster. Keine Übernahme der bestehenden DB und Pydantic-Abhängigkeit; kleiner separater SQLite-Snapshotvertrag mit drei expliziten Statusbereichen. |
| `narrative_library.py` | Auswahl bleibt beim Host. Bestehende `CardSelection.cards` lassen sich gezielt auf `id`, `version`, `principle`, `risks` projizieren; bei STORYFORGE z. B. `weaknesses` bewusst zu einem Risikotext zusammenführen. Keine automatischen Bibliotheksimports. |
| Web/Ollama-Prozessverwaltung | Nicht übernommen; kein Prozessstart, Download, Webserver oder Editorumbau in diesem Modul. |

Der übernommene Provider enthält zusätzlich einen Streamingvertrag. Der GEORGE-Kern
verwendet ausschließlich vollständige strukturierte Antworten; Streaming ist hier
kein getesteter Modulzugang. Seine optionale STORYFORGE-Metadatendiagnose ist nur bei
`STORYFORGE_MODEL_DIAGNOSTICS=1` aktiv und schreibt keine Texte. Für einen vollständig
schreibfreien Lauf diese Variable nicht setzen. Der Kern aktiviert keine Diagnosen.
Die zugehörigen STORYFORGE-Umgebungsvariablen für Ollama-Optionen bleiben kompatibel.
Keine neue allgemeine Projektlizenz wurde festgelegt.
