# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: pagination05.spec.ts >> Alle ersten Takes nach Seitenumbruch behalten linke und rechte Nummer; links allein, Neupagination und Verschieben
- Location: tests/pagination05.spec.ts:71:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: keyboard.press: Protocol error (Input.dispatchKeyEvent): Page closed
```

# Page snapshot

Auszug unveränderter relevanter Snapshot-Zeilen (Rest gekürzt):

```text
                - option "Links" [selected]
        - button "Speichern · Strg+S" [ref=e36] [cursor=pointer]
        - button "Google-Drive-Synchronisationsstatus" [ref=e2155] [cursor=pointer]: ○ Noch nicht gespeichert
        - generic "Synthetische-Seiten · Speicherziel noch nicht gewählt" [ref=e2156]
```
