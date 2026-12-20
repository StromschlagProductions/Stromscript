# Ausgewählte Rechtschreibbausteine für die Web-App

Gezielte Übernahme aus `feature/language-tools`, Commit `8be131f62fc5169bfb9e9092c5907c9b0505c4e9`. Keine Anwendung aus diesem alten Branch übernommen und keine native Integration aktiviert.

- `hunspell.js`: unveränderter echter Hunspell-/WASM-Adapter.
- `spelling.js`, `dictionaries.js`: übernommener Absatz-/Wortcache und internes Wörterbuchoverlay. Die Web-App aktiviert ausschließlich eine persönliche Liste. Historische Scopes sind keine angebotene Produktfunktion.
- `document.js`: UTF-16-Tokenisierung und Kontextprojektion. Gegenüber der Vorarbeit wird Szenentext ausdrücklich nicht als Wortwissen übernommen; Rollennamen bleiben Kontextwissen.
- `data/`: öffentliches Quellarchiv, gehashter Datenstand und dokumentierter ẞ-Affixzusatz. Kein Thesaurusdatensatz.
- `WEB_LICENSES.txt` und `licenses/`: tatsächlich verwendete Quellen-/Lizenzhinweise und vollständige Texte. Keine allgemeine Projektlizenz.

`web/scripts/prepare-spelling.mjs` prüft die gepinnten npm-Daten und bereitet ausschließlich die nötigen öffentlichen Assets auf. Persönliche Ablage, Drive-Protokoll und Editoranbindung liegen unter `web/src/spelling*` beziehungsweise `personal-dictionary.ts`; der aktuelle vollständige Vertrag steht in [docs/RECHTSCHREIBUNG.md](../../docs/RECHTSCHREIBUNG.md).

Die ursprünglichen vollständigen API-/Integrations-/Datendokumente mit damaligen Synonym-, Such-/Ersetzungs- und nativen Plänen bleiben im Quellbranch unter dem genannten Commit nachvollziehbar. Sie sind keine aktuelle Web-Produktzusage.
