"""Reproducible, entirely synthetic production fixture. No private source data."""
from pathlib import Path
import json,uuid
root=Path(__file__).resolve().parents[1]
def uid(key):return str(uuid.uuid5(uuid.NAMESPACE_URL,'https://stromscript.invalid/synthetic/042/'+key))
roles={uid(f'role/{i}'):{'name':f'ROLLE {i+1:02}', 'description':f'Synthetische Testrolle {i+1:02}.', 'age':'30–50','voice':'Ruhig und klar',**({'color':'#ff0000'} if i==0 else {})} for i in range(30)}
ids=list(roles);people={};apps=[];final={};speakers={};coord={}
for i in range(12):
 pid=uid(f'person/{i//2}');people[pid]={'alias':f'StudioAlias{i//2+1:02}','realName':f'SYNTHETISCHE PERSON {i//2+1:02}','samples':'https://example.invalid/synthetic-sample'};final[ids[i]]=pid;speakers[ids[i]]=people[pid]['alias'];coord[ids[i]]={'contacted':True,'confirmed':i%3!=0,'sent':i%4!=0,'submitted':i%5==0,'deadline':'2027-01-15','notes':'SYNTHETISCHE PRODUKTIONSNOTIZ','retakes':'Ein synthetischer Nachtrag.' if i%4==0 else ''}
for i in range(12,20):
 for n in range(3):
  pid=uid(f'applicant/{i}/{n}');people[pid]={'alias':f'Bewerber{i+1:02}_{n+1}','realName':'SYNTHETISCHER NAME','samples':'https://example.invalid/audition'};apps.append({'id':uid(f'application/{i}/{n}'),'role':ids[i],'person':pid,'notes':'SYNTHETISCHE PRIVATE CASTINGNOTIZ','favorite':n==0})
  if i%2==0 and n==0:final[ids[i]]=pid;speakers[ids[i]]=people[pid]['alias'];coord[ids[i]]={'contacted':True,'confirmed':True}
blocks=[]
def add(k,key,t,**extra):blocks.append({'id':uid(key),'kind':k,'runs':[[t,False,False]],**extra})
take=0
for scene in range(25):
 add(0,f'scene/{scene}',f'INT. TESTSTUDIO {scene+1:02} – NACHT',testMeta={'cue':f'SYN-SCENE-{scene+1:02}','reference':'synthetic'})
 add(5,f'atmo/{scene}','Leiser Wind im synthetischen Teststudio.')
 for n in range(32):
  index=(scene*7+n)%30;take+=1
  add(2,f'take/{take}',roles[ids[index]]['name'],role=ids[index],takeMeta={'recordingKey':f'SYN-TAKE-{take:04}'})
  if n%4==0:add(4,f'direction/{take}','ruhig und deutlich')
  add(3,f'dialogue/{take}',f'Dies ist der synthetische Dialog {take:04}. Grüße aus dem Teststudio, wir prüfen ÄÖÜ und äöüß ohne private Inhalte.')
  if n%8==7:add(6,f'sfx/{take}','Ein kurzer synthetischer Signalton.')
 if scene%3==0:add(7,f'music/{scene}','Ein leiser synthetischer Akkord.')
project={'id':uid('project'),'roles':roles,'roleOrder':ids,'people':people,'applications':apps,'final':final,'coordination':coord,'credits':[{'id':uid('credit'),'task':'Abspann','person':'StudioAlias01','personId':uid('person/0'),'state':{'contacted':True,'notes':'SYNTHETISCHE CREDITNOTIZ'}}], 'cover':{'enabled':False,'items':[{'id':uid('cover'),'type':'text','x':30,'y':60,'width':150,'height':30,'text':'SYNTHETISCHES TESTHÖRSPIEL','size':24,'font':'Courier Prime','align':'center'}]},'layout':{'colors':{'2':'#ff0000'}}}
d={'format':'stromscript','version':2,'project':project,'speakers':speakers,'sourceImport':{'format':'synthetic','xml':'<synthetic>042</synthetic>','warnings':[]},'extension':{'synthetic':True},'blocks':blocks}
(root/'shared/fixtures/studio-042.json').write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n')
print(f'Synthetic fixture: 25 scenes, {len(roles)} roles, {take} takes, {len(blocks)} paragraphs.')
