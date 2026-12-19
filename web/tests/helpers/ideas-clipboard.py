"""Actual keyboard/clipboard of the owned synthetic Windows test application."""
import ctypes, json, sys, time
ctypes.windll.user32.SetProcessDPIAware()
import win32clipboard, win32con, win32gui, win32process
import pyautogui as ui
pid, operation = int(sys.argv[1]), sys.argv[2]
windows = []
win32gui.EnumWindows(lambda h, _: windows.append(h) if win32gui.IsWindowVisible(h) and win32process.GetWindowThreadProcessId(h)[1] == pid and win32gui.GetWindowText(h).startswith('STROMSCRIPT') else None, None)
assert len(windows) == 1, windows
win32gui.SetForegroundWindow(windows[0])
assert win32gui.GetForegroundWindow() == windows[0]
before = ctypes.windll.user32.GetClipboardSequenceNumber()
if operation in ['copy','cut','paste']:
    ui.hotkey('ctrl', {'copy':'c','cut':'x','paste':'v'}[operation])
    if operation != 'paste':
        deadline = time.monotonic() + 5
        while ctypes.windll.user32.GetClipboardSequenceNumber() == before:
            assert time.monotonic() < deadline, 'Owned application did not write the actual Windows clipboard'
            time.sleep(.025)
else:
    assert operation == 'read'
deadline = time.monotonic() + 5
while True:
    try:
        win32clipboard.OpenClipboard();break
    except Exception:
        if time.monotonic() >= deadline: raise
        time.sleep(.025)
try:
    text = win32clipboard.GetClipboardData(win32con.CF_UNICODETEXT) if win32clipboard.IsClipboardFormatAvailable(win32con.CF_UNICODETEXT) else ''
    fmt = win32clipboard.RegisterClipboardFormat('HTML Format')
    html = win32clipboard.GetClipboardData(fmt) if win32clipboard.IsClipboardFormatAvailable(fmt) else ''
    if isinstance(html, bytes): html = html.decode('utf-8',errors='replace')
finally:
    win32clipboard.CloseClipboard()
print(json.dumps({'pid':pid,'operation':operation,'sequenceBefore':before,'sequenceAfter':ctypes.windll.user32.GetClipboardSequenceNumber(),'text':text,'html':html}))
