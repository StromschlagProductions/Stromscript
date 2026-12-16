# Begrenzte ProseMirror-Korrektur

`prosemirror-view` 1.44.3 bleibt der Editorrenderer. Das Paket enthält einen dokumentierten quadratischen Pfad: `DecorationSet.forChild` durchsucht für jeden Absatz alle lokalen Dekorationen der Wurzel, obwohl nur Inline-Dekorationen vererbt werden. Unsere Wurzel enthält insbesondere Knotenattribute und Widgets für Takes, Szenenbesetzung und Seiten.

Der Patch hält je unveränderlichem Set fest, ob lokale Inline-Dekorationen existieren. Nur wenn das ausgeschlossen ist, entfällt diese Schleife. Baumzugriff, lokale Knotenattribute, Widgets, Mapping, Equality und tatsächliche Inline-Dekorationen behalten ihre bisherige Implementierung. Anwendungscode greift nicht auf private Bibliotheksfelder zu. Keine ProseMirror-/History-Neuentwicklung, kein nachträgliches Überschreiben von Prototypen im Renderer.

Das Originalpaket und die beiden Modulfassungen sind über Version und vollständige SHA256-Werte gebunden. Installation, Entwicklungsstart, Test und Build führen denselben idempotenten Patch aus. Ein unerwarteter Stand bricht ab, statt still ungeprüft zu ändern. Vites generierter Abhängigkeitscache wird nur nach tatsächlicher Änderung verworfen. `npm ci` reproduziert den Patch aus dem unveränderten npm-Paket; dessen veröffentlichte Integritätskennung bleibt im Lockfile erhalten. Die eigene Paketübersteuerung verhindert ein unbemerktes Versionsupgrade.

`prosemirror-view-1.44.3.json` enthält die vollständigen kleinen Änderungen für ESM und CommonJS; `PROSEMIRROR_LICENSE.txt` erhält die MIT-Bedingungen des ursprünglichen Codes. Das legt keine allgemeine Projektlizenz fest. Bei einem Abhängigkeitsupgrade Patch und Gegenproben ausdrücklich prüfen oder bei gleichwertiger upstream-Korrektur entfernen. Der Patch ist zusätzliche Wartungsarbeit und kein B08-Schärfenachweis.

`node --test scripts/pm-view-patch.test.mjs` prüft unabhängige gewünschte Inline-/Knoten-/Widgetgrenzen, Mapping, Entfernen/Hinzufügen und beide Modulfassungen. Die Zugriffszählung liest im Test die internen Arrays als Messinstrument; die Anwendung tut dies nicht. Vollständige Nutzerabläufe, Geometrie/PDF und unveränderte Leistungsgrenzen bleiben zusätzlich erforderlich.
