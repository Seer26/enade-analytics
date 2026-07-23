@echo off
setlocal enabledelayedexpansion

rem Identifica o diretorio raiz do projeto dinamicamente
set "PROJECT_ROOT=%~dp0"

echo ===================================================
echo             ENADE Analytics - Inicializacao
echo ===================================================
echo.

rem 1. Verificar se o Node.js esta instalado
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERRO] O comando 'node' nao foi encontrado no PATH do sistema.
    echo Por favor, instale o Node.js versao 20.19+ ou 22.12+ para continuar.
    echo.
    pause
    exit /b 1
)

rem 2. Verificar se o npm esta instalado
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERRO] O comando 'npm' nao foi encontrado no PATH do sistema.
    echo Por favor, verifique a instalacao do Node.js/npm para continuar.
    echo.
    pause
    exit /b 1
)

rem 3. Verificar se as pastas backend e frontend existem
if not exist "%PROJECT_ROOT%backend\" (
    echo [ERRO] A pasta 'backend' nao foi encontrada em: "%PROJECT_ROOT%backend"
    echo.
    pause
    exit /b 1
)

if not exist "%PROJECT_ROOT%frontend\" (
    echo [ERRO] A pasta 'frontend' nao foi encontrada em: "%PROJECT_ROOT%frontend"
    echo.
    pause
    exit /b 1
)

rem 4. Verificar e instalar dependencias do backend se node_modules nao existir
if not exist "%PROJECT_ROOT%backend\node_modules\" (
    echo [INFO] Pasta node_modules ausente no backend. Instalando dependencias...
    cd /d "%PROJECT_ROOT%backend"
    call npm install
    if !errorlevel! neq 0 (
        echo [ERRO] Falha ao executar 'npm install' no backend.
        echo.
        pause
        exit /b 1
    )
    echo [OK] Dependencias do backend instaladas com sucesso.
    echo.
) else (
    echo [OK] Dependencias do backend verificadas.
)

rem 5. Verificar e instalar dependencias do frontend se node_modules nao existir
if not exist "%PROJECT_ROOT%frontend\node_modules\" (
    echo [INFO] Pasta node_modules ausente no frontend. Instalando dependencias...
    cd /d "%PROJECT_ROOT%frontend"
    call npm install
    if !errorlevel! neq 0 (
        echo [ERRO] Falha ao executar 'npm install' no frontend.
        echo.
        pause
        exit /b 1
    )
    echo [OK] Dependencias do frontend instaladas com sucesso.
    echo.
) else (
    echo [OK] Dependencias do frontend verificadas.
)

rem 6. Verificar se o servidor frontend ja esta em execucao na porta 5173
netstat -ano | findstr /C:":5173 " | findstr /C:"LISTENING" >nul 2>&1
if %errorlevel% equ 0 (
    echo.
    echo [AVISO] O ENADE Analytics ja parece estar em execucao - porta 5173 em uso.
    echo Para evitar multiplas janelas ou abas, os servidores nao serao reiniciados.
    echo.
    pause
    exit /b 0
)

rem 7. Iniciar servidores Backend e Frontend em novas janelas do terminal
echo.
echo [INFO] Iniciando o servidor Backend...
start "ENADE Analytics - Backend" cmd /k "cd /d "%PROJECT_ROOT%backend" && npm run dev"

echo [INFO] Iniciando o servidor Frontend...
start "ENADE Analytics - Frontend" cmd /k "cd /d "%PROJECT_ROOT%frontend" && npm run dev"

rem 8. Aguardar alguns segundos para os servidores inicializarem
echo.
echo [INFO] Aguardando a inicializacao dos servidores...
timeout /t 5 /nobreak >nul 2>&1 || ping 127.0.0.1 -n 6 >nul

rem 9. Abrir o navegador automaticamente
echo [INFO] Abrindo o ENADE Analytics no navegador...
start http://localhost:5173

echo.
echo [SUCESSO] Inicializacao concluida! Os servidores estao sendo executados em janelas separadas.
echo.
pause
