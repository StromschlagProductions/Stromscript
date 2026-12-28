---
id: schreiben
titel: Skript schreiben
kurz: Elemente, Tab und Enter, Rollen, Spielanweisungen, Klang, Szenen und Rückgängig.
suchbegriffe: schreiben, tippen, Format, Absatzformat, Element, Drehbuch, Hörspielskript
---

## Die Skriptelemente {#schreiben-elemente}

Jede Zeile im Skript hat ein Format. Welches gerade gilt, siehst du in der Auswahl „Skriptformat“ in der Werkzeugleiste (dort steht zum Beispiel „Szene“). Du kannst das Format dort, im Kontextmenü unter **Skriptformat** oder mit `Strg+1` bis `Strg+8` wechseln.

| Taste | Element | Wofür |
| --- | --- | --- |
| `Strg+1` | **Szene** | Szenenüberschrift, etwa `INT. KÜCHE - NACHT`. Wird groß gespeichert und nummeriert. |
| `Strg+2` | **Atmo** | Grundgeräusch eines Ortes (grün), etwa Wind, Verkehr, Regen. |
| `Strg+3` | **SFX** | Einzelnes Geräusch (rot), etwa eine Tür, ein Schuss, ein Telefon. |
| `Strg+4` | **Musik** | Musik und Übergänge (magenta). |
| `Strg+5` | **Regiehinweis** | Hinweis für Regie oder Produktion (grau). |
| `Strg+6` | **Rolle** | Name der sprechenden Figur. Beginnt einen neuen **Take**. |
| `Strg+7` | **Spielanweisung** | Wie etwas gesprochen wird, in blauen Klammern, etwa (flüsternd). |
| `Strg+8` | **Dialog** | Der gesprochene Text. |

Vor Atmo, SFX und Musik setzt STROMSCRIPT „Atmo:“, „SFX:“ beziehungsweise „Musik:“ automatisch. Schreibst du den Vorsatz selbst, erscheint er nicht doppelt.

Importierter Text ohne eigenes Format erscheint als **Handlung**. Ältere Skripte können außerdem die Formate Übergang und Notiz enthalten; sie bleiben bearbeitbar und tragen in der Auswahl den Zusatz „(Altbestand)“.

> Im normalen Browserfenster kann der Browser einzelne Kürzel wie `Strg+1` bis `Strg+8` selbst belegen. Die Formatauswahl in der Werkzeugleiste und das Kontextmenü funktionieren immer.

<!-- suchbegriffe: Absatzformat, Elementtyp, Szenenüberschrift, Geräusch, Soundeffekt, Sound, Effekt, Atmosphäre, Regieanweisung, Klammer, Parenthetical, Figur, Sprecherzeile -->

## Tab und Enter {#schreiben-tab-enter}

Wenn du Text markierst und `Enter` drückst, ersetzt der Zeilenwechsel die Auswahl. Mit einem einzigen `Strg+Z` holst du den vollständigen Text und das vorherige Format zurück.

`Enter` am Ende einer Zeile führt zum naheliegenden nächsten Element. `Enter` mitten im Text teilt die Zeile und behält das Format. `Umschalt+Enter` macht nur einen Zeilenumbruch innerhalb derselben Zeile.

| Du bist in … | `Enter` am Zeilenende | `Tab` |
| --- | --- | --- |
| Szene | Atmo | Format dieser Zeile wechseln |
| Atmo, SFX, Musik, Regiehinweis | Rolle | Format dieser Zeile wechseln |
| Rolle (Name geschrieben) | Dialog | neue Spielanweisung (mit Klammern) |
| Spielanweisung | Dialog | neuer Dialog |
| Dialog (Text geschrieben) | nächste Rolle | neues SFX |

Weitere Regeln:

- In einer **leeren** Zeile wechselt `Enter` das Format derselben Zeile, statt eine neue Zeile anzulegen. So entsteht keine leere Zeile.
- In Szene-, Atmo-, SFX-, Musik- und Regiehinweis-Zeilen sowie in leeren Zeilen wechselt `Tab` das Format der **aktuellen** Zeile; der Text bleibt erhalten. Nach einem Dialog gilt die Reihe SFX → Atmo → Musik → Regiehinweis → Szene → Rolle, nach einer Szene Atmo → SFX → Musik → Regiehinweis → Rolle. `Umschalt+Tab` geht die Reihe rückwärts. Ein Beispiel: Du hast „Tür knarrt“ als Atmo geschrieben, meintest aber ein Geräusch – ein `Tab` macht daraus SFX.
- `Umschalt+Tab` in einem geschriebenen Dialog legt eine neue Rolle an.
- Ist Text markiert, verändert `Tab` nichts.
- Eine leere Spielanweisung zeigt blaue Klammern; der Cursor steht dazwischen. Die Klammern sind nur Anzeige; deine Klammern werden nicht verdoppelt. Bleibt die Spielanweisung leer und du drückst `Enter`, wird daraus der Dialog – es bleiben keine leeren Klammern stehen.

<!-- suchbegriffe: Tabulator, Eingabetaste, Return, nächste Zeile, Zeilenumbruch, weicher Umbruch, Format wechseln, Reihenfolge -->

## Rollen schreiben und auswählen {#schreiben-rollen}

Eine Rolle ist eine Figur, die spricht. Du legst sie einfach an, indem du ihren Namen in eine Rollenzeile schreibst. Der Name wird automatisch in Großbuchstaben gespeichert und steht ab sofort als Vorschlag bereit.

**Vorschläge:** Eine leere Rollenzeile öffnet keine Auswahlliste. Tippe zuerst einen oder mehrere Anfangsbuchstaben: Erst wenn dazu eine bekannte Rolle passt, erscheinen passende Namen direkt am Cursor. Unter diesen Vorschlägen steht meist der Gesprächspartner zuerst, der als Nächstes an der Reihe sein dürfte. Ohne passenden Anfang bleibt die Liste geschlossen; nach dem Löschen der Eingabe schließt sie wieder.

- `↑`/`↓` wählen einen Vorschlag aus, ohne ihn schon einzutragen.
- `Tab` übernimmt den gewählten Namen. Danach führt ein weiteres `Tab` zur Spielanweisung.
- In einer **leeren** Rollenzeile führt `Enter` zum Dialog, ohne einen Rollennamen einzusetzen.
- Hast du selbst Buchstaben getippt, bleibt bei `Enter` dein Text als Name erhalten – auch wenn ein ähnlicher Name vorgeschlagen wurde.
- `Escape` schließt die Liste, `Strg+Leertaste` öffnet sie für einen passenden eingegebenen Anfang wieder. Eine leere Rollenzeile bleibt dabei ohne Vorschläge.

**Sprechzusätze:** `MARA (TELEFON)`, `MARA (V.O.)` oder `MARA (OFF)` gehören weiterhin zu MARA. Es entsteht keine neue Rolle.

**Rollen auf anderen Wegen anlegen und umbenennen:** In **Rollen & Besetzung** (linke Navigation) legst du Rollen mit „Rolle hinzufügen“ an, fügst mit „Rollenliste einfügen …“ ganze Namenslisten ein oder benennst eine Rolle mit „Umbenennen“ um. Eine Umbenennung ändert den Namen in allen Rollenzeilen des Skripts. Einzelheiten: [Rollenverwaltung](#rollen-verwaltung).

**Namen in Klangzeilen:** Nennst du eine bekannte Rolle in einer Atmo-, SFX- oder Musikzeile („Barlo bellt“), zeigt STROMSCRIPT den Namen groß („BARLO bellt“). Dein gespeicherter Text bleibt dabei unverändert; es entsteht weder eine Rolle noch ein Take.

<!-- suchbegriffe: Figur, Figuren, Charakter, Sprecherrolle, Name, Namensvorschlag, Autovervollständigung, Großbuchstaben, Großschreibung, V.O., OFF, Telefon, Funk -->

## Beispiel: Zwei Figuren sprechen abwechselnd {#schreiben-beispiel-dialog}

**Ziel:** Ein schneller Wortwechsel zwischen MARA und JONAS.

1. Schreibe in der Rollenzeile `Mara`, `Enter`, dann den Satz `Hörst du das?`.
2. `Enter` – eine neue Rollenzeile entsteht. Schreibe `Jonas`, `Enter`, `Was denn?`.
3. `Enter` – eine leere Rollenzeile entsteht, ohne Liste. Tippe `M`, wähle bei Bedarf MARA mit den Pfeiltasten und bestätige mit `Tab`. Danach `Enter` und `Das Klopfen.` schreiben.
4. Weiter im Wechsel: Tippe jeweils die ersten Buchstaben des gewünschten Namens und übernimm den passenden Vorschlag mit `Tab`.

**Erfolgreich, wenn:** jede Rolle ihre eigene Take-Nummer hat und die Nummern lückenlos aufsteigen.

## Beispiel: Eine Figur wird unterbrochen {#schreiben-beispiel-unterbrechung}

**Unterbrechung durch eine andere Figur:** Beende den Satz mit einem Gedankenstrich, etwa `Ich wollte doch nur –`, und drücke `Enter`. Die nächste Rolle spricht in einem neuen Take.

**Unterbrechung durch ein Geräusch:** Am Ende von Maras Satz `Tab` drücken – es entsteht ein SFX, etwa `Ein Schuss.` Mit `Enter` kommt wieder eine Rolle.

**Pause oder Handlung mitten im Satz:** Setze den Cursor an die Stelle im Dialog und drücke `Strg+Enter` (auf dem Mac `Cmd+Enter`). Es erscheinen Klammern mitten im Text, etwa für `(hustet)`. Mit `Enter` geht der Dialog in derselben Zeile danach weiter. Es entsteht kein neuer Take, die Figur spricht weiter.

<!-- suchbegriffe: unterbrechen, Unterbrechung, ins Wort fallen, Pause, zögert, Gedankenstrich, Spielanweisung im Dialog -->

## Dual Dialog: zwei Figuren sprechen gleichzeitig {#schreiben-dual-dialog}

Mit **Dual Dialog** stehen zwei Takes nebeneinander. So sieht man sofort, dass beide gleichzeitig ansetzen oder sich ins Wort fallen.

1. Schreibe beide Takes wie gewohnt untereinander.
2. Setze den Cursor irgendwo in den **ersten** Take, in die Rolle oder in den Dialog.
3. Wähle **Bearbeiten → Dual Dialog**. Der nächste Take rückt daneben. Denselben Befehl findest du per Rechtsklick unter **Skriptformat**.

**Wieder untereinander:** Setze den Cursor in einen der beiden Takes und wähle den Befehl noch einmal. Steht der Cursor in einem Paar, trägt der Menüeintrag einen Haken. `Strg+Z` geht ebenso.

Gut zu wissen:

- Es sind immer genau zwei Takes, und sie müssen direkt aufeinander folgen. Steht ein Geräusch, eine Handlung oder eine neue Szene dazwischen, sagt dir ein kurzer Hinweis unten im Fenster, was es ist. Ob dieselbe oder eine andere Rolle folgt, spielt keine Rolle.
- Beide behalten ihre Nummer, ihre Rolle und ihre Spielanweisungen. Der Text bleibt normal bearbeitbar und gleich groß, er bricht nur früher um.
- Fügst du später etwas dazwischen ein, stehen beide wieder untereinander. Nimmst du es heraus, sind sie wieder ein Paar.
- Ein Paar bleibt auf einer Seite zusammen. Nur wenn es länger ist als eine ganze Seite, läuft jede Spalte für sich weiter.
- Im PDF stehen die Takes genauso nebeneinander. In Rollen- und Sprecher-PDFs ist nur die eigene Spalte gelb.
- Blendest du eine der beiden Figuren mit Solo oder Mute aus, nutzt die andere wieder die normale Breite.
- Die geschätzte Spielzeit zählt beide Takes weiterhin nacheinander.

<!-- suchbegriffe: Dual Dialog, Dual Dialogue, Doppeldialog, gleichzeitig, nebeneinander, durcheinander, ins Wort fallen, zwei Spalten, überlappen, parallel -->

## Spielanweisungen {#schreiben-spielanweisungen}

Eine Spielanweisung sagt, **wie** gesprochen wird: (flüsternd), (lacht), (am Telefon). Sie steht in blauen Klammern.

- **Vor dem Satz:** Nach dem Rollennamen `Tab` drücken.
- **Mitten im Satz oder danach:** Im Dialog `Strg+Enter` drücken. Die Spielanweisung entsteht am Cursor; der Text davor und danach bleibt, wie er war.
- **Am Ende eines Dialogs:** Cursor ans Satzende, `Strg+Enter`, Anweisung schreiben. Mit `Enter` geht es danach in einer weiteren Dialogzeile derselben Figur weiter.

Eine Spielanweisung gehört immer zum Take der Rolle davor.

<!-- suchbegriffe: Regieanweisung, Klammer, Parenthetical, Sprechanweisung, flüstert, lacht -->

## Atmo, SFX und Musik {#schreiben-klang}

- **Atmo** ist das Grundgeräusch eines Ortes und steht meist direkt nach der Szenenüberschrift.
- **SFX** sind einzelne Geräusche. Am schnellsten: nach einem Dialog `Tab`.
- **Musik** beschreibt Musik, Übergänge und Stimmungen.

Stehen mehrere Klangzeilen direkt hintereinander (zum Beispiel Atmo, SFX, SFX), rückt STROMSCRIPT sie ohne zusätzlichen Leerraum zusammen, damit sie als Block erkennbar sind. Leere Zeilen, die du selbst eingefügt hast, bleiben erhalten. Diese Verdichtung kann Seitenumbrüche verschieben.

Für eine bekannte lange Klangpassage kannst du eine Dauer angeben, etwa `Sturm zieht auf [Dauer: 1 Min.] [solo]`. Wie das in die Spielzeit eingeht, steht unter [Story Forge: Zeitleiste und Spielzeit](#ideen-zeitleiste).

<!-- suchbegriffe: Geräusch, Geräusche, Soundeffekt, Sound, Effekt, Atmosphäre, Hintergrund, Klang, Klangabsatz, Musikeinsatz, Übergangsmusik -->

## Szenen anlegen, anspringen und verschieben {#schreiben-szenen}

**Anlegen:** In einer leeren Zeile `Strg+1` oder in der Formatauswahl „Szene“ wählen. Nach einer Szene folgt mit `Enter` die Atmo. Beim Tippen schlägt STROMSCRIPT INT., EXT., INT./EXT., bereits verwendete Orte und Tageszeiten (TAG, NACHT, MORGEN, KURZ DARAUF …) vor.

**Anspringen:** Rechts in der Seitenleiste zeigt der Reiter **Szenen** alle Szenen mit Nummer und Seitenangabe. Ein Klick springt zur Szene.

**Verschieben:** Ziehe eine Szene im Reiter „Szenen“ mit der Maus an eine andere Stelle. Eine Linie zeigt, wo sie landet. Auch die Skriptnotizen innerhalb der Szene wandern mit. Eine Notiz direkt vor der nächsten Szenenüberschrift gehört noch zur vorherigen Szene. Nummern, Seiten und Takes werden neu berechnet. `Escape` bricht das Ziehen ab. Mit **Rückgängig** oder `Strg+Z` bringst du die Szene mitsamt ihren Notizen zurück. Der Notiztext bleibt erhalten.

Die Seitenleiste blendest du mit `F6` oder **Ansicht → Rechte Seitenleiste ein-/ausblenden** aus und wieder ein.

<!-- suchbegriffe: Szenenliste, Szenennavigator, Navigator, Szene springen, Szene verschieben, umstellen, Reihenfolge ändern, Szenennummer -->

## Rückgängig und Wiederholen {#schreiben-rueckgaengig}

- `Strg+Z` oder **Bearbeiten → Rückgängig** nimmt den letzten Schritt zurück.
- `Strg+Umschalt+Z`, `Strg+Y` oder **Bearbeiten → Wiederholen** stellt ihn wieder her.

Skript und Ideenpool haben getrennte Verläufe: `Strg+Z` im Skript betrifft das Skript, `Strg+Z` im Ideenpool den Ideenpool. Der Verlauf gilt für die laufende Sitzung; nach dem Schließen des Browsers beginnt er neu. Dein gespeicherter Text bleibt davon unberührt.

<!-- suchbegriffe: Undo, Redo, zurücknehmen, wiederherstellen, versehentlich gelöscht, Fehler rückgängig -->

## Kopieren, Einfügen und Fountain {#schreiben-zwischenablage}

- `Strg+C` / `Strg+X` / `Strg+V` kopieren, schneiden und fügen ein. Beim Einfügen erkennt STROMSCRIPT Skriptzeilen, zum Beispiel Rollennamen oder „SFX:“-Zeilen, und setzt passende Formate.
- `Strg+Alt+V` oder **Bearbeiten → Im aktuellen Format einfügen** fügt reinen Text ohne Erkennung im aktuellen Format ein.
- Im Kontextmenü (Rechtsklick ins Skript) unter **Fountain**: „Als Fountain kopieren“ (`Strg+Umschalt+C`) und „Als Fountain einfügen“ (`Strg+Umschalt+V`).

Verweigert der Browser den Zugriff auf die Zwischenablage, öffnet STROMSCRIPT ein Textfeld zum manuellen Kopieren.

<!-- suchbegriffe: Zwischenablage, Copy, Paste, Kopieren, Einfügen, Ausschneiden, Fountain, Klartext einfügen -->

## Fett, kursiv, unterstrichen und Ausrichtung {#schreiben-auszeichnung}

`Strg+B`, `Strg+I` und `Strg+U` (oder die Symbole B, I, U) zeichnen markierten Text aus. Die vier Ausrichtungssymbole (links, zentriert, rechts, Blocksatz) gelten für den aktuellen oder die markierten Absätze innerhalb der Ränder des Layoutprofils. Zurück zur Profilausrichtung: Rechtsklick → **Skriptformat** → „Profilausrichtung wiederherstellen“. Bei Zeilen aus Fade In entfernt das auch mitgebrachte Abstände, Einzüge und eigene Textfarben.

## Suchen {#schreiben-suchen}

Lupe und `Strg+F` öffnen dieselbe nicht modale Skriptsuche. **Bearbeiten → Suchen und Ersetzen …** und `Strg+H` zeigen auch Ersetzen. Das Skript bleibt bearbeitbar; gesicherte Auswahl, Elementfilter und Suchoptionen stehen im Fenster. [Vollständige Anleitung](#werkzeuge-suchen-ersetzen).

<!-- suchbegriffe: finden, Suche, suchen und ersetzen, ersetzen, Fundstelle, Textstelle -->


## Schreibmaschinensound {#schreiben-schreibklang}

**Werkzeuge → Schreibmaschinensound …** öffnet die kleine Einstellung. **Schreibmaschinensound aktivieren** schaltet den abgestimmten Satz aus zehn Originalaufnahmen ein: sechs normale Tastenklänge, Rücklauf C sowie eigene Aufnahmen für Leertaste, Modifikatoren und Löschen. Ein gemeinsamer **Lautstärke**-Regler verändert alle Klänge im gleichen Verhältnis. Auf einem neuen Gerät ist der Sound zunächst aus. Ein/Aus und Lautstärke bleiben auf diesem Gerät gespeichert; mit × oder Schließen verlässt du die Einstellung.

Beim tatsächlichen Tippen im Skript wechseln sich die Tastenvarianten ab. Schnelle Anschläge können ausklingen und überlappen; sie warten nicht in einer Schlange. Bewusstes Enter beim Skriptschreiben erzeugt den Rücklauf, automatische Zeilenumbrüche bleiben stumm. Die **Leertaste** hat ausschließlich ihren eigenen Klang. **Umschalt**, **Strg** und **Alt** klingen beim Herunterdrücken einmal; Halten wiederholt diesen Klang nicht und Tastenkürzel bleiben erhalten. **Rücktaste** und **Entf** verwenden die eigene Löschaufnahme nur, wenn tatsächlich Text gelöscht wird. Alle zehn Aufnahmen laufen unverändert in Originalgeschwindigkeit über denselben Lautstärkeregler. Navigation, Menüs, Suche, Ideenpool, Hilfe, Einfügen ganzer Texte, Import, Undo/Redo, Diktat und automatische Änderungen erzeugen keine Tippfolgen. Der akustische Schreibklang ist unabhängig von einem visuellen Typewriter-Modus.

Der Browser schaltet Audio nach einer passenden eigenen Interaktion frei, etwa Aktivieren oder Antippen des Skripts. Die Klänge werden im Hintergrund vorbereitet; Text erscheint sofort. Ausschalten beendet die eigene Wiedergabe unmittelbar. Andere Musik und die Systemlautstärke werden nicht verändert. Nach Laden des vollständigen Programmpakets sind die Klänge auch offline verfügbar. **Quellen und Bearbeitung** im Einstellungsfenster nennt ihre Herkunft; es gibt keine Laufzeitabrufe von Freesound.

<!-- suchbegriffe: Schreibmaschinensound, Schreibklang, Tastengeräusch, Tastenklang, Schlittenrücklauf, Rücklauf, Lautstärke, Ton an, Ton aus, akustisches Feedback -->
