"""Independent checks of actual generated, searchable synthetic PDFs."""
import json, sys, fitz
pdf=fitz.open(sys.argv[1]); mode=sys.argv[2]
text=' '.join(' '.join(p.get_text() for p in pdf).split())
fonts={}
if mode=='scenes':
    assert 'INT. PRÜFRAUM' in text, text
    assert 'GROSS, GROSS' in text, text
else:
    for page in pdf:
        for block in page.get_text('dict')['blocks']:
            for line in block.get('lines',[]):
                for span in line['spans']:
                    for phrase in ['Erster Dialog.', 'Zweiter Dialog.']:
                        if phrase in span['text']:
                            fonts[phrase]=span['font']
                            assert abs(span['size']-12)<0.001, span
    assert set(fonts)=={'Erster Dialog.','Zweiter Dialog.'}, (text,fonts)
    # B27 (19.12.2026): Hervorhebung als gelber Textmarker hinter dem Take,
    # die Schrift bleibt unverändert (kein Fett mehr).
    assert 'Bold' not in fonts['Erster Dialog.'] and 'Bold' not in fonts['Zweiter Dialog.'], fonts
    marker=(1.0,0xF3/255,0xA6/255)
    def marked(phrase):
        for page in pdf:
            fills=[d['rect'] for d in page.get_drawings() if d.get('fill') and all(abs(a-b)<0.01 for a,b in zip(d['fill'],marker))]
            for r in page.search_for(phrase):
                cy=(r.y0+r.y1)/2
                if any(m.x0<=r.x0 and r.x1<=m.x1 and m.y0<=cy<=m.y1 for m in fills): return True
        return False
    assert marked('Erster Dialog.') == (mode=='A'), mode
    assert marked('Zweiter Dialog.') == (mode=='B'), mode
print(json.dumps({'actualPDF':True,'mode':mode,'pages':len(pdf),'fonts':fonts}))
