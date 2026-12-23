@echo off
chcp 65001 >nul
title Panel Recetas del mundo
cd /d "%~dp0"
set "PATH=%PATH%;%ProgramFiles%\nodejs"
if not exist "node_modules" (echo Primero instala: npm install & pause & exit /b 1)
start "" http://localhost:4555
node servidor.mjs
pause
