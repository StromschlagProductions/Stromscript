# Gemeinsame Schreibregeln · Praxistest 0.4

Die reguläre Auswahl ist Szene, Atmo, SFX, Musik, Regiehinweis, Rolle, Spielanweisung und Dialog. Strg+1 bis Strg+8 folgen dieser Reihenfolge. Alte IDs bleiben erhalten, Regiehinweis erhält ID 10. Handlung, Übergang und Notiz sind weiterhin als Altbestand bearbeitbar.

Enter am Absatzende führt Szene → Atmo, Atmo/SFX/Musik/Regiehinweis → Rolle, Rolle/Spielanweisung → Dialog, Dialog → Rolle. Ein leeres Element wechselt mit Enter in denselben Folgetyp, ohne einen zusätzlichen Absatz anzulegen. Innerhalb von Text teilt Enter unter Beibehaltung des Typs. Eine Auswahl wird zuerst ersetzt. Umschalt+Enter fügt einen weichen Umbruch ein.

Tab nach geschriebener Rolle oder Spielanweisung erzeugt Spielanweisung beziehungsweise Dialog. Nach geschriebenem Dialog entsteht am Ende dieses Absatzes ein neues SFX-Element. Der geschriebene Text wird nicht umformatiert. Umschalt+Tab im geschriebenen Dialog erzeugt einen neuen Rollenabsatz am Absatzende. Leere Folgeabsätze nach Dialog wechseln SFX → Atmo → Musik → Regiehinweis → Szene → Rolle. Nach Szene gilt Atmo → SFX → Musik → Regiehinweis → Rolle. Umschalt+Tab folgt dem jeweiligen Zyklus rückwärts. Markierte Texte werden mit Tab nicht verändert. Diese Regeln sind ausdrücklich eine Praxistest-Version.

Rollenvorschläge bevorzugen den vorherigen Gesprächspartner. Pfeile wählen, Escape verwirft und Tab übernimmt einen Präfix. Enter übernimmt im leeren Rollenfeld den vorgeschlagenen Namen und beginnt den Dialog. Ein getippter Präfix bleibt bei Enter als eigener Name erhalten. Manuelle Rollen stehen sofort für Vorschläge bereit. Namen werden groß angezeigt, ohne Originalschreibweise oder UUIDs zu ersetzen.

Seiten- und Fortsetzungsmarken im Web sind abgeleitete Editor-Dekorationen. Sie erzeugen keine Absätze, Takes oder Undo-Schritte. Ein Ansichtswechsel verändert keine semantischen Textdaten. F6 schaltet den Navigator, F11 den Fokusmodus. Browser können Strg+Tab und Funktionstasten abfangen, deshalb bleiben anklickbare Register und Menübefehle vorhanden.
