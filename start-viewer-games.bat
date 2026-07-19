@echo off
title Viewer Games Server
cd /d "%~dp0"

echo.
echo ========================================
echo          VIEWER GAMES
echo ========================================
echo.
echo Starting the local Viewer Games server...
echo Keep this window open while using the game.
echo.

where py >nul 2>nul
if %errorlevel%==0 (
    start "" "http://localhost:8080/index.html?v=11.1"
    timeout /t 2 /nobreak >nul
    py -m http.server 8080
    goto :end
)

where python >nul 2>nul
if %errorlevel%==0 (
    start "" "http://localhost:8080/index.html?v=11.1"
    timeout /t 2 /nobreak >nul
    python -m http.server 8080
    goto :end
)

echo Python was not found.
echo.
echo Install Python 3 and make sure "Add Python to PATH" is checked.
echo Then run this file again.
echo.
pause

:end
