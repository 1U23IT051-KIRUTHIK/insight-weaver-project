@echo off
echo Installing Python dependencies...
pip install -r backend/requirements.txt
echo.
echo Starting NutriTrack Backend on http://localhost:5000
echo Press Ctrl+C to stop the server
echo.
python -m backend.app
