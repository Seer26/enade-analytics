@echo off
setlocal enabledelayedexpansion

echo ===================================================
echo             ENADE Analytics - Encerramento
echo ===================================================
echo.
echo Identificando e encerrando com seguranca os servidores do ENADE Analytics...
echo Porta 4000: Backend - Porta 5173: Frontend
echo.

set "ENCONTRADO=0"

rem 1. Encerrar processo escutando na porta 4000 (Backend)
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr /R /C:":4000 .*LISTENING"') do (
    set "PID_BACKEND=%%a"
    if defined PID_BACKEND (
        if not "!PID_BACKEND!"=="0" (
            echo [INFO] Encerrando processo Backend com PID !PID_BACKEND! na porta 4000...
            taskkill /F /PID !PID_BACKEND! >nul 2>&1
            if !errorlevel! equ 0 (
                echo [OK] Servidor Backend encerrado com sucesso.
                set "ENCONTRADO=1"
            )
        )
    )
)

rem 2. Encerrar processo escutando na porta 5173 (Frontend)
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr /R /C:":5173 .*LISTENING"') do (
    set "PID_FRONTEND=%%a"
    if defined PID_FRONTEND (
        if not "!PID_FRONTEND!"=="0" (
            echo [INFO] Encerrando processo Frontend com PID !PID_FRONTEND! na porta 5173...
            taskkill /F /PID !PID_FRONTEND! >nul 2>&1
            if !errorlevel! equ 0 (
                echo [OK] Servidor Frontend encerrado com sucesso.
                set "ENCONTRADO=1"
            )
        )
    )
)

rem 3. Encerrar janelas do terminal rotuladas com os titulos do ENADE Analytics
taskkill /FI "WINDOWTITLE eq ENADE Analytics - Backend*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq ENADE Analytics - Frontend*" /F >nul 2>&1

echo.
if "!ENCONTRADO!"=="1" (
    echo [SUCESSO] Todos os servidores do ENADE Analytics foram encerrados.
) else (
    echo [INFO] Nenhum servidor ativo do ENADE Analytics foi encontrado nas portas 4000 ou 5173.
)

echo.
pause
