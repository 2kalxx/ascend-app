@echo off
rem Zen Drop for PC - starts the game in its own fullscreen window (Microsoft Edge app mode).
rem Every start it fetches the newest version of the game; your save stays in %LOCALAPPDATA%\ZenDrop\profile.
setlocal
set "ZD=%LOCALAPPDATA%\ZenDrop"
if not exist "%ZD%" mkdir "%ZD%"
if not exist "%ZD%\ZenDrop.html" copy /y "%~dp0ZenDrop.html" "%ZD%\ZenDrop.html" >nul
powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -Command "$d=Join-Path $env:LOCALAPPDATA 'ZenDrop'; $n=Join-Path $d 'new.html'; try { [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -UseBasicParsing -TimeoutSec 10 -Uri 'https://raw.githubusercontent.com/2kalxx/ascend-app/main/zen/web/index.html' -OutFile $n; if ((Get-Item $n).Length -gt 100000) { Move-Item -Force $n (Join-Path $d 'ZenDrop.html') } } catch { }"
set "URL=file:///%ZD:\=/%/ZenDrop.html"
start "" msedge --app="%URL%" --user-data-dir="%ZD%\profile" --start-fullscreen --no-first-run --disable-features=Translate
if errorlevel 1 start "" chrome --app="%URL%" --user-data-dir="%ZD%\profile-chrome" --start-fullscreen --no-first-run
endlocal
