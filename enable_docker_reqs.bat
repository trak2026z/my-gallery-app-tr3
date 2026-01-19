@echo off
echo Enabling Windows Subsystem for Linux...
dism.exe /online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart

echo Enabling Virtual Machine Platform...
dism.exe /online /enable-feature /featurename:VirtualMachinePlatform /all /norestart

echo.
echo ========================================================
echo Done! Please RESTART your computer now.
echo After restart, Docker Desktop should work.
echo ========================================================
pause
