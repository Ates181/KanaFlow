@echo off
cd /d "%~dp0"

set "PY_EXE="
for /d %%D in ("%USERPROFILE%\AppData\Roaming\uv\python\*") do (
    if exist "%%D\python.exe" set "PY_EXE=%%D\python.exe"
)
if not defined PY_EXE (
    for /f "delims=" %%I in ('py -0p 2^>nul') do (
        if exist "%%I" if not defined PY_EXE set "PY_EXE=%%I"
    )
)
if not defined PY_EXE (
    for /f "delims=" %%I in ('where python 2^>nul') do (
        echo "%%I" | findstr /i "WindowsApps" >nul
        if errorlevel 1 if not defined PY_EXE set "PY_EXE=%%I"
    )
)
if not defined PY_EXE (
    for /d %%D in ("%LOCALAPPDATA%\Programs\Python\Python*" "C:\Python*" "%ProgramFiles%\Python*") do (
        if exist "%%D\python.exe" set "PY_EXE=%%D\python.exe"
    )
)

if not defined PY_EXE (
    echo Python was not found on this PC!
    pause
    exit /b
)

"%PY_EXE%" updater.py
start "" "%~dp0Launch_KanaFlow.bat"
exit