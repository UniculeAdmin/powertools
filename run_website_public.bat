@echo off
NET SESSION >nul 2>&1
IF %ERRORLEVEL% EQU 0 (
    echo.
) ELSE (
    echo Requesting Administrator privileges to configure Firewall...
    echo.
    powershell "Start-Process '%~f0' -Verb RunAs"
    exit /b
)

cd /d "%~dp0"

echo ========================================================
echo          PowerTools Website - Public Access Mode
echo ========================================================
echo.

echo [1/3] Configuring Windows Firewall for Port 3000...
netsh advfirewall firewall delete rule name="Allow Port 3000 (Node Server)" >nul 2>&1
netsh advfirewall firewall add rule name="Allow Port 3000 (Node Server)" dir=in action=allow protocol=TCP localport=3000 profile=any >nul
if %errorlevel% neq 0 (
    echo [ERROR] Failed to add firewall rule. Please run as Administrator.
) else (
    echo [SUCCESS] Port 3000 is now open for incoming connections.
)
echo.

echo [2/3] Getting Local IP Address...
echo You can access the website from other devices using these IPs:
echo --------------------------------------------------------
ipconfig | findstr /i "IPv4"
echo --------------------------------------------------------
echo.
echo Example URL: http://192.168.X.X:3000
echo.

echo [3/3] Starting Website Server...
echo.
echo Press Ctrl+C to stop the server.
echo.
node server.js
pause
