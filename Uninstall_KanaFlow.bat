@echo off
title KanaFlow Uninstaller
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
    echo Python was not found! You can simply delete this folder manually to uninstall KanaFlow.
    pause
    exit /b
)

"%PY_EXE%" uninstaller.py
if errorlevel 1 exit /b

echo.
echo KanaFlow has been completely uninstalled!
timeout /t 2 >nul

:: Self-delete remaining uninstaller files and empty folder
cd /d "%TEMP%"
start "" /b cmd /c "ping 127.0.0.1 -n 2 >nul & rmdir /s /q "%~dp0""
exit