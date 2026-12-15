"""Windows-/plattformübergreifender Einstieg ohne Paketinstallation."""
import sys


def main():
    if sys.version_info < (3, 10):
        print('Python 3.10 oder neuer wird benötigt. Bitte eine aktuelle Python-Version mit Tcl/Tk installieren.')
        return 1
    try:
        import tkinter as tk
        from george.window import Window
    except ImportError:
        print('Die Python-Komponente Tcl/Tk fehlt. Im Python-Installer „Modify/Ändern“ öffnen und Tcl/Tk aktivieren.')
        return 1
    try:
        root = tk.Tk()
    except tk.TclError:
        print('Das Fenster konnte nicht geöffnet werden. Bitte in einer lokalen Windows-Desktopsitzung starten und Tcl/Tk prüfen.')
        return 1
    Window(root)
    root.mainloop()
    return 0


if __name__ == '__main__':
    sys.exit(main())
