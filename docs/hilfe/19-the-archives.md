---
id: the-archives
titel: The Archives – deine Welten
kurz: Ein privates Autorenwiki mit Figuren, Orten, Bildern und Verknüpfungen, unabhängig von einem einzelnen Skript.
suchbegriffe: Gemma, Ollama, Aus Skript ergänzen, The Archives, Archiv, Weltenverwaltung, Autorenwiki, Serienbibel, Welt, Kategorien, Hintergrund, Website, Obsidian, Wiki, Rückverweise, Bilder, PDF, Anhänge, synchronisieren
---

## Installieren und öffnen {#archives-installieren}

Öffne **Werkzeuge → Erweiterungen …** und wähle beim Angebot **The Archives 1.0.0** den Befehl **Installieren**. Das nächste Fenster erklärt die benötigten Berechtigungen. Nach der Installation steht **The Archives** links unmittelbar unter Story Forge, bei ausgeschalteter Story Forge unter Skript. Du brauchst kein geöffnetes Skript.

The Archives ist freiwillig. In der Erweiterungsverwaltung kannst du es ausschalten, aktualisieren oder deinstallieren. Deine Welten und Originalanhänge bleiben erhalten. Installierst du dieselbe Erweiterung später erneut, findest du sie wieder. Für die Installation brauchst du eine Verbindung zum Katalog; danach funktioniert das Archiv auch offline. Ein fehlgeschlagenes Update erhält die letzte funktionierende Fassung.

## Eine Welt beginnen {#archives-welten}

Mit **+ Welt** legst du beispielsweise eine Hörspielreihe an. Eine zweite, unabhängige Geschichte bekommt eine eigene Welt. Das Feld **Welt** wechselt zwischen ihnen. **Welt verwalten** bietet Umbenennen, Duplizieren und wiederherstellbares Löschen.

**+ Kategorie** legt einen frei benannten Ordner an. Unterkategorien sind über das Aktionsmenü einer Kategorie möglich. **+ Neuer Eintrag** legt einen Eintrag in der ausgewählten Kategorie an. Titel eingeben und losschreiben: weitere Pflichtangaben gibt es nicht.

Über **⋯** oder Rechtsklick kannst du Einträge und Kategorien umbenennen, duplizieren, verschieben, kopieren und löschen. Verschieben und Kopieren bieten auch andere Welten als Ziel. Ziehen sortiert vor einem Eintrag ein; die untere Hälfte einer Kategorie nimmt den Eintrag in diese Kategorie auf. **Nach oben**, **Nach unten** und **Verschieben nach …** sind die gleichwertigen Wege ohne Ziehen. Der **Papierkorb** stellt gelöschte Gruppen samt Inhalt wieder her. Verknüpfungen behalten ihre Kennungen beim Umbenennen und Verschieben.

Die senkrechte Trennlinie verändert die Breite der Archivnavigation. Sie lässt sich auch fokussieren und mit Pfeiltasten bedienen. Der Knopf oben links klappt die innere Navigation ein und aus. Breite und geöffnete Kategorien bleiben auf diesem Gerät gespeichert.

## Hintergrund schreiben und lesen {#archives-hintergrund}

Ein Eintrag öffnet sich im Reiter **Hintergrund** als Lesefassung. **Bearbeiten** öffnet die Schreibfläche in Courier Prime, **Fertig** kehrt zur Lesefassung zurück. Änderungen werden automatisch lokal gesichert. **Lokal gespeichert** erscheint erst nach erfolgreichem Abschluss. Bei einem Fehler die Ansicht geöffnet lassen und **Erneut sichern** verwenden.

Einfache Markdown-Schreibweisen bleiben im Originaltext erhalten: `# Überschrift` und Listen mit `- `. Für Fetttext setzt du je zwei Sternchen vor und hinter ein Wort, für Kursivtext je eines. Die Lesefassung stellt diese Auszeichnungen dar. Skriptformat, Skriptschrift und PDF sind davon unabhängig.

**Hauptbild wählen / ersetzen …** fügt ein PNG-, JPEG-, WebP- oder GIF-Bild hinzu. Es steht in Originalproportionen rechts oben; Anklicken vergrößert es. Die Bildunterschrift ist freiwillig. **Hauptbild entfernen** beendet diese Darstellung, ohne das Originalmaterial zu löschen. Weitere Bilder und PDF-Dateien kommen über **Material hinzufügen …** hinzu. Ein einzelner Originalanhang darf bis zu 128 MiB groß sein. Der tatsächlich verfügbare Browserspeicher kann kleiner sein.

## Einträge miteinander verknüpfen {#archives-links}

Schreibe beispielsweise `[[Sonnenrad]]`. Gibt es genau einen passenden Eintrag in derselben Welt, wird daraus eine ausdrückliche interne Verknüpfung. Bei mehrdeutigen Namen wird keine Identität geraten. Bereits gebundene Links bleiben beim Umbenennen oder Verschieben erhalten.

Du kannst in der Bearbeitungsansicht auch einen Begriff markieren und **Markierung verknüpfen …** oder denselben Rechtsklickbefehl verwenden. Wähle einen bestehenden Eintrag – auch bewusst aus einer anderen Welt – oder lege einen neuen an. Die Verknüpfung verwendet eine stabile Kennung; ihr sichtbarer Text kann davon abweichen.

In der Lesefassung sind Verweise grün. Unter dem Ziel steht automatisch **Erwähnt in**, wenn andere Hintergrundtexte ausdrücklich darauf verweisen. Die Pfeile oben führen im Archiv zurück und vorwärts und stellen die vorherige Scrollposition wieder her. Geöffnete Kategorien bleiben erhalten.

## Fundstellen in mehreren Hörspielen {#archives-skript}

Unter **Im Skript** ordnest du der Welt bewusst mehrere lokal vorhandene Projekte zu. Das Archiv unterscheidet sie anhand ihrer tatsächlichen Kennungen. Gleichnamige Projekte und unabhängig importierte Fassungen werden nicht zusammengeführt.

Fundstellen suchen nach Eintragstitel und den freiwilligen **Alternativen Namen** aus der Bearbeitungsansicht. Die Ergebnisse sind nach Projekt und Szene geordnet und nennen Zusammenhang, gegebenenfalls Take und Fundstellenart. Eine tatsächlich sprechende Rolle wird von einer Dialogerwähnung, Handlung/Spielanweisung und SFX/Atmo unterschieden. Bloße Namensgleichheit beweist keinen inhaltlichen Zusammenhang.

**Zur Skriptstelle** öffnet das tatsächliche Projekt und springt zum noch vorhandenen Absatz. Fehlt das Projekt oder wurde die Stelle entfernt, erscheint ein Hinweis. Das Archiv verändert beim Suchen keinen Skripttext.

### Mit lokalem Gemma aus einem Skript ergänzen

Unter **Hintergrund → Aus Skript ergänzen …** liest STROMSCRIPT auf deinen Klick die Szenen mit dem Eintragsnamen oder einem alternativen Namen. Bei einem zugeordneten Skript startet die Analyse direkt. Bei mehreren wählst du eines aus. Ohne Zuordnung öffne zuerst **Im Skript → Skripte dieser Welt zuordnen …**. Indirekte Erwähnungen können fehlen.

Voraussetzung ist ein lokaler Ollama-Server mit Gemma 4 12B auf 127.0.0.1, Port 11439. Starte ihn vor der Analyse. Für die veröffentlichte App gilt OLLAMA_HOST=127.0.0.1:11439, OLLAMA_ORIGINS=https://larseickstaedt.de und OLLAMA_NO_CLOUD=1. Erlaube bei Bedarf den lokalen Netzwerkzugriff im Browser. Das Archiv funktioniert auch ohne KI.

Öffne **Skriptstellen anzeigen** und prüfe besonders, wer spricht und was nur vermutet wird. Du kannst jeden Absatz bearbeiten und abwählen. **Auswahl anhängen** ergänzt den Hintergrund. Bei aktivierter Synchronisierung gelten dafür die normalen Archiveinstellungen. Die Website-Fassung bleibt unberührt. Beim Schließen gehen unübernommene Vorschläge verloren. STROMSCRIPT fordert nach dem Lauf die Entladung des Modells an.

## Gedanken und Text übernehmen {#archives-uebernehmen}

Bei aktivierter Erweiterung erscheint **In The Archives übernehmen …** im Skript-Kontextmenü, im Idea-Lab-Notizmenü und im Ideenpool von Story Forge. Markierungen übernehmen den ausgewählten Text; ohne Markierung wird der entsprechende Absatz, die Notiz oder der Gedanke kopiert.

Wähle Zielwelt und Kategorie und lege einen neuen Eintrag an. Alternativ kannst du einen bestehenden Eintrag ergänzen: sein bisheriger Hintergrundtext bleibt davor vollständig erhalten. Die Quelle bleibt unverändert. Bei einem Skriptauszug kann **Zur Quelle** später zur ursprünglichen Stelle führen. Kopierte Lab- und Forge-Texte bleiben auch dann im Archiv lesbar, wenn du diese Programmteile ausschaltest.

## Eine spoilerfreie Website-Fassung {#archives-website}

**Für die Website** besitzt einen eigenen, zunächst leeren Text und eine eigene Vorschau. Schreibe beispielsweise eine kurze öffentliche Vorstellung einer Figur, während ihre Geheimnisse im Hintergrund bleiben. **Materialien bewusst auswählen …** übernimmt ausschließlich ausdrücklich angehakte Originalmaterialien für diesen Entwurf. Ein Hauptbild muss ebenfalls eigens gewählt werden.

Hintergrundtext, Bilder, Skriptfundstellen und interne Links werden hier niemals automatisch hineinkopiert. Auch dieser Entwurf bleibt privat. Diese Version veröffentlicht nichts auf einer Homepage.

## Finden, sichern und synchronisieren {#archives-sichern}

**Archiv durchsuchen** findet Titel, alternative Namen und Hintergrundtexte. **Alle Welten** erweitert die Suche auf deinen gesamten aktuellen Archivbereich.

**Sicherung & Abgleich** bietet zwei getrennte Wege:

- **Vollständige Sicherung herunterladen** erzeugt eine `.stromarchives`-Datei mit Welten, Kategorien, Einträgen, Verknüpfungen, privaten Website-Entwürfen, Konfliktfassungen, Papierkorb und Originaldateien. Bewahre sie außerhalb des Browsers auf. Wiederherstellen prüft sämtliche Dateien, bevor es den Bestand zusammenführt. Fehlende oder beschädigte Originale verhindern eine vermeintlich vollständige Sicherung.
- **Markdown für Obsidian exportieren** erzeugt ein ZIP mit Ordnerstruktur, Markdown-Einträgen, Wiki-Verknüpfungen und Medien. Markdown/Obsidian-Import legt eine neue Welt an und versucht keine ungefragte Zuordnung zu bestehenden Einträgen. Dieser Austausch ersetzt keine vollständige Sicherung; insbesondere die unabhängige Website-Fassung und Fassungsverläufe gehören in die vollständige Sicherung.

Google Drive ist optional. Verbinde zuerst den bestehenden Google-Zugang und einen privaten STROMSCRIPT-Speicherort. In **Sicherung & Abgleich** kannst du das Archiv bewusst damit verbinden. Beim ersten Verbinden bleibt eine schreibgeschützte lokale Ausgangskopie erhalten. Andere Konten und andere Speicherordner erhalten getrennte Archivbereiche; es werden keine privaten Bestände unbemerkt dorthin kopiert.

Der Abgleich arbeitet in Schreibpausen und kann über **Jetzt abgleichen** ausdrücklich gestartet werden. Offline gespeicherte Änderungen bleiben vorgemerkt. Ein bestätigter Drive-Stand verlangt, dass Text und Originaldateien tatsächlich zurückgelesen wurden. Gleichzeitige Änderungen bleiben als **Konfliktfassungen** erhalten. Eine bewusst gewählte Fassung bewahrt die anderen zusätzlich als frühere Fassungen. Fehlende oder beschädigte Anhänge werden gemeldet; Texte bleiben zugänglich.

> Lokaler Browserspeicher ist kein unabhängiges Backup. Lösche zum Beheben eines Problems keine STROMSCRIPT-Websitedaten. Ein ausgeschaltetes oder offline gebliebenes Gerät kann seine neueren Änderungen noch nicht an andere Geräte übertragen.

<!-- suchbegriffe: Gemma, Ollama, Aus Skript ergänzen, Archiveintrag, World Bible, Weltbibel, Figurenwiki, Hörspielreihe, Hintergrundwissen, spoilerfrei, Materialien, Hauptbild, Originaldatei, Mention, Erwähnt in, Quellsprung, Archiv sichern, Wiederherstellen, Google Drive, getrenntes Konto -->
