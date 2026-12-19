# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: save-pending-input.spec.ts >> continued input during a manual shared save stays exact while local acknowledgement is delayed
- Location: tests/save-pending-input.spec.ts:4:1

# Error details

```
Test timeout of 120000ms exceeded.
```

```
Error: locator.check: Test timeout of 120000ms exceeded.
Call log:
  - waiting for getByRole('dialog', { name: 'Speichern unter', exact: true }).getByLabel('Geräteabgleich', { exact: true })

```

# Page snapshot

Auszug unveränderter relevanter Snapshot-Zeilen (Rest gekürzt):

```text
        - button "Speichern · Strg+S" [ref=e22] [cursor=pointer]
        - tab "SYNTHETIC-SAVE-RACE •" [selected] [ref=e90] [cursor=pointer]
        - button "Google-Drive-Synchronisationsstatus" [ref=e2267] [cursor=pointer]: ○ Noch nicht gespeichert
        - generic "SYNTHETIC-SAVE-RACE · Speicherziel noch nicht gewählt" [ref=e2268]
```
