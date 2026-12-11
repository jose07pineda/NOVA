@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  start "NOVA - servidor local" cmd /k py -3 -m http.server 8000
  timeout /t 2 /nobreak >nul
  start "" http://localhost:8000
  exit /b 0
)
where python >nul 2>nul
if %errorlevel%==0 (
  start "NOVA - servidor local" cmd /k python -m http.server 8000
  timeout /t 2 /nobreak >nul
  start "" http://localhost:8000
  exit /b 0
)
echo No se encontro Python 3. Instala Python o abre index.html manualmente.
pause
