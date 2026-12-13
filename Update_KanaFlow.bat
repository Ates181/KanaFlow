@echo off
title KanaFlow Auto-Updater
cd /d "%~dp0"

echo ========================================================
echo   KanaFlow - Checking for Latest Version on GitHub...
echo ========================================================
echo.

:: Change [KullaniciAdin] below to your exact GitHub username!
set "REPO_URL=https://github.com[KullaniciAdin]/KanaFlow/archive/refs/heads/main.zip"
set "TMP_ZIP=%TEMP%\kanaflow_update.zip"
set "TMP_DIR=%TEMP%\kanaflow_update_extract"

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
 "$ProgressPreference = 'SilentlyContinue'; ^
 try { ^
   Write-Host 'Downloading latest files from GitHub...' -ForegroundColor Cyan; ^
   Invoke-WebRequest -Uri '%REPO_URL%' -OutFile '%TMP_ZIP%' -UseBasicParsing; ^
   if (Test-Path '%TMP_DIR%') { Remove-Item '%TMP_DIR%' -Recurse -Force }; ^
   Expand-Archive -Path '%TMP_ZIP%' -DestinationPath '%TMP_DIR%' -Force; ^
   $inner = Get-ChildItem -Path '%TMP_DIR%' -Directory | Select-Object -First 1; ^
   Get-ChildItem -Path $inner.FullName -File | ForEach-Object { ^
     if ($_.Name -ne 'kanaflow_profile.json') { ^
       Copy-Item -Path $_.FullName -Destination '%~dp0' -Force ^
     } ^
   }; ^
   Remove-Item '%TMP_ZIP%' -Force; ^
   Remove-Item '%TMP_DIR%' -Recurse -Force; ^
   Write-Host 'Update completed successfully! Your saved progress was preserved.' -ForegroundColor Green; ^
 } catch { ^
   Write-Host 'Update failed. Please check your internet connection or GitHub URL.' -ForegroundColor Red; ^
 }"

echo.
pause
start "" "%~dp0Launch_KanaFlow.bat"
exit