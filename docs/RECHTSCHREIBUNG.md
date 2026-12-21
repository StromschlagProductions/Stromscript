# Deutsche Rechtschreibung · I02 · Web/PWA

Die eigene Prüfung arbeitet mit Hunspell/WASM 0.3.0 und dictionary-de 3.0.0 (igerman98), lokal in einem Module Worker. Nach vollständiger Paketinstallation funktionieren Neustart, Prüfung, Vorschläge und persönliche Wörter ohne Netzwerk. Es gibt keine Übertragung von Skripten, keinen externen Prüfdienst, keine KI und keine automatische Korrektur. Das Grundlexikon deckt nicht alle aktuellen Wörter und keine Grammatik/Stilprüfung ab.

## Bedienung

- Dezente rote Wellenlinien zeigen unbekannte Schreibweisen. Rechtsklick auf ein beanstandetes Wort bietet ganz oben die tatsächlichen Vorschläge ohne Überschrift oder Untermenü, eine sichtbare Trennlinie, **Wort lernen · Alt+L**, **Einmal ignorieren**, eine weitere Trennlinie und die bisherigen Befehle ab **Ausschneiden**, **Kopieren**, **Einfügen**. Ohne Vorschläge entfällt die erste Gruppe samt führender Trennlinie. Bei einem korrekten Wort bleibt das normale Kontextmenü erhalten.
- **Alt+L** (L wie Lernen) lernt das beanstandete Wort unter dem Cursor sofort, ohne Dialog. Eine kurze Meldung erscheint erst nach dauerhaft abgeschlossener lokaler Speicherung. AltGr beziehungsweise Strg+Alt, zusätzliche Modifikatoren und IME-Eingabe lösen keine Lernaktion aus. Gedrückthalten wiederholt den Befehl nicht. Das Kürzel gilt im fokussierten, bearbeitbaren Skript, im selben Ideenpool beider Hosts und in Skriptnotizen. Suchfelder und andere Dialogfelder bleiben ausgenommen.
- **Strg+M** wählt die nächste Fundstelle ab der aktuellen Auswahl. Auf dem Mac ebenfalls die **Control**-Taste verwenden. Am Ende erscheint eine Meldung; für einen neuen Durchgang den Cursor an den Anfang setzen. Beide Befehle stehen unter **Bearbeiten**.
- **iPad/Touch:** Cursor in das Wort setzen → **Bearbeiten → Wortaktionen …**. Dort stehen dieselben Vorschläge, Ignorieren und Lernen bereit. Es gibt keine zusätzliche dauerhafte Werkzeugleiste.
- **Bearbeiten → Rechtschreibung und Wörterbuch …** schaltet die Prüfung aus und verwaltet das eine persönliche Wörterbuch. **Hilfe zur Rechtschreibung …** erklärt dieselben Abläufe offline in der App.
- **Infos** im Navigator zeigt den aktuellen Prüfstatus, ohne den kompakten Schreibbereich um eine dauerhafte Zeile zu vergrößern. Initialisierungsfehler erscheinen zusätzlich als sichtbare Meldung.

Strg+L bleibt der Browseradresszeile vorbehalten. Die App belegt bereits F6/F11, Strg+Leertaste, Strg+Enter, Strg+1–8 und diverse Zwischenablage-/Formatbefehle. Die früheren Funktionstastenkürzel für Lernen und nächste Fundstelle sind entfernt. Alt+L ist die verbindliche Lernbelegung; Strg+M kollidiert mit keiner bestehenden STROMSCRIPT-Belegung. Individuelle Betriebssystem-/Erweiterungsbelegungen können Vorrang haben; Menü und Touchweg bleiben erreichbar. Die tatsächliche Chrome-/PWA-Prüfung und ihre Plattformgrenzen stehen im [Menü-Lieferbericht](RESULT_20261220_RECHTSCHREIBUNG_MENUE.md).

Wortaktionen im Kontextmenü beziehen sich auf das rechts angeklickte Wort, auch bei einer anderen bestehenden Auswahl. Nachgeladene Vorschläge bleiben ganz oben; Schließen, Text-, Dokument- oder Wörterbuchwechsel verwerfen das Menü. Vorschläge verschieben nicht nachträglich den Tastaturfokus. **Pos1/Ende**, Pfeiltasten und **Escape** bedienen das Menü und seine vorhandenen Untermenüs.

Eine Korrektur ersetzt nur das gewählte Wort. Absatz-ID, Rollenbindung, übriger Text und Auszeichnungen bleiben erhalten; eingefügter Text übernimmt die Auszeichnung des ersten ersetzten Zeichens. Die Korrektur ist genau ein normaler Undo-/Redo-Schritt. Auswahl und Scrollposition ändern sich nur durch die bewusste Korrektur beziehungsweise den Sprung zur nächsten Fundstelle.

Einmal ignorieren gilt genau für Absatz-ID, exakten Absatztext und Wortposition dieses geöffneten Dokuments beziehungsweise derselben Idee. Pool und Notiz sind dieselbe Fundstelle, unterschiedliche Ideen und reguläre Skriptkopien bleiben getrennt. Andere Vorkommen bleiben prüfbar. Textänderung, Teilung oder Verbindung invalidieren die betroffene Zuordnung; Formatänderung und unverändertes Verschieben erhalten sie. Schließen/Neustart löscht flüchtige Zuordnungen. Angelegte Rollennamen und ihre Bestandteile werden als Kontext berücksichtigt. Szenenüberschriften oder beliebige Dialogwörter werden nicht still gelernt.

## Ein persönliches Wörterbuch

Die App speichert genau eine projektübergreifende Liste im vorhandenen IndexedDB-Anwendungsspeicher (`keyval-store`, eigener Schlüssel `stromscript-personal-dictionary-v1`). Die Liste gehört nicht zum Projektformat, PDF, Fountain, Produktionsunterlagen oder öffentlichen Quellcode. Nur bewusst gewählte Wörterbuchexporte enthalten persönliche Wörter.

Lernen, Entfernen und Import arbeiten in jeweils einer atomaren IndexedDB-Readwrite-Transaktion. Andere Tabs werden über BroadcastChannel aktualisiert. Gleichzeitige Ergänzungen lesen den zuletzt abgeschlossenen Stand innerhalb derselben Transaktion; kein Überschreiben einer veralteten Tabkopie. Fehlgeschlagene Speicherung meldet keinen dauerhaften Erfolg.

Die Verwaltung zeigt/sucht Wörter und bietet Entfernen sowie JSON-Import/-Export. Große Listen werden in Schritten von 100 Einträgen angezeigt. Exportformat: `schema: stromscript/personal-words`, `version: 1`, `locale: de-DE`, `words: string[]`. Import prüft Version, Worttypen, Einzelwortsyntax, NFC, Wortlänge, Anzahl und Dateigröße; er fügt Wörter immer hinzu und ersetzt niemals still den Bestand. Persönliche Schreibweisen sind groß-/kleinschreibungssensitiv; es werden keine Flexionen erfunden. Entfernen macht das Wort wieder normal prüfbar.

Wie alle Browserdaten bleibt diese Ablage von Browserprofil, Speicherbereinigung und Betriebssystem abhängig. Wörterbuchexport und optionaler Geräteabgleich erlauben unabhängige Kopien. Die App löscht dafür keine Browserdaten und verändert die Projektablage nicht.

## Optionaler Geräteabgleich über bestehenden Drive-Weg

Unter den Wörterbucheinstellungen bewusst **„Wörterbuch mit verbundenem Drive-Speicherort abgleichen“** wählen. Die vorhandene Drive-Anmeldung und der eingerichtete Speicherort müssen verfügbar sein. Der Wörterbuchbefehl startet keine neue Anmeldung und fordert keine zusätzlichen Scopes. Ein nicht geteilter privater Speicherort ist Voraussetzung; geteilte Ordner, Shared Drives oder geteilte Wörterbuchdateien werden abgewiesen. Es werden keine Freigaben verändert.

Diese zusätzliche bewusste Zuordnung bindet die Liste an die verifizierte Google-`permissionId` und Root-Ordner-ID. Eine Anmeldung allein überträgt keine Wörter. Bei Konto- oder Speicherortwechsel hält der Abgleich an. Erneutes Zuordnen ist die ausdrückliche Entscheidung, die gerätelokale Liste dorthin zu übertragen. „Nur lokal verwenden“ stoppt den Abgleich und erhält lokale und bereits vorhandene Drive-Daten.

Die projektunabhängige Datei **`Persönliches Wörterbuch.stromscript-dictionary.json`** liegt direkt im autorisierten Speicherort, mit `ssApp=stromscript`, `ssRole=personal-dictionary-v1`. Projekt-Revisionsabfragen, Skriptdateien und deren Format bleiben unverändert. Token bleiben im Arbeitsspeicher der bestehenden Session.

Protokoll: `schema: stromscript/personal-dictionary`, `version: 1`, `changes: [{word,counter,actor,deleted}]`. Jeder Schreibvorgang erhöht eine Lamport-Zahl über alle lokal beobachteten Änderungen. Merge wählt pro exakter Schreibweise die höhere Zahl, bei gleicher Zahl die Löschung, danach die lexikographisch höhere Actor-ID. Geräteuhren werden nicht verwendet. Bewusstes späteres Wiederlernen ist eine neue Änderung; eine bloß veraltete Kopie gewinnt nicht gegen die gespeicherte Löschung. **Tombstones werden nicht automatisch entfernt.** Die Grenze von 100.000 Schreibweisen schließt Tombstones ein.

Uploads verwenden den vorhandenen DriveApi-Transport, das dokumentierte v2-JSON-ETag als starkes `If-Match`, begrenzte Wiederholung bei HTTP 412 und anschließendes Rücklesen. Neue Dateien unterdrücken die standardmäßige Domainfreigabe. Bei gleichzeitiger Erstanlage können Drive-Dateien doppelt entstehen: alle gültigen privaten Sidecars im gewählten Ordner werden zusammengeführt, die lexikographisch erste Datei wird als aktuelle Datei fortgeschrieben. Zusätzliche Kopien bleiben verlustfrei als Wiederaufnahmequelle erhalten; es wird nichts automatisch gelöscht. Durch Tombstones können auch solche alten Kopien keine entfernten Wörter wiederherstellen.

Lokale Änderungen bleiben ohne Internet oder Token gespeichert. Abgleich erfolgt bei verfügbarer, bereits autorisierter Session nach Wörterbuchänderungen, bei Rückkehr/Online und periodisch. Fehler werden in den Wörterbucheinstellungen sichtbar; Schreiben wartet nicht auf Drive. Bestätigung erscheint erst nach Rücklesen und lokal abgeschlossenem Merge. Eine echte Google-Konto-/Zweitgeräteprüfung ist von simulierten Protokolltests getrennt und weiterhin erforderlich.

## Editor, Leistung und Offlinepaket

Die Prüfung wartet 450 ms nach Eingabe und läuft vollständig im Worker. Es gibt höchstens einen laufenden Auftrag und einen neu geplanten aktuellen Stand; veraltete Dokument-/Revisionsantworten werden verworfen. Unveränderte Absätze nutzen den übernommenen Cache, Hunspell-Wortergebnisse einen begrenzten Cache. Beim Tippen werden nur Dekorationen der betroffenen Absätze verworfen; übrige Positionen werden durch die Editortransaktion abgebildet. So entfernt ein einzelner Tastendruck nicht sämtliche Wellenlinien eines langen Skripts. Vorschläge werden nur auf konkrete Wortaktion berechnet. Während IME-Komposition werden keine Ergebnisse eingespielt. Alle Bereiche verwenden denselben Worker, dieselbe Dokumentrevision und persönliche Wörterliste; Feldschlüssel trennen Ideen von regulären Skriptabsätzen. Nach Fokus-/Text-/Projektwechsel sind zurückgehaltene Wortaktionen ungültig. Deaktivieren beendet den Worker und entfernt Dekorationen; auch nach Schließen des letzten Dokuments werden Texte/Worker freigegeben.

Skript und Ideenpool verwenden ProseMirror-Inline-Dekorationen; die direkt bearbeitbaren Notiz-Textfelder erhalten eine geometrisch gleiche transparente Unterstreichungsprojektion. Keine dieser Markierungen ist ein gespeicherter Run oder Mark. Sie verändern keine Schriftmaße, Absatzgeometrie, Seitenumbrüche oder PDF-Projektion. Browserdruck blendet diese Dekorationseigenschaft aus. Bei aktiver eigener Prüfung steht `spellcheck=false`; bei ausgeschalteter eigener Prüfung ist der Browserweg wieder verfügbar. Zusätzliche Browsererweiterungen können unabhängig eigene Markierungen zeichnen; vollständige Kontrolle darüber wird nicht behauptet.

Der Build prüft öffentliche Datenhashes und kopiert nur die benötigten Rechtschreibmodule, Engine/WASM, deutsches Wörterbuch, Hinweise, vollständige Lizenzen und korrespondierende Bibliotheksquellen. Synonyme/OpenThesaurus, Suche/Ersetzung, Grammatik und native Prüfpfade werden nicht initialisiert oder ins Offlinepaket übernommen. Der vorhandene atomare, gehashte Service-Worker-Updateweg enthält auch `.aff`, `.dic`, `.wasm`, Quellarchiv und Lizenztexte. Ein Paket wird nur vollständig aktiviert. Initialisierungsfehler erscheinen sichtbar und werden nicht als fehlerfreier Text ausgegeben.

Drittkomponenten: [WEB_LICENSES.txt](../shared/language-tools/WEB_LICENSES.txt); ausgetauschte Engine-/Wörterbuchversionen und Anpassungen sind im Manifest reproduzierbar. Keine allgemeine Projektlizenz wird festgelegt.


## Aktuelle Forge-/Notizüberarbeitung

Überarbeitung am 21.12.2026 als Programm `facb6abb134fee0463d95d17b604fc3d31b03e20` vollständig Web/PWA geliefert und öffentlich nachgeprüft; [aktueller Liefernachweis](RESULT_20261221_FORGE_NOTIZEN_B33_B34_WEB.md). Frühere Liefernachweise bleiben historische Belege ihrer jeweiligen Programmstände.
