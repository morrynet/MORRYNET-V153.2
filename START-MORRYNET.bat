@echo off
title START MorryNet (V154.3)
cd /d "%~dp0"
if not exist ".next\standalone\server.js" (
  echo MorryNet is not built yet - double-click INSTALL-MORRYNET.bat first.
  pause
  exit /b 1
)
set NODE_ENV=production
set PORT=3000
start "MorryNet" /min powershell -NoProfile -Command "Set-Location '%~dp0'; Start-Process -WindowStyle Hidden $(if (Get-Command bun -ErrorAction SilentlyContinue) {'bun'} else {'node'}) -ArgumentList '.next/standalone/server.js' -WorkingDirectory '%~dp0'"
timeout /t 4 /nobreak >nul
start http://localhost:3000
echo MorryNet starting on http://localhost:3000 (this window can close)
