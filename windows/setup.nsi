Unicode True
RequestExecutionLevel user
ManifestSupportedOS all
SetCompressor /SOLID lzma
SetCompressorDictSize 16
SetDatablockOptimize on
CRCCheck on
!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "x64.nsh"
!include "WinVer.nsh"

!define APP "Clack Clack 换班对决"
!define BIN "clack-clack.exe"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\ClackClackShiftDuel"
!define RUNTIME "Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}"
!define APPDIR "${STAGE}/ClackClack-ShiftDuel"
Name "${APP}"
OutFile "${TARGET}"
InstallDir "$LOCALAPPDATA\Programs\ClackClack-ShiftDuel"
BrandingText "Clack Clack   /   换班对决   0.2.44-pk.2   ·   x64"
VIProductVersion "0.2.44.2"
VIAddVersionKey /LANG=2052 "ProductName" "${APP}"
VIAddVersionKey /LANG=2052 "FileDescription" "换班对决个人定制版安装程序"
VIAddVersionKey /LANG=2052 "FileVersion" "0.2.44.2"
VIAddVersionKey /LANG=2052 "ProductVersion" "0.2.44.2"
VIAddVersionKey /LANG=2052 "LegalCopyright" "Clack Clack · Chingyim   |   个人定制版"
!define MUI_ICON "${STAGE}/cat.ico"
!define MUI_UNICON "${STAGE}/cat.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "安装 Clack Clack 换班对决"
!define MUI_WELCOMEPAGE_TEXT "11 只猫轮流挑战工位。上班越久、连守越多，就越容易被换下。满 8 小时后，下一只猫一定能接班。$\r$\n$\r$\n本版适用于 Windows 10 / 11 x64，只为当前用户安装，设置与原版分开保存。建议先退出正在运行的 Clack Clack。$\r$\n$\r$\n如未安装 WebView2，向导会先询问你是否联网补装。"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\${BIN}"
!define MUI_FINISHPAGE_RUN_TEXT "启动换班对决"
!define MUI_FINISHPAGE_TEXT "从开始菜单打开「${APP}」，右键点击猫咪即可换班。$\r$\n$\r$\n在「设置 → 通用」中可查看战力、工时和连守次数，也可以关闭对决，直接换猫。"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "SimpChinese"

Function .onInit
  SetShellVarContext current
  ${IfNot} ${RunningX64}
  ${OrIfNot} ${AtLeastWin10}
    MessageBox MB_OK|MB_ICONSTOP "此版本需要 Windows 10 或 Windows 11（x64）。" /SD IDOK
    Abort
  ${EndIf}
FunctionEnd

Function CheckWebView
  ; The NSIS stub is 32-bit. Read the documented 32-bit EdgeUpdate registry view.
  SetRegView 32
  ReadRegStr $0 HKLM "${RUNTIME}" "pv"
  ${If} $0 == ""
  ${OrIf} $0 == "0.0.0.0"
    ReadRegStr $0 HKCU "${RUNTIME}" "pv"
  ${EndIf}
  ${If} $0 == "0.0.0.0"
    StrCpy $0 ""
  ${EndIf}
  SetRegView 64
FunctionEnd

Section "换班对决" Main
  Call CheckWebView
  ${If} $0 == ""
    MessageBox MB_YESNO|MB_ICONQUESTION "未检测到 Microsoft Edge WebView2 运行时。是否现在使用微软官方引导程序联网安装？选择「否」将取消本次安装。" /SD IDNO IDYES installruntime
    Abort "已取消。安装 WebView2 后可重新运行此向导。"
    installruntime:
    InitPluginsDir
    SetOutPath "$PLUGINSDIR"
    File "/oname=MicrosoftEdgeWebview2Setup.exe" "${BOOTSTRAPPER}"
    DetailPrint "正在安装 Microsoft Edge WebView2 运行时…"
    ExecWait '"$PLUGINSDIR\MicrosoftEdgeWebview2Setup.exe" /install' $1
    Call CheckWebView
    ${If} $0 == ""
      MessageBox MB_OK|MB_ICONSTOP "未检测到可用的 WebView2 运行时。请检查网络，或从微软官网安装 WebView2 Evergreen 后重试。" /SD IDOK
      Abort "缺少 WebView2，未安装桌宠。"
    ${EndIf}
  ${EndIf}

  SetOutPath "$INSTDIR"
  SetOverwrite on
  File "${APPDIR}/${BIN}"
  File "${APPDIR}/WebView2Loader.dll"
  File "${APPDIR}/README.txt"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\${APP}.lnk" "$INSTDIR\${BIN}" "" "$INSTDIR\${BIN}" 0
  WriteRegStr HKCU "${KEY}" "DisplayName" "${APP}"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "0.2.44.2"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\${BIN}"
  WriteRegStr HKCU "${KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
  WriteRegDWORD HKCU "${KEY}" "EstimatedSize" 6170
SectionEnd

Section "Uninstall"
  SetShellVarContext current
  SetRegView 64
  Delete "$INSTDIR\${BIN}"
  IfFileExists "$INSTDIR\${BIN}" 0 +3
    MessageBox MB_OK|MB_ICONEXCLAMATION "请先退出桌宠，再重新卸载。" /SD IDOK
    Abort
  Delete "$INSTDIR\WebView2Loader.dll"
  Delete "$INSTDIR\README.txt"
  Delete "$INSTDIR\Uninstall.exe"
  Delete "$SMPROGRAMS\${APP}.lnk"
  DeleteRegKey HKCU "${KEY}"
  RMDir "$INSTDIR"
SectionEnd
