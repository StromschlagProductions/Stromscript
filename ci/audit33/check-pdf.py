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
    assert ('Bold' in fonts['Erster Dialog.']) == (mode=='A'), fonts
    assert ('Bold' in fonts['Zweiter Dialog.']) == (mode=='B'), fonts
print(json.dumps({'actualPDF':True,'mode':mode,'pages':len(pdf),'fonts':fonts}))
