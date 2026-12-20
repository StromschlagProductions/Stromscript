# Web-Implementierung von STROMSCRIPT

Seit 0.3 auf main gemeinsam mit Desktop entwickelt. Die Historie von dev/web-0.1 ist vollständig zusammengeführt. Gemeinsame Anforderungen, Roadmap und Verträge liegen unter ../docs und ../shared. Große neue Module sind derzeit eingefroren.

Node 24. Im Verzeichnis web ausführen

```sh
npm ci
npm run dev
npm run build
npx playwright install --with-deps chromium webkit
npm test
```

Die Route bleibt /Stromscript/. Der Pages-Workflow veröffentlicht ausschließlich web/dist im bestehenden Projekt. Homepage, Domain und andere Repositorys werden nicht verändert.

Die normale Schreibfläche ist fortlaufend. Seitenansicht und PDF nutzen denselben expliziten A4-Umbruchplan. Desktop nutzt Qt-Paginierung. Die Geometrie und die Regeln sind gemeinsam, identische Seitenumbrüche über beide Textengines werden nicht pauschal versprochen.

Dokumente lokal als .stromscript exportieren. IndexedDB-Sicherungen hängen am Browser und Ursprung. Browserdaten löschen entfernt lokale Sicherungen, Ansichtseinstellungen und Schriften. Nur einen Tab pro Skript verwenden. Es gibt keinen Geräteabgleich. Offline-Neustart per Service Worker benötigt HTTPS oder localhost.

Lokale TTF/OTF bleiben im Browser. Vor PDF-Weitergabe Schriftrechte und Glyphen prüfen. Keine privaten Schriften oder Skripte in öffentliche Tests aufnehmen. Das Spielzeitmodell ist vorläufig und unkalibriert.

Cloud-Prüfung mit vorhandenem Chromium

```sh
CHROMIUM_PATH=/usr/bin/chromium npm test -- --project chromium
```

STROM_SHOTS setzt das Zielverzeichnis für Web.png aus dem gemeinsamen Vergleichstest. Den Produktions-Offlinecheck beschreibt ../docs/TESTING.md.
