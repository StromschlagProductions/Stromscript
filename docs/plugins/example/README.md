# Vollständiges Minimalbeispiel (kein Katalogangebot)

`manifest.json` und `plugin.wat` sind der vollständige Quelltext. Aus `web/` mit `node scripts/package-plugin.mjs ../docs/plugins/example /tmp/example.stromplugin` bauen. Benötigt die festgelegten npm-Entwicklungsabhängigkeiten. Kein Wasm-Binary im Produktbundle, kein Eintrag im öffentlichen Katalog.

Das Modul meldet bei Aktivierung einen Navigationseintrag mit eingebetteter Notizansicht an. Der Host übernimmt sichere Darstellung, Eingabe, persistenten eigenen Speicher und Abmeldung. Der feste Nachrichtenbereich und der Eingangsbereich überschneiden sich nicht. Für komplexere Plugins einen echten Allocator und JSON-Parser in Rust/C/AssemblyScript verwenden und Speichergrenzen/ABI erhalten. Alle Ereignisse und Rechte stehen in der übergeordneten Dokumentation.
