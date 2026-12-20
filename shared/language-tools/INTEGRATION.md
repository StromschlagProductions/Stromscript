# Architektur und spätere Integration

## Gemeinsame Grundlage

Die bestehende Anwendung hat C++/Qt-Modelle (`src/document.*`, `src/production.*`) und ein TypeScript-Dokumentmodell (`web/src/model.ts`). Beide benutzen Absatz-IDs, Rollen-UUIDs, die IDs 0–10 und dieselben Run-Tripel/-Vierer. `src/window.cpp` enthält eine einfache Qt-Textsuche mit Umlauf, aber kein gemeinsames formatbewahrendes Ersetzungsmodul. Das Web aktiviert derzeit die native Browser-Rechtschreibprüfung; deren Wörterbuch, Vorschläge und Offline-Eigenschaften sind browserabhängig. Keine dieser Stellen wurde geändert.

Neue Schichten:

1. **Daten**: identisches vorbereitetes UTF-8-Affix-/Wörterbuchpaar, OpenThesaurus-Snapshot, persönliche/Projekt-/Serienlisten als versionierte JSON-Begleitobjekte.
2. **Linguistischer Kern**: echte Hunspell-C++-Engine, im Web als WASM, optional nativ in Qt. Derselbe Quellbestand liegt für Vergleich/Neubau bei.
3. **Gemeinsame Projektion**: DOM-freie JavaScript-APIs für Tokenpositionen, bekannte Namen/Orte, selektive Prüfung, Ignorieren, Synonyme und Änderungspläne.
4. **Spätere Anwendungsadapter**: Snapshot-/Antwortrevisionen, Speicherablage, Darstellung, Tastatur-/Kontextmenü und atomare Undo-Schritte. In diesem Auftrag nur beschrieben.

Es wurden keine zwei getrennten Rechtschreib-Engines entwickelt. Die native Vergleichsprobe und WASM verwenden dieselben Hunspell-Quellen und Daten. Auch die native Probe ist kein fertiger Qt-Sprachdienst.

## Browser/Offline

Die aufbereitete Engine und Daten einmalig mit dem eigenen Offline-Paket ausliefern, **ohne CDN**. `generated/vendor/hunspell/dist/Hunspell.js` behält seine relativen Importe zum WASM-Loader und `../wasm/hunspell.wasm`. Der Server muss WASM als `application/wasm` ausliefern. Den Engine-Dateibaum nicht unbesehen in eine einzelne Datei bündeln, da `import.meta.url` zur WASM-Auflösung dient. Alternativ eine getestete Bundler-Auflösung einschließlich WASM-Asset verwenden.

`new Worker(localWorkerURL,{type:'module'})` erzeugt einen getrennten Hintergrundprozess. Init-Nachricht enthält lokale aff/dic-/Thesaurusdaten und eine gleiche-Origin-Modul-URL. Nach Initialisierung sind für Prüfung, Vorschläge, Synonyme und Suche keine HTTP-Anfragen mehr nötig; der Browser-Test blockiert auch Loopback-Anfragen. Ein späterer Service Worker muss Core-Module, Worker, Loader, WASM und Daten vollständig versioniert cachen. Cold-Start über die **bestehende produktive PWA** wurde hier nicht integriert oder behauptet.

Schreibänderungen entprellen; höchstens die neueste wartende Prüfanfrage pro Dokument behalten. IDs und exakte Snapshotrevision mitführen, alte Antworten verwerfen. Große Dateien und Regex-Suchen niemals synchron im Editor-Thread ausführen. Für Anfragen ein Zeitbudget festlegen und den Worker nötigenfalls terminieren; nach Neustart mit lokalen Daten/Listen neu initialisieren. Init-Thesaurus kostet hier einige hundert Millisekunden und gehört ebenfalls in den Worker. Vorschläge erst bei konkreter Wortauswahl abrufen.

Rechtschreibbefunde als flüchtige Editor-Dekorationen/Overlays abbilden. Sie dürfen weder native Runs noch Drucklayout oder PDF-Projektion ändern. Den Browsereigenen Spellchecker bei späterer Übernahme gezielt deaktivieren, damit keine doppelten, voneinander abweichenden Wellenlinien entstehen. Abschalten muss Dekorationen entfernen und Hintergrundarbeit stoppen; die APIs enthalten dafür Schalter. In diesem Branch gibt es kein produktives Kontextmenü, keinen Suchdialog und keine neuen Editor-Hooks.

## Windows / Qt: konkrete Wege

**Native Hunspell-Anbindung bevorzugt prüfen**, wenn keine zusätzliche Skriptlaufzeit gewünscht ist: dieselben Dateien in eine Hunspell-C++-Instanz laden, `spell`, `suggest`, `stem`, `analyze`, `generate` über einen kleinen Qt-Adapter aufrufen. Qt-UTF-16-Textpositionen passen zu den gelieferten Offsets; an der Hunspell-Grenze UTF-8 verwenden. Hintergrundverarbeitung etwa mit QThread/QtConcurrent, Resultate nur bei aktueller Revision anwenden. Persönliche Wörterbücher bleiben ein getrenntes Overlay, damit Entfernen eines Benutzerworts niemals ein Standardwort löscht.

Die Dateien unter `native/` bilden eine selbständige Vergleichsprobe, **ohne Änderung des produktiven CMake-Projekts**. Nach der Datenaufbereitung:

```sh
cd shared/language-tools
cmake -E make_directory generated/hunspell-source
tar -xzf data/hunspell-source.tar.gz -C generated/hunspell-source
cmake -S native -B generated/native-build -DCMAKE_BUILD_TYPE=Release
cmake --build generated/native-build --config Release --parallel 2
# Linux:
node scripts/native-parity.js generated/native-build/language_probe
# Windows/MSVC:
node scripts/native-parity.js generated/native-build/Release/language_probe.exe
```

Die Probe gibt nur Boolesche Prüfergebnisse aus, keine Skripttexte. 20 gezielte Vektoren vergleichen native Engine und WASM, einschließlich Umlauten, Komposita, ß/ẞ und Tippfehlern. Dies belegt die getestete Kernparität, nicht vollständige Gleichheit aller Vorschlagsrankings oder Qt-Integration. Die Quell- und Datenversionen sind zusammen zu aktualisieren.

Für die gemeinsame JS-Projektion bestehen zwei Wege: dieselben Module in einer **bewusst mitgelieferten lokalen JS-/WASM-Laufzeit** nutzen, oder einen dünnen C++/Qt-Adapter nach exakt dem API-Vertrag implementieren und gegen dieselben synthetischen Vektoren prüfen. Der Branch liefert keine zusätzliche Node-Laufzeit mit und behauptet nicht, dass ein unveränderter Qt-Widgets-Build ES-Module/WASM ausführt. Eine neue Qt-WebEngine nur für Rechtschreibung wäre eine erhebliche zusätzliche Abhängigkeit; Qt QJSEngine ist ohne Prüfung der konkreten Sprach-/WASM-Funktionen kein gleichwertiger Ersatz.

Bei einem nativen Adapter müssen insbesondere Tokenisierung, bekannte Rollen/Orte, Wörterbuchauswahl, Ignorierregeln, Wortgrenzen, Formatierungsvererbung und unveränderte UUIDs dieselben Verträge erhalten. Nicht zwei unabhängige Heuristik-Sammlungen pflegen. Die Regex-Option verwendet JavaScript-Semantik; ein späterer PCRE2-/Qt-Port muss Abweichungen ausdrücklich behandeln oder diese Option vorerst deaktivieren. Die eigentliche Hauptanwendungsintegration, Windows-Dateipfade mit Nicht-ASCII-Zeichen, interaktive Menüs und PDF-Ausschluss bleiben gesonderte Integrationsprüfungen.

## Private Wörterbücher und spätere Drive-Synchronisation

Wörterbücher gehören in lokale Anwendungsdaten, nicht in Skripttext, PDF, Fountain, Importcontainer oder Git. Persönlich projektübergreifend, projektbezogen an eine stabile Projektidentität gebunden, Serienlisten über explizite stabile Wörterbuch-IDs gemeinsam genutzt. Mehrere Listen können gleichzeitig aktiv sein. Die Referenzen bleiben bis zu einer ausdrücklichen Formatentscheidung der Hauptentwicklung in der lokalen Anwendungsablage.

Spätere Sync-Schicht darf dieselben JSON-Objekte transportieren; sie gehört außerhalb des linguistischen Kerns. Store-Revision plus Inhalts-Hash und Basisrevision als Abgleich verwenden. Unterschiedliche Geräte können dieselbe Revisionszahl mit anderem Inhalt erzeugen: deshalb kein Vergleich nur nach Zahl oder Dateiuhr. Gleichzeitige Hinzufügungen/Entfernungen später über einen Dreiwegevergleich samt sichtbarer Konflikte behandeln; bei Bedarf versioniertes Operations-/Tombstone-Schema ergänzen. Das heutige Schema behauptet kein CRDT. `importDictionary` mit erwartetem lokalen Stand schützt vor unbeabsichtigtem Überschreiben, löst jedoch keine Cloud-Konflikte automatisch. **Keine Drive-API wurde aufgerufen oder geändert.**

## Suche/Ersetzung im Editor

Suchdialog liefert Optionen und Cursorposition; Treffer werden ausschließlich projiziert. „Ersetzen“ erzeugt einen Plan für die gewählte Fundstelle, „Alle ersetzen“ einen vollständigen Plan. Die Anwendung zeigt relevante Treffer-/Skipzahlen und ruft erst auf Anwenderbefehl `applyReplacementPlan` bzw. den gleichwertigen Qt-Undo-Schritt auf. Der gesamte Vorgang muss eine Undo-Transaktion bilden. Vor Anwendung dieselbe Snapshot-/Kontextprüfung wie im Kern durchführen. Rollenüberschriften bleiben geschützt; die vorhandene semantische Rollenverwaltung ist für globales Umbenennen zuständig.

Nach späterer Integration die Qt- und Playwright-Suiten gemäß `docs/TESTING.md` für tatsächliche Editor-/Undo-/Layout-/PDF-Folgen ausführen. Hier ändern Prüfungen, Synonyme und Suche keinen Text; nur die explizite Apply-Funktion erzeugt eine Dokumentkopie. Keine Integration in Spielzeit, Timeline, GEORGE oder andere KI-Funktionen.
