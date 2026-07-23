# Script de Criação de Atalho na Área de Trabalho para o ENADE Analytics
$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$desktopDir = [System.Environment]::GetFolderPath('Desktop')
$shortcutPath = Join-Path $desktopDir "ENADE Analytics.lnk"
$targetBatch = Join-Path $scriptDir "INICIAR_ENADE.bat"

Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "     ENADE Analytics - Criar Atalho no Desktop     " -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host ""

if (-not (Test-Path $targetBatch)) {
    Write-Host "[ERRO] O arquivo INICIAR_ENADE.bat não foi encontrado em: $targetBatch" -ForegroundColor Red
    Pause
    exit 1
}

try {
    $wshell = New-Object -ComObject WScript.Shell
    $shortcut = $wshell.CreateShortcut($shortcutPath)
    $shortcut.TargetPath = $targetBatch
    $shortcut.WorkingDirectory = $scriptDir
    $shortcut.Description = "Inicialização Automática do ENADE Analytics"

    # Verificar se existe algum ícone .ico na aplicação
    $icoFile = Get-ChildItem -Path $scriptDir -Filter "*.ico" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1

    if ($icoFile) {
        Write-Host "[INFO] Utilizando ícone encontrado no projeto: $($icoFile.FullName)" -ForegroundColor Yellow
        $shortcut.IconLocation = $icoFile.FullName
    } else {
        Write-Host "[INFO] Nenhum arquivo .ico personalizado encontrado. Utilizando ícone padrão do Windows." -ForegroundColor Yellow
        $shortcut.IconLocation = "$env:SystemRoot\System32\shell32.dll, 14"
    }

    $shortcut.Save()

    Write-Host ""
    Write-Host "[SUCESSO] Atalho criado na Área de Trabalho com sucesso!" -ForegroundColor Green
    Write-Host "Caminho do atalho: $shortcutPath" -ForegroundColor Gray
} catch {
    Write-Host ""
    Write-Host "[ERRO] Falha ao criar o atalho: $_" -ForegroundColor Red
}

Write-Host ""
Pause
