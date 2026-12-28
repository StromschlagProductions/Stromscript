# The Archives 1.0.0

Eigenständiges optionales STROMSCRIPT-WASM-Modul, API 2, Host ab 1.8.0. Dauerhafte Kennung `de.stromscript.the-archives`, eigener Bibliotheksbereich `worlds`. `plugin.wat` ist der vollständige überprüfbare Modulquelltext. Er meldet den allgemeinen Bibliotheksarbeitsbereich, die ausdrückliche Kontextübernahme und Hilfe an; alle privilegierten Vorgänge verbleiben in den berechtigungskontrollierten Host-Primitiven. Keine fremden Skript-, HTML-, CSS-, Netz- oder Anmeldedatenimporte.

Aus `web/` bauen:

```sh
node scripts/package-plugin.mjs ../plugins/the-archives /tmp/the-archives-1.0.0.stromplugin
```

Das Werkzeug erzeugt das reale ZIP/WASM-Paket und sein prüfsummengebundenes Katalogangebot. Veröffentlichung ausschließlich im vorhandenen `extensions-catalog`-Branch, unveränderlicher Releasepfad `releases/de.stromscript.the-archives/1.0.0.stromplugin`. Den Katalog erst nach Bereitstellung des kompatiblen Hosts aktualisieren. Kein zweiter App-Deploy. Tests kompilieren genau diesen Modulquelltext und installieren das tatsächliche Paket über den Katalogweg; die öffentliche Prüfung verwendet den wirklichen freigegebenen Katalog.

Benutzeranleitung: [The Archives](../../docs/hilfe/19-the-archives.md). API, Speicherung, Konflikte und Sicherung: [API 2](../../docs/plugins/LIBRARY_API2.md). Persönliche Archivdaten sind kein Bestandteil dieses Moduls oder des Repositorys. Deaktivierung und Deinstallation behalten sie vollständig.
