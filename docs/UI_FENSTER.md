# Appfenster und eingebettete Arbeitsbereiche

Neue schwebende Webdialoge verwenden `presentDialog` aus `web/src/window-frame.ts`, mit `modal:false` für nicht modale Werkzeuge. Keine eigenen Drag-/Resize-Implementierungen, kein globaler DOM-Beobachter und kein Überschreiben der Browser-Dialogmethoden. `modal`/`documentModal` verwenden denselben Rahmen; bei einem übergebenen Arbeitsbereich bleiben sie ausdrücklich eingebettet.

- Titel links, zugänglich beschriftetes × rechts. Normales Schließen in eigener Fußzeile; Entscheidungsaktionen und Formularzuordnung erhalten. × verwendet denselben `cancel`-Vertrag wie Escape, einschließlich laufender Speicher-/Abbruchschutzregeln. Niemals eine bestätigende Standardaktion auslösen.
- Langer Inhalt liegt in `.window-body`, Kopf und Fuß bleiben erreichbar. Asynchrone Erzeuger verwenden die vorhandenen `el`-/Formularhelfer oder einen expliziten Inhaltshost. Keine nachträglich außerhalb des Rahmens angehängten Inhalte.
- Inhaltsreiche Fenster erlauben Größenänderung; kleine Einstellungen/Entscheidungen nur bei praktischem Nutzen. Explizite Ausnahmen über `resizable` begründen. Textgröße und Fenstergröße bleiben unabhängig.
- Pointer-Steuerung ausschließlich an freier Titelleiste und Anfasser, ohne Eingaben durch Fokuswechsel vorzeitig zu übernehmen; Eingaben, Auswahl und Inhaltsgesten bleiben unberührt. Tastatursteuerung nur am fokussierten Rahmen. Sichtbarer Viewport einschließlich Geräteausrichtung/Skalierung begrenzt die Geometrie.
- Geometrie bleibt ausschließlich UI-Sitzungszustand. Beim Schließen `dialog.close()` vor dem Entfernen verwenden: fenstergebundene globale Resize-Listener und ResizeObserver werden dann abgeräumt. Beibehaltene Fenster starten sie erst beim erneuten Öffnen. Keine neuen Dauerhandler im Schreibpfad.
- Dokumentbindung, Bearbeitungsleasen, Pending-Control-Flush, Fokus und Stale-Guards bleiben Verantwortung der bestehenden Fachdialoge. Der Rahmen importiert keine Dokument-/Undo-/Speichermodule.
- Story Forge, Rollen & Besetzung, Castingtexte und Unterlagen & Berichte sind eingebettete Hauptansichten. Kein Fensterrahmen, keine Größenanfasser, kein Schließen als Navigationsersatz. Hauptnavigation und Tabs bleiben eigene Schaltflächenkategorien; gemeinsame Buttonstile gelten nur für betroffene Fenster/Formulare.

Pflege bei neuen Bedienwegen dieselbe Programmhilfe in `docs/hilfe/`; gezielte Browserprüfung in `web/tests/window-workspaces.spec.ts`. Die Bestandsübersicht und begründeten Größen-Ausnahmen stehen ausschließlich im Lieferbericht `RESULT_FENSTER_ARBEITSANSICHTEN_WEB.md`.
