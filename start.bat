@echo off
echo ====================================
echo Staiga ar caliem - Kekavas takas
echo ====================================
echo.

echo Parbauda Python...
python --version
if errorlevel 1 (
    echo KLUDAA: Python nav instalets!
    echo Ludzu, instalej Python no https://python.org
    pause
    exit /b 1
)

echo.
echo Instale atkarības...
pip install -r requirements.txt --break-system-packages

echo.
echo Palaiž serveri...
echo Servera adrese: http://localhost:5000
echo Nospied Ctrl+C, lai apturetu serveri
echo.

python server.py

pause
