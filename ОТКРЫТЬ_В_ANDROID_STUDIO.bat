@echo off
echo === Синхронизация и открытие в Android Studio ===
call npm run build
call npx cap sync android
call npx cap open android
pause
