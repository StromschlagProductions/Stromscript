"""Real Windows portable start via keyboard/window capture; no CDP or script injection."""
import argparse, ctypes, hashlib, json, os, pathlib, subprocess, time
import pyautogui as ui
import win32api, win32con, win32clipboard, win32gui, win32process
from PIL import ImageGrab
import asyncio
from winrt.windows.storage import StorageFile, FileAccessMode
from winrt.windows.graphics.imaging import BitmapDecoder, BitmapPixelFormat, BitmapAlphaMode
from winrt.windows.media.ocr import OcrEngine

p=argparse.ArgumentParser();p.add_argument('--exe',required=True);p.add_argument('--out',required=True);p.add_argument('--fixture',required=True);p.add_argument('--expect',choices=['observe','visible','failure'],default='observe');a=p.parse_args()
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

async def read_text(name='02-loaded.png'):
 file=await StorageFile.get_file_from_path_async(str(out/name));stream=await file.open_async(FileAccessMode.READ)
 decoder=await BitmapDecoder.create_async(stream);bitmap=await decoder.get_software_bitmap_async(BitmapPixelFormat.BGRA8,BitmapAlphaMode.PREMULTIPLIED)
 result=await OcrEngine.try_create_from_user_profile_languages().recognize_async(bitmap);return result.text

try:
 deadline=time.monotonic()+60;hwnd=None
 while time.monotonic()<deadline and proc.poll() is None:
  hwnd=find()
  if hwnd:break
  time.sleep(.25)
 if not hwnd:raise RuntimeError('No application window')
 win32gui.ShowWindow(hwnd,win32con.SW_MAXIMIZE);win32gui.SetForegroundWindow(hwnd)
 # Wait for the actual common application UI, not an arbitrary sleep after
 # the native frame exists. A cold WebView2 can still be blank at that point.
 boot_deadline=time.monotonic()+60;report['bootObservations']=[]
 while True:
  ImageGrab.grab(all_screens=False).save(out/'boot-observation.png')
  boot_text=asyncio.run(read_text('boot-observation.png'));flat=''.join(boot_text.lower().split())
  ready='storyroom' in flat and ('bearbeiten' in flat or 'werkzeuge' in flat)
  report['bootObservations'].append({'elapsedMs':round((time.monotonic()-started)*1000),'actualUiVisible':ready})
  if ready:break
  if time.monotonic()>boot_deadline:raise RuntimeError('Application UI never became visibly ready within the existing 60-second startup boundary')
  time.sleep(1)
 report['startup']=shot('01-start')
 ui.click(308,74);time.sleep(2);shot('01b-open-dialog');ui.click(642,490)
 dialog=wait_for_native_dialog();win32gui.SetForegroundWindow(dialog);time.sleep(.4);shot('01c-native-file-dialog')
 ui.hotkey('alt','n');paste(str(pathlib.Path(a.fixture).resolve()));ui.press('enter')
 deadline=time.monotonic()+25
 while win32gui.IsWindow(dialog) and win32gui.IsWindowVisible(dialog) and time.monotonic()<deadline:time.sleep(.15)
 if win32gui.IsWindow(dialog) and win32gui.IsWindowVisible(dialog):raise RuntimeError('Native file dialog did not accept the project path')
 time.sleep(22)
 report['loaded']=shot('02-loaded')
 texts=[asyncio.run(read_text())];report['screenText']=texts
 report['processes']=json.loads(subprocess.check_output(['powershell','-NoProfile','-Command',"Get-CimInstance Win32_Process | Where-Object { $_.Name -match '^(STROMSCRIPT|stromscript-gdi|msedgewebview2)\\.exe$' } | Select-Object Name,ProcessId,ParentProcessId,CommandLine | ConvertTo-Json -Compress"],text=True,encoding='utf-8-sig'))
 if any('remote-debugging' in str(q.get('CommandLine','')) for q in report['processes']):raise RuntimeError('Debugging enabled in supposed normal portable proof')
 # User-visible writing, undo and scrolling use only normal keyboard input.
 ui.click(960,450);ui.hotkey('ctrl','end');time.sleep(4);ui.write(' SICHTBARER PORTABELTEST',.09);time.sleep(3);report['typed']=shot('03-typed');ui.hotkey('ctrl','z');time.sleep(2);report['undo']=shot('04-undo');ui.hotkey('ctrl','home');time.sleep(2)
 report['final']=shot('05-return')
 if a.expect=='visible':
  report['visibleAuthorText']=asyncio.run(read_text('03-typed.png'))
  report['visibleUndoText']=asyncio.run(read_text('04-undo.png'))
  if 'SICHTBARER' not in report['visibleAuthorText'] or 'SICHTBARER' in report['visibleUndoText']:raise RuntimeError('Actual ordinary keyboard typing/undo not confirmed in screen pixels')
  if not any('synthetischer' in t.lower() for t in texts):raise RuntimeError('No real script words in initial portable window')
  for zoom,downs in [(125,3),(150,4)]:
   ui.click(1290,74);ui.press('home');ui.press('down',presses=downs,interval=.1);ui.press('enter');time.sleep(3)
   current=shot('zoom-'+str(zoom));report['zoom'+str(zoom)]=current
   if current['whitePaperPixels']<60000 or current['darkInkPixels']+current['coloredInkPixels']<700:raise RuntimeError('No real script ink at zoom '+str(zoom))
  subprocess.run(['taskkill','/PID',str(proc.pid),'/T','/F'],capture_output=True);proc.wait(timeout=15)
  proc=subprocess.Popen([str(pathlib.Path(a.exe).resolve())],cwd=out,env=env);time.sleep(12);hwnd=find()
  if not hwnd:raise RuntimeError('No window after normal restart')
  win32gui.ShowWindow(hwnd,win32con.SW_MAXIMIZE);win32gui.SetForegroundWindow(hwnd);time.sleep(3)
  current=shot('06-restart');report['restart']=current
  if current['whitePaperPixels']<60000 or current['darkInkPixels']+current['coloredInkPixels']<700:raise RuntimeError('No visible script after normal portable restart')
 if a.expect=='failure':
  ui.hotkey('ctrl','s');time.sleep(2)
  report['protectedFileBytesUnchanged']=hashlib.sha256(pathlib.Path(a.fixture).read_bytes()).hexdigest()==original_file_hash
  saved_document=json.loads(pathlib.Path(a.fixture).read_text(encoding='utf-8-sig'))
  # Whitespace and newly assigned document identity can change on ordinary save.
  # Every original field, all blocks/IDs/runs/formatting and retained source must be identical.
  report['changedOriginalFields']=[key for key,value in original_document.items() if saved_document.get(key)!=value]
  report['addedRootFields']=[key for key in saved_document if key not in original_document]
  report['protectedDocumentUnchanged']=not report['changedOriginalFields']
  (out/'protected-before.json').write_text(json.dumps(original_document,ensure_ascii=False),encoding='utf-8')
  (out/'protected-after.json').write_text(json.dumps(saved_document,ensure_ascii=False),encoding='utf-8')
  if not report['protectedDocumentUnchanged']:raise RuntimeError('Failure changed original author data in saved project')
 if a.expect!='failure' and report['loaded']['whitePaperPixels']<60000:raise RuntimeError('No document was actually loaded in ordinary portable proof')
 if a.expect=='visible' and (report['loaded']['whitePaperPixels']<60000 or report['loaded']['darkInkPixels']+report['loaded']['coloredInkPixels']<700):raise RuntimeError('No proven visible script ink in real portable window')
 if a.expect=='failure' and not any(('Skriptschrift' in t and 'angezeigt' in t) or 'Eingabe geschützt' in t for t in texts):raise RuntimeError('No understandable visible font failure')
 report['success']=True
finally:
 (out/'result.json').write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding='utf-8')
 print('PORTABLE_RESULT '+json.dumps(report,ensure_ascii=False),flush=True)
 for file in out.glob('*.png'):
  import base64
  print('PORTABLE_SCREEN '+file.name+' '+base64.b64encode(file.read_bytes()).decode(),flush=True)
 subprocess.run(['taskkill','/PID',str(proc.pid),'/T','/F'],capture_output=True)
