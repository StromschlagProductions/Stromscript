# API und Datenvertrag · Schema 1

Vollständige Typen: `index.d.ts`, `node-storage.d.ts`, `indexeddb-storage.d.ts`. Kernfunktionen verändern übergebene Zustände nicht; `RevisionProject` und `AnnotationBook` besitzen ausdrücklich lokalen, gekapselten Arbeitszustand. Fehler tragen normalerweise einen inhaltsfreien `RevisionError.code`. Kein automatisches Speichern, kein Netzwerk und keine Text-/Anmerkungsprotokollierung.

## Arbeitszustand

```text
State = {
  schemaVersion: 1, projectId,
  document, layoutProfile,
  alternatives: [{takeId, activeId, variants:[{id,label,blocks,disabledIds?}]}],
  disabledBlockIds: [...], annotations: [...]
}
```

`createState(document,{projectId?,layoutProfile?})` kopiert das native Dokument. Bei vorhandener 0.5-`documentId` muss sie der logischen `projectId` entsprechen; ältere Dokumente bekommen ihre Identität nur in der Begleitstruktur. Nichts wird in die native Datei geschrieben. Desktop-Layoutprofile sind bislang lokal und müssen beim Aufruf ausdrücklich als JSON übergeben werden; `{}` behauptet kein erfasstes reales Profil.

Versionen 1/2, Typen 0–10, stabile Absatz-/Rollen-IDs, Run-Tripel/-Vierer, U+2028 und 0.5-`alignment` bleiben erhalten. Unbekannte native Felder inklusive Cover, Ressourcen, Importquelle und Projektmetadaten werden vollständig erfasst. Validatoren prüfen die konsumierte Struktur und JSON-Fähigkeit, nicht sämtliche produktiven Casting-/Importregeln. Host muss zuvor seine native Dokumentvalidierung ausführen. ID-Syntax ist für Adapter beliebiger nichtleerer String statt zwingend UUID; es gilt Eindeutigkeit. JSON-Tiefe bis 128, höchstens die auch nativ vorgesehenen 100.000 Absätze, gültige Unicode-Strings und endliche Zahlen. **Keine feste Obergrenze für die Anzahl der Fassungen.**

`textOf(block)`, `structure(document)` und `selectBlockIds(document,selection)` liefern Projektionen. Ein Take beginnt mit einer nichtleeren Rolle und endet vor nächster Rolle/Szene; ID ist die **Absatz-ID des Rollenabsatzes**, nicht Rollen-UUID oder Take-Nummer. Sein Körper umfasst alle dazwischenliegenden Absätze, auch akustische Ereignisse. Eine leere Rolle beendet den vorherigen Take. Szenen benutzen ihre Überschriften-ID. Preambel ohne Szene bleibt unnummeriert.

Selections: `{type:'blocks'|'takes'|'scenes',ids:[...]}` oder `{type:'range',fromBlockId,toBlockId}` einschließlich Endpunkten. Fehlende Ziele werden abgewiesen.

## Benannte Fassungen

`new RevisionProject(state)` übernimmt genau ein logisches Projekt. Methoden:

| Methode | Wirkung |
| --- | --- |
| getWorkingState / setWorkingState | Kopierte aktuelle Arbeitsfassung lesen/ersetzen; keine Historienkopie und kein Snapshot je Tastendruck |
| captureVersion({id,label,createdAt?,parentId?}) | Vollständigen unveränderlichen Zustand und damaliges Anmerkungsbuch referenzieren; Promise |
| listVersions | Kopierte Metadaten in Erfassungsreihenfolge |
| getVersion(id) | Neue bearbeitbare Kopie eines historischen Zustands, historisches Original unverändert |
| getCapturedReviews(id,filter?) | Anmerkungsbuch genau zum Erfassungszeitpunkt |
| startWorkingFrom(id) | Historischen Skript-/Archiv-/Layoutzustand als neue Arbeitsgrundlage verwenden; aktuelles Anmerkungsbuch bleibt erhalten |
| compareVersions(a,b) | Semantischer Vergleich zweier gespeicherter Fassungen |
| exportArchive / fromArchive | Vollständiges verifiziertes Projektarchiv einschließlich Arbeitsstand und Anmerkungshistorie |
| storageStats | Anzahl/UTF-8-Nutzbytes nach Objekttyp; keine Behauptung über Dateisystem-Blockbelegung |

Versionsmetadaten: `id,label,createdAt,parentId,root,reviewRoot`. Labels dürfen mehrfach vorkommen, IDs nicht. Parent muss bereits existieren, null erlaubt unabhängigen Ausgangspunkt; kein Merge und kein historisches Überschreiben/Löschen. Auch gleichzeitig gestartete Capture-Aufrufe dürfen dieselbe ID nicht ersetzen. Timestamps sind kanonische UTC-ISO-Strings; Standard aktuelle Uhr. Für Tests deterministische Werte übergeben.

Projekt-Anmerkungen werden durchgehend als aktuelles Buch geführt. `getWorkingState().annotations` spiegelt es. Übernommene ältere Arbeitsstände setzen erledigte Anmerkungen nicht heimlich zurück. Beim Übergeben von State-Anmerkungen werden nur neue oder nachweislich fortgesetzte Historien aufgenommen; ältere Präfixe bleiben historische Ansichten, widersprüchliche Verläufe werden abgewiesen. Historische `getVersion(...).annotations` bleiben unverändert. Ein Autorenhinweis zum gerade geschriebenen Text braucht einen exakten Quellcheckpoint; der Host kann ihn bei Anmerkungserstellung dedupliziert erfassen, statt falschen Bezug zur letzten gelesenen Fassung zu behaupten.

## Vergleich

`compareStates(before,after)` verlangt dieselbe logische Projekt-ID. Rückgabe: Szenen/Takes/Absätze hinzugefügt, entfernt oder verschoben, geänderte Absatztypen/Text/Rollen/Metadaten/Formatierung, Rollenregisteränderungen, Cover-/Layout-/Alternativen-/Deaktivierungs-/Anmerkungsänderungen und Statistiken vor/nach/delta.

Verschiebungen verwenden stabile IDs und eine deterministische minimale Menge geänderter relativer Reihenfolgen (LIS), keine Textähnlichkeit. Welche konkrete Mausbewegung historisch stattgefunden hat, wird nicht behauptet. Szenenverschiebung verschiebt nicht zusätzlich jeden enthaltenen Take im Bericht. Echte Take-Wechsel zwischen Szenen werden gesondert erkannt; Absatzreihenfolge innerhalb desselben Körpers ebenfalls.

Gleicher Text: Run-Stile exakt nach Zusammenfassen gleich markierter Nachbarläufe vergleichen; reine Run-Segmentierung zählt nicht als Änderung. Unterschiedlicher Text: Markierungsprofile konservativ vergleichen (`formatComparison:'marks-only'`), kein vollständiges zeichenweises Rich-Text-Diff versprochen. Absatz-Alignment wird exakt verglichen. Textänderungen liefern gemeinsame Präfix-/Suffixgrenzen ohne Surrogatspaltung; mehrere Änderungen innerhalb eines Absatzes können als ein größerer Bereich erscheinen.

`statistics.before/after` beziehen sich auf die Produktionsprojektion, `archiveBefore/archiveAfter` auf den vollständigen aktiven Dokumentkörper einschließlich deaktivierter Elemente. Rollenanzahl meint unterschiedliche Rollen-UUIDs tatsächlich vorhandener Takes, keine unbenutzten Registry-Einträge. Wortanzahl zählt Dialogwörter (Unicode-Buchstaben/Ziffern inklusive kombinierender Zeichen). Spielzeit ist bewusst kein eingebautes Feld; später kann dieselbe Produktionsprojektion an das vorhandene Laufzeitmodul übergeben werden.

## Wiederherstellung

`await planRestore(target,source,options)` liefert `{targetHash,sourceHash,resultHash,summary,result}`. `applyRestorePlan(current,plan)` prüft das vollständige Ziel und Ergebnis nochmals und liefert erst dann eine neue State-Kopie. Keine historischen Quellen werden verändert. Host wendet den Zustand auf Anwenderbefehl als **eine Undo-Transaktion** an.

Optionen: `selection`, `mode:'replace'|'insert'`, optional `targetSelection`, `beforeBlockId`, `idFactory`, `archivePolicy`, `deactivationPolicy`. Gleiche Projekte sind zwingend. Replace ohne abweichende Zielauswahl ersetzt stabile Einheiten an ihren heutigen Positionen; nicht benachbarte Takes/Absätze sind möglich und lassen Zwischeninhalte unangetastet. Ranges und ausdrücklich anders zugeordnete Zielbereiche müssen zusammenhängend sein. Szenen-/Rollenüberschriften verlangen die zugehörige vollständige Quell-Einheit, um keine unsichtbaren Eigentumswechsel zu erzeugen. Einzelne Dialoge/Spielanweisungen sind möglich, soweit ihre Sprecheridentität erhalten bleibt.

Insert kopiert an den gewünschten Absatz oder ans Ende und erzeugt neue Absatz-IDs (Standard `crypto.randomUUID`). Jede Kollision wird abgewiesen. Rollen-UUIDs werden als Rollenidentität übernommen; fehlende historische Rollenmetadaten/Sprecherinformationen ergänzt, vorhandene aktuelle Angaben bei Konflikt beibehalten und im Plan gemeldet. Keine pauschale Übernahme von Casting/Personen/Projektlayout. Aktuelle Titelblatt-/Layoutdaten bleiben bei selektiver Wiederherstellung bestehen.

Standard `archivePolicy:'preserve-current'`: aktuelle kreative Alternativen gleicher Takes behalten, aktiven Körper mit dem restaurierten Inhalt abgleichen; historische Alternativen nur für neue Takes importieren. Ein sonst verwaisendes Variantenarchiv bricht ab. `deactivationPolicy:'preserve-current'`: bestehende Deaktivierungen behalten, soweit ihre Identitäten fortbestehen; neue Kopien übernehmen die Quell-Deaktivierung. Explizites `'source'` wählt jeweils den historischen Archiv-/Deaktivierungsstand. Entfallene Archive/Flags und Rollen-Konflikte stehen in `summary`. Quellanmerkungen werden nicht blind dupliziert oder neu verankert; das aktuelle Projektbuch bleibt erhalten und ist erneut zu projizieren.

## Alternative Fassungen und deaktivierte Inhalte

`addAlternative(state,takeId,{id,label,blocks?,baseId='original',baseLabel='Original'})`, `renameAlternative`, `switchAlternative`, `deleteAlternative`. Der Take-Rollenabsatz bleibt unverändert. Eine Variante enthält den **vollständigen Take-Körper**, damit Spielanweisungen und dazwischenliegende SFX ihre Reihenfolge behalten; keine Rollen-/Szenenüberschrift innerhalb einer Variante. Gleiche Absatzidentitäten innerhalb Varianten desselben Takes sind erlaubt, Wiederverwendung durch einen anderen Take nicht. Aktive Variante muss exakt dem Dokumentkörper entsprechen. `updateDocument` aktualisiert nach einer Autorenbearbeitung deren aktive Variante. Verwaisende Archive/Deaktivierungsreferenzen werden nicht still entfernt. Aktive Variante erst umschalten, bevor sie gelöscht wird.

`setDisabled(state,selection,bool=true)` setzt reversible Flag-IDs. `productionProjection(state)` liefert ausschließlich aktive native Absätze, Ausschlussliste, implizite Ausschlüsse, `requiredRoleIds`, Statistik und Warnungen. Automatische Casting-Anforderungen müssen `requiredRoleIds` verwenden; der vollständige Rollen-/Castingbestand wird nicht aus der Projektkopie gelöscht. Deaktivierte Szene umfasst ihren gesamten Körper; deaktivierte Rolle ihren ganzen Take, damit Dialoge nicht zur vorherigen Rolle rutschen. Einzelner Dialog deaktiviert nur sich selbst; der leere, benannte Take bleibt gemäß bestehendem Modell gezählt. Effekte gehören bei vollständiger Take-Deaktivierung zum gewählten Körper. Inaktive Varianten werden niemals zusätzlich eingefügt.

Vollständig deaktiviertes Skript ergibt leere Produktionsabsätze plus `empty:true`, keinen erfundenen Platzhalter. Diese Projektion ist ein Analyse-/Exportinput, keine neue native Speichervorschrift. Anmerkungen/Varianten bleiben außerhalb des nativen Skripts. Bereits bestehende native private Projektfelder werden durch diese Funktion **nicht als öffentlicher Export redigiert**; der bestehende Exporter muss weiterhin nur freigegebene Skript-/Coverprojektionen lesen.

## Anmerkungen

`new AnnotationBook(notes?)`: `add`, `update`, `remove`, `resolve`, `reopen`, `list`, `export`. Kategorie `own` oder `editorial`, Status `open`/`resolved`, optionale Verfasserangabe. Identität, Quellversion, Kategorie, Ursprunganker und Erstellungsdatum bleiben fest. Text/Status/Deleted-Flag erzeugen einen angehängten vollständigen Audit-Eintrag mit Datum. Löschen blendet aktuell per Tombstone aus; frühere Fassungen/Historien werden nicht heimlich bereinigt. Mehrere Notizen derselben Stelle sind zulässig.

`RevisionProject.addReview(sourceVersionId,note)` akzeptiert beide Kategorien und prüft den Anker gegen die tatsächlich gespeicherte Quelle. `updateReview`, `removeReview`, `reviewsForVersion`, `getReviewBook` verwalten spätere Bearbeitung ohne historisches Überschreiben. Timestamps dürfen nicht rückwärts laufen, Ursprungbezüge müssen beim Import auf vorhandene Fassungen zeigen. Filter: Kategorie, Status, Quellversion, `includeDeleted`.

`createAnchor(state,{blockId,from,to})` verwendet UTF-16-Offsets, stabile Projekt-/Absatz-/Szenen-/Take-/Varianten-IDs, Textbereich, Originalzitat, beidseitigen Kontext bis 48 Einheiten und Text-SHA-256. `resolveAnchor(anchor,target)` liefert `exact`, `relocated`, `changed`, `ambiguous`, `unresolved`, `orphaned` oder `inactive-variant`, Sichtbarkeit und `requiresReview`. Kontext kann eindeutig eingefügten Text vor dem Zitat einschließen; wiederholte oder verschwundene Bezüge werden nicht nach nächster Position erraten. Geänderter markierter Text liefert nur einen prüfpflichtigen Kontextbereich. Gelöschte Absätze werden nicht anhand eines zufällig gleichen Satzes irgendwo anders automatisch ersetzt. Inaktive/fehlende Varianten bleiben erkennbar.

Die Herkunftsanmerkung bleibt unverändert; Auflösungen sind flüchtige Ergebnisse. Kontextheuristiken ersetzen kein bestätigtes Editor-Edit-Mapping. Bei Zweifeln erhalten und zur manuellen Zuordnung anbieten, nie löschen oder sicher zugeordnet darstellen.
