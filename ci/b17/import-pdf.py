"""Independent actual PDF check for synthetic import colors and cast provenance."""
import sys,json,fitz
pdf=fitz.open(sys.argv[1]);text='\n'.join(page.get_text() for page in pdf)
assert text.count('BESETZUNG:')==1,text
assert 'Cast: Mira und andere Figuren' in text,text
matched=[]
cast_text=[]
for page in pdf:
 for span in page.get_texttrace():
  value=''.join(chr(c[0]) for c in span['chars'])
  if len(span['color'])==3 and max(abs(a-b) for a,b in zip(span['color'],(0,0,204/255)))<1/255:
   cast_text.append(value)
  if 'FARBSIGNAL' in value:
   assert abs(span['size']-12)<.001,span
   assert max(abs(a-b) for a,b in zip(span['color'],(176/255,16/255,32/255)))<1/255,span
   matched.append(value)
assert matched,'Missing actual SFX text'
assert ''.join(cast_text).count('MIRA')==1,cast_text
print(json.dumps({'actualPDF':True,'coloredSpans':len(matched),'derivedCastRows':1,'authorCastLineRetained':True}))
