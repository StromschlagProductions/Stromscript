# I30 · I32 · B31 – Rollennamen, Listenübernahme und Klanggruppen

Lieferstatus: [Prüf- und Lieferbericht](RESULT_20261220_I30_I32_B31_WEB.md). Diese Beschreibung allein behauptet noch keine veröffentlichte Fassung.

## Ergänzung B33 vom 21.12.2026

Vollständige Rollennamen im Register und in Rollenabsätzen sowie vollständige Szenenüberschriften werden nun tatsächlich groß gespeichert. Das gilt auch für Rollenliste, Ideenübernahme und Umbenennen. UUIDs, Besetzungen und Originalbelege bleiben erhalten. Die nachfolgende reine Darstellungsregel betrifft weiterhin ausschließlich Rollenbezüge innerhalb von Atmo-, SFX- und Musiktexten; deren übriger Autorentext wird nicht großgeschrieben.

## Bekannte Namen in Atmo, SFX und Musik

Namen bereits registrierter oder im selben Skript gesprochener Rollen erscheinen innerhalb von Atmo-, SFX- und Musikabsätzen groß: „Barlo bellt“ wird als „BARLO bellt“ dargestellt. Tierrollen sind ebenfalls Rollen. Vollständige Namen, mehrteilige Namen, Satzzeichen, Unicode-Zeichen und Namen über unterschiedlich ausgezeichnete Textläufe werden berücksichtigt. Teilwörter bleiben unverändert. Die längste passende vollständige Namensfolge hat Vorrang. Namen werden anhand des tatsächlichen Rollenbestands abgeglichen; es gibt keine semantische Vermutung, neue automatische Rolle oder Zusammenlegung gleichnamiger UUIDs. Bekannte Sprechzusätze bleiben beim bestehenden Abgleich von Grundrollen getrennt.

**Dies ist eine Darstellung.** Editor und Druck verwenden eine abgeleitete Großschrift-Dekoration, PDF denselben Namensabgleich im vorhandenen Ausgabeweg. Die gespeicherten Zeichen bleiben erhalten – auch in alten importierten Skripten. Native Datei, Fountain sowie normale Text-/HTML-Zwischenablage erhalten die Autorenschreibweise. Es gibt keine Migration, gespeicherte Großschriftmarkierung, zusätzliche Fettung, Sonderfarbe oder Hintergrundmarkierung. Vorhandenes Fett/Kursiv/Unterstreichen und Formatfarben bleiben wirksam. Deutsch großgeschriebenes ß kann sichtbar als SS erscheinen, ohne dass zwei Zeichen in den Quelltext geschrieben werden.

Normale Dialoge, Rollenidentitäten, Takes, Szenenbesetzung und Solo/Mute-Kanäle ändern sich durch die bloße Namensnennung in Klangtexten nicht. Ein gelerntes Wörterbuchwort allein ist keine Rolle. Beim normalen Schreiben werden nur betroffene Klangabsätze neu abgeglichen; unveränderte Textknoten und Messungen werden wiederverwendet. IME-Kompositionen werden beim Abschluss nachgeführt; ein Dokumentwechsel überträgt weder Namen noch Eingaben in ein anderes Projekt.

## Rollenliste einfügen …

In **Rollen & Besetzung → Rollen** öffnet **Rollenliste einfügen …** einen einfachen Entwurf. Eine nicht leere Zeile ist ein Name. Rand-Leerzeichen und Leerzeilen entfallen; mehrteilige Namen bleiben zusammen. Übliche Aufzählungszeichen (`-`, `*`, `•`, Nummer mit Punkt/Klammer und folgendem Leerzeichen) werden entfernt, wobei die Vorschau Eingabe und bereinigten Namen nebeneinander zeigt. Weitere Beschreibungen werden nicht interpretiert; solcher Text bleibt Bestandteil des Namens. Es gibt keine KI-Verbindung oder Figurenextraktion.

Die Übersicht unterscheidet neue, vorhandene, wiederholte und mehrdeutige Namen. Unterschiede der Groß-/Kleinschreibung, normale Leerraumvarianten und die bestehende deutsche Großschriftentsprechung erzeugen keine unnötigen Dubletten. Mehrere bereits getrennte UUIDs desselben sichtbaren Namens bleiben getrennt; die Zeile wird als mehrdeutig übersprungen. Vorhandene Beschreibungen, Besetzungen, Farben und weitere Daten werden nicht überschrieben.

**Übernehmen** ergänzt ausschließlich neue UUIDs im bestehenden Projektrollenregister, ohne Skriptabsatz oder Take. Die Übernahme ist eine Aktion im Skriptverlauf. **Listenübernahme rückgängig** behandelt genau die UUIDs der letzten Listenaktion im geöffneten Rollenformular. Unveränderte, unbenutzte neue Rollen werden entfernt; inzwischen bearbeitete, besetzte oder im Skript beziehungsweise in anderen Projektdaten verwendete neue Rollen bleiben geschützt. Die Rückmeldung nennt entfernte und geschützte Rollen. Auch Strg+Z/Wiederholen arbeitet differenziell und stellt keine alte Kopie fremder Projekt-/Beratungsdaten wieder her.

Die Rollen werden automatisch über den bestehenden Projekt-Speicherweg gesichert und sind nach Neustart sofort auch für die Großschrift verfügbar. Der normale Rückgängig-Verlauf gilt wie bisher für die laufende Arbeitssitzung; ein vollständiger Browserneustart speichert keine neue gesonderte Rollenaktionshistorie. Abbrechen ändert nichts. Projektwechsel oder Schließen des zugehörigen Rollenformulars verwirft den Entwurf und sperrt veraltete Aktionen.

Die kompakte Vorschau zeigt bei großen Listen die ersten 100 Zeilen und die vollständigen Ergebniszahlen; die gesamte Liste wird verarbeitet. Mehr als 1.000.000 Eingabezeichen werden mit einer Meldung zurückgewiesen, nicht still abgeschnitten.

## Bedingte Klangabstände B31

Zwischen direkt benachbarten Atmo-, SFX- und Musikabsätzen entfällt ausschließlich der zusätzliche obere Absatzabstand des folgenden Absatzes – in jeder Reihenfolge und auch bei Wiederholung desselben Typs. Der erste Absatz behält seinen bisherigen Abstand nach außen; nach dem letzten gelten die bisherigen Regeln des folgenden Elements. Einzelne Klangabsätze bleiben unverändert. Die normalen inneren 12-pt-Zeilenabstände mehrzeiliger Klangtexte bleiben erhalten.

Die Regel folgt den Typen 5/6/7, unabhängig von Farbe oder sichtbarem Präfix, und gilt auch in Monochrom. Regiehinweise, Spielanweisungen, Rollen/Dialoge und Szenengrenzen unterbrechen die Gruppe. Manuelle Leerabsätze bleiben eigenständige Absätze mit ihrer bisherigen Zeilenhöhe; sie werden weder gelöscht noch mit Text zusammengeführt. Ein leerer Klangabsatz behält ebenfalls seine eigene Zeile.

Bei Solo/Mute und Auszügen zählt die tatsächlich sichtbare Absatzfolge: Durch Ausblenden benachbarte Klangabsätze schließen direkt aneinander an. Sichtbare Szenentrenner und Stichwort-Rollen/-Dialoge unterbrechen die Gruppe. Die vollständige Seitenübersicht bleibt wie bisher die Übersicht des vollständigen PDFs; sie verwendet denselben geänderten PDF-Ausgabeweg. Es gibt keine zweite Umbruchberechnung für Miniaturen und kein künstliches Zusammenhalten langer Klanggruppen auf einer Seite.

Die ausdrücklich beauftragte Verdichtung kann Seitenumbrüche und Seitenzahl verändern. Schriftfamilie, Größe, Einzüge, Auszeichnungen, Farben und vereinbarte Spielzeitberechnung bleiben erhalten. I31/I33, Dual Dialog, allgemeine Menüordnung und KI-Anbindungen sind nicht enthalten.


## Aktuelle Forge-/Notizüberarbeitung

Überarbeitung am 21.12.2026 als Programm `facb6abb134fee0463d95d17b604fc3d31b03e20` vollständig Web/PWA geliefert und öffentlich nachgeprüft; [aktueller Liefernachweis](RESULT_20261221_FORGE_NOTIZEN_B33_B34_WEB.md). Frühere Liefernachweise bleiben historische Belege ihrer jeweiligen Programmstände.
