"""Independent actual PDF check for synthetic import colors and cast provenance."""
import sys,json,fitz
pdf=fitz.open(sys.argv[1]);text='\n'.join(page.get_text() for page in pdf)
assert text.count('BESETZUNG:')==1,text
assert 'Cast: Mira und andere Figuren' in text,text
matched=[]
for page in pdf:
 for span in page.get_texttrace():
  value=''.join(chr(c[0]) for c in span['chars'])
  if 'FARBSIGNAL' in value:
   assert abs(span['size']-12)<.001,span
   assert max(abs(a-b) for a,b in zip(span['color'],(176/255,16/255,32/255)))<1/255,span
   matched.append(value)
assert matched,'Missing actual SFX text'
print(json.dumps({'actualPDF':True,'coloredSpans':len(matched),'derivedCastRows':1,'authorCastLineRetained':True}))
