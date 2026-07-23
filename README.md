# ENADE Analytics

Aplicação local para análise dos microdados do ENADE dos cursos de Computação.

## Requisitos

- Node.js `^20.19.0` ou `>=22.12.0`
- npm
- Python somente para reconstrução opcional da base

## Instalação no Windows

Na pasta principal do projeto, clique com o botão direito em `INSTALAR_WINDOWS.ps1` e escolha **Executar com PowerShell**.

Caso o Windows bloqueie o script, abra o PowerShell na pasta e execute:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\INSTALAR_WINDOWS.ps1
```

O script configura o registro público do npm, verifica o cache e instala frontend e backend. Se detectar a falha `Exit handler never called`, ele tenta novamente com npm 10.9.2.

## Instalação manual

Abra dois terminais na pasta do projeto.

### 1. Backend

```bash
cd backend
npm ci
npm run dev
```

A API ficará disponível em `http://localhost:4000/api`.

### 2. Frontend

```bash
cd frontend
npm ci
npm run dev
```

Abra o endereço exibido pelo Vite, normalmente `http://localhost:5173`.

## Configuração da API

Por padrão, o frontend usa `http://localhost:4000/api`. Para outro endereço, copie `frontend/.env.example` para `frontend/.env` e altere `VITE_API_URL`.

## Verificações úteis

```bash
cd frontend
npm run build
npx tsc --noEmit
npm audit
```

```bash
cd backend
npm run audit:data
npm audit
```

## Publicação (Deploy)

Para instruções detalhadas sobre a publicação do backend e frontend no Render, consulte o guia [DEPLOY_RENDER.md](DEPLOY_RENDER.md).

