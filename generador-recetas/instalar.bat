@echo off
chcp 65001 >nul
title Instalar Panel Recetas del mundo
cd /d "%~dp0"
echo.
echo  ==== Panel Recetas del mundo: instalacion ====
echo.

rem ---------- Node.js 20 o mas nuevo ----------
call :hayNode
if errorlevel 1 (
  echo  [i] Falta Node.js: lo instalo yo. Si Windows pregunta "Permitir cambios", pulsa SI.
  call :hayWinget || goto sinWinget
  winget install -e --id OpenJS.NodeJS.LTS --silent --accept-package-agreements --accept-source-agreements
  call :recargarPath
  call :hayNode || (echo  [X] Node.js no quedo instalado. Descargalo en https://nodejs.org y vuelve a abrir este archivo. & pause & exit /b 1)
)
echo  [OK] Node.js listo.

rem ---------- Python 3.10 o mas nuevo (el "python" de la Microsoft Store no cuenta) ----------
call :hayPython
if errorlevel 1 (
  echo  [i] Falta Python: lo instalo yo.
  call :hayWinget || goto sinWinget
  winget install -e --id Python.Python.3.12 --scope user --silent --accept-package-agreements --accept-source-agreements
  call :recargarPath
  call :hayPython || (echo  [X] Python no quedo instalado. Descargalo en https://www.python.org, marca "Add python to PATH" y vuelve a abrir este archivo. & pause & exit /b 1)
)
echo  [OK] Python listo.

where claude >nul 2>nul || echo  [i] No veo "claude" en la terminal: no pasa nada, el panel usa el de la app de Claude. Al abrirlo pulsa "Conectar mi Claude".

echo.
echo  [1/4] Instalando Remotion y el motor de video (npm install)...
call npm install --no-fund --no-audit || (echo  [X] npm install fallo. & pause & exit /b 1)

echo  [2/4] Instalando Whisper, el volumen y la voz gratis (Python)...
python -m pip install --quiet --upgrade pip
python -m pip install --quiet faster-whisper soundfile numpy scipy pyloudnorm kokoro-onnx==0.6.1 "av<15" || (echo  [X] No se pudieron instalar los paquetes de Python. & pause & exit /b 1)

echo  [3/4] Preparando la musica y los efectos...
if not exist "motor\public\sfx\musica.wav" python herramientas\sfx_cocina.py

echo  [4/4] Descargando el modelo de voz gratis (unos 120 MB, solo la primera vez)...
if not exist "voz\modelo" mkdir "voz\modelo"
if not exist "voz\modelo\kokoro-v1.0.int8.onnx" powershell -NoProfile -Command "Invoke-WebRequest -UseBasicParsing 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx' -OutFile 'voz\modelo\kokoro-v1.0.int8.onnx'"
if not exist "voz\modelo\voices-v1.0.bin" powershell -NoProfile -Command "Invoke-WebRequest -UseBasicParsing 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin' -OutFile 'voz\modelo\voices-v1.0.bin'"

echo.
echo  Listo. Ahora abre  iniciar.bat
echo  (La primera vez que midas una voz, Whisper descarga su modelo: tarda un par de minutos.)
echo.
pause
exit /b 0

rem ===================== ayudantes =====================
:hayNode
node -e "process.exit(+process.versions.node.split('.')[0]>=20?0:1)" >nul 2>nul
exit /b %errorlevel%

:hayPython
python -c "import sys; sys.exit(0 if sys.version_info>=(3,10) else 1)" >nul 2>nul
exit /b %errorlevel%

:hayWinget
where winget >nul 2>nul
exit /b %errorlevel%

:recargarPath
set "PATH=%ProgramFiles%\nodejs;%LOCALAPPDATA%\Programs\Python\Python312;%LOCALAPPDATA%\Programs\Python\Python312\Scripts;%PATH%"
exit /b 0

:sinWinget
echo  [X] Este Windows no tiene "winget". Instala "Instalador de aplicacion" desde la Microsoft Store,
echo      o descarga Node.js en https://nodejs.org y Python en https://www.python.org ^(marca "Add python to PATH"^).
pause
exit /b 1
