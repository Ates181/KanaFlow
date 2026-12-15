@echo off
cd /d "%~dp0"

:: 1. Find REAL Python executable (Works even if "Add to PATH" was NOT checked!)
set "PY_EXE="
set "PYW_EXE="

:: A) Check uv Python installations
for /d %%D in ("%USERPROFILE%\AppData\Roaming\uv\python\*") do (
    if exist "%%D\python.exe" set "PY_EXE=%%D\python.exe"
    if exist "%%D\pythonw.exe" set "PYW_EXE=%%D\pythonw.exe"
)

:: B) Check Windows Python Launcher (py.exe)
if not defined PY_EXE (
    for /f "delims=" %%I in ('py -0p 2^>nul') do (
        if exist "%%I" if not defined PY_EXE set "PY_EXE=%%I"
    )
)

:: C) Check PATH (skipping fake WindowsApps store stub)
if not defined PY_EXE (
    for /f "delims=" %%I in ('where python 2^>nul') do (
        echo "%%I" | findstr /i "WindowsApps" >nul
        if errorlevel 1 if not defined PY_EXE set "PY_EXE=%%I"
    )
)

:: D) Scan all standard Windows Python installation directories directly
if not defined PY_EXE (
    for /d %%D in ("%LOCALAPPDATA%\Programs\Python\Python*" "C:\Python*" "%ProgramFiles%\Python*" "%ProgramFiles(x86)%\Python*") do (
        if exist "%%D\python.exe" set "PY_EXE=%%D\python.exe"
        if exist "%%D\pythonw.exe" set "PYW_EXE=%%D\pythonw.exe"
    )
)

if not defined PY_EXE (
    echo ========================================================
    echo  Python was NOT found on this PC!
    echo  Please install Python 3.8+ from https://python.org
    echo ========================================================
    pause
    exit /b
)

:: Resolve matching pythonw.exe next to python.exe if not yet set
if not defined PYW_EXE (
    for %%F in ("%PY_EXE%") do (
        if exist "%%~dpFpythonw.exe" (
            set "PYW_EXE=%%~dpFpythonw.exe"
        ) else (
            set "PYW_EXE=%PY_EXE%"
        )
    )
)

:: 2. Generate 256x256 Smooth Rounded Icon & Desktop Shortcut
powershell -NoProfile -ExecutionPolicy Bypass -Command "Add-Type -AssemblyName System.Drawing; $pngPath = '%~dp0icon.png'; $icoPath = '%~dp0icon.ico'; if ((Test-Path $pngPath) -and (-not (Test-Path $icoPath))) { $src = [System.Drawing.Image]::FromFile($pngPath); $bmp = New-Object System.Drawing.Bitmap(256, 256); $g = [System.Drawing.Graphics]::FromImage($bmp); $g.SmoothingMode = 'HighQuality'; $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; $path = New-Object System.Drawing.Drawing2D.GraphicsPath; $r = 60; $d = $r * 2; $path.AddArc(0, 0, $d, $d, 180, 90); $path.AddArc(256 - $d, 0, $d, $d, 270, 90); $path.AddArc(256 - $d, 256 - $d, $d, $d, 0, 90); $path.AddArc(0, 256 - $d, $d, $d, 90, 90); $path.CloseFigure(); $g.SetClip($path); $g.DrawImage($src, 0, 0, 256, 256); $g.Dispose(); $src.Dispose(); $ms = New-Object System.IO.MemoryStream; $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png); $pngBytes = $ms.ToArray(); $ms.Dispose(); $bmp.Dispose(); $fs = [System.IO.File]::OpenWrite($icoPath); $bw = New-Object System.IO.BinaryWriter($fs); $bw.Write([uint16]0); $bw.Write([uint16]1); $bw.Write([uint16]1); $bw.Write([byte]0); $bw.Write([byte]0); $bw.Write([byte]0); $bw.Write([byte]0); $bw.Write([uint16]1); $bw.Write([uint16]32); $bw.Write([uint32]$pngBytes.Length); $bw.Write([uint32]22); $bw.Write($pngBytes); $bw.Close(); $fs.Close() }; $ws = New-Object -ComObject WScript.Shell; $desk = $ws.SpecialFolders('Desktop'); $sc = $ws.CreateShortcut($desk + '\KanaFlow.lnk'); $sc.TargetPath = '%~dp0Launch_KanaFlow.bat'; $sc.WorkingDirectory = '%~dp0'; $sc.WindowStyle = 7; if (Test-Path $icoPath) { $sc.IconLocation = $icoPath }; $sc.Save()"

:: 3. Launch KanaFlow silently
start "" "%PYW_EXE%" KanaFlow.py
exit