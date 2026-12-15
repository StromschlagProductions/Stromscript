@echo off
setlocal
cd /d "%~dp0"
set PYTHONDONTWRITEBYTECODE=1
set STORYFORGE_MODEL_DIAGNOSTICS=
py -3 -c "import sys; sys.exit(0 if sys.version_info >= (3,10) else 1)" >nul 2>&1
if not errorlevel 1 goto launcher
python -c "import sys; sys.exit(0 if sys.version_info >= (3,10) else 1)" >nul 2>&1
if not errorlevel 1 goto direct
echo Python 3.10 oder neuer wurde nicht gefunden.
echo Bitte Python fuer Windows mit Tcl/Tk installieren und den Starter erneut oeffnen.
pause
exit /b 1
:launcher
py -3 -B start_test.py
goto result
:direct
python -B start_test.py
:result
if not errorlevel 1 exit /b 0
echo Der Testzugang konnte nicht gestartet werden. Hinweise stehen oben.
pause
exit /b 1
