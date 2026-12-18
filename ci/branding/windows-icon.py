"""Check real portable PE/window icon pixels against the approved white original."""
import hashlib,pathlib
import win32gui,win32con,win32ui
from PIL import Image,ImageOps

def verify(exe,hwnd,reference,output):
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
  icon=next((v for v in slots.values() if v),None);assert icon,('Actual window icon missing in every supported slot',slots)
  raster(icon).save(output/'icon-from-window.png')
  info=win32gui.GetIconInfo(icon)
  try:
   bitmap=win32ui.CreateBitmapFromHandle(info[4]);fmt=bitmap.GetInfo();size=(fmt['bmWidth'],fmt['bmHeight'])
   actual_pixels=Image.frombuffer('RGBA',size,bitmap.GetBitmapBits(True),'raw','BGRA',0,1).copy()
   original=Image.open(pathlib.Path(reference).with_suffix('.png')).convert('RGBA')
   print('ACTUAL_WINDOW_ICON_FORMAT',size,fmt['bmBitsPixel'],slots,flush=True)
   assert size==original.size and fmt['bmBitsPixel']==32,('Unexpected live window icon bitmap',size)
   expected_alpha=original.getchannel('A').tobytes();alpha=actual_pixels.getchannel('A')
   orientation='top-down' if alpha.tobytes()==expected_alpha else 'bottom-up'
   assert alpha.tobytes()==expected_alpha or ImageOps.flip(alpha).tobytes()==expected_alpha,'Live window alpha/form differs from the original PNG pixels'
   assert all(r==g==b for r,g,b,a in actual_pixels.getdata() if a),'Live white window icon has a colored tint'
  finally:
   for handle in info[3:]:
    if handle:win32gui.DeleteObject(handle)
  return {'originalICO_SHA256':hashlib.sha256(pathlib.Path(reference).read_bytes()).hexdigest(),'exeResourceExact':True,'actualWindowOriginalAlphaExact':True,'actualWindowBitmap':size,'bitmapEncoding':orientation,'queriedIconSlots':slots,'visibleTaskbarFrame':'01-start.png; actual OS pixels reviewed separately'}
 finally:
  for icon in icons+small+actual+tiny:win32gui.DestroyIcon(icon)
