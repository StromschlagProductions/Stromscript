---
id: speichern
titel: Speichern, Sicherungen und Gerätewechsel
kurz: Wo deine Projekte liegen, wie gespeichert und gesichert wird und wie du auf einem anderen Gerät weiterarbeitest.
suchbegriffe: speichern, sichern, Speicherort, Datei, Projekt, Ablage, Cloud, Synchronisation
---

## Wo deine Projekte liegen {#speichern-orte}

STROMSCRIPT läuft im Browser. Deine Projekte können an drei Stellen liegen:

- **Auf diesem Gerät (Browserablage):** Der Browser bewahrt deine Projekte auf. Das ist der normale Speicherort und funktioniert ohne Anmeldung und ohne Internet. Er gilt nur für diesen Browser und dieses Browserprofil.
- **Google Drive (Gemeinsames Projekt):** Optional. Das Projekt wird zusätzlich in deinem Google Drive abgelegt, damit du es auf anderen Geräten öffnen kannst.
- **Datei auf deinem Rechner:** Mit **Datei → Kopie herunterladen …** erhältst du eine Projektdatei (Endung `.stromscript`), die du selbst aufbewahrst, verschickst oder später wieder öffnest.

Eine heruntergeladene Datei ist eine **Kopie** zum Zeitpunkt des Herunterladens. Arbeitest du danach weiter, ändert sich die Datei auf deinem Rechner nicht. Öffnest du eine solche Datei mit **Datei → Öffnen …** → **Lokale Datei öffnen / importieren**, arbeitest du in der Browserablage weiter; die Datei selbst bleibt unverändert.

<!-- suchbegriffe: Speicherort, Ablage, Browserablage, lokal, auf diesem Gerät, Festplatte, Datei, Projektdatei, .stromscript, Cloud, Google Drive -->

## Speichern und automatisches Sichern {#speichern-status}

**Lokal gespeichert** bestätigt die Sicherung im Browser. Falls noch kein Speicherziel gewählt ist, legst du es mit `Strg+S` fest. Für einen Gerätewechsel warte zusätzlich auf die Drive-Bestätigung.

Bei einer Browserwarnung vor dem Verlassen am besten abbrechen und die Sicherung abwarten. Für schnelles Neuladen kann STROMSCRIPT letzte Eingaben des aktiven Skripts im Sitzungsspeicher des Tabs vormerken. Beim Neuladen übernimmt es die Kopie nur innerhalb von zwei Minuten und bei unverändertem Speicherstand. Danach wird die Kopie beim Start entfernt. Bei großen Skripten, gesperrtem Speicher oder einem Absturz kann diese zusätzliche Sicherung ausfallen.

**Während du schreibst,** hält STROMSCRIPT jede Änderung laufend im Browser fest – auch bei einem neuen, noch unbenannten Dokument. Schließt du versehentlich den Tab, ist der Text beim nächsten Öffnen wieder da. Ein Dokument mit ungespeicherten Änderungen trägt im Tab einen Punkt, etwa „Unbenannt •“.

**Speichern (`Strg+S` oder Datei → Speichern)** macht daraus ein benanntes Projekt:

1. Beim ersten Speichern fragt STROMSCRIPT nach dem **Projektnamen**.
2. Das Kästchen **Auf meinen Geräten abgleichen (Google Drive)** entscheidet, ob das Projekt zusätzlich zu Drive geht. Ohne Haken bleibt es nur auf diesem Gerät.
3. Danach werden weitere Änderungen automatisch in diesem Projekt gesichert. Du musst nicht ständig erneut speichern.

**Speichern unter …** legt eine weitere Fassung unter neuem Namen an. Unter „Speicherziel“ wählst du **Gemeinsames Projekt (Google Drive)** oder **Nur auf diesem Gerät**.

**Woran du den Stand erkennst:** Unten in der **linken Seitenleiste** steht in jedem Bereich, ob Google Drive verbunden ist und wie das Projekt gesichert ist. Ist die linke Seitenleiste eingeklappt, steht dasselbe **oben in der Menüzeile**. Im Fokusmodus erscheinen nur Fehler.

- **✓ Drive verbunden** (grün): Du bist bei Google Drive angemeldet. Ob dein Text schon dort ist, sagt die nächste Zeile.
- **○ Drive nicht verbunden**: Es besteht keine Anmeldung. Auf diesem Gerät wird trotzdem gesichert.
- **◷ Drive-Anmeldung abgelaufen**: Unter **Datei → Google Drive** neu anmelden; der erste Eintrag heißt dann „Erneut verbinden …“.

Darunter steht der Stand des Projekts, grün, sobald er bestätigt ist:

| Anzeige | Bedeutung |
| --- | --- |
| ○ Wird lokal gesichert … | Die letzten Änderungen werden gerade im Browser festgehalten. |
| ◷ Nur lokal gesichert | Neues Dokument ohne Projektnamen. Der Text ist im Browser gesichert, aber noch nicht in Drive oder als Datei. |
| ✓ Lokal gesichert | Auf diesem Gerät gespeichert. |
| ◷ Lokal gesichert · Geräteabgleich ausstehend | Auf diesem Gerät gespeichert. Der Drive-Abgleich ist gewünscht, aber noch nicht erfolgt, etwa weil keine Verbindung besteht. |
| ◷ Lokal gesichert · Drive ausstehend | Auf diesem Gerät gespeichert, die Übertragung nach Drive steht noch aus. |
| ↑ Wird auf Drive gespeichert … | Übertragung läuft. |
| ✓ Auf Drive gespeichert · 14:32 | Dieser Stand ist zu der Uhrzeit in Drive angekommen. |
| ⚠ Konflikt | Auf einem anderen Gerät wurde dasselbe Projekt geändert. Siehe [Konflikt](#speichern-konflikt). |

Erst „✓ Auf Drive gespeichert“ bestätigt, dass ein Stand in Drive liegt. Eine bloße Anmeldung bei Google bedeutet das noch nicht.

<!-- suchbegriffe: speichern, sichern, Strg+S, automatisch speichern, Autosave, ungespeichert, Speichern unter, Statuszeile, gespeichert, Status, Häkchen -->

## Letzte Projekte und Öffnen {#speichern-oeffnen}

- **Datei → Letzte Projekte** zeigt die zuletzt verwendeten Projekte mit Ablageort, zum Beispiel „Browserablage“.
- **Datei → Öffnen …** zeigt alle Projekte auf diesem Gerät und – mit Google-Verbindung – die gemeinsame Drive-Liste. Oben kannst du **Projekte suchen** und unter **Sortierung** nach „Name A–Z“ oder „Zuletzt gespeichert“ ordnen.
- **Neu** (`Strg+N` in der installierten App) öffnet ein neues Dokument in einem weiteren Tab.

Geöffnete Dokumente stehen oben als Tabs nebeneinander.

<!-- suchbegriffe: öffnen, laden, letzte Projekte, zuletzt, Projektliste, Projekt suchen, neues Projekt, neues Dokument -->

## Google Drive verbinden und abgleichen {#speichern-drive}

Google Drive ist freiwillig. Lokales Schreiben funktioniert ohne Anmeldung.

1. **Datei → Google Drive → Verbinden …** und mit deinem Google-Konto anmelden.
2. Unter **Datei → Google Drive → Dokumente und Einstellungen …** bei Bedarf **Speicherort einrichten / ändern …**.
3. Ist **Automatisch nach lokalem Speichern synchronisieren** angehakt, wird jeder lokal gesicherte Stand anschließend zu Drive übertragen.
4. **Jetzt synchronisieren** (dort oder direkt unter **Datei → Google Drive**) gleicht sofort ab.

Weitere Möglichkeiten im selben Dialog:

- **Aktuelles lokales Dokument nach Drive übernehmen** – ein bisher nur lokales Projekt in Drive ablegen.
- **Neues Drive-Dokument** – ein neues gemeinsames Projekt anlegen.
- **Verbindung auf diesem Gerät trennen** – die Anmeldung auf diesem Gerät beenden. Deine lokalen Projekte bleiben.

<!-- suchbegriffe: Google, Google Drive, Drive, Cloud, Konto, anmelden, verbinden, synchronisieren, Sync, abgleichen, Geräteabgleich, trennen, abmelden -->

## Situation: Morgen am selben Gerät weiterarbeiten {#speichern-morgen}

Nichts Besonderes nötig. Öffne STROMSCRIPT im selben Browser (oder die installierte App). Deine zuletzt offenen Dokumente erscheinen wieder; sonst über **Datei → Letzte Projekte**.

**Vorausgesetzt:** Du benutzt denselben Browser und dasselbe Browserprofil, kein privates oder Inkognito-Fenster, und die Browserdaten für diese Seite wurden nicht gelöscht.

## Situation: Auf einem anderen Gerät weiterarbeiten {#speichern-anderes-geraet}

**Mit Google Drive:**

1. Auf dem ersten Gerät speichern und warten, bis unten „✓ Auf Drive gespeichert“ steht. Bei Bedarf **Datei → Google Drive → Jetzt synchronisieren**.
2. Auf dem zweiten Gerät STROMSCRIPT öffnen, **Datei → Google Drive → Verbinden …** mit demselben Konto.
3. **Datei → Öffnen …** und das Projekt aus der Drive-Liste wählen.

**Ohne Google Drive:**

1. Auf dem ersten Gerät **Datei → Kopie herunterladen …**.
2. Die Datei auf das andere Gerät bringen (USB-Stick, E-Mail, Netzlaufwerk).
3. Dort **Datei → Öffnen …** → **Lokale Datei öffnen / importieren** und die Datei wählen.

Achte bei diesem Weg darauf, immer mit der neuesten Kopie weiterzuarbeiten. Zwei Kopien werden nicht automatisch zusammengeführt.

<!-- suchbegriffe: anderes Gerät, Gerätewechsel, Laptop, iPad, zweiter Rechner, mitnehmen, übertragen, weiterarbeiten -->

## Situation: Offline gearbeitet {#speichern-offline}

Vor einer Fahrt öffnest du das gewünschte Skript auf dem Gerät, das du mitnimmst. Wähle **Datei → Offline-Bereitschaft prüfen …**. Die Prüfung gibt es auch im Drive-Fenster. Sie liest das lokale Skript zurück und prüft das App-Paket samt Wörterbüchern. Dafür braucht sie keine Internetverbindung.

**Offline schreiben möglich** gilt für das geöffnete Skript in diesem Browserprofil zum Zeitpunkt der Prüfung. Die Meldung ist keine zusätzliche Sicherung. Wenn du später Browserdaten löschst, können lokale Daten und App verloren gehen. Bei fehlender Bestätigung prüfe den Speicherstatus, öffne STROMSCRIPT bei bestehender Verbindung erneut und wähle **Erneut prüfen**. Bei mehreren Skripten prüfst du jedes einzeln.

Vor dem Wechsel zum Studiorechner verbindest du das Gerät wieder mit dem Internet und wartest bei einem Drive-Projekt auf die Bestätigung von Drive. Der lokale Test löst keinen Upload aus. Lokales Speichern, Rechtschreibung, PDF und alle Ansichten arbeiten offline.

Ist Drive-Abgleich gewünscht, zeigt die Statuszeile während der Offline-Zeit „Drive ausstehend“ oder „Geräteabgleich ausstehend“. Dein Text ist dabei auf dem Gerät gesichert. Sobald wieder Internet da ist, gleicht STROMSCRIPT ab – bei Bedarf mit **Datei → Google Drive → Jetzt synchronisieren** anstoßen. Wechsle erst dann das Gerät, wenn „✓ Auf Drive gespeichert“ erscheint.

<!-- suchbegriffe: offline, Offline-Bereitschaft prüfen, ohne Internet, kein Netz, Zug, Flugzeug, Verbindung weg, ausstehend -->

## Konflikt: dasselbe Projekt auf zwei Geräten geändert {#speichern-konflikt}

Hast du dasselbe Projekt auf zwei Geräten geändert, bevor sie abgeglichen waren, zeigt STROMSCRIPT „⚠ Konflikt“. Es überschreibt dann nichts stillschweigend:

- Vor einem Abgleich legt STROMSCRIPT automatisch eine lokale Sicherung an.
- Unter **Datei → Google Drive → Dokumente und Einstellungen …** findest du dann **Konfliktfassungen prüfen**. In **Datei → Öffnen …** steht beim Projekt „Drive · Konflikt prüfen“.
- Jede Fassung lässt sich als lokale Kopie öffnen und vergleichen.

Übernimm die gewünschten Teile bewusst in die Fassung, mit der du weiterarbeiten willst.

<!-- suchbegriffe: Konflikt, zwei Fassungen, Versionen, überschrieben, unterschiedlich, gleichzeitig -->

## Lokale Sicherungen und Wiederherstellen {#speichern-sicherungen}

Vor riskanten Schritten legt STROMSCRIPT automatisch eine unabhängige Sicherung an – zum Beispiel vor einer Drive-Synchronisation, vor dem Übernehmen einer Drive-Fassung, vor bewusstem Verwerfen oder bei einem Konflikt.

**Wiederherstellen:**

1. **Datei → Lokale Sicherungen …** öffnen.
2. Die Sicherung mit passendem Datum und Anlass wählen.
3. Sie öffnet sich in einem eigenen Tab „… – lokale Sicherung“. Dein aktuelles Projekt bleibt unverändert.
4. Prüfen, Gewünschtes übernehmen oder die Sicherung unter neuem Namen speichern.

Steht dort „Noch keine unabhängigen Sicherungsstände vorhanden.“, gab es noch keinen solchen riskanten Schritt. Für normale Schreibschritte nutze `Strg+Z`.

<!-- suchbegriffe: Sicherung, Sicherungen, Backup, wiederherstellen, Wiederherstellung, alte Version, frühere Fassung, verloren, zurückholen -->

## Situation: Ich finde mein Projekt nicht wieder {#speichern-projekt-finden}

Der Reihe nach prüfen:

1. **Datei → Letzte Projekte** ansehen.
2. **Datei → Öffnen …**, oben den Namen bei **Projekte suchen** eingeben, Sortierung auf „Zuletzt gespeichert“ stellen.
3. Bist du im selben Browser und im selben Browserprofil wie beim Speichern? Die Browserablage gilt nur dort. Auch die installierte App und ein normales Browserfenster desselben Browsers teilen sich die Ablage.
4. War das Projekt in Drive? Dann **Datei → Google Drive → Verbinden …** mit dem richtigen Konto und erneut **Datei → Öffnen …**.
5. **Datei → Lokale Sicherungen …** – vielleicht gibt es eine Sicherung.
6. Hast du irgendwann eine Kopie heruntergeladen? Suche auf deinem Rechner nach Dateien mit der Endung `.stromscript`.

> Lösche Browserdaten oder Websitedaten für STROMSCRIPT nicht, um ein Problem zu beheben. Dabei gehen nur auf diesem Gerät gespeicherte Projekte unwiderruflich verloren.

<!-- suchbegriffe: Projekt weg, verschwunden, nicht gefunden, verloren, wo ist mein Skript, finden, suchen -->

## Situation: Beim Start steht „Wiederherstellungsbereich“ {#speichern-wiederherstellungsbereich}

STROMSCRIPT konnte die gespeicherten Skripte beim Start nicht lesen. Sie sind nicht gelöscht, sondern liegen weiter im Browser.

1. Lösche keine Browserdaten und keinen Browserverlauf.
2. Lade STROMSCRIPT neu. Sind deine Skripte wieder lesbar, öffnen sie sich von selbst. Was du im Wiederherstellungsbereich geschrieben hast, bleibt als eigener Tab erhalten.
3. Ist nur ein einzelnes Skript nicht lesbar, öffnen sich alle anderen wie gewohnt. Ein Hinweis nennt den Namen. Frühere Fassungen findest du unter **Datei → Lokale Sicherungen …**.

## Situation: STROMSCRIPT ist in zwei Fenstern offen {#speichern-zwei-fenster}

Das passiert leicht, etwa wenn die installierte App läuft und du STROMSCRIPT zusätzlich im Browser öffnest. Damit nichts verloren geht, schreibt immer nur **ein** Fenster am Skript. Das andere zeigt „STROMSCRIPT ist schon in einem anderen Fenster geöffnet“.

1. Klicke dort auf **Hier weiterarbeiten**.
2. Das erste Fenster sichert seinen Stand und gibt das Skript ab. Danach schreibst du im neuen Fenster an derselben Stelle weiter.

Ist im anderen Fenster gar kein Skript geöffnet, übernimmt das neue sofort, ohne zu fragen. Schließt du das schreibende Fenster, übernimmt das andere ebenfalls von selbst. Das [Idea Lab](#lab-einstieg) kannst du in beiden Fenstern gleichzeitig benutzen.

Kann das erste Fenster gerade nicht abgeben, steht der Grund unter dem Knopf. Wurde doch einmal in beiden Fenstern geschrieben, liegt die zweite Fassung unter **Datei → Lokale Sicherungen …**.

<!-- suchbegriffe: zwei Fenster, zweites Fenster, anderes Fenster, doppelt geöffnet, mehrere Tabs, Hier weiterarbeiten, Speichern fehlgeschlagen, App und Browser -->

## Situation: Zusätzliche unabhängige Sicherung anlegen {#speichern-unabhaengig}

STROMSCRIPT bittet den Browser, deine Projekte dauerhaft zu behalten. Trotzdem kann die Browserablage verloren gehen, etwa wenn Browserdaten gelöscht werden oder ein Gerät ausfällt. Lege bei wichtigen Ständen eine eigene Kopie an:

1. **Datei → Kopie herunterladen …**
2. Die `.stromscript`-Datei an einem sicheren Ort ablegen, zum Beispiel auf einem externen Laufwerk oder in einem Cloud-Ordner.

Diese Datei enthält das vollständige Projekt mit Skript, Ideen, Notizen, Planung und Besetzung. Zusätzlich empfiehlt sich gelegentlich ein Export des persönlichen Wörterbuchs, siehe [Persönliches Wörterbuch](#pruefen-woerterbuch).

<!-- suchbegriffe: Backup, Sicherungskopie, externe Sicherung, Kopie herunterladen, herunterladen, Download, absichern, Datensicherung -->

## Neue STROMSCRIPT-Version {#speichern-update}

Ist eine neue Version verfügbar, erscheint der Hinweis: „Eine neue STROMSCRIPT-Version ist bereit.“ Du kannst einfach weiterarbeiten. Die neue Version wird verwendet, sobald du alle STROMSCRIPT-Tabs und -Fenster geschlossen und neu geöffnet hast. „Später“ blendet den Hinweis aus.

Deine lokal gesicherten Projekte bleiben bei einem Update erhalten.

<!-- suchbegriffe: Update, Aktualisierung, neue Version, aktualisieren, Version, PWA, installierte App, neu laden -->

**Hilfe → Was ist neu?** zeigt die mit dieser geladenen Fassung ausgelieferte Änderungshistorie, auch offline. Die Versionsangabe stammt aus demselben Programmpaket wie das Über-/Startfenster. Ein älterer geöffneter Offlineclient bezeichnet sich deshalb nicht als die inzwischen neuere Serverfassung.


## Private Schriftressource {#speichern-schriftressource}

Die eigene Bohemian Typewriter wird nicht in Skriptdateien eingebettet. [Einmalige Einrichtung und privater Drive-Abruf](#ansicht-bohemian) verwenden den appverwalteten Ordner **Schriften** im bereits gewählten privaten STROMSCRIPT-Bereich. Eine vorhandene gültige lokale Schrift bleibt auch ohne Anmeldung und offline nutzbar. Neue Geräte brauchen für den ersten Abruf Internet und die gültige Verbindung zu demselben Konto; eine Projektdatei allein überträgt die Schrift nicht.

## Projektlisten aufräumen {#speichern-projektlisten}

Unter **Datei → Letzte Projekte → Liste leeren** leerst du nur den Verlauf. Der Befehl bleibt am unteren Ende auch einer langen Liste erreichbar. Die Startansicht verwendet denselben Verlauf. Offene Skripte bleiben offen. Automatisches Speichern und Wiederherstellen der Sitzung füllen die geleerte Liste nicht wieder auf. Erst neu angelegte, bewusst geöffnete oder importierte Projekte kommen wieder hinzu.

Im Fenster **Datei → Öffnen …** kannst du über die Kästchen einzelne oder mehrere Einträge auswählen und mit **Aus Liste entfernen** ausblenden. **Ausgeblendete anzeigen** macht sie wieder sichtbar; wähle sie dort aus und klicke **Einblenden**. Die Schaltfläche mit dem Projektnamen öffnet es weiterhin direkt. Ablage und Speicherdatum helfen, gleichnamige Projekte auseinanderzuhalten.

Diese Befehle löschen keine Skripte, Browserprojekte, Drive-Dokumente, lokalen Sicherungen oder Wiederherstellungsdaten. Auch ungesicherte Projekte und Synchronisationsstände bleiben erhalten. Verlauf und ausgeblendete Einträge sind eigene Listen dieses Browserprofils.

<!-- suchbegriffe: Letzte Projekte, Liste leeren, Verlauf leeren, Clear Recent Documents, Aus Liste entfernen, Ausgeblendete anzeigen, Einblenden, doppelte Namen, Projektliste bereinigen -->
