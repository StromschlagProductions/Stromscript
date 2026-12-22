# Google Drive – Protokoll und Speicherablauf 0.6

I21-Testzweig: Der gemeinsame Web-/Tauri-Pfad und native Systembrowser-Dienst sind in Draft PR #9 angeschlossen. Konkrete Implementierung, Abbruch-/Quittungsvertrag, DPAPI-Nachweise und offene echte Google-Abnahme: [ARCHITECTURE_IMPLEMENTATION.md](ARCHITECTURE_IMPLEMENTATION.md). Die nachfolgenden ursprünglichen Qt-/Web-Nachweise sind keine nachträgliche Tauri-Produktfreigabe.

## Berechtigungen und Anmeldung

Die öffentlichen Web-/Desktop-Client-IDs und der ausschließlich verwendete Scope `https://www.googleapis.com/auth/drive.file` stehen in `shared/drive-v1.json`. Client-IDs sind keine Zugangstoken oder vertraulichen Client-Secrets. Web-Origin ist `https://larseickstaedt.de`; Entwicklung unter anderen Origins erhält dadurch keine Google-Freigabe.

Web verwendet Google Identity Services nach bewusstem Klick. Das Google-Skript wird erst beim Verbinden geladen. Zugriffstoken bleiben im Arbeitsspeicher, niemals in localStorage, IndexedDB, Projekten oder Logs. Nach Ablauf ist eine erneute Autorisierung durch den Anwender erforderlich. Lokale Daten und Warteschlangen bleiben davon unabhängig erhalten. Es gibt keinen vertraulichen Web-Client-Schlüssel und keinen eigenen Authentifizierungsserver.

Windows verwendet den regulären Systembrowser, PKCE/S256, einen zufälligen `state` und einen ausschließlich an `127.0.0.1` gebundenen Rückkanal mit kurzlebigem freien Port. Kein OOB-Verfahren und keine eingebettete Anmelde-WebView. Tokens und vertrauliche Konfiguration werden unter Windows per DPAPI für den aktuellen Windows-Benutzer verschlüsselt. Auf Linux bleibt diese Entwicklungsimplementierung sitzungsgebunden und legt keine unverschlüsselte Ersatzdatei an. Google-Testmodus kann eine erneute Zustimmung nach Ablauf von Refresh-Tokens erfordern.

Verbindung trennen bedeutet Abmeldung auf diesem Gerät. Es löscht weder Projekte noch Warteschlangen und widerruft nicht ungefragt den Zugang anderer Geräte. Einen vollständigen Berechtigungswiderruf kann der Anwender in seinem Google-Konto ausführen.

## Daten und Identitäten

Die Ersteinrichtung bietet einen automatischen STROMSCRIPT-Ordner, die Auswahl eines bestehenden Ordners mit Google Picker oder einen app-eigenen STROMSCRIPT-Unterordner darin. Namen allein identifizieren keine app-eigenen Ordner. Bereits sichtbare app-eigene Ordner mit passender Rolle und passendem Elternordner werden wiederverwendet. Mit `drive.file` sind nicht automatisch sämtliche fremden Unterordner sichtbar. Einen bereits vorhandenen fremden STROMSCRIPT-Unterordner deshalb direkt auswählen; STROMSCRIPT erweitert den Zugriff nicht auf das gesamte Drive.

Der Standardort wird in einer kleinen app-eigenen Metadatendatei innerhalb des gewählten Bereichs verzeichnet. Der jüngste serverseitig angelegte Eintrag ist geräteübergreifend maßgeblich; frühere Einträge werden nicht verändert. Neue Projekte liegen unter `Projekte/<Projekt-UUID>/Versionen`. Die UUID hält die Ablage auch bei einer Umbenennung stabil. Vollständige Projektdaten einschließlich unbekannter zukünftiger Felder befinden sich in den unveränderlichen Revisionen. Weitere Ressourcen können später im jeweiligen Projektbereich liegen; leere Platzhalterordner werden nicht erzeugt.

Jede lokale Drive-Zuordnung merkt sich ihren Versionsordner. Bereits bestehende, auch früher flach abgelegte Projekte ermitteln ihn aus ihrer vorhandenen Basisrevision. Eine Änderung des Standardorts verschiebt weder Projekte noch Historien. Ohne eindeutig bestimmbaren bisherigen Ordner stoppt der Upload. Fremde Dateien und Ordnerattribute werden niemals geändert. Ordner- und Metadaten-IDs werden vor Anlage dauerhaft lokal vorgemerkt; bei einer verlorenen Antwort werden dieselben IDs geprüft und wiederverwendet. Gleichzeitige Ersteinrichtungen auf getrennten Geräten besitzen bei Google keine atomare Eindeutigkeitsgarantie. Sichtbare passende app-eigene Ordner werden deterministisch wiederverwendet; es gibt keine automatische Bereinigung oder Verschiebung.

### Google Picker ab 0.5.1

Im regulären Ablauf werden weder API-Schlüssel noch Client-IDs eingegeben. Die vorhandenen OAuth-Client-IDs bleiben unverändert. Web und Windows werden aus `shared/drive-v1.json` und dem Actions-Secret `GOOGLE_PICKER_API_KEY` konfiguriert. Die Build-Jobs verwenden die vorhandene Umgebung `github-pages`, sodass sowohl dort hinterlegte Environment-Secrets als auch Repository-Secrets verfügbar sind. `ci/configure-drive.mjs` erstellt dafür eine temporäre Build-Datei außerhalb des Checkouts; der Wert wird weder in Git geschrieben noch vom Skript ausgegeben. Ein fehlender oder fehlerhaft formatierter Schlüssel stoppt den Veröffentlichungsbuild. Alte lokale Picker-Schlüsseleinstellungen werden ignoriert. Vorhandene Drive-Zuordnungen und gespeicherte Anmeldedaten werden nicht gelöscht.

Der eingeschränkte Browser-Schlüssel ist technisch im ausgelieferten Web-Build sichtbar und auch in den nativen Ressourcen enthalten. Er ist kein vertrauliches OAuth-Client-Secret. Im Google-Cloud-Projekt **241094215529** müssen die Picker API aktiviert und die Anwendungseinschränkung auf `https://larseickstaedt.de/*` sowie die API-Einschränkung auf die **Google Picker API** gesetzt sein. Dies ist eine Betreiberkonfiguration, kein Einrichtungsschritt für Anwender. OAuth-Tokens und vertrauliche Anmeldedaten werden darüber nicht verteilt.

Auch neue Browser, Rechner und iPads verwenden unmittelbar die mitgelieferte Konfiguration. Der Ablauf lautet: Google-Anmeldung, Speicherort wählen, schreiben. `drive.file` bleibt der einzige angeforderte Drive-Scope. Die tatsächliche private Google-Anmeldung bleibt der persönlichen Abnahme vorbehalten.

Windows öffnet die veröffentlichte `picker.html` im Systembrowser. Die Seite autorisiert denselben Google-Account über den vorhandenen Web-Client, öffnet den offiziellen Picker und übergibt ausschließlich Ordner-ID, Konto-ID und einen einmaligen Zufallszustand an den zeitlich begrenzten lokalen Rückkanal. Tokens oder Client-Secrets stehen nie in URLs. Die Anwendung prüft Zustand und Kontozuordnung sowie anschließend selbst die Ordnerberechtigung. Web prüft den ausgewählten Ordner ebenfalls über Drive einschließlich `canAddChildren`. Die private Abnahme muss auch bestätigen, dass beide OAuth-Clients desselben Projekts die erteilte Ordnerfreigabe wiederverwenden.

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
- [Google Workspace: offizieller Google-Picker-Baustein, `drive.file` und Ordnerauswahl](https://github.com/googleworkspace/drive-picker-element/blob/main/packages/drive-picker-element/README.md)
- [Google Drive v3: offizielle Discovery-Beschreibung, Scopes, Datei-IDs, Dateieigenschaften und resumierbarer Upload](https://github.com/googleapis/google-api-go-client/blob/main/drive/v3/drive-api.json)

Direkter Abruf von developers.google.com ist in dieser Cloud durch die Domainrichtlinie gesperrt. Deshalb wurden die offiziellen Google-Quellen auf GitHub gelesen. Keine Zugangsdaten aus Beispielprogrammen übernommen; insbesondere Beispiel-Tokenlogs werden nicht verwendet.

## Qualitätssicherung und Abnahme

Gemeinsame synthetische Graphfälle: `shared/fixtures/sync-v1.json`. Qt prüft zusätzlich PKCE-Verknüpfung, Zurückweisen eines falschen OAuth-Zustands und Tokenformular-Kodierung. Windows prüft DPAPI-Verschlüsselung und Rücklesen; keine echten Tokens in Testartefakten. Browserprüfungen simulieren Google-Dienste einschließlich eines serverseitig angenommenen Uploads mit verlorener Antwort und eines abweichenden entfernten Standes. Solche Tests beweisen keine reale private Google-Synchronisation. Die persönliche Google-End-to-End-Abnahme bleibt bis zur tatsächlichen Ausführung ausdrücklich offen.


## Aktueller Speicherablauf 0.6

Die bisherige Übernahme aus dem Verwaltungsdialog ist optional. Der Hauptweg lautet Import → Strg+S → Name/Ziel (initial Drive) → später am zugeordneten Ziel speichern. Die bisherigen Erläuterungen zum alten Ordnerbaum beschreiben die kompatibel erhaltene Altstruktur. Aktuelle Dateien liegen unmittelbar unter `Projekte/<Name>.stromscript`; die unveränderlichen technischen Fassungen liegen getrennt unter `Frühere Fassungen`. Alte app-eigene Projektordner werden dorthin verschoben, nicht gelöscht. Die Umstellung erfolgt fortsetzbar beim ersten Öffnen/Speichern des jeweiligen Projekts. Aktuelle Dateien werden rückgelesen und bei Aktualisierung mit ETag/If-Match geschützt; fremde gleichnamige oder abweichend geänderte Dateien werden nicht überschrieben. [Vollständiger Bericht und Grenzen](ERGEBNIS_06.md).


## I13 · private Bohemian-Ressource

Die bestehende bestätigte Sitzung und derselbe `drive.file`-Scope werden wiederverwendet. Bewusste Einrichtung darf die gewählte gültige lokale Originalschrift in den bestehenden privaten STROMSCRIPT-Bereich übertragen. Darin wird der appverwaltete Unterordner `Schriften` anhand Rolle `fonts` und Eltern-ID erstellt beziehungsweise deterministisch wiederverwendet. Die Datei besitzt Rolle `bohemian-typewriter-v1`, App-, Konto-, Eltern- und Inhaltskennung; ein bloßer Dateiname oder eine von Hand kopierte fremde Datei genügt nicht.

Ordner-/Datei-IDs werden vor der ersten Mutation dauerhaft konto-/bereichsgebunden vorgemerkt. Verlorene Antworten werden durch Lesen derselben ID und Inhaltsvergleich aufgelöst. Wiederholte Einrichtung verwendet dieselbe vorhandene Datei. Ersatz nutzt das bereits etablierte v2-JSON-ETag mit If-Match und atomarem binärem Multipart-Commit. 412, fehlende sichere Quittung, fremde Identität oder fehlende Privatheit erlauben keine ungeschützte Änderung. Danach wird der Inhalt erneut gelesen und geprüft. Entfernte Ressourcen können bewusst neu eingerichtet werden; alte Dateien werden nicht durch die App gelöscht.

Root, Schriftordner und Datei müssen `shared=false` und keine Shared-Drive-Zuordnung bestätigen. Appzugriff auf einen fremden manuell kopierten Font wird nicht vorausgesetzt. Lesen auf weiteren Geräten beginnt nach gültiger Verbindung zum selben Konto und Bereich automatisch; Uploads entstehen ausschließlich aus der bewussten Einrichtung, nie durch Kontoanmeldung oder Konto-/Speicherortwechsel. Sitzungs-/Bereichswechsel beenden gebundene laufende Aufgaben, und verspätete Daten ersetzen keine neuere lokale Auswahl. Gültige lokale Originalschrift bleibt bei Fehlern nutzbar. Zugangstoken und Schriftbytes gelangen nicht in Skriptdateien oder zusätzliche Logs.

Simulierte Transport-, Konto-, Wiederaufnahme-, Privatheits- und Offlinefälle sind vom echten Google-/Zweitgeräte-Nachweis zu unterscheiden. Google bietet für gleichzeitige allererste Einrichtungen auf getrennten Geräten keine atomare Eindeutigkeit über eine Suchabfrage; vorhandene appverwaltete Ordner/Dateien werden deterministisch wiederverwendet, wiederholte lokale Versuche behalten ihre reservierten IDs. Keine automatische Löschung oder Bereinigung fremder/zusätzlicher Ressourcen.
