@echo off
title Sprinklertechniek
cd /d "%~dp0"
where py >nul 2>nul && (py server.py & goto :eof)
where python >nul 2>nul && (python server.py & goto :eof)
echo Python is niet gevonden. Installeer Python via https://www.python.org/downloads/
pause
