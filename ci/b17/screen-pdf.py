"""Independent actual-PDF check; synthetic input only, no production logs.
MuPDF reads embedded font/text/vector geometry. No PDF-generator placements.
Raster pairs use physical 120/144 dpi without resize/blur; different native GDI
and PDF raster engines are shown rather than asserted pixel-identical.
"""
import json,sys,os
import fitz
screen_path,pdf_path,out=sys.argv[1:]
screen=json.load(open(screen_path,encoding='utf-8'));pdf=fitz.open(pdf_path)
errors=[];checked=0;max_x=max_y=0
font_info=[]
for page in pdf:
 for font in page.get_fonts(full=True):
  xref,ext,kind,name,*_=font
  font_info.append({'page':page.number,'name':name,'kind':kind,'embeddedBytes':len(pdf.extract_font(xref)[3]) if xref else 0})
  if not xref or not pdf.extract_font(xref)[3]:errors.append('Font not embedded: '+name)
for run in screen['runs']:
 text=run['text'].rstrip()
 if not text:continue
 page_no=run['page']
 if page_no>=len(pdf):errors.append('Missing PDF page '+str(page_no));continue
 page=pdf[page_no];chars=[]
 for span in page.get_texttrace():
  for code,glyph,origin,bbox in span['chars']:
   if abs(origin[1]-run['y'])<=.4:chars.append({'char':chr(code),'x':origin[0],'y':origin[1],'span':span})
 chars.sort(key=lambda c:c['x']);joined=''.join(c['char'] for c in chars)
 starts=[i for i in range(len(joined)) if joined.startswith(text,i)]
 match=min(starts,key=lambda i:abs(chars[i]['x']-run['x'])) if starts else None
 if match is None or abs(chars[match]['x']-run['x'])>.4:
  errors.append({'missingOrShifted':text,'page':page_no,'x':run['x'],'y':run['y'],'nearby':joined});continue
 matched=chars[match:match+len(text)];first=matched[0];span=first['span'];dx=abs(first['x']-run['x']);dy=abs(first['y']-run['y']);max_x=max(max_x,dx);max_y=max(max_y,dy)
 expected=tuple(int(run['color'][i:i+2],16)/255 for i in (1,3,5))
 expected_family=''.join(c for c in run['family'].lower() if c.isalnum())
 # Read the actual embedded PDF spans for every character, including a later
 # span in the same visible run. Similar start points cannot prove its font.
 for part in {id(c['span']):c['span'] for c in matched}.values():
  if abs(part['size']-run['points'])>.001:errors.append({'size':text,'screen':run['points'],'pdf':part['size']})
  name=part['font'].lower();bold='bold' in name;italic='italic' in name
  if bold!=run['bold'] or italic!=run['italic']:errors.append({'style':text,'screen':[run['bold'],run['italic']],'pdf':name})
  actual_family=''.join(c for c in name if c.isalnum())
  if expected_family in ('courierprime','arial','timesnewroman') and expected_family not in actual_family:errors.append({'family':text,'screen':run['family'],'pdf':part['font']})
  color=(part['color'][0],)*3 if len(part['color'])==1 else part['color']
  if max(abs(a-b) for a,b in zip(expected,color))>1/255:errors.append({'color':text,'screen':expected,'pdf':color})
 if run['underline']:
  found=False
  for path in page.get_drawings():
   for item in path['items']:
    if item[0]=='l' and abs(item[1].y-(first['y']+1))<.2 and abs(item[1].x-first['x'])<.4:
     found=True
     if max(abs(a-b) for a,b in zip(expected,path['color']))>1/255:errors.append({'underlineColor':text,'screen':expected,'pdf':path['color']})
  if not found:errors.append({'underlineMissing':text,'page':page_no})
 checked+=1
report={'checkedRuns':checked,'screenPages':screen['pages'],'pdfPages':len(pdf),'maxStartXPt':max_x,'maxBaselinePt':max_y,'geometryTolerancePt':.4,'fontResources':font_info,'errors':errors}
if screen['pages']!=len(pdf):errors.append('Page count differs')
os.makedirs(out,exist_ok=True)
for dpi in (120,144):pdf[0].get_pixmap(dpi=dpi,alpha=False).save(os.path.join(out,f'pdf-first-page-{dpi}dpi.png'))
json.dump(report,open(os.path.join(out,'screen-pdf.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=2)
print(json.dumps({**{k:v for k,v in report.items() if k not in ('fontResources','errors')},'errorCount':len(errors),'errors':errors[:20]},ensure_ascii=False))
sys.exit(1 if errors or checked<20 else 0)
