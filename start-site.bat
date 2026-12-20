@echo off
start "FearlessForge server" powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0.cursor\serve.ps1"
ping -n 3 127.0.0.1 >nul
start "" "http://127.0.0.1:8765/"
