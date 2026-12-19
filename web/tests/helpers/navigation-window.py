"""Resize/capture only the owned navigation test EXE; no rendering changes."""
import ctypes, json, pathlib, sys
ctypes.windll.user32.SetProcessDPIAware()
import win32api, win32con, win32gui, win32process
from PIL import ImageGrab
pid = int(sys.argv[1]); owned = []
win32gui.EnumWindows(lambda h, _: owned.append(h) if win32gui.IsWindowVisible(h) and win32process.GetWindowThreadProcessId(h)[1] == pid and win32gui.GetWindowText(h) == 'STROMSCRIPT · TESTMODUS (gesteuerte Dialoge)' else None, None)
assert len(owned) == 1, owned
hwnd = owned[0]
if sys.argv[2] == 'resize':
    width, height = map(int, sys.argv[3:5])
    assert width >= 900 and height >= 600
    mode = win32api.EnumDisplaySettings(None, win32con.ENUM_CURRENT_SETTINGS)
    if mode.PelsWidth < 1920 or mode.PelsHeight < 1080:
        mode.PelsWidth = 1920; mode.PelsHeight = 1080
        mode.Fields = win32con.DM_PELSWIDTH | win32con.DM_PELSHEIGHT
        assert win32api.ChangeDisplaySettings(mode, 0) == 0
    win32gui.ShowWindow(hwnd, win32con.SW_RESTORE)
    r = win32gui.GetWindowRect(hwnd); c = win32gui.GetClientRect(hwnd)
    win32gui.SetWindowPos(hwnd, win32con.HWND_TOP, 0, 0, width + r[2] - r[0] - c[2], height + r[3] - r[1] - c[3], win32con.SWP_SHOWWINDOW)
else:
    assert sys.argv[2] == 'shot'
    # Capture the owned application, never an unrelated hosted-runner console
    # that happened to regain foreground after the previous host exited.
    if win32gui.GetForegroundWindow() != hwnd:
        try: win32gui.SetForegroundWindow(hwnd)
        except Exception: pass
    if win32gui.GetForegroundWindow() != hwnd:
        # Respect the foreground lock: bring up only our verified window and
        # use genuine input on its non-client caption, away from editor text.
        win32gui.SetWindowPos(hwnd, win32con.HWND_TOP, 0, 0, 0, 0,
            win32con.SWP_NOMOVE | win32con.SWP_NOSIZE | win32con.SWP_SHOWWINDOW)
        rect = win32gui.GetWindowRect(hwnd)
        client_top = win32gui.ClientToScreen(hwnd, (0, 0))[1]
        assert client_top - rect[1] > 10, 'Owned caption must be visible'
        point = (rect[0]+80, (rect[1]+client_top)//2)
        hit = win32gui.WindowFromPoint(point)
        assert ctypes.windll.user32.GetAncestor(hit, 2) == hwnd, 'Never click another window'
        win32api.SetCursorPos(point)
        win32api.mouse_event(win32con.MOUSEEVENTF_LEFTDOWN, 0, 0, 0, 0)
        win32api.mouse_event(win32con.MOUSEEVENTF_LEFTUP, 0, 0, 0, 0)
    assert win32gui.GetForegroundWindow() == hwnd
    ctypes.windll.dwmapi.DwmFlush()
    ImageGrab.grab().save(pathlib.Path(sys.argv[3]))
    assert win32gui.GetForegroundWindow() == hwnd
c = win32gui.GetClientRect(hwnd); x, y = win32gui.ClientToScreen(hwnd, (0, 0))
assert x >= 0 and y >= 0 and x+c[2] <= win32api.GetSystemMetrics(0) and y+c[3] <= win32api.GetSystemMetrics(1)
print(json.dumps({'pid': pid, 'client': c, 'bounds': win32gui.GetWindowRect(hwnd), 'screen': [win32api.GetSystemMetrics(0),win32api.GetSystemMetrics(1)], 'operation': sys.argv[2]}))
