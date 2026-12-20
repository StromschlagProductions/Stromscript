"""I26: unabhängige Prüfung eines echten PDFs (synthetische Daten).

Aufruf: check-excerpt.py PDF EXPECT.json [SHOTS_DIR]

EXPECT.json:
  label    Vermerk, der auf jeder Seite stehen muss (oder null: auf keiner Seite "Auszug")
  present  Textstellen, die vorkommen müssen
  absent   Textstellen, die nicht vorkommen dürfen
  numbers  [Text, Take-Nummer]: die Take-Nummer steht auf derselben Zeile wie der Rollenname vor dem Text
  pages    erwartete Seitenzahl (optional)
"""
import json, sys, fitz

pdf = fitz.open(sys.argv[1])
expect = json.load(open(sys.argv[2], encoding='utf-8'))
shots = sys.argv[3] if len(sys.argv) > 3 else ''
text = [page.get_text() for page in pdf]
whole = '\n'.join(text)
report = {'pages': len(pdf)}
if expect.get('label'):
    for n, page in enumerate(text):
        assert expect['label'] in page, f'Seite {n + 1} ohne Vermerk {expect["label"]!r}'
    # Der Vermerk steht oben auf der Seite, über dem Satzspiegel.
    for page in pdf:
        hits = page.search_for(expect['label'])
        assert hits and hits[0].y1 < 60, hits
else:
    assert 'Auszug' not in whole, 'Komplettes Skript darf keinen Auszugsvermerk tragen.'
for phrase in expect.get('present', []):
    assert phrase in whole, f'fehlt: {phrase}'
for phrase in expect.get('absent', []):
    assert phrase not in whole, f'darf nicht vorkommen: {phrase}'
for phrase, number in expect.get('numbers', []):
    found = False
    for page in pdf:
        for r in page.search_for(phrase):
            words = page.get_text('words')
            # Rollenzeile unmittelbar über dem Dialog: Take-Nummer links außen.
            above = [w for w in words if r.y0 - 40 < w[1] < r.y0 - 2 and w[0] < 90]
            if any(w[4] == str(number) for w in above):
                found = True
    assert found, f'Take-Nummer {number} vor {phrase!r} nicht gefunden'
if 'pages' in expect:
    assert len(pdf) == expect['pages'], (len(pdf), expect['pages'])
if shots:
    import os
    os.makedirs(shots, exist_ok=True)
    stem = os.path.splitext(os.path.basename(sys.argv[1]))[0]
    for n, page in enumerate(pdf):
        if n < 2:
            page.get_pixmap(dpi=60).save(os.path.join(shots, f'{stem}-{n + 1}.png'))
print(json.dumps(report))
