@echo off
title Magazijn Missie
cd /d "%~dp0"
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-magazijn.ps1"
if errorlevel 1 (
  echo.
  echo De app kon niet starten. Maak een foto van deze melding voor de ICT-beheerder.
  pause
)
