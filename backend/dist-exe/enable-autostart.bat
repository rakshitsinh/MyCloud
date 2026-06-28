@echo off
title MyCloud Auto-Start Setup
echo.
echo  =========================================
echo   MyCloud - Enable Auto-Start on Windows
echo  =========================================
echo.

set "STARTUP_FOLDER=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"
set "VBS_SRC=%~dp0start-mycloud-silent.vbs"
set "VBS_DEST=%STARTUP_FOLDER%\mycloud-server.vbs"

echo [1/2] Removing any old MyCloud auto-start entry...
del /f /q "%VBS_DEST%" 2>nul

echo [2/2] Adding MyCloud to Windows Startup folder...
copy /y "%VBS_SRC%" "%VBS_DEST%"

echo.
echo  SUCCESS! MyCloud will now start automatically on every reboot.
echo  Your public URL will be saved to public-url.txt when the app starts.
echo.
pause
