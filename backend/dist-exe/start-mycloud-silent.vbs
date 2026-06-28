' MyCloud Silent Launcher - runs server in background with no terminal window
Set WshShell = CreateObject("WScript.Shell")
strPath = Left(WScript.ScriptFullName, InStrRev(WScript.ScriptFullName, "\"))
WshShell.Run Chr(34) & strPath & "mycloud-server.exe" & Chr(34), 0, False
