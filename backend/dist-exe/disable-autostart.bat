@echo off
title MyCloud Remove Auto-Start
set "VBS_DEST=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\mycloud-server.vbs"
del /f /q "%VBS_DEST%" 2>nul
echo MyCloud auto-start has been removed.
pause
