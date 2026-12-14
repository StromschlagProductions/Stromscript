# Google Drive – gemeinsames Protokoll 0.5

## Berechtigungen und Anmeldung

Die öffentlichen Web-/Desktop-Client-IDs und der ausschließlich verwendete Scope `https://www.googleapis.com/auth/drive.file` stehen in `shared/drive-v1.json`. Client-IDs sind keine Zugangstoken oder vertraulichen Client-Secrets. Web-Origin ist `https://larseickstaedt.de`; Entwicklung unter anderen Origins erhält dadurch keine Google-Freigabe.

Web verwendet Google Identity Services nach bewusstem Klick. Das Google-Skript wird erst beim Verbinden geladen. Zugriffstoken bleiben im Arbeitsspeicher, niemals in localStorage, IndexedDB, Projekten oder Logs. Nach Ablauf ist eine erneute Autorisierung durch den Anwender erforderlich. Lokale Daten und Warteschlangen bleiben davon unabhängig erhalten. Es gibt keinen vertraulichen Web-Client-Schlüssel und keinen eigenen Authentifizierungsserver.

Windows verwendet den regulären Systembrowser, PKCE/S256, einen zufälligen `state` und einen ausschließlich an `127.0.0.1` gebundenen Rückkanal mit kurzlebigem freien Port. Kein OOB-Verfahren und keine eingebettete Anmelde-WebView. Eine gegebenenfalls benötigte Desktop-OAuth-JSON wird ausschließlich lokal eingelesen. Tokens und vertrauliche Konfiguration werden unter Windows per DPAPI für den aktuellen Windows-Benutzer verschlüsselt. Auf Linux bleibt diese Entwicklungsimplementierung sitzungsgebunden und legt keine unverschlüsselte Ersatzdatei an. Google-Testmodus kann eine erneute Zustimmung nach Ablauf von Refresh-Tokens erfordern.

Verbindung trennen bedeutet Abmeldung auf diesem Gerät. Es löscht weder Projekte noch Warteschlangen und widerruft nicht ungefragt den Zugang anderer Geräte. Einen vollständigen Berechtigungswiderruf kann der Anwender in seinem Google-Konto ausführen.

## Daten und Identitäten

Ein STROMSCRIPT-Ordner wird über app-eigene Eigenschaften gefunden und wiederverwendet; gleiche Namen allein dienen nicht zur Zuordnung. Listenabfragen beschränken sich auf app-eigene Dokumente innerhalb des erteilten `drive.file`-Zugriffs. Eine parallele erste Einrichtung kann bei Google mangels atomarer Ordner-Eindeutigkeit zwei Ordner erzeugen. Danach wird deterministisch der frühere Ordner verwendet; Dokumenterkennung hängt nicht allein vom Elternordner ab. Bereits enthaltene Fassungen werden dadurch nicht unsichtbar.

Jedes gemeinsame Projekt besitzt eine plattformübergreifende Dokument-UUID. Eine synchronisierte Revision ist ein selbständiger JSON-Umschlag mit dieser UUID, eigener Revisions-UUID, Elternrevisionen, Name, Zeitstempel, Archivierungsmarke und vollständigem nativem Projekt. Optional enthält sie Absatz-UUID und Zeichenoffset der Schreibposition. Keine Fenstergeometrie, Tokens oder lokalen Fontdateien werden dadurch in das Projekt eingebettet. Unbekannte native Felder werden erhalten.

Die native Arbeitsablage speichert die bewusst erteilte Drive-Zuordnung getrennt von der exportierten Projekt-UUID. Eine erneut als Datei geöffnete Exportkopie bleibt lokal und überschreibt keinen bereits verbundenen Tab mit derselben UUID. Eine explizite neue Übernahme erhält bei einer Identitätskollision eine eigene Projekt-UUID.

Google-Datei-IDs werden vorab generiert und gemeinsam mit der ausstehenden Revision dauerhaft lokal gespeichert, bevor der Upload beginnt. Übertragung erfolgt resumierbar; nach einem unklaren Abbruch wird die bereits gewählte Datei-ID geprüft. Erfolg wird erst nach Rücklesen und vollständigem Revisionsvergleich bestätigt. Der normale Arbeitsablauf erfordert keinen manuellen Dateitransfer. Native lokale Exporte bleiben das normale `.stromscript`-Format; die Drive-Dateien sind interne Revisionsumschläge.

## Konfliktvertrag

Vorhandene Revisionsdateien werden niemals automatisch überschrieben. Jede neue Fassung verweist auf ihre Vorgänger. Mehrere Kinder derselben Basis bleiben als mehrere Endstände erhalten, selbst wenn zwei Rechner zwischen Prüfung und Upload gleichzeitig schreiben. Fehlende Eltern, Zyklen, widersprüchliche Revisions-IDs oder widersprüchliche Metadaten stoppen die automatische Verarbeitung.

- Unveränderte gemeinsame Basis + lokale Änderung: neue Revision.
- Neue entfernte Basis + unveränderter lokaler Stand: erst lokal sichern, dann übernehmen.
- Neue entfernte Basis + lokale Änderungen oder mehrere Endstände: Konflikt, alle Fassungen erhalten.
- Lokale Änderung während Download: keine automatische Ersetzung.
- Bewusste Auflösung: vollständige ausgewählte Fassung als neue Revision mit den aktuellen Endständen als Eltern. Frühere Fassungen bleiben erhalten. Zwischenzeitliche weitere Änderungen können erneut einen Konflikt erzeugen.
- Archivierung: ausdrückliche Bestätigung und neue Archivierungsrevision. Kein dauerhaftes Löschen der ursprünglichen Texte. Archivierte und ältere Stände bleiben als lokale Kopie wiederherstellbar.

Browserablage besitzt weiterhin atomare Commit-Marken gegen gleichzeitige lokale Browserfenster. Eine fehlgeschlagene lokale Sicherung erlaubt keinen nachfolgenden automatischen Upload. Lokale Sicherungskopien sind von Drive unabhängig; Konfliktsicherungen werden nicht wie gewöhnliche begrenzte Sicherungsstände ausgedünnt.

## Offizielle Referenzen

Abruf der aktuellen von Google gepflegten Referenzimplementierungen und Discovery-Beschreibung am 14.12.2026:

- [Google Workspace: Browser-Drive-Quickstart mit Google Identity Services](https://github.com/googleworkspace/browser-samples/blob/main/drive/quickstart/index.html)
- [Google Auth Library: PKCE/S256-Beispiel](https://github.com/googleapis/google-auth-library-nodejs/blob/main/samples/oauth2-codeVerifier.js)
- [Google Auth OAuthlib: lokale Server-Anmeldung und PKCE](https://github.com/googleapis/google-cloud-python/blob/main/packages/google-auth-oauthlib/google_auth_oauthlib/flow.py)
- [Google Drive v3: offizielle Discovery-Beschreibung, Scopes, Datei-IDs, Dateieigenschaften und resumierbarer Upload](https://github.com/googleapis/google-api-go-client/blob/main/drive/v3/drive-api.json)

Direkter Abruf von developers.google.com ist in dieser Cloud durch die Domainrichtlinie gesperrt. Deshalb wurden die offiziellen Google-Quellen auf GitHub gelesen. Keine Zugangsdaten aus Beispielprogrammen übernommen; insbesondere Beispiel-Tokenlogs werden nicht verwendet.

## Qualitätssicherung und Abnahme

Gemeinsame synthetische Graphfälle: `shared/fixtures/sync-v1.json`. Qt prüft zusätzlich PKCE-Verknüpfung, Zurückweisen eines falschen OAuth-Zustands und Tokenformular-Kodierung. Windows prüft DPAPI-Verschlüsselung und Rücklesen; keine echten Tokens in Testartefakten. Browserprüfungen simulieren Google-Dienste einschließlich eines serverseitig angenommenen Uploads mit verlorener Antwort und eines abweichenden entfernten Standes. Solche Tests beweisen keine reale private Google-Synchronisation. Die persönliche Google-End-to-End-Abnahme bleibt bis zur tatsächlichen Ausführung ausdrücklich offen.
