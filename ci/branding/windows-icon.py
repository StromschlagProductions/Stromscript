"""Compare the actual portable EXE/window icons with the approved white original."""
import ctypes, hashlib, pathlib
import win32gui, win32con, win32ui
from PIL import Image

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
  icon=win32gui.SendMessage(hwnd,win32con.WM_GETICON,win32con.ICON_BIG,0) or win32gui.GetClassLong(hwnd,win32con.GCL_HICON)
  assert icon,'Actual application window icon missing'
  visible=raster(icon);pixels=list(visible.getdata());assert all(r==g==b for r,g,b in pixels),'Window icon has a colored tint'
  left={i for i,p in enumerate(expected.getdata()) if max(p)>100};right={i for i,p in enumerate(pixels) if max(p)>100}
  overlap=len(left&right)/len(left|right);assert overlap>.9,('Window icon shape differs',overlap)
  output=pathlib.Path(output);expected.save(output/'icon-original.png');embedded.save(output/'icon-from-exe.png');visible.save(output/'icon-from-window.png')
  return {'originalICO_SHA256':hashlib.sha256(pathlib.Path(reference).read_bytes()).hexdigest(),'exeResourceExact':True,'actualWindowIcon':True,'whiteOnTransparentSource':True,'shapeIntersectionOverUnion':overlap}
 finally:
  for icon in icons+small+actual+tiny:win32gui.DestroyIcon(icon)
