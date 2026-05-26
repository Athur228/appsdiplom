@echo off
chcp 65001 >nul
echo ======================================
echo   Запуск ФинТрекер...
echo ======================================
echo.
echo Подождите несколько секунд...
echo.

cd /d "%~dp0"
start "" cmd /k "npm run dev && pause"

timeout /t 3 /nobreak >nul
start "" "http://localhost:5173"

echo Браузер открывается...
echo Если браузер не открылся — перейдите на http://localhost:5173
echo.
echo Для остановки закройте открытое окно cmd.
pause
