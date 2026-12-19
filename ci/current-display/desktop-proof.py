"""Real Windows portable start via keyboard/window capture; no CDP or script injection."""
import argparse, ctypes, hashlib, json, os, pathlib, subprocess, time, unicodedata, uuid
import pyautogui as ui
import win32api, win32con, win32clipboard, win32gui, win32process
from PIL import ImageGrab
import asyncio
from winrt.windows.storage import StorageFile, FileAccessMode
from winrt.windows.graphics.imaging import BitmapDecoder, BitmapPixelFormat, BitmapAlphaMode
from winrt.windows.media.ocr import OcrEngine

p=argparse.ArgumentParser();p.add_argument('--exe',required=True);p.add_argument('--out',required=True);p.add_argument('--fixture',required=True);p.add_argument('--expect',choices=['visible'],default='visible');a=p.parse_args()
out=pathlib.Path(a.out).resolve();out.mkdir(parents=True,exist_ok=True)
mode=win32api.EnumDisplaySettings(None,win32con.ENUM_CURRENT_SETTINGS)
mode.PelsWidth=1920;mode.PelsHeight=1080;mode.Fields=win32con.DM_PELSWIDTH|win32con.DM_PELSHEIGHT
if win32api.ChangeDisplaySettings(mode,0)!=0: raise RuntimeError('Cannot configure real Windows desktop')
ctypes.windll.user32.SetProcessDPIAware()
env={k:v for k,v in os.environ.items() if k.upper() not in ['WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS','QT_PLUGIN_PATH','QT_QPA_PLATFORM_PLUGIN_PATH','QML2_IMPORT_PATH','QT_QPA_PLATFORM','STROMSCRIPT_TEST_DIALOGS','PATH']}
system_root=next(v for k,v in env.items() if k.upper()=='SYSTEMROOT')
env['PATH']=system_root+'\\System32;'+system_root;env['WEBVIEW2_USER_DATA_FOLDER']=str(out/'profile')
original_file_hash=hashlib.sha256(pathlib.Path(a.fixture).read_bytes()).hexdigest()
original_document=json.loads(pathlib.Path(a.fixture).read_text(encoding='utf-8-sig'))
started=time.monotonic();proc=subprocess.Popen([str(pathlib.Path(a.exe).resolve())],cwd=out,env=env)
report={'exe':str(pathlib.Path(a.exe).resolve()),'debugging':False,'developerTools':False,'scriptInjection':False,'testDialogs':False,'profile':'fresh','externalWorkingDirectory':True,'expect':a.expect}

def find():
 result=[]
 def visit(h,_):
  if win32gui.IsWindowVisible(h) and win32process.GetWindowThreadProcessId(h)[1]==proc.pid: result.append(h)
 win32gui.EnumWindows(visit,None)
 return result[0] if result else None

def native_dialog():
 result=[]
 def visit(h,_):
  if win32gui.IsWindowVisible(h) and win32gui.GetClassName(h)=='#32770' and win32process.GetWindowThreadProcessId(h)[1]==proc.pid:result.append(h)
 win32gui.EnumWindows(visit,None)
 return result[0] if result else None

def wait_for_native_dialog():
 deadline=time.monotonic()+25
 while time.monotonic()<deadline:
  dialog=native_dialog()
  if dialog:return dialog
  time.sleep(.15)
 raise RuntimeError('Actual native file dialog did not open; no document proof possible')

def shot(name):
 image=ImageGrab.grab(all_screens=False);image.save(out/(name+'.png'))
 # Central interior paper, excluding surrounding UI/navigation and page number margin.
 region=image.crop((630,280,1300,850)).convert('RGB')
 colors=list(region.getdata());white=sum(min(c)>245 for c in colors);black=sum(max(c)<130 for c in colors);colored=sum(max(c)-min(c)>75 and min(c)<150 for c in colors)
 result={'file':name+'.png','width':image.width,'height':image.height,'whitePaperPixels':white,'darkInkPixels':black,'coloredInkPixels':colored,'elapsedMs':round((time.monotonic()-started)*1000)}
 print('PORTABLE_FRAME '+json.dumps(result),flush=True);return result

def paste(text):
 win32clipboard.OpenClipboard();win32clipboard.EmptyClipboard();win32clipboard.SetClipboardText(text,win32con.CF_UNICODETEXT);win32clipboard.CloseClipboard();ui.hotkey('ctrl','v')

async def recognize(name='02-loaded.png'):
 file=await StorageFile.get_file_from_path_async(str(out/name));stream=await file.open_async(FileAccessMode.READ)
 decoder=await BitmapDecoder.create_async(stream);bitmap=await decoder.get_software_bitmap_async(BitmapPixelFormat.BGRA8,BitmapAlphaMode.PREMULTIPLIED)
 result=await OcrEngine.try_create_from_user_profile_languages().recognize_async(bitmap)
 def box(word):
  r=word.bounding_rect;return {'text':word.text,'x':r.x,'y':r.y,'width':r.width,'height':r.height}
 return {'text':result.text,'lines':[{'text':line.text,'words':[box(word) for word in line.words]} for line in result.lines]}

async def read_text(name='02-loaded.png'):
 return (await recognize(name))['text']

def flat(text):
 return ''.join(c for c in unicodedata.normalize('NFKD',text).lower() if c.isalnum())

def click_text(text, max_x=1920, max_y=1080):
 ImageGrab.grab(all_screens=False).save(out/'action-observation.png')
 result=asyncio.run(recognize('action-observation.png'));wanted=flat(text)
 for line in result['lines']:
  for word in line['words']:
   if flat(word['text'])==wanted and word['x']<max_x and word['y']<max_y:
    ui.click(word['x']+word['width']/2,word['y']+word['height']/2);return
  if flat(line['text'])==wanted and line['words']:
   words=line['words'];x=min(w['x'] for w in words);y=min(w['y'] for w in words)
   if x<max_x and y<max_y:
    right=max(w['x']+w['width'] for w in words);bottom=max(w['y']+w['height'] for w in words)
    ui.click((x+right)/2,(y+bottom)/2);return
 raise RuntimeError('Actual visible UI label not found: '+text)

def open_fixture(path,tag):
 ui.click(308,74);time.sleep(1);shot(tag+'-project-picker')
 # The shared picker puts focus in search. Its preceding controls are Google,
 # import, project-file open. Exercise keyboard access instead of a size-
 # dependent coordinate inside a dialog that grows with the recent list.
 for _ in range(3):ui.hotkey('shift','tab')
 ui.press('enter');dialog=wait_for_native_dialog();win32gui.SetForegroundWindow(dialog)
 time.sleep(.3);shot(tag+'-native-dialog');ui.hotkey('alt','n');paste(str(path));ui.press('enter')
 deadline=time.monotonic()+25
 while win32gui.IsWindow(dialog) and win32gui.IsWindowVisible(dialog) and time.monotonic()<deadline:time.sleep(.15)
 if win32gui.IsWindow(dialog) and win32gui.IsWindowVisible(dialog):raise RuntimeError('Native file dialog did not accept the project path')


try:
 deadline=time.monotonic()+60;hwnd=None
 while time.monotonic()<deadline and proc.poll() is None:
  hwnd=find()
  if hwnd:break
  time.sleep(.25)
 if not hwnd:raise RuntimeError('No application window')
 win32gui.SetForegroundWindow(hwnd)
 # Wait for the actual common application UI, not an arbitrary sleep after
 # the native frame exists. A cold WebView2 can still be blank at that point.
 boot_deadline=time.monotonic()+60;report['bootObservations']=[]
 while True:
  ImageGrab.grab(all_screens=False).save(out/'boot-observation.png')
  boot_text=asyncio.run(read_text('boot-observation.png'));boot_words=''.join(boot_text.lower().split())
  ready='storyforge' in boot_words and ('bearbeiten' in boot_words or 'werkzeuge' in boot_words)
  report['bootObservations'].append({'elapsedMs':round((time.monotonic()-started)*1000),'actualUiVisible':ready})
  if ready:break
  if time.monotonic()>boot_deadline:raise RuntimeError('Application UI never became visibly ready within the existing 60-second startup boundary')
  time.sleep(1)
 report['windowTitle']=win32gui.GetWindowText(hwnd)
 if report['windowTitle']!='STROMSCRIPT': raise RuntimeError('Normal portable start must have the ordinary product title, without a test-mode marker')
 report['startupReadyMs']=round((time.monotonic()-started)*1000)
 icon_reference=pathlib.Path(__file__).resolve().parents[2]/'desktop-tauri/src-tauri/icons/stromscript-white.ico'
 if icon_reference.exists():
  import importlib.util
  spec=importlib.util.spec_from_file_location('white_icon',pathlib.Path(__file__).resolve().parents[1]/'branding/windows-icon.py');module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
  report['approvedProductIcon']=module.verify(pathlib.Path(a.exe).resolve(),hwnd,icon_reference,out)
  print('ACTUAL_PRODUCT_ICON '+json.dumps(report['approvedProductIcon']),flush=True)

 win32gui.ShowWindow(hwnd,win32con.SW_MAXIMIZE);time.sleep(2)
 report['startup']=shot('01-start')
 open_fixture(pathlib.Path(a.fixture).resolve(),'01-open')
 load_deadline=time.monotonic()+25
 while True:
  shot('load-observation');visible=asyncio.run(read_text('load-observation.png'))
  if 'synthetischer' in visible.lower():break
  if time.monotonic()>load_deadline:raise RuntimeError('No visible author text after ordinary native open')
  time.sleep(.5)
 report['loaded']=shot('02-loaded')
 texts=[asyncio.run(read_text())];report['screenText']=texts
 report['processes']=json.loads(subprocess.check_output(['powershell','-NoProfile','-Command',"Get-CimInstance Win32_Process | Where-Object { $_.Name -match '^(STROMSCRIPT|stromscript-gdi|msedgewebview2)\\.exe$' } | Select-Object Name,ProcessId,ParentProcessId,CommandLine | ConvertTo-Json -Compress"],text=True,encoding='utf-8-sig'))
 if any('remote-debugging' in str(q.get('CommandLine','')) for q in report['processes']):raise RuntimeError('Debugging enabled in supposed normal portable proof')
 # Real writing, selection/clipboard, Undo and Redo, without DOM automation.
 ui.click(960,450);ui.hotkey('ctrl','end');time.sleep(2)
 ui.write(' SICHTBARER PORTABELTEST',.09);time.sleep(1);report['typed']=shot('03-typed')
 ui.hotkey('ctrl','z');time.sleep(1);report['undo']=shot('04-undo')
 report['visibleAuthorText']=asyncio.run(read_text('03-typed.png'))
 report['visibleUndoText']=asyncio.run(read_text('04-undo.png'))
 if 'SICHTBARER' not in report['visibleAuthorText'] or 'SICHTBARER' in report['visibleUndoText']:raise RuntimeError('Actual ordinary keyboard typing/undo not confirmed in screen pixels')
 ui.hotkey('ctrl','shift','z');time.sleep(1);report['redo']=shot('04b-redo')
 if 'SICHTBARER' not in asyncio.run(read_text('04b-redo.png')):raise RuntimeError('Actual Redo did not restore visible author text')
 ui.hotkey('ctrl','shift','left');ui.hotkey('ctrl','c');time.sleep(.5)
 win32clipboard.OpenClipboard()
 try:copied=win32clipboard.GetClipboardData(win32con.CF_UNICODETEXT)
 finally:win32clipboard.CloseClipboard()
 if 'PORTABELTEST' not in copied:raise RuntimeError('Actual selected author word was not copied to the Windows clipboard')
 report['selectionClipboard']=True;ui.press('right');ui.hotkey('ctrl','s')
 deadline=time.monotonic()+15
 while time.monotonic()<deadline:
  saved=json.loads(pathlib.Path(a.fixture).read_text(encoding='utf-8-sig'))
  if 'SICHTBARER PORTABELTEST' in json.dumps(saved):break
  time.sleep(.2)
 else:raise RuntimeError('Ordinary Save did not acknowledge the actual typed snapshot on disk')
 if [b['id'] for b in saved['blocks']]!=[b['id'] for b in original_document['blocks']]:raise RuntimeError('Save changed original block identities')
 report['ordinaryFileSave']=True
 ui.hotkey('ctrl','home');time.sleep(1)
 if not any('synthetischer' in t.lower() for t in texts):raise RuntimeError('No real script words in initial portable window')
 for zoom,downs in [(125,3),(150,4)]:
  ui.click(1290,74);ui.press('home');ui.press('down',presses=downs,interval=.1);ui.press('enter');time.sleep(2)
  current=shot('zoom-'+str(zoom));report['zoom'+str(zoom)]=current
  if current['whitePaperPixels']<60000 or current['darkInkPixels']+current['coloredInkPixels']<700:raise RuntimeError('No real script ink at zoom '+str(zoom))
 # A second native file is a different project, never a renamed copy identity.
 secondary=json.loads(json.dumps(original_document));secondary['documentId']=str(uuid.uuid4())
 secondary['blocks'][0]['runs']=[['EXT. PORTABELVERGLEICH - NACHT',False,False]]
 secondary_path=out/'PORTABELTEST-B.stromscript';secondary_path.write_text(json.dumps(secondary),encoding='utf-8')
 open_fixture(secondary_path,'05-second');time.sleep(3);report['secondProject']=shot('05-second-project')
 click_text('PORTABELTEST',max_y=150);time.sleep(2);ui.click(960,450);ui.hotkey('ctrl','end');time.sleep(1)
 report['returnedProject']=shot('05b-returned-project')
 if 'SICHTBARER' not in asyncio.run(read_text('05b-returned-project.png')):raise RuntimeError('Tab return lost or displayed another project snapshot')
 if 'SICHTBARER' in secondary_path.read_text(encoding='utf-8-sig'):raise RuntimeError('Late save changed the wrong native project')
 report['projectTabs']=True
 click_text('Story Forge',max_x=240);time.sleep(2);report['storyRoom']=shot('05c-story-room')
 story=flat(asyncio.run(read_text('05c-story-room.png')))
 if not any(word in story for word in ['erzhlmodell','erzahlmodell','zielspielzeit','modellbasis']):raise RuntimeError('Normal navigation did not expose actual Story Room controls')
 click_text('Skript',max_x=240);time.sleep(1)
 win32gui.PostMessage(hwnd,win32con.WM_CLOSE,0,0)
 try:proc.wait(timeout=20)
 except subprocess.TimeoutExpired:raise RuntimeError('Saved portable project did not close normally')
 proc=subprocess.Popen([str(pathlib.Path(a.exe).resolve())],cwd=out,env=env)
 deadline=time.monotonic()+60
 while time.monotonic()<deadline:
  hwnd=find()
  if hwnd:
   shot('restart-observation')
   if 'synthetischer' in asyncio.run(read_text('restart-observation.png')).lower():break
  time.sleep(.5)
 else:raise RuntimeError('No visible author text after ordinary restart')
 win32gui.ShowWindow(hwnd,win32con.SW_MAXIMIZE);win32gui.SetForegroundWindow(hwnd);time.sleep(1)
 ui.click(960,450);ui.hotkey('ctrl','end');time.sleep(1)
 current=shot('06-restart');report['restart']=current
 if 'SICHTBARER' not in asyncio.run(read_text('06-restart.png')):raise RuntimeError('Saved author text did not survive the normal portable restart')
 report['normalRestartRestoredSavedText']=True
 if report['loaded']['whitePaperPixels']<60000 or report['loaded']['darkInkPixels']+report['loaded']['coloredInkPixels']<700:raise RuntimeError('No proven visible script ink in real portable window')
 if any(q['Name'].lower()=='stromscript-gdi.exe' for q in report['processes']):raise RuntimeError('Retired drawing service was started')
 report['success']=True
finally:
 (out/'result.json').write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding='utf-8')
 print('PORTABLE_RESULT '+json.dumps(report,ensure_ascii=False),flush=True)
 # Small genuine contact sheet in logs; full-resolution images remain artifacts.
 from PIL import Image,ImageOps,ImageDraw
 names=['02-loaded.png','zoom-125.png','zoom-150.png','06-restart.png']
 sheet=Image.new('RGB',(960,4*564),'#15191e');draw=ImageDraw.Draw(sheet)
 for i,name in enumerate(names):
  if (out/name).exists():
   image=Image.open(out/name).convert('RGB');image.thumbnail((960,540));sheet.paste(image,(0,i*564+24));draw.text((8,i*564+5),name,fill='white')
 sheet.save(out/'contact.jpg',quality=78)
 import base64
 print('PORTABLE_CONTACT '+base64.b64encode((out/'contact.jpg').read_bytes()).decode(),flush=True)
 for name in ['zoom-125.png','zoom-150.png']:
  if (out/name).exists():print('PORTABLE_SCREEN '+name+' '+base64.b64encode((out/name).read_bytes()).decode(),flush=True)
 subprocess.run(['taskkill','/PID',str(proc.pid),'/T','/F'],capture_output=True)
