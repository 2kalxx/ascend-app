Unicode true
SetCompressor /SOLID lzma
Name "Zen Drop"
OutFile "ZenDrop-Setup.exe"
Icon "app\zendrop.ico"
UninstallIcon "app\zendrop.ico"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\Zen Drop"
ShowInstDetails nevershow
AutoCloseWindow true
VIProductVersion "1.0.0.0"
VIAddVersionKey "ProductName" "Zen Drop"
VIAddVersionKey "FileDescription" "Zen Drop Setup"
VIAddVersionKey "FileVersion" "1.0.0"
VIAddVersionKey "CompanyName" "Junii"
VIAddVersionKey "LegalCopyright" "Junii"
Page instfiles
UninstPage instfiles

Section "Install"
  nsExec::Exec 'taskkill /f /im "Zen Drop.exe"'
  SetOutPath "$INSTDIR"
  File /r "dist\Zen Drop\*.*"
  WriteUninstaller "$INSTDIR\Uninstall Zen Drop.exe"
  CreateShortcut "$DESKTOP\Zen Drop.lnk" "$INSTDIR\Zen Drop.exe" "" "$INSTDIR\Zen Drop.exe" 0
  CreateShortcut "$SMPROGRAMS\Zen Drop.lnk" "$INSTDIR\Zen Drop.exe" "" "$INSTDIR\Zen Drop.exe" 0
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\ZenDrop" "DisplayName" "Zen Drop"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\ZenDrop" "DisplayIcon" "$INSTDIR\Zen Drop.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\ZenDrop" "Publisher" "Junii"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\ZenDrop" "UninstallString" '"$INSTDIR\Uninstall Zen Drop.exe"'
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\ZenDrop" "NoModify" 1
  Exec '"$INSTDIR\Zen Drop.exe"'
SectionEnd

Section "Uninstall"
  nsExec::Exec 'taskkill /f /im "Zen Drop.exe"'
  Delete "$DESKTOP\Zen Drop.lnk"
  Delete "$SMPROGRAMS\Zen Drop.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\ZenDrop"
SectionEnd
