"""B27: unabhängige Prüfung echter Sprecher-/Rollen-PDFs (synthetische Daten).

Aufruf: check-marker.py PLAIN.pdf MARKED.pdf EXPECT.json [SHOTS_DIR]

EXPECT.json:
  marked     Textstellen, die gelb hinterlegt sein müssen
  unmarked   Textstellen, die nicht hinterlegt sein dürfen
  regular    Textstellen, deren Schrift nicht fett sein darf
  spanning   [vorher, nachher] – derselbe Take auf zwei aufeinanderfolgenden Seiten
Ohne PLAIN (\"-\") wird nur das markierte PDF geprüft.
"""
import json, sys, fitz

MARKER = (0xFF / 255, 0xF7 / 255, 0x00 / 255)


def yellow(page):
    out = []
    for d in page.get_drawings():
        fill = d.get('fill')
        if fill and all(abs(a - b) < 0.01 for a, b in zip(fill, MARKER)):
            out.append(d['rect'])
    return out


def spans(pdf):
    rows = []
    for n, page in enumerate(pdf):
        for block in page.get_text('dict')['blocks']:
            for line in block.get('lines', []):
                for s in line['spans']:
                    if s['text'].strip():
                        rows.append((n, s['text'], s['font'].split('+')[-1], round(s['size'], 2), tuple(round(v, 1) for v in s['bbox'])))
    return rows


def hits(pdf, phrase):
    found = []
    for n, page in enumerate(pdf):
        for r in page.search_for(phrase):
            found.append((n, r))
    return found


def inside(rect, marks):
    cx, cy = (rect.x0 + rect.x1) / 2, (rect.y0 + rect.y1) / 2
    return any(m.x0 <= rect.x0 + 0.5 and rect.x1 - 0.5 <= m.x1 and m.y0 <= cy <= m.y1 for m in marks)


plain_path, marked_path, expect_path = sys.argv[1:4]
shots = sys.argv[4] if len(sys.argv) > 4 else ''
expect = json.load(open(expect_path, encoding='utf-8'))
marked = fitz.open(marked_path)
report = {'pages': len(marked), 'markedPages': [], 'checked': 0}

if plain_path != '-':
    plain = fitz.open(plain_path)
    assert not any(yellow(p) for p in plain), 'Das normale PDF darf keine Markierung enthalten.'
    # Gleicher Umbruch, gleiche Seitenzahl, gleiche Schriften und Positionen.
    assert len(plain) == len(marked), (len(plain), len(marked))
    a, b = spans(plain), spans(marked)
    assert a == b, next(((x, y) for x, y in zip(a, b) if x != y), (len(a), len(b)))
    report['identicalTextLayout'] = True

marks = [yellow(p) for p in marked]
report['markedPages'] = [n + 1 for n, m in enumerate(marks) if m]
assert report['markedPages'], 'Keine Markierung gefunden.'
for phrase in expect.get('marked', []):
    found = hits(marked, phrase)
    assert found, f'nicht gefunden: {phrase}'
    for n, r in found:
        assert inside(r, marks[n]), f'nicht markiert: {phrase} (Seite {n + 1})'
    report['checked'] += 1
for phrase in expect.get('unmarked', []):
    found = hits(marked, phrase)
    assert found, f'nicht gefunden: {phrase}'
    for n, r in found:
        assert not inside(r, marks[n]), f'fälschlich markiert: {phrase} (Seite {n + 1})'
    report['checked'] += 1
fonts = {}
for row in spans(marked):
    for phrase in expect.get('regular', []):
        if phrase in row[1]:
            fonts[phrase] = row[2]
            assert 'Bold' not in row[2], f'fett statt Textmarker: {phrase} {row[2]}'
            assert abs(row[3] - 12) < 0.01, row
assert set(fonts) == set(expect.get('regular', [])), fonts
if expect.get('spanning'):
    before, after = (hits(marked, p) for p in expect['spanning'])
    assert before and after, expect['spanning']
    assert after[0][0] == before[0][0] + 1, ('nicht auf Folgeseite', before[0][0], after[0][0])
    assert inside(before[0][1], marks[before[0][0]]) and inside(after[0][1], marks[after[0][0]])
    report['spanningPages'] = [before[0][0] + 1, after[0][0] + 1]
# Druckhelligkeit: helles Gelb, schwarzer Text bleibt kontrastreich.
lum = 0.2126 * MARKER[0] + 0.7152 * MARKER[1] + 0.0722 * MARKER[2]
assert lum > 0.9, lum
report['markerLuminance'] = round(lum, 3)
if shots:
    import os
    os.makedirs(shots, exist_ok=True)
    stem = os.path.splitext(os.path.basename(marked_path))[0]
    for n in report['markedPages'][:3]:
        marked[n - 1].get_pixmap(dpi=90).save(os.path.join(shots, f'{stem}-s{n}.png'))
print(json.dumps(report, ensure_ascii=False))
