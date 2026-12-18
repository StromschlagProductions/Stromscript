"""Check real portable PE/window icon output against the approved white original."""
import ctypes, hashlib, pathlib, time
import win32gui, win32con, win32ui
from PIL import Image, ImageGrab

def verify(exe, hwnd, reference, output):
 def raster(icon):
  raw=win32gui.GetDC(0);screen=win32ui.CreateDCFromHandle(raw);dc=screen.CreateCompatibleDC();bitmap=win32ui.CreateBitmap();bitmap.CreateCompatibleBitmap(screen,32,32);old=dc.SelectObject(bitmap)
  try:
   dc.FillSolidRect((0,0,32,32),0);win32gui.DrawIconEx(dc.GetSafeHdc(),0,0,icon,32,32,0,None,win32con.DI_NORMAL)
   return Image.frombuffer('RGB',(32,32),bitmap.GetBitmapBits(True),'raw','BGRX',0,1).copy()
  finally:
   dc.SelectObject(old);win32gui.DeleteObject(bitmap.GetHandle());dc.DeleteDC();win32gui.ReleaseDC(0,raw)
 icons,small=win32gui.ExtractIconEx(str(reference),0);actual,tiny=win32gui.ExtractIconEx(str(exe),0)
 try:
  assert icons and actual,'Actual PE icon resources missing'
  expected=raster(icons[0]);embedded=raster(actual[0]);assert embedded.tobytes()==expected.tobytes(),'EXE icon differs from original approved ICO'
  output=pathlib.Path(output);expected.save(output/'icon-original.png');embedded.save(output/'icon-from-exe.png')
  slots={str(kind):win32gui.SendMessage(hwnd,win32con.WM_GETICON,kind,0) for kind in [0,1,2]}
  slots.update({str(kind):win32gui.GetClassLong(hwnd,kind) for kind in [-14,-34]})
  icon=next((v for v in slots.values() if v),None)
  if icon:raster(icon).save(output/'icon-from-window.png')
  # Pure-white icons cannot be distinguished on the runner's white caption.
  # Temporarily ask DWM for a dark *non-client caption* and capture real pixels.
  # No application JS, document content, font or client geometry is changed.
  dark=ctypes.c_int(1);result=ctypes.windll.dwmapi.DwmSetWindowAttribute(hwnd,20,ctypes.byref(dark),ctypes.sizeof(dark))
  try:
   win32gui.RedrawWindow(hwnd,None,None,win32con.RDW_FRAME|win32con.RDW_INVALIDATE|win32con.RDW_UPDATENOW);time.sleep(.3)
   frame=ImageGrab.grab();frame.save(output/'icon-actual-dark-caption.png')
   x,y,_,_=win32gui.GetWindowRect(hwnd);region=frame.crop((x+5,y+5,x+29,y+29)).convert('RGB');pixels=list(region.getdata())
   white=sum(min(p)>220 for p in pixels);black=sum(max(p)<100 for p in pixels)
   assert result==0 and black>100 and white>8,('No visible original white icon in actual dark OS caption',result,white,black,slots)
  finally:
   dark.value=0;ctypes.windll.dwmapi.DwmSetWindowAttribute(hwnd,20,ctypes.byref(dark),ctypes.sizeof(dark));win32gui.RedrawWindow(hwnd,None,None,win32con.RDW_FRAME|win32con.RDW_INVALIDATE|win32con.RDW_UPDATENOW)
  return {'originalICO_SHA256':hashlib.sha256(pathlib.Path(reference).read_bytes()).hexdigest(),'exeResourceExact':True,'actualDarkCaptionWhiteIcon':True,'captionWhitePixels':white,'captionDarkPixels':black,'queriedIconSlots':slots,'captionOnlyDiagnosticRestored':True}
 finally:
  for icon in icons+small+actual+tiny:win32gui.DestroyIcon(icon)
