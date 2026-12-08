@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Instalando dependencias pela primeira vez...
  call npm install
)
echo Abrindo o Toque Vital no navegador...
call npm run dev -- --open
