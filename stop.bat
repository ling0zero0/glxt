@echo off
setlocal
cd /d "%~dp0"

powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0dev-control.ps1" -Action stop -ProjectRoot "%~dp0."
set "EXIT_CODE=%ERRORLEVEL%"

if not "%EXIT_CODE%" == "0" (
    echo.
    echo Project shutdown failed. Review the message above.
    pause
)

endlocal & exit /b %EXIT_CODE%
