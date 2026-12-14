@echo off
title WeatherWise Launcher
echo Starting WeatherWise Backend and Frontend...

set "NODE_EXE=%LOCALAPPDATA%\Programs\nodejs\node.exe"
if not exist "%NODE_EXE%" set "NODE_EXE=node"

start "WeatherWise Backend" cmd /k "cd /d "%~dp0backend" && "%NODE_EXE%" server.js"
start "WeatherWise Frontend" cmd /k "cd /d "%~dp0frontend" && "%NODE_EXE%" node_modules\vite\bin\vite.js --port 5173 --host"

timeout /t 3 /nobreak >nul
start "" "http://localhost:5173"
echo WeatherWise is running at http://localhost:5173
