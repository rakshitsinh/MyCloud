@echo off
set "URL_FILE=%~dp0public-url.txt"
if exist "%URL_FILE%" (
  type "%URL_FILE%"
) else (
  echo MyCloud has not started yet, or the tunnel is still connecting.
  echo Please wait ~15 seconds after launching mycloud-server.exe and try again.
)
pause
