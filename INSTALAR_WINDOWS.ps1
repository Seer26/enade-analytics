$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "ENADE Analytics - instalação das dependências" -ForegroundColor Cyan
Write-Host ""

$nodeVersion = (& node -v 2>$null)
if ($LASTEXITCODE -ne 0) {
    Write-Host "Node.js não foi encontrado no PATH." -ForegroundColor Red
    Write-Host "Instale uma versão compatível: Node 20.19+ ou 22.12+." -ForegroundColor Yellow
    exit 1
}

$npmVersion = (& npm -v 2>$null)
if ($LASTEXITCODE -ne 0) {
    Write-Host "npm não foi encontrado no PATH." -ForegroundColor Red
    exit 1
}

Write-Host "Node: $nodeVersion"
Write-Host "npm:  $npmVersion"
Write-Host ""

& npm config set registry https://registry.npmjs.org/
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

& npm cache verify
if ($LASTEXITCODE -ne 0) {
    Write-Host "A verificação do cache falhou. Limpando o cache..." -ForegroundColor Yellow
    & npm cache clean --force
}

function Install-Project([string]$Name) {
    $projectPath = Join-Path $root $Name
    Write-Host ""
    Write-Host "Instalando $Name..." -ForegroundColor Cyan
    Push-Location $projectPath

    if (Test-Path "node_modules") {
        Remove-Item "node_modules" -Recurse -Force
    }

    & npm ci --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) {
        Write-Host ""
        Write-Host "O npm atual falhou. Tentando o npm 10.9.2, que é mais estável nesse erro..." -ForegroundColor Yellow
        & npm install --global npm@10.9.2
        if ($LASTEXITCODE -ne 0) {
            Pop-Location
            exit $LASTEXITCODE
        }

        & npm cache clean --force
        & npm ci --no-audit --no-fund
        if ($LASTEXITCODE -ne 0) {
            Pop-Location
            exit $LASTEXITCODE
        }
    }

    Pop-Location
    Write-Host "$Name instalado com sucesso." -ForegroundColor Green
}

Install-Project "backend"
Install-Project "frontend"

Write-Host ""
Write-Host "Instalação concluída." -ForegroundColor Green
Write-Host "Para executar, abra dois PowerShells:" -ForegroundColor Cyan
Write-Host "  1) cd backend; npm run dev"
Write-Host "  2) cd frontend; npm run dev"
