"""Real Windows portable start via keyboard/window capture; no CDP or script injection."""
import argparse, ctypes, json, os, pathlib, subprocess, time
import pyautogui as ui
import win32api, win32con, win32clipboard, win32gui, win32process
from PIL import ImageGrab

p=argparse.ArgumentParser();p.add_argument('--exe',required=True);p.add_argument('--out',required=True);p.add_argument('--fixture',required=True);p.add_argument('--expect',choices=['observe','visible','failure'],default='observe');a=p.parse_args()
out=pathlib.Path(a.out).resolve();out.mkdir(parents=True,exist_ok=True)
mode=win32api.EnumDisplaySettings(None,win32con.ENUM_CURRENT_SETTINGS)
mode.PelsWidth=1920;mode.PelsHeight=1080;mode.Fields=win32con.DM_PELSWIDTH|win32con.DM_PELSHEIGHT
if win32api.ChangeDisplaySettings(mode,0)!=0: raise RuntimeError('Cannot configure real Windows desktop')
ctypes.windll.user32.SetProcessDPIAware()
env={k:v for k,v in os.environ.items() if k.upper() not in ['WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS','QT_PLUGIN_PATH','QT_QPA_PLATFORM_PLUGIN_PATH','QML2_IMPORT_PATH','QT_QPA_PLATFORM','STROMSCRIPT_TEST_DIALOGS','PATH']}
system_root=next(v for k,v in env.items() if k.upper()=='SYSTEMROOT')
env['PATH']=system_root+'\\System32;'+system_root;env['WEBVIEW2_USER_DATA_FOLDER']=str(out/'profile')
started=time.monotonic();proc=subprocess.Popen([str(pathlib.Path(a.exe).resolve())],cwd=out,env=env)
report={'exe':str(pathlib.Path(a.exe).resolve()),'debugging':False,'developerTools':False,'scriptInjection':False,'testDialogs':False,'profile':'fresh','externalWorkingDirectory':True,'expect':a.expect}

def find():
 result=[]
 def visit(h,_):
  if win32gui.IsWindowVisible(h) and win32process.GetWindowThreadProcessId(h)[1]==proc.pid: result.append(h)
 win32gui.EnumWindows(visit,None)
 return result[0] if result else None

def shot(name):
 image=ImageGrab.grab(all_screens=False);image.save(out/(name+'.png'))
 # Central interior paper, excluding surrounding UI/navigation and page number margin.
 region=image.crop((630,280,1300,850)).convert('RGB')
 colors=list(region.getdata());white=sum(min(c)>245 for c in colors);black=sum(max(c)<130 for c in colors);colored=sum(max(c)-min(c)>75 and min(c)<150 for c in colors)
 result={'file':name+'.png','width':image.width,'height':image.height,'whitePaperPixels':white,'darkInkPixels':black,'coloredInkPixels':colored,'elapsedMs':round((time.monotonic()-started)*1000)}
 print('PORTABLE_FRAME '+json.dumps(result),flush=True);return result

def paste(text):
 win32clipboard.OpenClipboard();win32clipboard.EmptyClipboard();win32clipboard.SetClipboardText(text,win32con.CF_UNICODETEXT);win32clipboard.CloseClipboard();ui.hotkey('ctrl','v')

try:
 deadline=time.monotonic()+60;hwnd=None
 while time.monotonic()<deadline and proc.poll() is None:
  hwnd=find()
  if hwnd:break
  time.sleep(.25)
 if not hwnd:raise RuntimeError('No application window')
 win32gui.ShowWindow(hwnd,win32con.SW_MAXIMIZE);win32gui.SetForegroundWindow(hwnd);time.sleep(18)
 report['startup']=shot('01-start')
 ui.hotkey('ctrl','o');time.sleep(2);paste(str(pathlib.Path(a.fixture).resolve()));ui.press('enter');time.sleep(22)
 report['loaded']=shot('02-loaded')
 # Accessibility is inspected only AFTER untouched window captures.
 from pywinauto import Desktop
 texts=[]
 for w in Desktop(backend='uia').windows():
  if w.process_id()==proc.pid:
   for e in w.descendants():
    text=e.window_text()
    if text and len(text)<300:texts.append(text)
 report['accessibleText']=texts
 report['processes']=json.loads(subprocess.check_output(['powershell','-NoProfile','-Command',"Get-CimInstance Win32_Process | Where-Object { $_.Name -match '^(STROMSCRIPT|stromscript-gdi|msedgewebview2)\\.exe$' } | Select-Object Name,ProcessId,ParentProcessId,CommandLine | ConvertTo-Json -Compress"],text=True,encoding='utf-8-sig'))
 if any('remote-debugging' in str(q.get('CommandLine','')) for q in report['processes']):raise RuntimeError('Debugging enabled in supposed normal portable proof')
 # User-visible writing, undo and scrolling use only normal keyboard input.
 ui.click(960,450);ui.hotkey('ctrl','end');time.sleep(4);ui.write(' SICHTBARER PORTABELTEST',.09);time.sleep(3);report['typed']=shot('03-typed');ui.hotkey('ctrl','z');time.sleep(2);report['undo']=shot('04-undo');ui.hotkey('ctrl','home');time.sleep(2)
 report['final']=shot('05-return')
 if a.expect=='visible' and (report['loaded']['whitePaperPixels']<60000 or report['loaded']['darkInkPixels']+report['loaded']['coloredInkPixels']<700):raise RuntimeError('No proven visible script ink in real portable window')
 if a.expect=='failure' and not any('Schriftausgabe' in t or 'Eingabe geschützt' in t for t in texts):raise RuntimeError('No understandable visible font failure')
 report['success']=True
finally:
 (out/'result.json').write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding='utf-8')
 print('PORTABLE_RESULT '+json.dumps(report,ensure_ascii=False),flush=True)
 for file in out.glob('*.png'):
  import base64
  print('PORTABLE_SCREEN '+file.name+' '+base64.b64encode(file.read_bytes()).decode(),flush=True)
 subprocess.run(['taskkill','/PID',str(proc.pid),'/T','/F'],capture_output=True)
