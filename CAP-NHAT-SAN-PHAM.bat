@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Dang kiem tra va cap nhat du lieu san pham L^&L...
call npm.cmd --prefix web run nhap-san-pham
echo.
echo Hay doc products\BAO-CAO-CAP-NHAT.txt neu co bao cao.
pause
