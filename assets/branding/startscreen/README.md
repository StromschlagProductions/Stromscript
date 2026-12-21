# I35 – Startbildschirm: verbindliche Ressourcen

Bereitgestellt am 21.12.2026 auf ausdrücklichen Wunsch des Anwenders zur Übergabe an den nächsten Fachchat und Codex. Maßgeblicher Ablauf: [docs/BACKLOG.md, I35](../../../docs/BACKLOG.md#i35--optionaler-startbildschirm-und-über-stromscript).

## Dateien

| Datei | Herkunft / Verwendung | Pixel | Bytes | SHA-256 |
| --- | --- | --- | ---: | --- |
| [george-steven-slogan-approved.webp](george-steven-slogan-approved.webp) | Aktuelle, vom Anwender selbst gesetzte Fassung George&Steven_Info(1).webp; unverändert | 2048 × 1536 | 248458 | `0972f51720ab81e0ee2290b4a6fbf98fe4c49bbd2941fd0f7b76e69e710d12c7` |
| [stromscript-wordmark-segoe-white.png](stromscript-wordmark-segoe-white.png) | Fertige feste Wortgrafik, Segoe UI Bold, 700, Weiß, Laufweite −0,05 em | 1585 × 330 | 26124 | `74b3f62c505bbd46f9550bd5fd662550bd1f0c5956f23f5fa8b256f5a266b7ce` |
| [stromschlag-productions-wordmark-segoe-white.png](stromschlag-productions-wordmark-segoe-white.png) | Fertige feste Wortgrafik, Segoe UI Bold, 700, Weiß, Laufweite −0,05 em | 3342 × 330 | 49191 | `d0e182434cb23fd7cb12b9565f98b57ff5dac8e7252caca350b7c4f09f69015f` |

Das WebP ist bytegleich zur gelieferten Originaldatei. Slogan, Großbuchstaben, Schriftgröße, Schatten, Bildausschnitt und Motiv nicht neu erzeugen oder nachsetzen. Er trägt bereits den Slogan in weißer Bohemian Typewriter: LET THEM HEAR IT, / DON'T TELL THEM.

Die PNGs enthalten ganze feste Wörter/Phrasen, keine Schriftdateien oder Glyphenatlanten. Sie sind transparent, unverzerrt skalierbar innerhalb sinnvoller Rastergrößen und mit zugänglicher Textalternative einzusetzen. Nicht bei der Laufzeit erneut die Buchstabenabstände per CSS auf das Bild anwenden. Sichtbare Buchstabenfläche enthält einen transparenten Außenrand; bei der Positionierung das tatsächliche Ergebnis ansehen.

## Weitere vorhandene Logoquellen

- [Doppelring-Emblem-Paket](../stromscript-white/STROMSCRIPT-Emblem-Paket.zip).
- Darin: `STROMSCRIPT-Emblem-Paket/emblem/stromscript-emblem-master-1254.png`, alternativ 1024 px.
- Nicht mit dem vereinfachten Einzelring-App-Symbol verwechseln.
- Aktuell direkt verwendbare 512-px-Doppelringfassung: [web/public/branding/stromscript-white/emblem-512.png](../../../web/public/branding/stromscript-white/emblem-512.png).

## Schrift-/Herkunftsbeleg

Wortgrafiken mit echter **Segoe UI Bold**, Familie Segoe UI, Schnitt Bold, Version 5.32, PostScript-Name SegoeUI-Bold, gesetzt. Quelle der zur Grafikherstellung verwendeten Schrift: `https://c.s-microsoft.com/static/fonts/segoe-ui/west-european/bold/latest.woff`. Schriftdateien werden nicht in dieses Repository kopiert.

Satzgröße des Masters 240, zusätzliche Laufweite −12 je Zeichenabstand (−0,05 em). Neutralweiß mit transparentem Antialiasing; RGB 254/255 an Teildeckungsrändern ist Rundung aus der Rasterung, kein Beigeton.

Microsoft unterscheidet [fertige Wortgrafiken/Logos für Apps von Fontdatei-Verteilung](https://learn.microsoft.com/en-us/typography/fonts/font-faq). Eine öffentlich erreichbare Schriftdatei ist keine allgemeine Webfont-Lizenz. Hier werden ausschließlich die fertigen Wortgrafiken bereitgestellt.

## Ausführender Entwickler

Auf dem dann aktuellen Produktstand die maßgebliche I35-Gesamtfassung umsetzen. Vorhandenes Nutzerbild und die Logo-/Wortgrafiken als lokal/offline verfügbare Ressourcen einbinden; Manifest/Offlinepaket entsprechend prüfen. Tatsächliche Programmversion ermitteln. Copyrightzeile exakt: **© 2026 Stromschlag Productions**. Keine persönliche Namens-/Registrierungszeile. Keine globale UI-/Skript-Schriftänderung und keine Windows-Lieferung.

Die Bereitstellung enthält Ressourcen und Dokumentation; noch kein eingebautes Start-/Über-Fenster. Der anschließende Implementierungsauftrag umfasst vollständige Web/PWA-Lieferung gemäß AGENTS.md und AUFTRAGSSTANDARD.md.
