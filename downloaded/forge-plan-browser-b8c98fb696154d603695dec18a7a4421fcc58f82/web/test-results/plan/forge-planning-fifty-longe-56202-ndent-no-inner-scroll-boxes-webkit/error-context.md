# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: forge-planning.spec.ts >> fifty longer thoughts with crowded points stay reachable, list and time order stay independent, no inner scroll boxes
- Location: tests/forge-planning.spec.ts:258:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('.plan-detail li button').first()
    - locator resolved to <button type="button">Gedanke 43: Sie hört im Rauschen eine zweite Stim…</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
  - element was detached from the DOM, retrying

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - banner [ref=e3]:
      - navigation "Menü" [ref=e4]:
        - group [ref=e5]:
          - generic "Datei" [ref=e6] [cursor=pointer]
          - text: › › › ›
        - group [ref=e7]:
          - generic "Bearbeiten" [ref=e8] [cursor=pointer]
          - text: ›
        - group [ref=e9]:
          - generic "Ansicht" [ref=e10] [cursor=pointer]
        - group [ref=e11]:
          - generic "Werkzeuge" [ref=e12] [cursor=pointer]
    - generic [ref=e14]:
      - generic [ref=e15]:
        - button "Neu · Strg+N" [ref=e16] [cursor=pointer]
        - button "Öffnen" [ref=e19] [cursor=pointer]
        - button "Speichern · Strg+S" [ref=e22] [cursor=pointer]
        - button "PDF exportieren" [ref=e25] [cursor=pointer]
      - generic [ref=e28]:
        - button "Rückgängig · Strg+Z" [ref=e29] [cursor=pointer]
        - button "Wiederholen · Strg+Umschalt+Z" [ref=e32] [cursor=pointer]
        - button "Suchen · Strg+F" [ref=e35] [cursor=pointer]
      - generic [ref=e38]:
        - combobox "Skriptformat" [ref=e40] [cursor=pointer]:
          - option "Szene" [selected]
          - option "Atmo"
          - option "SFX"
          - option "Musik"
          - option "Regiehinweis"
          - option "Rolle"
          - option "Spielanweisung"
          - option "Dialog"
        - button "Fett · Strg+B" [ref=e41] [cursor=pointer]
        - button "Kursiv · Strg+I" [ref=e44] [cursor=pointer]
        - button "Unterstreichen · Strg+U" [ref=e47] [cursor=pointer]
        - button "Linksbündig" [ref=e50] [cursor=pointer]
        - button "Zentriert" [ref=e53] [cursor=pointer]
        - button "Rechtsbündig" [ref=e56] [cursor=pointer]
        - button "Blocksatz" [ref=e59] [cursor=pointer]
        - button "Profilausrichtung wiederherstellen" [pressed] [ref=e62] [cursor=pointer]
      - generic [ref=e65]:
        - button "Titelblatt" [ref=e66] [cursor=pointer]
        - button "Rollen & Casting" [ref=e69] [cursor=pointer]
        - button "Berichte" [ref=e72] [cursor=pointer]
      - generic [ref=e75]:
        - combobox "Layoutprofil" [ref=e76] [cursor=pointer]:
          - option "CALVARIA Classic" [selected]
          - option "KADAITCHA Compact"
        - button "Seitenansicht" [pressed] [ref=e77] [cursor=pointer]
        - combobox "Skriptzoom" [ref=e81] [cursor=pointer]:
          - option "50 %"
          - option "75 %"
          - option "100 %"
          - option "125 %"
          - option "150 %" [selected]
          - option "200 %"
        - button "Fokusmodus · F11" [ref=e82] [cursor=pointer]
    - tablist [ref=e85]:
      - generic [ref=e86]:
        - tab "FUENFZIG •" [selected] [ref=e87] [cursor=pointer]
        - button "FUENFZIG schließen" [ref=e88] [cursor=pointer]: ×
  - button "Projektbereiche einklappen" [expanded] [ref=e90] [cursor=pointer]: ‹
  - region "Projektbereiche" [ref=e91]:
    - generic [ref=e92]:
      - img "STROMSCRIPT-Emblem" [ref=e93]
      - strong [ref=e94]: STROMSCRIPT
    - navigation "Projektbereich auswählen" [ref=e95]:
      - button "Skript" [ref=e96] [cursor=pointer]
      - button "Story Forge" [ref=e97] [cursor=pointer]
      - button "Rollen und Besetzung" [ref=e98] [cursor=pointer]
      - button "Casting und Bewerber" [ref=e99] [cursor=pointer]
      - button "Sprecherkoordination" [ref=e100] [cursor=pointer]
      - button "Castingtexte" [ref=e101] [cursor=pointer]
      - button "Unterlagen und Berichte" [ref=e102] [cursor=pointer]
  - region "Story Forge" [ref=e103]:
    - generic [ref=e104]:
      - group "Story Forge" [ref=e105]:
        - generic [ref=e106]:
          - group "Story-Forge-Ansicht" [ref=e107]:
            - button "Ideenpool" [ref=e108] [cursor=pointer]
            - button "Zeitleiste" [pressed] [ref=e109] [cursor=pointer]
          - generic [ref=e110]:
            - heading "Timeline" [level=1] [ref=e111]
            - paragraph [ref=e112]: Geschätzte Spielzeit · 0 Min. 14 Sek.
            - button "? Hilfe" [ref=e113] [cursor=pointer]
        - figure "GEORGE und STEVEN" [ref=e114]:
          - 'img "Originalporträts: GEORGE links und STEVEN rechts" [ref=e115]'
          - generic [ref=e116]:
            - generic [ref=e117]: GEORGE
            - generic [ref=e118]: STEVEN
      - region "Szenen-Timeline" [ref=e119]:
        - region "Erzählmodell-Werkzeuge" [ref=e122]:
          - generic [ref=e124]:
            - text: Erzählmodell
            - combobox "Erzählmodell" [ref=e125] [cursor=pointer]:
              - option "Ohne Modell" [selected]
              - option "Save the Cat"
              - option "Heldenreise"
              - option "Drei-Akt-Struktur"
              - option "Story Circle"
              - option "Eigenes / Mystery-Schema"
          - text: ▸ ▸ ▸
        - group "Planung" [ref=e127]:
          - generic [ref=e128]:
            - text: Planungszielzeit
            - spinbutton "Planungszielzeit Min." [ref=e129]: "45"
            - generic [ref=e130]: Min.
          - button "45 Min." [ref=e131] [cursor=pointer]
          - button "60 Min." [ref=e132] [cursor=pointer]
          - button "Relativ planen" [ref=e133] [cursor=pointer]
          - generic [ref=e134]: Positionen beziehen sich auf diese Zielzeit, nicht auf die Skriptschätzung.
        - group [ref=e136]:
          - generic "▸ Figuren" [ref=e137] [cursor=pointer]
        - region "Zeitgrafik" [ref=e138]:
          - generic [ref=e139]:
            - list "Planungspunkte auf der Zeitleiste" [ref=e141]:
              - listitem:
                - 'button "Planungspunkt: Gedanke 49: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus.. Geplant bei ca. 9:00 Min.." [ref=e142]':
                  - generic [ref=e143]: "Gedanke 49: Sie hört im Rauschen eine z…"
              - listitem:
                - 'button "Planungspunkt: Gedanke 46: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus.. Geplant bei ca. 11:15 Min.." [ref=e144]':
                  - generic [ref=e145]: "Gedanke 46: Sie hört im Rauschen eine z…"
              - listitem:
                - 'button "Planungspunkt: Gedanke 1: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus.. Geplant bei ca. 13:30 Min.." [ref=e146]':
                  - generic [ref=e147]: "Gedanke 1: Sie hört im Rauschen eine zw…"
                - button "7 weitere Planungspunkte an dieser Stelle" [ref=e148] [cursor=pointer]: "+7"
              - listitem:
                - 'button "Planungspunkt: Gedanke 37: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus.. Geplant bei ca. 18:00 Min.." [ref=e149]':
                  - generic [ref=e150]: "Gedanke 37: Sie hört im Rauschen eine z…"
              - listitem:
                - 'button "Planungspunkt: Gedanke 34: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus.. Geplant bei ca. 20:15 Min.." [ref=e151]':
                  - generic [ref=e152]: "Gedanke 34: Sie hört im Rauschen eine z…"
              - listitem:
                - 'button "Planungspunkt: Gedanke 31: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus.. Geplant bei ca. 22:30 Min.." [ref=e153]':
                  - generic [ref=e154]: "Gedanke 31: Sie hört im Rauschen eine z…"
                - button "1 weitere Planungspunkte an dieser Stelle" [ref=e155] [cursor=pointer]: "+1"
              - listitem:
                - 'button "Planungspunkt: Gedanke 25: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus.. Geplant bei ca. 27:00 Min.." [ref=e156]':
                  - generic [ref=e157]: "Gedanke 25: Sie hört im Rauschen eine z…"
              - listitem:
                - 'button "Planungspunkt: Gedanke 22: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus.. Geplant bei ca. 29:15 Min.." [ref=e158]':
                  - generic [ref=e159]: "Gedanke 22: Sie hört im Rauschen eine z…"
              - listitem:
                - 'button "Planungspunkt: Gedanke 19: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus.. Geplant bei ca. 31:30 Min.." [ref=e160]':
                  - generic [ref=e161]: "Gedanke 19: Sie hört im Rauschen eine z…"
            - generic [aria-hidden] [ref=e162]:
              - generic [ref=e163]: "0"
              - generic [ref=e164]: "10"
              - generic [ref=e165]: "20"
              - generic [ref=e166]: "30"
              - generic [ref=e167]: "40"
              - generic [ref=e168]: 45:00 Min.
            - list "Szenen nach geschätzter Spielzeit" [ref=e169]:
              - generic "Planungsziel 45:00"
              - listitem:
                - 'button "01. INT. LEUCHTTURM – NACHT · Geschätzte Dauer: 0 Min. 12 Sek. · Sprechrollen: MARA, JONAS · 4 Takes" [ref=e170] [cursor=pointer]': · ✎ Schreibszene
              - listitem:
                - 'button "02. INT. TREPPENHAUS – WENIG SPÄTER · Geschätzte Dauer: 0 Min. 02 Sek. · Sprechrollen: MARA · 1 Takes" [ref=e171] [cursor=pointer]'
          - paragraph [ref=e172]: Planungsziel 45:00 · Geschätztes Szenenende 0:14
        - region "Gedanken zur Planung" [ref=e173]:
          - generic [ref=e174]:
            - heading "Gedanken" [level=2] [ref=e175]
            - generic [ref=e176]:
              - text: Zeigen
              - combobox "Zeigen" [ref=e177] [cursor=pointer]:
                - option "Nicht platzierte" [selected]
                - option "Platzierte"
                - option "Alle"
            - generic [ref=e178]:
              - text: Kategorie
              - combobox "Kategorie" [ref=e179] [cursor=pointer]:
                - option "Alle" [selected]
                - option "Handlung"
                - option "Klang/Musik"
                - option "Dialog"
                - option "Notiz/Frage"
                - option "Ohne Kategorie"
          - group "Aktionen für den aktuellen Gedanken" [ref=e181]:
            - button "Position ändern …" [ref=e182] [cursor=pointer]
            - button "In Zeitleiste zeigen" [ref=e183] [cursor=pointer]
            - button "Zuordnung entfernen" [ref=e184] [cursor=pointer]
            - generic [ref=e185]:
              - text: Kategorie
              - combobox "Kategorie" [ref=e186] [cursor=pointer]:
                - option "— keine —" [selected]
                - option "Handlung"
                - option "Klang/Musik"
                - option "Dialog"
                - option "Notiz/Frage"
          - generic [ref=e188]:
            - generic "Ideenpool" [ref=e190]:
              - generic [ref=e191]:
                - generic [aria-hidden] [ref=e192]: ⋮⋮
                - generic [ref=e193]: "Gedanke 1: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus.Zweite Zeile mit Musik und Atmo."
                - text: geplant bei ca. 13:30 Min.
              - generic [ref=e194]:
                - generic [aria-hidden] [ref=e195]: ⋮⋮
                - generic [ref=e196]: "Gedanke 2: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic [ref=e197]:
                - generic [aria-hidden] [ref=e198]: ⋮⋮
                - generic [ref=e199]: "Gedanke 3: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic:
                - generic [aria-hidden] [ref=e200]: ⋮⋮
                - generic [ref=e201]: "Gedanke 4: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
                - text: geplant bei ca. 13:38 Min.
              - generic [ref=e202]:
                - generic [aria-hidden] [ref=e203]: ⋮⋮
                - generic [ref=e204]: "Gedanke 5: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic [ref=e205]:
                - generic [aria-hidden] [ref=e206]: ⋮⋮
                - generic [ref=e207]: "Gedanke 6: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic:
                - generic [aria-hidden] [ref=e208]: ⋮⋮
                - generic [ref=e209]: "Gedanke 7: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
                - text: geplant bei ca. 13:46 Min.
              - generic [ref=e210]:
                - generic [aria-hidden] [ref=e211]: ⋮⋮
                - generic [ref=e212]: "Gedanke 8: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus.Zweite Zeile mit Musik und Atmo."
              - generic [ref=e213]:
                - generic [aria-hidden] [ref=e214]: ⋮⋮
                - generic [ref=e215]: "Gedanke 9: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic:
                - generic [aria-hidden] [ref=e216]: ⋮⋮
                - generic [ref=e217]: "Gedanke 10: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
                - text: geplant bei ca. 13:54 Min.
              - generic [ref=e218]:
                - generic [aria-hidden] [ref=e219]: ⋮⋮
                - generic [ref=e220]: "Gedanke 11: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic [ref=e221]:
                - generic [aria-hidden] [ref=e222]: ⋮⋮
                - generic [ref=e223]: "Gedanke 12: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic:
                - generic [aria-hidden] [ref=e224]: ⋮⋮
                - generic [ref=e225]: "Gedanke 13: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
                - text: geplant bei ca. 14:02 Min.
              - generic [ref=e226]:
                - generic [aria-hidden] [ref=e227]: ⋮⋮
                - generic [ref=e228]: "Gedanke 14: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic [ref=e229]:
                - generic [aria-hidden] [ref=e230]: ⋮⋮
                - generic [ref=e231]: "Gedanke 15: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus.Zweite Zeile mit Musik und Atmo."
              - generic:
                - generic [aria-hidden] [ref=e232]: ⋮⋮
                - generic [ref=e233]: "Gedanke 16: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
                - text: geplant bei ca. 14:11 Min.
              - generic [ref=e234]:
                - generic [aria-hidden] [ref=e235]: ⋮⋮
                - generic [ref=e236]: "Gedanke 17: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic [ref=e237]:
                - generic [aria-hidden] [ref=e238]: ⋮⋮
                - generic [ref=e239]: "Gedanke 18: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic:
                - generic [aria-hidden] [ref=e240]: ⋮⋮
                - generic [ref=e241]: "Gedanke 19: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
                - text: geplant bei ca. 31:30 Min.
              - generic [ref=e242]:
                - generic [aria-hidden] [ref=e243]: ⋮⋮
                - generic [ref=e244]: "Gedanke 20: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic [ref=e245]:
                - generic [aria-hidden] [ref=e246]: ⋮⋮
                - generic [ref=e247]: "Gedanke 21: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic:
                - generic [aria-hidden] [ref=e248]: ⋮⋮
                - generic [ref=e249]: "Gedanke 22: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus.Zweite Zeile mit Musik und Atmo."
                - text: geplant bei ca. 29:15 Min.
              - generic [ref=e250]:
                - generic [aria-hidden] [ref=e251]: ⋮⋮
                - generic [ref=e252]: "Gedanke 23: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic [ref=e253]:
                - generic [aria-hidden] [ref=e254]: ⋮⋮
                - generic [ref=e255]: "Gedanke 24: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic:
                - generic [aria-hidden] [ref=e256]: ⋮⋮
                - generic [ref=e257]: "Gedanke 25: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
                - text: geplant bei ca. 27:00 Min.
              - generic [ref=e258]:
                - generic [aria-hidden] [ref=e259]: ⋮⋮
                - generic [ref=e260]: "Gedanke 26: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic [ref=e261]:
                - generic [aria-hidden] [ref=e262]: ⋮⋮
                - generic [ref=e263]: "Gedanke 27: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic:
                - generic [aria-hidden] [ref=e264]: ⋮⋮
                - generic [ref=e265]: "Gedanke 28: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
                - text: geplant bei ca. 24:45 Min.
              - generic [ref=e266]:
                - generic [aria-hidden] [ref=e267]: ⋮⋮
                - generic [ref=e268]: "Gedanke 29: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus.Zweite Zeile mit Musik und Atmo."
              - generic [ref=e269]:
                - generic [aria-hidden] [ref=e270]: ⋮⋮
                - generic [ref=e271]: "Gedanke 30: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic:
                - generic [aria-hidden] [ref=e272]: ⋮⋮
                - generic [ref=e273]: "Gedanke 31: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
                - text: geplant bei ca. 22:30 Min.
              - generic [ref=e274]:
                - generic [aria-hidden] [ref=e275]: ⋮⋮
                - generic [ref=e276]: "Gedanke 32: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic [ref=e277]:
                - generic [aria-hidden] [ref=e278]: ⋮⋮
                - generic [ref=e279]: "Gedanke 33: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic:
                - generic [aria-hidden] [ref=e280]: ⋮⋮
                - generic [ref=e281]: "Gedanke 34: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
                - text: geplant bei ca. 20:15 Min.
              - generic [ref=e282]:
                - generic [aria-hidden] [ref=e283]: ⋮⋮
                - generic [ref=e284]: "Gedanke 35: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic [ref=e285]:
                - generic [aria-hidden] [ref=e286]: ⋮⋮
                - generic [ref=e287]: "Gedanke 36: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus.Zweite Zeile mit Musik und Atmo."
              - generic:
                - generic [aria-hidden] [ref=e288]: ⋮⋮
                - generic [ref=e289]: "Gedanke 37: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
                - text: geplant bei ca. 18:00 Min.
              - generic [ref=e290]:
                - generic [aria-hidden] [ref=e291]: ⋮⋮
                - generic [ref=e292]: "Gedanke 38: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic [ref=e293]:
                - generic [aria-hidden] [ref=e294]: ⋮⋮
                - generic [ref=e295]: "Gedanke 39: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic:
                - generic [aria-hidden] [ref=e296]: ⋮⋮
                - generic [ref=e297]: "Gedanke 40: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
                - text: geplant bei ca. 15:45 Min.
              - generic [ref=e298]:
                - generic [aria-hidden] [ref=e299]: ⋮⋮
                - generic [ref=e300]: "Gedanke 41: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic [ref=e301]:
                - generic [aria-hidden] [ref=e302]: ⋮⋮
                - generic [ref=e303]: "Gedanke 42: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic:
                - generic [aria-hidden] [ref=e304]: ⋮⋮
                - generic [ref=e305]: "Gedanke 43: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus.Zweite Zeile mit Musik und Atmo."
                - text: geplant bei ca. 13:30 Min.
              - generic [ref=e306]:
                - generic [aria-hidden] [ref=e307]: ⋮⋮
                - generic [ref=e308]: "Gedanke 44: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic [ref=e309]:
                - generic [aria-hidden] [ref=e310]: ⋮⋮
                - generic [ref=e311]: "Gedanke 45: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic:
                - generic [aria-hidden] [ref=e312]: ⋮⋮
                - generic [ref=e313]: "Gedanke 46: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
                - text: geplant bei ca. 11:15 Min.
              - generic [ref=e314]:
                - generic [aria-hidden] [ref=e315]: ⋮⋮
                - generic [ref=e316]: "Gedanke 47: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic [ref=e317]:
                - generic [aria-hidden] [ref=e318]: ⋮⋮
                - generic [ref=e319]: "Gedanke 48: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
              - generic:
                - generic [aria-hidden] [ref=e320]: ⋮⋮
                - generic [ref=e321]: "Gedanke 49: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus."
                - text: geplant bei ca. 9:00 Min.
              - generic [ref=e322]:
                - generic [aria-hidden] [ref=e323]: ⋮⋮
                - generic [ref=e324]: "Gedanke 50: Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus.Zweite Zeile mit Musik und Atmo."
            - button "Nächsten Gedanken schreiben …" [ref=e325] [cursor=pointer]
          - paragraph [ref=e326]: "Ziehen am Griff ⋮⋮ auf die Grafik platziert einen Gedanken · Enter: neuer Gedanke · Alt+↑↓: verschieben"
        - table "Geschätzte Szenenzeiten · Minuten:Sekunden" [ref=e328]:
          - caption [ref=e329]: Geschätzte Szenenzeiten · Minuten:Sekunden
          - rowgroup [ref=e330]:
            - row [ref=e331]:
              - columnheader "Szene" [ref=e332]
              - columnheader "Dauer" [ref=e333]
              - columnheader "Beginn" [ref=e334]
              - columnheader "Kumuliertes Ende" [ref=e335]
          - rowgroup [ref=e336]:
            - row [ref=e337]:
              - 'rowheader "01. INT. LEUCHTTURM – NACHT · Geschätzte Dauer: 0 Min. 12 Sek. · Sprechrollen: MARA, JONAS · 4 Takes" [ref=e338]':
                - 'button "01. INT. LEUCHTTURM – NACHT · Geschätzte Dauer: 0 Min. 12 Sek. · Sprechrollen: MARA, JONAS · 4 Takes" [ref=e339] [cursor=pointer]': 01. INT. LEUCHTTURM – NACHT · ✎ Schreibszene
              - cell "0:12" [ref=e340]
              - cell "0:00" [ref=e341]
              - cell "0:12" [ref=e342]
            - row [ref=e343]:
              - 'rowheader "02. INT. TREPPENHAUS – WENIG SPÄTER · Geschätzte Dauer: 0 Min. 02 Sek. · Sprechrollen: MARA · 1 Takes" [ref=e344]':
                - 'button "02. INT. TREPPENHAUS – WENIG SPÄTER · Geschätzte Dauer: 0 Min. 02 Sek. · Sprechrollen: MARA · 1 Takes" [ref=e345] [cursor=pointer]': 02. INT. TREPPENHAUS – WENIG SPÄTER
              - cell "0:02" [ref=e346]
              - cell "0:12" [ref=e347]
              - cell "0:14" [ref=e348]
        - group [ref=e350]:
          - generic "▸ Spielzeit aufschlüsseln" [ref=e351] [cursor=pointer]
          - option "Gesamtes Skript" [selected]
          - option "Ausgewählte Szene" [disabled]
        - group [ref=e352]:
          - generic "▸ Details zur Spielzeit" [ref=e353] [cursor=pointer]
```

# Test source

```ts
  172 |   await shot(page, "02-zeitleiste-platziert");
  173 |   // Removing the assignment keeps the thought; deleting a thought is a different act.
  174 |   await point(page, ids[2]).click();
  175 |   await page.locator(".plan-detail").getByRole("button", { name: "Zuordnung entfernen" }).click();
  176 |   await expect(point(page, ids[2])).toHaveCount(0);
  177 |   await expect(entry(page, ids[2])).toBeVisible();
  178 |   await expect(page.locator(".plan-message")).toContainText("Der Gedanke bleibt im Ideenpool");
  179 |   file = await saved(page, nativeApp, info, "planung");
  180 |   expect(file.project.forgePlan).toEqual({ targetSeconds: 2700 });
  181 |   const byId = Object.fromEntries(file.project.ideas.map((idea: { id: string }) => [idea.id, idea]));
  182 |   expect(byId[ids[1]].plan.at).toBeCloseTo(790 / 2700, 4);
  183 |   expect(byId[ids[0]].plan.at).toBeCloseTo(.02, 5);
  184 |   expect(byId[ids[0]].category).toBe("handlung");
  185 |   expect(byId[ids[2]].plan).toBeUndefined();
  186 |   expect(byId[ids[3]].category).toBe("keine");
  187 |   expect(byId[ids[1]].text).toBe("Musik: tiefes Cello-Motiv für die Stimme des Bruders");
  188 |   expect(file.blocks).toEqual(expect.any(Array));
  189 |   expect(JSON.stringify(file.blocks)).not.toContain("Cello");
  190 | });
  191 | 
  192 | test("target time: 45 and 60 minutes transfer proportionally, relative planning is lossless, a growing script moves nothing", async ({ page, nativeApp }, info) => {
  193 |   const placed = { ...studio, project: { ...studio.project, forgePlan: { targetSeconds: 2700, futureSetting: { keep: true } }, ideas: [
  194 |     { id: uuid(1), text: "Wendepunkt: Das Tonband läuft rückwärts.", plan: { at: .5 }, futureField: "bleibt" },
  195 |     { id: uuid(2), text: "Schluss: Das Leuchtfeuer erlischt.", plan: { at: .9 } },
  196 |     { id: uuid(3), text: "Nicht platziert" }] } };
  197 |   await start(page, placed, "ZIELZEIT");
  198 |   await forge(page, "timeline");
  199 |   await expect(target(page)).toHaveValue("45");
  200 |   await expect(point(page, uuid(1))).toHaveAttribute("title", /bei ca\. 22:30 Min\./);
  201 |   await page.locator(".plan-controls").getByRole("button", { name: "60 Min." }).click();
  202 |   await expect(page.locator(".plan-message")).toContainText("proportional von 45:00 auf 60:00 Min. übertragen");
  203 |   await expect(point(page, uuid(1))).toHaveAttribute("title", /bei ca\. 30:00 Min\./);
  204 |   await expect(page.locator(".forge .timeline-ends")).toContainText("Planungsziel 60:00");
  205 |   await page.locator(".plan-controls").getByRole("button", { name: "Relativ planen" }).click();
  206 |   await expect(point(page, uuid(1))).toHaveAttribute("title", /bei 50 % der Gesamtlänge/);
  207 |   await expect(target(page)).toHaveValue("");
  208 |   await page.locator(".plan-controls").getByRole("button", { name: "45 Min." }).click();
  209 |   await expect(point(page, uuid(2))).toHaveAttribute("title", /bei ca\. 40:30 Min\./);
  210 |   // A changed script estimate does not move a planned point at an unchanged target.
  211 |   const before = await point(page, uuid(1)).getAttribute("title");
  212 |   await page.locator("#workshop-section-0").click();
  213 |   await page.locator(".tiptap p[data-kind='3']").first().click(); await page.keyboard.press("End");
  214 |   await page.keyboard.type(" Noch ein ganzer weiterer Satz, damit die Schätzung der Spielzeit spürbar wächst und sich ändert.");
  215 |   await forge(page, "timeline");
  216 |   await expect(point(page, uuid(1))).toHaveAttribute("title", before!);
  217 |   // Undo of the target change belongs to the planning history.
  218 |   await target(page).focus(); await page.keyboard.press("ControlOrMeta+z");
  219 |   await expect(target(page)).toHaveValue("");
  220 |   await page.keyboard.press("ControlOrMeta+y");
  221 |   await expect(target(page)).toHaveValue("45");
  222 |   const file = await saved(page, nativeApp, info, "zielzeit");
  223 |   expect(file.project.forgePlan).toEqual({ targetSeconds: 2700, futureSetting: { keep: true } });
  224 |   expect(file.project.ideas[0]).toEqual({ id: uuid(1), text: "Wendepunkt: Das Tonband läuft rückwärts.", plan: { at: .5 }, futureField: "bleibt" });
  225 |   await shot(page, "03-zielzeit");
  226 | });
  227 | 
  228 | test("narrative models are optional orientation on the planning target; a thought may name a model function; switching keeps everything", async ({ page }) => {
  229 |   const placed = { ...studio, project: { ...studio.project, forgePlan: { targetSeconds: 3600 }, ideas: [
  230 |     { id: uuid(1), text: "Der Anruf, der alles in Bewegung setzt", plan: { at: .11 } },
  231 |     { id: uuid(2), text: "Mitte: Der Bruder lebt", plan: { at: .5 } }] } };
  232 |   await start(page, placed, "MODELLE");
  233 |   await forge(page, "timeline");
  234 |   await page.getByLabel("Erzählmodell", { exact: true }).selectOption("save-cat");
  235 |   await page.getByLabel("Modell-Zeitbasis", { exact: true }).selectOption("plan");
  236 |   await expect(page.locator(".narrative-basis")).toContainText("Planungszielzeit: 60 Min. 00 Sek.");
  237 |   await expect(page.locator(".narrative-basis")).toContainText("keine nachgewiesenen Grenzen");
  238 |   await expect(page.locator(".narrative-marker[data-landmark='catalyst']")).toBeVisible();
  239 |   // Selecting a model anchor explains its function.
  240 |   await page.locator(".narrative-marker[data-landmark='catalyst']").click();
  241 |   await expect(page.locator(".narrative-detail")).toContainText("Catalyst:");
  242 |   // No automatic assignment from a time position.
  243 |   await point(page, uuid(1)).click();
  244 |   await expect(page.getByLabel("Modellfunktion")).toHaveValue("");
  245 |   await page.getByLabel("Modellfunktion").selectOption("catalyst");
  246 |   await expect(page.locator(".plan-detail-model")).toContainText("Eine Zeitposition allein bestätigt diese Funktion nicht.");
  247 |   await page.getByLabel("Erzählmodell", { exact: true }).selectOption("hero");
  248 |   await point(page, uuid(1)).click();
  249 |   await expect(page.getByLabel("Modellfunktion")).toHaveValue("__other");
  250 |   await expect(point(page, uuid(1))).toHaveAttribute("title", /bei ca\. 6:36 Min\./);
  251 |   await expect(point(page, uuid(2))).toBeVisible();
  252 |   await page.getByLabel("Erzählmodell", { exact: true }).selectOption("save-cat");
  253 |   await point(page, uuid(1)).click();
  254 |   await expect(page.getByLabel("Modellfunktion")).toHaveValue("catalyst");
  255 |   await shot(page, "04-modell");
  256 | });
  257 | 
  258 | test("fifty longer thoughts with crowded points stay reachable, list and time order stay independent, no inner scroll boxes", async ({ page }) => {
  259 |   const words = "Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus.";
  260 |   const many = Array.from({ length: 50 }, (_, i) => ({ id: uuid(i + 1), text: `Gedanke ${i + 1}: ${words}${i % 7 === 0 ? "\nZweite Zeile mit Musik und Atmo." : ""}`,
  261 |     ...(i % 3 === 0 ? { plan: { at: i < 18 ? .3 + i * .001 : 1 - i / 60 } } : {}) }));
  262 |   await start(page, { ...studio, project: { ...studio.project, forgePlan: { targetSeconds: 2700 }, ideas: many } }, "FUENFZIG");
  263 |   await forge(page, "timeline");
  264 |   const placedIds = many.filter(item => item.plan).map(item => item.id);
  265 |   // Every placed thought is either a visible point or listed behind "+n".
  266 |   const visible = await page.locator(".plan-point").evaluateAll(items => items.map(item => item.getAttribute("data-idea-id")));
  267 |   const more = await page.locator(".plan-more").evaluateAll(items => items.reduce((sum, item) => sum + Number(item.textContent!.slice(1)), 0));
  268 |   expect(visible.length + more).toBe(placedIds.length);
  269 |   if (more) {
  270 |     await page.locator(".plan-more").first().click();
  271 |     await expect(page.locator(".plan-detail li").first()).toBeVisible();
> 272 |     await page.locator(".plan-detail li button").first().click();
      |                                                          ^ Error: locator.click: Test timeout of 30000ms exceeded.
  273 |     await expect(page.locator(".plan-detail h2")).toHaveText("Planungspunkt");
  274 |   }
  275 |   await noOverflow(page);
  276 |   // The list keeps its own order; time order differs.
  277 |   await page.locator(".forge-plan-ideas-head select").first().selectOption("all");
  278 |   const listOrder = await page.locator(".forge-plan-ideas .idea").evaluateAll(items => items.map(item => item.getAttribute("data-idea-id")));
  279 |   expect(listOrder).toEqual(many.map(item => item.id));
  280 |   expect(await page.locator(".forge .timeline-chart-scroll").evaluate(element => getComputedStyle(element).overflow)).toBe("visible");
  281 |   await shot(page, "05-fuenfzig");
  282 |   await page.setViewportSize({ width: 1100, height: 900 });
  283 |   await page.waitForTimeout(300);
  284 |   await noOverflow(page);
  285 |   await shot(page, "06-schmal");
  286 | });
  287 | 
  288 | test("same thought everywhere: hide the graphic and keep writing, add a thought beside the script, show it in the planning view", async ({ page }) => {
  289 |   const placed = { ...studio, project: { ...studio.project, forgePlan: { targetSeconds: 2700 }, ideas: [
  290 |     { id: uuid(1), text: "Funk in der Sturmnacht", plan: { at: .2 } }, { id: uuid(2), text: "Nicht platziert" }] } };
  291 |   await start(page, placed, "UEBERALL");
  292 |   await forge(page, "ideas");
  293 |   const compact = page.locator(".forge-compact-toggle");
  294 |   if (await compact.getAttribute("aria-pressed") !== "true") await compact.click();
  295 |   await expect(page.locator(".forge-compact .plan-point")).toHaveCount(1);
  296 |   // Hiding the graphic keeps the caret and the text in the list.
  297 |   await caretEnd(page, uuid(1)); await page.keyboard.type(" mit Echo");
  298 |   await compact.click();
  299 |   await expect(page.locator(".forge-compact")).toBeEmpty();
  300 |   await expect(doc(page)).toBeFocused();
  301 |   await page.keyboard.type(" und Rauschen");
  302 |   await expect(entry(page, uuid(1)).locator(".idea-text")).toHaveText("Funk in der Sturmnacht mit Echo und Rauschen");
  303 |   // Beside the script: the same entry with a quiet position hint.
  304 |   await page.locator("#workshop-section-0").click();
  305 |   await page.locator("#side-tab-plan").click();
  306 |   await expect(entry(page, uuid(1))).toHaveAttribute("data-meta", "geplant bei ca. 9:00 Min.");
  307 |   await caretEnd(page, uuid(2)); await page.keyboard.press("Enter"); await page.keyboard.type("Neu neben dem Skript");
  308 |   await caretEnd(page, uuid(1));
  309 |   await page.locator("#plan-panel").getByRole("button", { name: "In Planung zeigen" }).click();
  310 |   await expect(page.locator("#forge-view-timeline")).toHaveAttribute("aria-pressed", "true");
  311 |   await expect(point(page, uuid(1))).toHaveAttribute("aria-pressed", "true");
  312 |   await expect(page.locator(".plan-detail-text")).toHaveText("Funk in der Sturmnacht mit Echo und Rauschen");
  313 |   await expect(point(page, uuid(1)).locator(".plan-point-label")).toHaveText("Funk in der Sturmnacht mit Echo und Rauschen".slice(0, 39) + "…");
  314 |   await expect(page.locator(".forge-plan-ideas .idea-text").filter({ hasText: "Neu neben dem Skript" })).toBeVisible();
  315 |   await shot(page, "07-ueberall");
  316 |   // The large view's filter never hides thoughts beside the script.
  317 |   await page.locator("#workshop-section-0").click();
  318 |   await expect(page.locator("#plan-panel .ideas")).not.toHaveAttribute("data-placed-filter", /.+/);
  319 |   for (const id of [uuid(1), uuid(2)]) await expect(entry(page, id)).toBeVisible();
  320 | });
  321 | 
  322 | test("existing scenes and a target below the material: everything stays visible, the target remains a mark", async ({ page }) => {
  323 |   await start(page, { ...studio, project: { ...studio.project, forgePlan: { targetSeconds: 6 }, ideas: [{ id: uuid(1), text: "Sehr früh", plan: { at: .5 } }] } }, "UEBERZIEHEN");
  324 |   await forge(page, "timeline");
  325 |   await expect(page.locator(".forge .timeline-bar")).not.toHaveCount(0);
  326 |   const end = Number(await page.locator(".forge .timeline-plot").getAttribute("data-axis-end"));
  327 |   expect(end).toBeGreaterThan(6);
  328 |   await expect(page.locator(".timeline-boundary[data-kind='plan-target']")).toHaveCount(1);
  329 |   await expect(page.locator(".forge .timeline-ends")).toContainText("Planungsziel 0:06 · Geschätztes Szenenende");
  330 |   await expect(page.locator(".forge .timeline-table tbody tr")).not.toHaveCount(0);
  331 |   await noOverflow(page);
  332 |   await shot(page, "08-ueberzogen");
  333 | });
  334 | 
  335 | test("cut, paste, split and delete keep placements consistent; restart, reopening and outputs keep planning out of the script", async ({ page, nativeApp }, info) => {
  336 |   const placed = { ...studio, project: { ...studio.project, forgePlan: { targetSeconds: 2700 }, ideas: [
  337 |     { id: uuid(1), text: "PLANUNGSIDEE Erster Funk", plan: { at: .1 } }, { id: uuid(2), text: "PLANUNGSIDEE Zweiter Teil", plan: { at: .6 } }, { id: uuid(3), text: "Dritter" }] } };
  338 |   await start(page, placed, "KONSISTENZ");
  339 |   await forge(page, "ideas");
  340 |   // Split a placed thought: the new remainder is a new, unplaced thought.
  341 |   await entry(page, uuid(2)).locator(".idea-text").click();
  342 |   await entry(page, uuid(2)).locator(".idea-text").evaluate(element => {
  343 |     const text = element.firstChild!; const range = document.createRange(); range.setStart(text, "PLANUNGSIDEE Zweiter".length); range.collapse(true);
  344 |     getSelection()!.removeAllRanges(); getSelection()!.addRange(range);
  345 |   });
  346 |   await page.keyboard.press("Enter");
  347 |   const after = await page.locator(".ideas .idea").evaluateAll(items => items.map(item => [item.getAttribute("data-idea-id"), item.hasAttribute("data-placed")]));
  348 |   expect(after).toHaveLength(4);
  349 |   expect(after[1]).toEqual([uuid(2), true]);
  350 |   expect(after[2][1]).toBe(false);
  351 |   // Deleting a whole thought removes its point as well (no orphaned reference).
  352 |   await page.keyboard.press("ControlOrMeta+z");
  353 |   await caretEnd(page, uuid(1));
  354 |   await entry(page, uuid(1)).locator(".idea-text").evaluate(element => {
  355 |     const range = document.createRange(); range.selectNodeContents(element); getSelection()!.removeAllRanges(); getSelection()!.addRange(range);
  356 |   });
  357 |   await page.waitForTimeout(100);
  358 |   await page.keyboard.press("Delete");
  359 |   await expect(entry(page, uuid(1)).locator(".idea-text")).toHaveText("");
  360 |   await page.keyboard.press("Delete");
  361 |   await expect(entry(page, uuid(1))).toHaveCount(0);
  362 |   await expect(entry(page, uuid(2)).locator(".idea-text")).toHaveText("PLANUNGSIDEE Zweiter Teil");
  363 |   await forge(page, "timeline");
  364 |   await expect(point(page, uuid(1))).toHaveCount(0);
  365 |   await expect(point(page, uuid(2))).toHaveCount(1);
  366 |   let file = await saved(page, nativeApp, info, "konsistenz");
  367 |   expect(file.project.ideas.some((idea: { id: string }) => idea.id === uuid(1))).toBe(false);
  368 |   expect(file.project.ideas.find((idea: { id: string }) => idea.id === uuid(2)).plan).toEqual({ at: .6 });
  369 |   // A regular restart restores list, target and point.
  370 |   await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  371 |   await forge(page, "timeline");
  372 |   await expect(target(page)).toHaveValue("45");
```