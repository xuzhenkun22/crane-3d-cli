!ifndef BUILD_UNINSTALLER
  !define CRANE_TARGET_MAC "$%CRANE_INSTALLER_TARGET_MAC%"
  !if "${CRANE_TARGET_MAC}" == ""
    !error "No target MAC address. Use npm run desktop:package."
  !endif

  !macro preInit
    Call CraneCheckTargetMac
  !macroend

  !macro customHeader
    Function CraneCheckTargetMac
      # Check both interactive and silent installs, before the installation section.
      # Use Windows' built-in NetAdapter module by its system path; never log the MACs.
      nsExec::Exec /TIMEOUT=20000 `"$SYSDIR\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -NonInteractive -Command "try { Import-Module (Join-Path $$PSHOME 'Modules\NetAdapter\NetAdapter.psd1') -ErrorAction Stop; if (NetAdapter\Get-NetAdapter -Physical -ErrorAction Stop | Where-Object { ($$_.MacAddress -replace '[:-]', '') -eq '${CRANE_TARGET_MAC}' }) { exit 0 }; exit 2 } catch { exit 3 }"`
      Pop $0
      StrCmp $0 0 allowed
      StrCmp $0 2 mismatch
      IfSilent checkError
        MessageBox MB_ICONSTOP|MB_OK "无法读取此电脑的物理网卡 MAC 地址，安装已停止。"
      checkError:
      SetErrorLevel 3
      Quit
      mismatch:
      IfSilent notAllowed
        MessageBox MB_ICONSTOP|MB_OK "这台电脑的物理网卡 MAC 地址与安装包指定的地址不一致，安装已停止。"
      notAllowed:
      SetErrorLevel 2
      Quit
      allowed:
    FunctionEnd
  !macroend
!endif
