@echo off
setlocal
title Kosovo Explorer Quiz
cd /d "%~dp0"

where py >nul 2>nul
if not errorlevel 1 (
    py -3 server.py %*
    goto done
)

where python >nul 2>nul
if not errorlevel 1 (
    python server.py %*
    goto done
)

echo.
echo   Python 3 is needed to save scores to data\results.json.
echo   Download it from https://www.python.org/downloads/
echo.
echo   You can still play by opening public\index.html,
echo   but then scores are only saved in that browser.

:done
echo.
pause
