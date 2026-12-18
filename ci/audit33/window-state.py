"""Observe/activate only the owned synthetic test window; never change rendering."""
import sys,json
import win32gui,win32process,win32con
pid=int(sys.argv[1]);owned=[]
win32gui.EnumWindows(lambda h,_:owned.append(h) if win32gui.IsWindowVisible(h) and win32process.GetWindowThreadProcessId(h)[1]==pid else None,None)
assert owned,'Owned native window missing'
hwnd=owned[0]
def state():
 fg=win32gui.GetForegroundWindow()
 return {'ownedPID':pid,'foregroundOwned':win32process.GetWindowThreadProcessId(fg)[1]==pid,'visible':bool(win32gui.IsWindowVisible(hwnd)),'iconic':bool(win32gui.IsIconic(hwnd)),'bounds':win32gui.GetWindowRect(hwnd)}
before=state()
if len(sys.argv)>2 and sys.argv[2]!='passive':
 import pyautogui as ui
 mode=sys.argv[2];win32gui.ShowWindow(hwnd,win32con.SW_RESTORE)
 if mode=='large':win32gui.SetWindowPos(hwnd,win32con.HWND_TOP,0,0,1920,1080,win32con.SWP_SHOWWINDOW)
 else:win32gui.SetWindowPos(hwnd,win32con.HWND_TOP,0,0,1390,900,win32con.SWP_SHOWWINDOW)
 # Genuine non-client click gives Windows foreground ownership without moving
 # the author selection. No background-rendering or GPU flags are supplied.
 r=win32gui.GetWindowRect(hwnd);ui.click(r[0]+(r[2]-r[0])//2,r[1]+10)
 after=state();assert after['foregroundOwned'] and after['visible'] and not after['iconic'],after
else:after=state()
print(json.dumps({'before':before,'after':after,'mode':sys.argv[2] if len(sys.argv)>2 else 'passive'}))
