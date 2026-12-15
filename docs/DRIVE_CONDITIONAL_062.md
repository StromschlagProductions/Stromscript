# Drive-Speicherfehler 0.6.2 DEV

## Technische Ursache und geprüfter Vertrag

0.6/0.6.1 verlangte bei Aktualisierung einer vorhandenen aktuellen Projektdatei den HTTP-Antwortheader `ETag` von `GET /drive/v3/files/{id}`. Ohne diesen Header wurde mit „Drive hat keinen sicheren Dateistand bestätigt. Keine Überschreibung.“ abgebrochen. Die unveränderliche neue Fassung konnte zu diesem Zeitpunkt bereits sicher auf Drive liegen, während die lesbare aktuelle Datei noch den vorherigen Stand enthielt.

Die bisherige Simulation lieferte einen ETag und gab ihn zusätzlich ausdrücklich über `Access-Control-Expose-Headers: ETag` frei. Damit bildete sie den im Praxistest fehlenden Browserzugriff nicht ab. HTTP-ETag gehört nicht zu den CORS-safelisted response headers. Ohne passende Serverfreigabe kann `response.headers.get("ETag")` selbst bei einem auf der Leitung vorhandenen Header leer sein. Aus dem Praxisfehler lässt sich daher weder dessen generelles Fehlen auf allen v3-Endpunkten noch seine Lesbarkeit ableiten.

Die offiziellen Discovery-Dokumente wurden am 15.12.2026 ohne Anmeldung gelesen; [Prüfauszug und SHA-256](drive-contract-062.json):

- [Google Drive v3, Revision 20261206](https://raw.githubusercontent.com/googleapis/google-api-go-client/110a6572bab74e993dec9ce0958f49219aee49ac/drive/v3/drive-api.json): `File` besitzt kein JSON-Feld `etag`. `version` ist eine schreibgeschützte, monoton steigende Nummer, aber kein dokumentierter Compare-and-swap-Parameter von `files.update`.
- [Google Drive v2, Revision 20261123](https://raw.githubusercontent.com/googleapis/google-api-go-client/4656bff41777d3c76d91f3271d7149ee83a938b0/drive/v2/drive-api.json): `File.etag` ist ausdrücklich „Output only. ETag of the file.“; `files.get` kann es als JSON zurückgeben. `files.update` verwendet PUT und unterstützt Medien samt Metadaten über den Multipart-Upload. Der bisherige eingeschränkte `drive.file`-Scope ist auch dort zugelassen.
- [Offizielle generierte v2-Dateireferenz](https://googleapis.github.io/google-api-python-client/docs/dyn/drive_v2.files.html), [v2/v3-Feldzuordnung](https://developers.google.com/workspace/drive/api/guides/v2-to-v3-reference): v2 `title` entspricht v3 `name`, private v2 `properties` den v3 `appProperties`.
- [HTTP If-Match, RFC 9110 §13.1.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1) und [CORS-Antwortheader, Fetch-Standard](https://fetch.spec.whatwg.org/#cors-safelisted-response-header-name).

Die Entscheidung lautet deshalb nicht, eine v3-Versionsnummer in einen erfundenen ETag umzuwandeln oder nach einem bloßen Vergleich ungeschützt zu schreiben. Für die bedingte Aktualisierung wird gezielt der v2-Dateivertrag verwendet. Die übrigen Drive-Operationen bleiben v3. Browser und Windows verwenden denselben Ablauf.

## Ablauf

1. Neue Projekte und unveränderliche Fassungen werden weiter unter vorab lokal gespeicherten Datei-IDs mit v3 angelegt und zurückgelesen. Bereits vorhandene Fassungen werden nicht verändert.
2. Vor dem Lesen einer bestehenden aktuellen Datei wird deren v2-JSON-ETag einschließlich Datei-ID und Eigenschaften abgefragt. Dadurch schützt die Kennung auch das anschließende Prüfen von v3-Metadaten und Inhalt. Eine Kennung erst nach dem Lesen des Inhalts wäre ein unzulässiges Zeitfenster.
3. Fremde Dateien, fremde Projektidentitäten, mehrere aktuelle Dateien, divergierende Revisionszweige und unbekannte externe Inhaltsänderungen bleiben blockiert. Der vorhandene Inhalt muss zur bekannten unveränderlichen Fassung gehören.
4. Eine erforderliche Ersetzung erfolgt mit genau einem `PUT /upload/drive/v2/files/{id}?uploadType=multipart` samt `If-Match` und einem Multipart-Körper aus Metadaten und Skript. Es gibt keinen getrennten ungeschützten Medienabschluss einer Uploadsitzung. Unbekannte Eigenschaften werden übernommen. Inhalt, Name und eigene Revisionszuordnung werden gemeinsam aktualisiert.
5. Fehlende, schwache, unquotierte, leere oder Wildcard-Kennungen erlauben keine Ersetzung. HTTP 412 meldet eine gleichzeitige Änderung; es folgt keine automatische ungeschützte Wiederholung. Andere Fehler erhalten die lokale Fassung und den Wiederaufnahmezustand.
6. Nach der Antwort werden aktuelle Datei und Inhalt erneut gelesen und geprüft. Ein bereits vollständig übertragener Stand kann nach verlorener Antwort ohne erneute Änderung bestätigt werden, auch wenn dann keine Kennung verfügbar ist. Das ist ausschließlich ein lesender Wiederholungsfall.

Vorhandene Projekt-, Konto-, Ordner-, Datei- und Revisions-IDs werden nicht migriert. Neuimport, Projektduplikat, Abmelden oder Löschen lokaler Daten sind zur Wiederaufnahme nicht erforderlich. „Speichern“ setzt einen blockierten Versuch bewusst erneut an; nach einem Neustart wird der gesicherte Zustand geladen. Ausstehende Revisionsuploads behalten ihre vorab gespeicherten IDs. Eine bereits übertragene Revision bleibt erhalten, wenn lediglich ihre Veröffentlichung als aktuelle Datei scheitert. Eine gescheiterte Veröffentlichung wird nicht als erfolgreiche aktuelle Sicherung angezeigt.

## Grenzen und Nachweise

Die neuen Browser- und Qt-Transporte liefern standardmäßig **keinen v3-ETag-Antwortheader**. Sie modellieren das dokumentierte v2-JSON-Feld und prüfen die Bedingung erst beim gemeinsamen Commit von Metadaten und Inhalt. Getestet werden Erstanlage, wiederholte Aktualisierung derselben ID, fehlende/ungeeignete Kennungen, Änderung unmittelbar vor dem Commit mit 412 ohne Mutation, externe Texte, divergierende Zweige, verlorene Aktualisierungsantwort sowie lokale Wiederaufnahme nach Neustart ohne Duplikate.

Diese Tests belegen das Verhalten der Clients unter diesen Antworten. Sie sind kein authentifizierter End-to-End-Nachweis für Google. Ohne private Anmeldung lässt sich weder die konkrete CORS-Antwort des betroffenen Kontos noch der v2-If-Match-Commit gegen dessen Dateien real prüfen. Insbesondere die private Google-Abnahme muss Erstanlage, mehrere Aktualisierungen und zwei konkurrierende Geräte im echten Konto enthalten. API- oder CORS-Abweichungen führen weiterhin zu einem sicheren Abbruch, nicht zu einer ungeschützten Ersetzung.

Der Multipart-Versuch ist auf die bisherige Projektgrößengrenze von 80 MiB und das vorhandene Anfragezeitlimit begrenzt. Bei großen eingebetteten Bildern oder instabilen Verbindungen kann eine Wiederholung erforderlich sein. Es gibt keine automatische schwächere Ersatzmethode. Private Texte, Antwortkörper und Zugangstoken werden nicht zusätzlich protokolliert. Laufzeitintegration und neue Oberflächenfunktionen sind zurückgestellt.
