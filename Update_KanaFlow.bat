@echo off
title KanaFlow Auto-Updater
cd /d "%~dp0"

set "GITHUB_USER=Ates181"
set "REPO_NAME=KanaFlow"

echo ========================================================
echo   KanaFlow - Checking for Latest Version on GitHub...
echo ========================================================
echo.

set "TMP_ZIP=%TEMP%\kanaflow_update.zip"
set "TMP_DIR=%TEMP%\kanaflow_update_extract"

powershell -NoProfile -ExecutionPolicy Bypass -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $ProgressPreference = 'SilentlyContinue'; $u = '%GITHUB_USER%'; $r = '%REPO_NAME%'; $slash = [char]47; $zipUrl = 'https://github.com' + $slash + $u + $slash + $r + '/archive/refs/heads/main.zip'; try { Write-Host ('Connecting to: ' + $zipUrl) -ForegroundColor Cyan; Invoke-WebRequest -Uri $zipUrl -OutFile '%TMP_ZIP%' -UseBasicParsing; if (Test-Path '%TMP_DIR%') { Remove-Item '%TMP_DIR%' -Recurse -Force }; Expand-Archive -Path '%TMP_ZIP%' -DestinationPath '%TMP_DIR%' -Force; $inner = Get-ChildItem -Path '%TMP_DIR%' -Directory | Select-Object -First 1; Get-ChildItem -Path $inner.FullName -File | ForEach-Object { if ($_.Name -ne 'kanaflow_profile.json' -and $_.Name -ne 'Update_KanaFlow.bat') { Copy-Item -Path $_.FullName -Destination '%~dp0' -Force } }; Remove-Item '%TMP_ZIP%' -Force; Remove-Item '%TMP_DIR%' -Recurse -Force; Write-Host 'Update completed successfully! Your saved progress was preserved.' -ForegroundColor Green } catch { Write-Host ('Update failed: ' + $_.Exception.Message) -ForegroundColor Red }"

echo.
pause
start "" "%~dp0Launch_KanaFlow.bat"
exit