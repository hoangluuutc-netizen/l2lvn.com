@echo off
chcp 65001 >nul
title L&L Visual Studio - Chinh giao dien truc quan l2lvn.com
cd /d "%~dp0web"
echo.
echo =================================================================
echo   L&L LUXURY AND LIFESTYLE - TRINH CHINH GIAO DIEN TRUC QUAN
echo   Dang mo trinh duyet tai http://localhost:4321/?sua=1
echo   (Giu cua so nay mo trong khi chinh sua; dong de dung server)
echo =================================================================
echo.
start "" cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:4321/?sua=1"
npm run dev
pause
