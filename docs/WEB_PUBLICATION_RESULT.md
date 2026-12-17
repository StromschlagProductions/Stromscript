# Öffentliche STROMSCRIPT-Webversion aus PR #18

> Aktuell: Papier-Startkorrektur am 17.12.2026 öffentlich auf `7afb399` ausgeliefert und geprüft; siehe [PAPER_WEB_PUBLICATION.md](PAPER_WEB_PUBLICATION.md). Die nachfolgenden Angaben dokumentieren die frühere Erstveröffentlichung.

**Veröffentlicht und geprüft:** https://larseickstaedt.de/Stromscript/

Tatsächlich ausgelieferter Quellstand: **`3b1950a57a0a9a23580d8cd290ed2f10381116fc`**.
[Öffentliche Buildkennung](https://larseickstaedt.de/Stromscript/build-info.json),
Produktionsmodus, Einstieg `/Stromscript/assets/main-D_4zREOo.js`.
Der Anwendungscode ist identisch zum geprüften Programmstand `055bb9c` aus PR #18.
Die neueren Commits ergänzen Bereitstellung, Abnahme und Dokumentation.
Nachfolgende Nachweiscommits auf diesem Branch lösen keine weitere Pages-Umschaltung aus.

[Erfolgreicher Pages-Lauf 50026200127](https://github.com/StromschlagProductions/Stromscript/actions/runs/50026200127)
mit produktiver Google-Drive-Konfiguration aus dem bestehenden Konfigurations-/Secretweg.
Keine synthetische OAuth-ID und keine Prüfkennzeichnung. Die exakte Branchfreigabe
wurde durch den Anwender eingerichtet; der verbundene Agentenzugang hatte dafür
keine Administrationsrechte. Keine weiteren Hosting- oder Berechtigungsänderungen.

Keine Übernahme der laufenden Schriftentwicklung oder nachfolgender Codex-B-Erweiterungen.
Kein Merge nach main, Desktop-Release oder GitHub-Release. Story Room einschließlich
Szenen-Timeline, fünf Erzählmodellen und Offline-Hilfe ist im veröffentlichten Editor enthalten.
Der Laufzeitkern bleibt unkalibriert; keine neue Genauigkeits- oder ACTORIST-Gleichstandsbehauptung.

## Tatsächlich ausgeführte Prüfungen

| Prüfung | Ergebnis |
| --- | --- |
| Bestehende Chromium-/WebKit-Suite | **469 bestanden, 117 vorgesehene Plattform-/Opt-in-Fälle übersprungen, kein Fehler** |
| Reguläre Schreibmessung | 2/131/224 Seiten, beide Ansichten, Anfang/Mitte/Ende, ohne/mit simuliertem Drive und gehaltenem Upload; 432 Zeichen; P95 **31 ms**, alle unveränderten Grenzen bestanden |
| Kompatibler Produktionsrückweg vor Deployment | Zwei Paket-/Lebensdauerfälle bestanden; Kandidat → Rückfall mit dauerhaftem Text, gehaltenem Upload und echtem Browserprofilneustart |
| Tatsächliche öffentliche Chromium-Version | HTTPS 200, exakter Quellcommit/Einstieg, sämtliche Manifest-Hashes, produktive öffentliche OAuth-/Picker-Konfiguration, keine JavaScript-Fehler |
| Schreiben und Speichern öffentlich | Zusätzlichen Text schreiben, gewöhnlich lokal speichern, neu laden und wiederfinden; Absatzidentitäten beim Export erhalten |
| Offline öffentlich | Nach echtem Netzabschalten neu laden, zusätzlich schreiben/speichern, nochmals neu laden; sämtliche fünf Story-Room-Modelle und Hilfe öffnen |
| PDF öffentlich, erstmals offline erzeugt | Classic und Compact, Projektdateiname, lesbares PDF und eingebettete Schrift; Textextraktion enthält auch die online/offline ergänzten Eingaben |
| Direkte öffentliche WebKit-Abnahme | Öffnen, beide Profile, Projektdatei-Rundlauf, beide PDFs, Offline-Neustart, fünf Modelle/Hilfe bestanden; Aufnahmen unten |
| Direkter alter öffentlicher Stand → neuer öffentlicher Stand | Altes isoliertes WebKit-Profil mit drei synthetischen Dokumenten geöffnet; wartender Worker ersetzt den offenen Editor nicht. Nach Browserprofilneustart Schema 4 → 5, Bestand und zusätzliche Eingabe erhalten, alte Sicherung exakt erhalten, simulierte Uploadwarteschlange fortgesetzt |

Die letzte Updateprobe lief direkt an der öffentlichen Adresse während der echten
Umschaltung, zusätzlich zu den vorherigen Paketprüfungen. Ihr Google-Dienst war
simuliert. Sie ist kein echter Google-Geräteabgleich. Ausschließlich synthetische
Projekte und Sicherungen, keine privaten Browserdaten oder Originalskripte.

[Öffentliche Chromium-Abnahme](publication-checks/public-acceptance.json),
[direkte Updateprobe](publication-checks/public-upgrade.json),
[unveränderter Prüfschnappschuss dieser Cloud-Updateprobe](publication-checks/public-upgrade-check.ts),
[erneut gelesene öffentliche Dateien und Prüfsummen](publication-checks/published-source.json),
[statische Integritätsprüfung](publication-checks/published-static-audit.json),
[Schreibgrenzen](publication-checks/published-writing-budget.md),
[Rohmessungen](publication-checks/published-writing-measurements.json),
[zusammengefasste Nachweise](publication-checks/published-validation.json).
Der Prüfschnappschuss enthält die absoluten Cloud-Pfade und den festen Zielcommit
der tatsächlichen Umschaltung; der reguläre öffentliche Wiederholungsaufruf steht
in [WEB_PUBLICATION.md](WEB_PUBLICATION.md).
Das generische `publicDeployment:false` der statischen Prüfung bedeutet, dass dieses
Prüfwerkzeug selbst nichts veröffentlicht; öffentliche Herkunft und Abnahme sind
separat belegt.

Der zusätzliche lokale System-Chromium-Aufruf scheiterte am Zertifikatsvertrauen
zur Cloud-Proxykette. TLS-Prüfung wurde nicht abgeschaltet. Die öffentliche
Chromium-Abnahme ist auf GitHub Actions bestanden; direkte WebKit-Prüfungen liefen
mit den bereits eingerichteten Cloud-Bibliotheken. Daraus werden keine lokalen
Leistungswerte oder zusätzlichen Windows-Nachweise abgeleitet.

## Echte öffentliche App-Aufnahmen

WebKit, 1600 × 1000, CALVARIA Classic, 150 %, gemeinsames synthetisches
`studio-v1.json`. Unbearbeitete Browseraufnahmen von der öffentlichen Adresse;
Story Room nach Netzabschaltung. Weitere Chromium-Aufnahmen und die tatsächlich
erzeugten PDFs liegen im
[öffentlichen Prüfarbeitsartefakt](https://github.com/StromschlagProductions/Stromscript/actions/runs/50026200127/artifacts/17103452765).

![Öffentlicher Skripteditor](publication-shots/Skript-public-webkit.png)

![Öffentlicher Story Room offline](publication-shots/Story-Room-public-webkit.png)

## Browserdaten und Rückweg

Ursprung und Pfad bleiben unverändert. Kein Löschen von IndexedDB, Browserprojekten,
Sicherungen oder ausstehenden Übertragungen. Offene alte Editoren dürfen weiterarbeiten;
der neue Worker wird erst nach Schließen aller STROMSCRIPT-Tabs aktiv. Falls beim
Aufruf noch die alte Ansicht erscheint, alle STROMSCRIPT-Tabs schließen und die
Adresse erneut öffnen. **Keine Browserdaten löschen.**

Vor Deployment wurde das kompatible Produktionspaket `78a6167` aus PR #17 mit dem
wartenden, integritätsprüfenden Worker aus PR #18 gebaut und geprüft. Es verwendet
nach erneutem Download nachweislich dieselbe produktive Picker-Konfiguration wie
die veröffentlichte Fassung. Quellbranch `feature/web-workplace-rollback`,
[gesichertes Artefakt](https://github.com/StromschlagProductions/Stromscript/actions/runs/50026200127/artifacts/17103907823),
90 Tage Aufbewahrung. ZIP-CRC und alle Manifest-Hashes erneut geprüft.
SHA-256 des heruntergeladenen Artefakt-ZIP:

```text
1eb58235fc64a89d3ecc2b8c4f7128f9e5181bbeefb91b0d895b292a64cc1b37
```

Ein tatsächlicher Rückfall war nicht erforderlich. Falls später nötig, nutzt der
Betreiber denselben Pages-Workflow und das vorbereitete kompatible Paket:

```sh
gh workflow run web-pages.yml --ref feature/web-workplace-publication -f qa_only=false -f publish_proof=false -f restore_from_run=50026200127 --repo StromschlagProductions/Stromscript
```

Der Wiederherstellungsweg validiert abgeschlossenen Quelllauf, feste kompatible
Quellidentität, Produktionsmodus und sämtliche statischen Hashes. Kein Neubau aus
main und keine Rückmigration auf das ältere öffentliche 0.6.4-Ablageschema.
Die Quelle bleibt nach Ablauf der Artefaktaufbewahrung im eigenen Branch erhalten;
ein erneuter regulärer Veröffentlichungslauf bereitet denselben Rückweg neu vor.

## Grenzen und Übergabe

**Echter Google-Geräteabgleich Windows ↔ Browser ist weiterhin nicht nachgewiesen.**
Produktive Konfiguration und erfolgreiche Simulationen belegen keine reale
Autorisierung oder Übertragung zwischen zwei echten STROMSCRIPT-Clients. Es stand
keine autorisierte reale Testsitzung zur Verfügung. Keine Zugangsdaten oder weiteren
manuellen Testaufträge an den Anwender.

Die öffentliche Bereitstellung dieses geprüften Stands ist abgeschlossen.
PR #18 und [PR #19](https://github.com/StromschlagProductions/Stromscript/pull/19)
bleiben für die spätere gemeinsame Integration erhalten. Berührte Katalogpunkte:
B15, B16, I01, I08, I19, I22. Zentrales main-BACKLOG wegen paralleler Arbeiten nicht
geändert; aktuelle Klarstellungen bis `ab5650d` gelesen. Keine weiteren
Programmänderungen oder automatische Übernahme neuer Desktop-/Codex-B-Arbeit.
