@echo off
rem Creates "Zen Drop" shortcuts on the desktop and in the Start menu (no admin rights needed).
setlocal
set "ZD=%LOCALAPPDATA%\ZenDrop"
if not exist "%ZD%" mkdir "%ZD%"
copy /y "%~dp0Zen Drop.cmd" "%ZD%\Zen Drop.cmd" >nul
copy /y "%~dp0ZenDrop.html" "%ZD%\ZenDrop.html" >nul
copy /y "%~dp0zendrop.ico" "%ZD%\zendrop.ico" >nul
powershell -NoProfile -ExecutionPolicy Bypass -Command "$d=Join-Path $env:LOCALAPPDATA 'ZenDrop'; $w=New-Object -ComObject WScript.Shell; foreach($f in @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))){ $s=$w.CreateShortcut((Join-Path $f 'Zen Drop.lnk')); $s.TargetPath=(Join-Path $d 'Zen Drop.cmd'); $s.WorkingDirectory=$d; $s.IconLocation=(Join-Path $d 'zendrop.ico'); $s.WindowStyle=7; $s.Description='Zen Drop'; $s.Save() }"
echo.
echo Zen Drop is installed. Start it with the "Zen Drop" icon on your desktop or in the Start menu.
echo.
pause
endlocal
