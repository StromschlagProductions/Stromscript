---
id: idea-lab
titel: Idea Lab
kurz: Projektunabhängige Sammlungen und Absatznotizen, Papierkorb, Drive-Abgleich und bewusste Projektkopien.
suchbegriffe: Idea Lab, Ideenlabor, Sammlung, Sammlungen, Notizbuch, Notiztitel, Papierkorb, Projektkopie, Markdown
---

> Falls der Bereich nicht sichtbar ist, schalte ihn unter **Werkzeuge → Erweiterungen …** ein. Bei neuen Installationen starten die vier Kreativ-Erweiterungen ausgeschaltet. Deine vorhandenen Inhalte bleiben beim Ausschalten erhalten. [Mehr zu Erweiterungen](#erweiterungen-verwalten).

## Ohne Skript Gedanken sammeln {#lab-einstieg}

**Idea Lab** steht ganz oben in der linken Hauptnavigation. Du kannst es auch ohne geöffnetes Skript verwenden. Links liegen benannte Sammlungen mit ihren Notizen, rechts Titel und Text der gewählten Notiz. Die Projekt-Reiter sind hier verborgen; beim Rückwechsel zum Skript bleiben offene Projekte und Arbeitsstellen erhalten. Mit „‹“ klappt die äußere Navigation samt Markenkopf ein. Die App startet weiterhin in der bisherigen Skriptansicht.

Mit **+ Sammlung** im Sammlungskopf beginnst du eine Sammlung. **+ Neue Notiz** unter der inneren Liste legt eine Notiz in der ausgewählten Sammlung an, auch wenn sie noch leer ist. Ordnersymbole kennzeichnen Sammlungen, eingerückte Dokumentsymbole deren Notizen. Rechtsklick und „⋯“ bieten dieselben Anlegeaktionen zusätzlich. Die zusammenhängende warmgraue Fläche enthält Titel und Text. Der Notiztext ist einfacher Text: `Enter` bleibt innerhalb derselben Notiz und erzeugt einen Absatz. Es gibt keine Formatierungsleiste. Das Idea Lab ist unabhängig vom projektbezogenen Ideenpool in Story Forge und neben dem Skript.

Die Linie zwischen Liste und Notiz lässt sich [nach links oder rechts ziehen](#ansicht-leisten): mehr Platz für lange Sammlungsnamen oder für deinen Text. Der Notiztext steht in gut lesbarer Schreibmaschinenschrift (Courier Prime) und wächst mit der [Oberflächenskalierung](#ansicht-zoom-skalierung), nicht mit dem Skriptzoom.

<!-- suchbegriffe: Idee ohne Projekt, ohne Skript, Ideenlabor, Notizbuch, Sammlung anlegen, Absatz, mehrzeilig -->

## Ordnen, umbenennen und duplizieren {#lab-ordnen}

Am kleinen Griff kannst du Sammlungen und Notizen direkt ziehen. Eine Linie zeigt die Einfügestelle; eine hervorgehobene Sammlung ist ein gültiges Notizziel. Notizen lassen sich auch zwischen Sammlungen verschieben. Vor dem Ablegen wird nichts geändert. `Escape`, Abbruch der Berührung oder Ablegen außerhalb eines gültigen Ziels erhält die bisherige Ordnung.

Dieselben Wege erreichst du ohne Ziehen über „⋯“, Rechtsklick oder `Umschalt+F10` auf einer Zeile: **Nach oben**, **Nach unten**, **Umbenennen** und bei Notizen **In Sammlung verschieben …**. Diese Knöpfe sind auch per Touch erreichbar. Im Textfeld bleibt das normale Textmenü des Browsers verfügbar.

**Duplizieren** erzeugt eine unabhängige Notiz mit neuem Namen und eigener Kennung. Spätere Änderungen betreffen nur die jeweils bearbeitete Notiz. Einfaches Textkopieren bleibt davon unabhängig.

<!-- suchbegriffe: ziehen, Drag and Drop, sortieren, umsortieren, verschieben, duplizieren, kopieren, Griff, Touch, Tastatur -->

## Papierkorb und Konfliktfassungen {#lab-papierkorb}

**Löschen** verschiebt eine Notiz zunächst in den Papierkorb. Beim Löschen einer Sammlung nennt die Rückfrage deren enthaltene Notizen. Sammlung und Inhalt lassen sich über **Papierkorb** gemeinsam **Wiederherstellen**. Zuvor unabhängig gelöschte Notizen bleiben dabei gelöscht. Eine Notiz aus einer gelöschten Sammlung bietet ausdrücklich **Sammlung und Notiz wiederherstellen** an. Es gibt keine automatische endgültige Leerung.

Wurden dieselben Notizen auf mehreren Geräten oder in mehreren Tabs unterschiedlich bearbeitet, bleiben die vollständigen Fassungen erhalten. **Konfliktfassungen** zeigt diese Texte. **Diese Fassung verwenden** wählt bewusst eine aktuelle Fassung und erhält die anderen als Konfliktkopien. Eine erhaltene Konfliktkopie kann als neue Notiz kopiert werden. Eine alte Offlinebearbeitung holt eine gelöschte Notiz nicht von selbst zurück.

<!-- suchbegriffe: Papierkorb, gelöscht, wiederherstellen, Konflikt, Konfliktfassungen, zwei Geräte, parallele Tabs, verlorene Notiz -->

## Lokal sichern und mit Drive abgleichen {#lab-speichern}

Idea Lab sichert Änderungen automatisch zuerst dauerhaft auf diesem Gerät. Die eigene Statusanzeige unterscheidet lokale Sicherung und Drive-Abgleich. **Lokal gesichert** bedeutet noch keine zusätzliche Kopie auf Drive. Bei einem lokalen Speicherfehler bleibt der sichtbare Entwurf erhalten; **Lokale Sicherung erneut versuchen** wiederholt das Speichern. Browserdaten bewusst zu löschen entfernt auch die nur lokal vorhandene Ablage.

Mit der bereits verbundenen Google-Drive-Verbindung und dem gewählten STROMSCRIPT-Speicherort legt die App selbst einen Unterordner **Idea Lab** an. Notizfassungen liegen dort als lesbare UTF-8-Markdown-Dateien; versionierte Verwaltungsdaten erhalten Kennungen, Reihenfolge, Sammlungen, Konflikte und Papierkorb. Erst ein vollständig übertragenes und zurückgelesenes Paket erhält eine Bestätigung. Nach Netzunterbrechungen bleiben Änderungen ausstehend und werden erneut abgeglichen. Die erste Übertragung in ein Konto erhält eine unabhängige schreibgeschützte lokale Ausgangskopie.

Konto und Speicherort bilden getrennte Ablagen. Sind mehrere lokale Bereiche vorhanden, zeigt die Bereichsauswahl den gewünschten Bestand. Das Trennen von Drive löscht keine lokalen Notizen. Ein Skriptprojekt zu löschen entfernt das Idea Lab ebenfalls nicht. Markdown ist eine lesbare Ablage; extern bearbeitete oder beschädigte Verwaltungsdateien werden nicht still durch leere Werte repariert.

<!-- suchbegriffe: offline, Neustart, Autosave, Drive, Google, Konto wechseln, Speicherbereich, lokaler Fehler, abgleichen, Synchronisierung -->

## In ein Projekt kopieren und Sammlungen ausgeben {#lab-projekt-export}

**In Projekt übernehmen …** fragt bewusst nach einem vorhandenen oder neuen Projekt. Titel und vollständiger Text mit allen Absätzen werden zu **einem** Gedanken im gemeinsamen Projektideenpool. Die Ursprungsnotiz bleibt unverändert. Die Projektkopie hat eine eigene Kennung und lässt sich unabhängig bearbeiten. Sie erhält weder eine Modellstation noch eine Zeit- oder Skriptposition. Abbrechen verändert nichts.

**Sammlung exportieren …** gibt Markdown (`.md`) oder Klartext (`.txt`) aus. Die Datei enthält Sammlungstitel sowie sämtliche aktiven Notiztitel und Texte in sichtbarer Reihenfolge. Die Originale bleiben erhalten. Diese Textausgabe ist kein vollständiges Backup von Kennungen, Konfliktständen, Zuordnungen oder Papierkorb.

<!-- suchbegriffe: Projektübernahme, neues Projekt, in Projekt übernehmen, Markdown, md, txt, Klartext, Export, Sammlung exportieren -->
