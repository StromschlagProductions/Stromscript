# Aktuelle Plattformvorgabe – 20.12.2026

**Ausschließlich Web/PWA weiterentwickeln und veröffentlichen. Windows/Qt/Tauri sind eingefroren.** [Verbindliche Regeln und Archivstand](WEB_ONLY.md). Ältere Desktop-, gemeinsame Liefer- und Windows-Abnahmeanweisungen im folgenden historischen Text sind damit überholt. Die abgestimmte Spielzeitberechnung bleibt unverändert; Ollama ist pausiert.

---

# Automatische DEV-Tags – 19.12.2026

Ausdrücklicher Auftrag des Anwenders: Veröffentlichungen vollständig ausführen,
ohne dass er zuvor einen Tag auf GitHub anlegen muss.

Der bestehende gemeinsame Web-/Windows-Veröffentlichungsablauf bleibt bestehen.
`release-windows` hängt weiterhin von den Windows-, Zoom- und öffentlichen
Webprüfungen ab. Erst danach überprüft `publish-release.py` das qualifizierte
Windows-Paket und lässt `release_tag.ensure_release_tag` einen fehlenden
`v0.6.4-DEV-common-display-<8 Zeichen>`-Tag auf dessen vollständigen Quellcommit
setzen. Der vorhandene Job besitzt bereits `contents: write`; es gibt keine
neuen Zugangsdaten, Berechtigungen oder manuellen Freigaben.

Vorhandene Tags werden nur akzeptiert, wenn sie exakt diesen Commit benennen.
Es gibt keinen Update-, Force- oder Löschweg für Tags. Nur ein bestätigtes
HTTP 404 erlaubt das Anlegen. Berechtigungsfehler, Netzwerkfehler, ungültige
Antworten und ein abweichender Zielcommit brechen die Veröffentlichung ab.
Bei konkurrierendem Anlegen wird der inzwischen vorhandene Tag erneut geprüft.
Eine Fortsetzung verwendet weiterhin `STROM_QUALIFIED_SOURCE`, nicht pauschal
den neueren Commit des Workflow-Checkouts. ZIP-Download-/Manifestnachweise und
alle bisherigen Produktprüfungen bleiben unverändert.

Prüfung: 12 lokale Python-Tests mit simulierten GitHub-HTTP-Antworten bestanden;
derselbe Test läuft in einer eigenen CI mit Leserechten und vor dem regulären
Veröffentlichungsbuild. Kein realer Tag wird durch die Tests angelegt.
Ein echter automatischer Tag-/Release-Durchlauf dieser neuen Implementierung
ist erst bei der nächsten qualifizierten Veröffentlichung nachgewiesen.

Die während der Umsetzung laufende Produktveröffentlichung auf `88100ff8`
wird weder abgebrochen noch erneut gestartet. Die Integration dieser reinen
CI-Änderung kann mit `[skip ci]` erfolgen, um kein zweites Produktrelease
parallel auszulösen. Die nächste reguläre Veröffentlichung nutzt die Automatik.
