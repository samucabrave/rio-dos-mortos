@echo off
chcp 65001 >nul
title Gerador de Executavel Windows - Rio dos Mortos
echo ========================================================
echo      RIO DOS MORTOS - GERADOR DE .EXE PARA WINDOWS
echo ========================================================
echo.
echo [DICA] Para trocar o icone do jogo, basta substituir o arquivo:
echo        electron\icon.ico (256x256 .ico) antes de rodar este script!
echo.
echo [AVISO] Nao clique dentro desta janela preta durante o processo
echo         (no Windows isso pausa a execucao - se travar, aperte ENTER).
echo.
echo Escolha o formato que deseja gerar:
echo   [1] Portatil (.exe unico - roda direto sem instalar)
echo   [2] Instalador Windows (Setup .exe com pasta e atalho na Area de Trabalho)
echo   [3] Gerar os DOIS (Portatil + Instalador)
echo.
set /p BUILD_CHOICE="Digite 1, 2 ou 3 e aperte ENTER (padrao = 3): "
if "%BUILD_CHOICE%"=="" set BUILD_CHOICE=3

set TARGET_FLAGS=--win portable nsis
if "%BUILD_CHOICE%"=="1" set TARGET_FLAGS=--win portable
if "%BUILD_CHOICE%"=="2" set TARGET_FLAGS=--win nsis

where node >nul 2>nul
if %errorlevel% neq 0 (
  echo.
  echo [ERRO] Node.js nao encontrado neste computador!
  echo Baixe e instale a versao LTS em: https://nodejs.org
  echo Depois execute este arquivo novamente.
  echo.
  pause
  exit /b 1
)

echo.
echo [1/4] Instalando dependencias do jogo (com progresso ao vivo)...
call npm install --no-audit --no-fund --legacy-peer-deps --loglevel=info
if %errorlevel% neq 0 (
  echo.
  echo [ERRO] Falha ao instalar dependencias. Verifique sua internet ou antivirus.
  pause
  exit /b 1
)

echo.
echo [2/4] Compilando o jogo (Vite build)...
call npm run build
if %errorlevel% neq 0 (
  echo [ERRO] Falha ao compilar o jogo.
  pause
  exit /b 1
)

echo.
echo [3/4] Instalando empacotador Electron...
call npm install --no-save --no-audit --no-fund --legacy-peer-deps --loglevel=info electron@35 electron-builder@26
if %errorlevel% neq 0 (
  echo [ERRO] Falha ao instalar Electron.
  pause
  exit /b 1
)

echo.
echo [4/4] Gerando executavel Windows (%TARGET_FLAGS%)...
call npx electron-builder --config electron-builder.json %TARGET_FLAGS%
if %errorlevel% neq 0 (
  echo [ERRO] Falha ao gerar o arquivo .exe.
  pause
  exit /b 1
)

echo.
echo ========================================================
echo  SUCESSO! Arquivos criados dentro da pasta: dist-exe\
echo   - Rio-dos-Mortos-Portable.exe   (roda direto sem instalar)
echo   - Rio-dos-Mortos-Instalador.exe (instalador com atalho)
echo ========================================================
echo.
if exist "dist-exe" explorer "dist-exe"
pause
