@echo off
setlocal
cd /d "%~dp0"

set "KF_ROOT=%~dp0"
if "%KF_ROOT:~-1%"=="\" set "KF_DIR=%KF_ROOT:~0,-1%"
if not defined KF_DIR set "KF_DIR=%KF_ROOT%"

set "NODE_ARCH=win-x64"
set "ELEC_ARCH=win32-x64"
if /I "%PROCESSOR_ARCHITECTURE%"=="ARM64" (
    set "NODE_ARCH=win-arm64"
    set "ELEC_ARCH=win32-arm64"
)

:: Resolve Node.js + npm cleanly (avoid %errorlevel% inside parenthesized blocks)
call :resolve_node_npm

:: Locate Electron runtime
set "ELECTRON_EXE="
if exist "%~dp0runtime\electron\electron.exe" set "ELECTRON_EXE=%~dp0runtime\electron\electron.exe"
if not defined ELECTRON_EXE if exist "%~dp0node_modules\electron\dist\electron.exe" set "ELECTRON_EXE=%~dp0node_modules\electron\dist\electron.exe"

:: Fast path: if already installed, launch immediately with zero PowerShell overhead
if not "%FAST_NODE_OK%"=="1" goto :run_setup
if not defined ELECTRON_EXE goto :run_setup
if not exist "node_modules\express\package.json" goto :run_setup
if not exist "dist\index.html" goto :run_setup
if not exist "%~dp0icon.ico" goto :run_setup

start "" "%ELECTRON_EXE%" "%~dp0electron-main.cjs"
exit

:run_setup
echo ============================================================
echo   KanaFlow Desktop Setup ^& Launcher
echo ============================================================

:: 1. Detect or install portable Node.js LTS (includes npm)
if "%FAST_NODE_OK%"=="1" goto :node_ready

echo.
echo [1/4] Node.js / npm not found on this PC. Downloading portable Node.js LTS...
echo       (Requires internet once for initial setup)
echo.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $rt = Join-Path $env:KF_DIR 'runtime'; New-Item -ItemType Directory -Force -Path $rt | Out-Null; $zip = Join-Path $rt 'node.zip'; $nodeTarget = Join-Path $rt 'node'; $url = 'https://nodejs.org/dist/v22.14.0/node-v22.14.0-' + $env:NODE_ARCH + '.zip'; Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $zip; Expand-Archive -Path $zip -DestinationPath $rt -Force; Remove-Item $zip -Force; $dir = Get-ChildItem -Path $rt -Directory -Filter 'node-v*' | Select-Object -First 1; if ($dir) { if (Test-Path $nodeTarget) { Remove-Item $nodeTarget -Recurse -Force }; Rename-Item $dir.FullName 'node' }"
if errorlevel 1 (
    echo.
    echo Trying winget fallback for Node.js LTS...
    winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
)

call :resolve_node_npm
if "%FAST_NODE_OK%"=="1" goto :node_ready

echo.
echo ERROR: Could not install Node.js and npm automatically.
echo Please connect to the internet once or install Node.js 22+ from https://nodejs.org
pause
exit /b 1

:node_ready

:: 2. Install dependencies on first run
if exist "node_modules\express\package.json" goto :deps_ready
echo.
echo [2/4] Installing KanaFlow local packages...
call "%NPM_CMD%" install --no-audit --no-fund
if errorlevel 1 (
    echo ERROR: npm install failed. Check your internet connection for first-time setup.
    pause
    exit /b 1
)

:deps_ready

:: 3. Locate or download standalone Electron desktop window runtime
if exist "%~dp0runtime\electron\electron.exe" set "ELECTRON_EXE=%~dp0runtime\electron\electron.exe"
if not defined ELECTRON_EXE if exist "%~dp0node_modules\electron\dist\electron.exe" set "ELECTRON_EXE=%~dp0node_modules\electron\dist\electron.exe"
if defined ELECTRON_EXE goto :electron_ready

echo.
echo [3/4] Downloading standalone KanaFlow desktop window runtime...
echo       (Requires internet once, ~115 MB)
echo.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $rt = Join-Path $env:KF_DIR 'runtime'; $elecDir = Join-Path $rt 'electron'; New-Item -ItemType Directory -Force -Path $elecDir | Out-Null; $zip = Join-Path $rt 'electron.zip'; $url = 'https://github.com/electron/electron/releases/download/v35.1.5/electron-v35.1.5-' + $env:ELEC_ARCH + '.zip'; Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $zip; Expand-Archive -Path $zip -DestinationPath $elecDir -Force; Remove-Item $zip -Force"

if exist "%~dp0runtime\electron\electron.exe" set "ELECTRON_EXE=%~dp0runtime\electron\electron.exe"
if not defined ELECTRON_EXE if exist "%~dp0node_modules\electron\dist\electron.exe" set "ELECTRON_EXE=%~dp0node_modules\electron\dist\electron.exe"
if defined ELECTRON_EXE goto :electron_ready

echo.
echo Trying npm fallback for Electron desktop runtime...
call "%NPM_CMD%" install electron --no-save --no-audit --no-fund
if not exist "%~dp0node_modules\electron\dist\electron.exe" if exist "%~dp0node_modules\electron\install.js" (
    call "%NODE_EXE%" "%~dp0node_modules\electron\install.js"
)
if exist "%~dp0node_modules\electron\dist\electron.exe" set "ELECTRON_EXE=%~dp0node_modules\electron\dist\electron.exe"
if defined ELECTRON_EXE goto :electron_ready

echo.
echo ERROR: electron.exe could not be downloaded or found.
echo Please verify your internet connection or temporarily allow downloads from github.com,
echo then run Launch_KanaFlow.bat again.
pause
exit /b 1

:electron_ready

:: 4. Build offline bundle if missing
if exist "dist\index.html" goto :build_ready
echo.
echo [4/4] Building KanaFlow offline desktop bundle...
call "%NPM_CMD%" run build
if errorlevel 1 (
    echo ERROR: Build failed.
    pause
    exit /b 1
)

:build_ready

:: 5. Generate Desktop shortcut icon on first setup
if exist "%~dp0icon.ico" goto :launch_app
powershell -NoProfile -ExecutionPolicy Bypass -Command "try { Add-Type -AssemblyName System.Drawing; $pngPath = Join-Path $env:KF_DIR 'src\assets\images\kanaflow_brush_icon.png'; $icoPath = Join-Path $env:KF_DIR 'icon.ico'; if (Test-Path $pngPath) { $src = [System.Drawing.Image]::FromFile($pngPath); $bmp = New-Object System.Drawing.Bitmap(256, 256); $g = [System.Drawing.Graphics]::FromImage($bmp); $g.SmoothingMode = 'HighQuality'; $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; $path = New-Object System.Drawing.Drawing2D.GraphicsPath; $r = 60; $d = $r * 2; $path.AddArc(0, 0, $d, $d, 180, 90); $path.AddArc(256 - $d, 0, $d, $d, 270, 90); $path.AddArc(256 - $d, 256 - $d, $d, $d, 0, 90); $path.AddArc(0, 256 - $d, $d, $d, 90, 90); $path.CloseFigure(); $g.SetClip($path); $g.DrawImage($src, 0, 0, 256, 256); $g.Dispose(); $src.Dispose(); $ms = New-Object System.IO.MemoryStream; $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png); $pngBytes = $ms.ToArray(); $ms.Dispose(); $bmp.Dispose(); $fs = [System.IO.File]::OpenWrite($icoPath); $bw = New-Object System.IO.BinaryWriter($fs); $bw.Write([uint16]0); $bw.Write([uint16]1); $bw.Write([uint16]1); $bw.Write([byte]0); $bw.Write([byte]0); $bw.Write([byte]0); $bw.Write([byte]0); $bw.Write([uint16]1); $bw.Write([uint16]32); $bw.Write([uint32]$pngBytes.Length); $bw.Write([uint32]22); $bw.Write($pngBytes); $bw.Close(); $fs.Close() }; $ws = New-Object -ComObject WScript.Shell; $desk = $ws.SpecialFolders('Desktop'); $sc = $ws.CreateShortcut((Join-Path $desk 'KanaFlow.lnk')); $sc.TargetPath = (Join-Path $env:KF_DIR 'Launch_KanaFlow.bat'); $sc.WorkingDirectory = $env:KF_DIR; $sc.WindowStyle = 7; if (Test-Path $icoPath) { $sc.IconLocation = $icoPath }; $sc.Save() } catch {}"

:launch_app
:: 6. Launch KanaFlow as a true standalone Desktop Application (no Chrome/Edge)
start "" "%ELECTRON_EXE%" "%~dp0electron-main.cjs"
exit

:resolve_node_npm
set "FAST_NODE_OK=0"
set "NODE_EXE="
set "NPM_CMD="

if exist "%~dp0runtime\node\node.exe" if exist "%~dp0runtime\node\npm.cmd" (
    set "PATH=%~dp0runtime\node;%PATH%"
    set "NODE_EXE=%~dp0runtime\node\node.exe"
    set "NPM_CMD=%~dp0runtime\node\npm.cmd"
    set "FAST_NODE_OK=1"
    goto :eof
)

if exist "%ProgramFiles%\nodejs\node.exe" if exist "%ProgramFiles%\nodejs\npm.cmd" (
    set "PATH=%ProgramFiles%\nodejs;%PATH%"
    set "NODE_EXE=%ProgramFiles%\nodejs\node.exe"
    set "NPM_CMD=%ProgramFiles%\nodejs\npm.cmd"
    set "FAST_NODE_OK=1"
    goto :eof
)

if exist "%LocalAppData%\Programs\nodejs\node.exe" if exist "%LocalAppData%\Programs\nodejs\npm.cmd" (
    set "PATH=%LocalAppData%\Programs\nodejs;%PATH%"
    set "NODE_EXE=%LocalAppData%\Programs\nodejs\node.exe"
    set "NPM_CMD=%LocalAppData%\Programs\nodejs\npm.cmd"
    set "FAST_NODE_OK=1"
    goto :eof
)

for /f "delims=" %%I in ('where node.exe 2^>nul') do if not defined NODE_EXE set "NODE_EXE=%%I"
for /f "delims=" %%I in ('where npm.cmd 2^>nul') do if not defined NPM_CMD set "NPM_CMD=%%I"

if defined NODE_EXE if defined NPM_CMD (
    set "FAST_NODE_OK=1"
)
goto :eof

