@echo off
echo Starting NutriTrack Full Stack...
echo.

echo [1/2] Starting Python Backend on Port 5000...
start "NutriTrack Backend" cmd /k "call start_backend.bat || (echo Installing requirements... && pip install -r backend/requirements.txt && python -m backend.app)"

echo [2/2] Starting React Frontend on Port 8080...
start "NutriTrack Frontend" cmd /k "call start_frontend.bat || npm run dev"

echo.
echo Both servers are starting in separate windows.
echo Keep those windows open while using the app!
echo.
pause
